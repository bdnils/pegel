//! Pegel-Raumserver: verbindet mehrere Handys über WebSockets.
//! Hält alles nur im Arbeitsspeicher, schreibt keine Dateien und protokolliert keine Namen oder IPs.
//! Läuft hinter nginx (HTTPS) und lauscht selbst nur lokal.

mod room;

use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        State,
    },
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
    routing::get,
    Router,
};
use room::{rnd, Cmd, Pid, Room};
use serde::Deserialize;
use serde_json::json;
use std::{
    collections::HashMap,
    net::IpAddr,
    sync::{Arc, Mutex, MutexGuard},
    time::{Duration, Instant},
};
use tokio::{
    sync::mpsc,
    time::{interval, timeout},
};

const MAX_ROOMS: usize = 100;
const MAX_CONNS: usize = 500;
const MAX_CONNS_PER_IP: u32 = 40; // eine ganze WG teilt sich eine Adresse
const MAX_MSG: usize = 2048;
const HELLO_TIMEOUT: Duration = Duration::from_secs(10);
const SEND_TIMEOUT: Duration = Duration::from_secs(10);
const PING_EVERY: Duration = Duration::from_secs(20);
const DEAD_AFTER: Duration = Duration::from_secs(55);
const ALPHABET: &[u8] = b"ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // ohne I, L, O, 0, 1
const CODE_LEN: usize = 5;

/// Eimer mit Marken: füllt sich langsam auf, jede Aktion kostet eine.
struct Bucket {
    left: f64,
    max: f64,
    per_sec: f64,
    last: Instant,
}
impl Bucket {
    fn new(max: f64, per_sec: f64) -> Self {
        Bucket { left: max, max, per_sec, last: Instant::now() }
    }
    fn refill(&mut self) {
        let now = Instant::now();
        self.left = (self.left + now.duration_since(self.last).as_secs_f64() * self.per_sec).min(self.max);
        self.last = now;
    }
    fn take(&mut self) -> bool {
        self.refill();
        let ok = self.left >= 1.0;
        if ok {
            self.left -= 1.0;
        }
        ok
    }
}

struct Ip {
    conns: u32,
    opens: Bucket,
    creates: Bucket,
    fails: Bucket,
}
impl Ip {
    fn new() -> Self {
        Ip { conns: 0, opens: Bucket::new(80.0, 1.5), creates: Bucket::new(10.0, 10.0 / 3600.0), fails: Bucket::new(15.0, 0.1) }
    }
    fn idle(&mut self) -> bool {
        for b in [&mut self.opens, &mut self.creates, &mut self.fails] {
            b.refill();
        }
        self.conns == 0 && self.opens.left >= self.opens.max && self.creates.left >= self.creates.max && self.fails.left >= self.fails.max
    }
}

#[derive(Default)]
struct World {
    rooms: HashMap<String, Room>,
    ips: HashMap<String, Ip>,
    conns: usize,
    conn_seq: u64,
}

struct App {
    world: Mutex<World>,
    origins: Vec<String>,
}
impl App {
    /// Auch nach einem Absturz in einer einzelnen Verbindung weiterarbeiten.
    fn world(&self) -> MutexGuard<'_, World> {
        self.world.lock().unwrap_or_else(|e| e.into_inner())
    }
}

/// Erste Nachricht einer Verbindung.
#[derive(Deserialize)]
#[serde(tag = "t", rename_all = "lowercase", deny_unknown_fields)]
enum Hello {
    Create { name: String, f: f64 },
    Join { code: String, name: String },
    Rejoin { code: String, token: String },
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    let bind = std::env::var("BIND").unwrap_or_else(|_| "127.0.0.1:8092".into());
    let mut origins = vec!["https://bdnils.github.io".to_string(), "https://localhost".to_string()];
    if let Ok(extra) = std::env::var("EXTRA_ORIGINS") {
        origins.extend(extra.split(',').map(|s| s.trim().to_string()).filter(|s| !s.is_empty()));
    }
    let app = Arc::new(App { world: Mutex::default(), origins });

    let janitor = app.clone();
    tokio::spawn(async move {
        let mut t = interval(Duration::from_secs(5));
        loop {
            t.tick().await;
            let mut w = janitor.world();
            let now = Instant::now();
            w.rooms.retain(|_, r| r.tick(now));
            w.ips.retain(|_, i| !i.idle());
        }
    });

    let router = Router::new().route("/ws", get(ws)).route("/health", get(|| async { "ok" })).with_state(app);
    let listener = tokio::net::TcpListener::bind(&bind).await.expect("Port nicht frei");
    println!("Pegel-Server läuft auf {bind}");
    axum::serve(listener, router).await.expect("Server beendet");
}

/// Adresse des Besuchers, von nginx gesetzt. IPv6 wird auf das /64-Netz gekürzt.
fn ip_key(h: &HeaderMap) -> String {
    match h.get("x-real-ip").and_then(|v| v.to_str().ok()).and_then(|s| s.trim().parse::<IpAddr>().ok()) {
        Some(IpAddr::V4(a)) => a.to_string(),
        Some(IpAddr::V6(a)) => a.segments()[..4].iter().map(|s| format!("{s:x}:")).collect(),
        None => "?".into(),
    }
}

async fn ws(State(app): State<Arc<App>>, h: HeaderMap, up: WebSocketUpgrade) -> Response {
    let origin = h.get("origin").and_then(|v| v.to_str().ok()).unwrap_or("");
    if !app.origins.iter().any(|o| o == origin) {
        return StatusCode::FORBIDDEN.into_response();
    }
    let ip = ip_key(&h);
    let guard = {
        let mut w = app.world();
        if w.conns >= MAX_CONNS {
            return StatusCode::SERVICE_UNAVAILABLE.into_response();
        }
        let i = w.ips.entry(ip.clone()).or_insert_with(Ip::new);
        if i.conns >= MAX_CONNS_PER_IP || !i.opens.take() {
            return StatusCode::TOO_MANY_REQUESTS.into_response();
        }
        i.conns += 1;
        w.conns += 1;
        w.conn_seq += 1;
        Conn { app: app.clone(), ip, id: w.conn_seq, seat: None }
    };
    up.max_message_size(MAX_MSG).max_frame_size(MAX_MSG).read_buffer_size(4096).write_buffer_size(0).max_write_buffer_size(256 * 1024).on_upgrade(move |s| serve(s, guard))
}

/// Räumt beim Verlassen immer auf, egal wie die Verbindung endet.
struct Conn {
    app: Arc<App>,
    ip: String,
    id: u64,
    seat: Option<(String, Pid)>,
}
impl Drop for Conn {
    fn drop(&mut self) {
        let mut w = self.app.world();
        w.conns = w.conns.saturating_sub(1);
        if let Some(i) = w.ips.get_mut(&self.ip) {
            i.conns = i.conns.saturating_sub(1);
        }
        if let Some((code, pid)) = &self.seat {
            if let Some(r) = w.rooms.get_mut(code) {
                r.disconnect(*pid, self.id);
            }
        }
    }
}

async fn send(s: &mut WebSocket, m: Message) -> bool {
    matches!(timeout(SEND_TIMEOUT, s.send(m)).await, Ok(Ok(())))
}

async fn serve(mut sock: WebSocket, mut c: Conn) {
    let hello = match timeout(HELLO_TIMEOUT, sock.recv()).await {
        Ok(Some(Ok(Message::Text(t)))) => serde_json::from_str::<Hello>(&t).ok(),
        _ => None,
    };
    let Some(hello) = hello else { return };
    let (tx, mut rx) = mpsc::channel::<String>(64);
    match c.enter(hello, tx) {
        Ok(welcome) => {
            if !send(&mut sock, Message::Text(welcome.into())).await {
                return;
            }
        }
        Err(why) => {
            let _ = send(&mut sock, Message::Text(json!({"t": "err", "why": why}).to_string().into())).await;
            let _ = send(&mut sock, Message::Close(None)).await;
            return;
        }
    }
    let Some((code, pid)) = c.seat.clone() else { return };
    let mut rate = Bucket::new(20.0, 6.0);
    let mut ping = interval(PING_EVERY);
    let mut heard = Instant::now();
    loop {
        tokio::select! {
            out = rx.recv() => match out {
                Some(m) => if !send(&mut sock, Message::Text(m.into())).await { break },
                None => { let _ = send(&mut sock, Message::Close(None)).await; break }
            },
            inp = sock.recv() => {
                let Some(Ok(m)) = inp else { break };
                heard = Instant::now();
                // auch Pings zählen mit, sonst wären sie ein Schlupfloch
                if !rate.take() { break }
                match m {
                    Message::Text(t) => {
                        let Ok(cmd) = serde_json::from_str::<Cmd>(&t) else { continue };
                        let leaving = matches!(cmd, Cmd::Leave);
                        let mut w = c.app.world();
                        match w.rooms.get_mut(&code) {
                            Some(r) if r.is_current(pid, c.id) => r.handle(pid, cmd),
                            _ => break,
                        }
                        if leaving { break }
                    }
                    Message::Close(_) => break,
                    _ => {}
                }
            },
            _ = ping.tick() => {
                if heard.elapsed() > DEAD_AFTER || !send(&mut sock, Message::Ping(Default::default())).await { break }
            }
        }
    }
}

impl Conn {
    fn enter(&mut self, hello: Hello, tx: mpsc::Sender<String>) -> Result<String, &'static str> {
        let mut guard = self.app.world();
        let w = &mut *guard;
        let ip = w.ips.entry(self.ip.clone()).or_insert_with(Ip::new);
        let (code, pid, token) = match hello {
            Hello::Create { name, f } => {
                if w.rooms.len() >= MAX_ROOMS {
                    return Err("busy");
                }
                if room::clean(&name, 16).is_empty() {
                    return Err("name_empty");
                }
                if !ip.creates.take() {
                    return Err("slow_down");
                }
                let code = loop {
                    let c: String = (0..CODE_LEN).map(|_| ALPHABET[rnd(ALPHABET.len() as u32) as usize] as char).collect();
                    if !w.rooms.contains_key(&c) {
                        break c;
                    }
                };
                let mut r = Room::new(code.clone(), f);
                let (pid, token) = r.join(&name, tx, self.id)?;
                w.rooms.insert(code.clone(), r);
                (code, pid, token)
            }
            Hello::Join { code, name } => {
                let code = code.trim().to_ascii_uppercase();
                // Raten von Codes: nach ein paar Fehlversuchen ist Pause, auch für richtige Codes
                ip.fails.refill();
                if ip.fails.left < 1.0 {
                    return Err("slow_down");
                }
                let Some(r) = w.rooms.get_mut(&code) else {
                    ip.fails.take();
                    return Err("no_room");
                };
                let (pid, token) = r.join(&name, tx, self.id)?;
                (code, pid, token)
            }
            Hello::Rejoin { code, token } => {
                ip.fails.refill();
                if ip.fails.left < 1.0 {
                    return Err("slow_down");
                }
                let Some(pid) = w.rooms.get_mut(&code).and_then(|r| r.rejoin(&token, tx, self.id)) else {
                    ip.fails.take();
                    return Err("gone");
                };
                (code, pid, token)
            }
        };
        self.seat = Some((code.clone(), pid));
        // Der Stand geht über den Kanal raus, also nach der Begrüßung
        if let Some(r) = w.rooms.get_mut(&code) {
            r.broadcast();
        }
        Ok(json!({"t": "welcome", "code": code, "token": token}).to_string())
    }
}
