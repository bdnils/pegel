//! Spiellogik eines Raums. Kennt kein Netzwerk, nur Spieler und deren Ausgangskanal.
//! Geheimes (Spion, Stimmen, Lösung) verlässt den Server erst, wenn es der Empfänger sehen darf.

use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::BTreeMap;
use std::time::{Duration, Instant};
use tokio::sync::mpsc::Sender;

pub const MAX_PLAYERS: usize = 16;
const HOST_GRACE: Duration = Duration::from_secs(20);
const OFFLINE_KICK: Duration = Duration::from_secs(10 * 60);
const ROOM_IDLE: Duration = Duration::from_secs(4 * 3600);
const ROOM_MAX_AGE: Duration = Duration::from_secs(24 * 3600);

pub type Pid = u32;

#[derive(Deserialize, Clone, Copy, PartialEq, Eq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum Game {
    Wwe,
    Nie,
    Schaetzen,
    Spion,
    Paranoia,
}

impl Game {
    fn id(self) -> &'static str {
        match self {
            Game::Wwe => "wwe",
            Game::Nie => "nie",
            Game::Schaetzen => "schaetzen",
            Game::Spion => "spion",
            Game::Paranoia => "paranoia",
        }
    }
    fn min(self) -> usize {
        match self {
            Game::Spion | Game::Paranoia => 3,
            _ => 2,
        }
    }
}

/// Nachrichten innerhalb eines Raums. Unbekanntes wird beim Einlesen abgelehnt.
#[derive(Deserialize, Debug)]
#[serde(tag = "t", rename_all = "lowercase", deny_unknown_fields)]
pub enum Cmd {
    Start(Start),
    Answer { v: Value },
    /// Spion: abstimmen lassen. Sonst: sofort auflösen.
    Next,
    Lobby,
    Kick { id: Pid },
    /// Paranoia: Genannter trinkt und sieht die Frage.
    Peek,
    Leave,
}

#[derive(Deserialize, Debug)]
#[serde(deny_unknown_fields)]
pub struct Start {
    pub game: Game,
    pub text: String,
    #[serde(default)]
    pub unit: String,
    #[serde(default)]
    pub sol: String,
    #[serde(default)]
    pub lo: f64,
    #[serde(default)]
    pub hi: f64,
    #[serde(default)]
    pub dbl: bool,
    pub f: f64,
}

#[derive(Clone, Copy, PartialEq, Debug)]
enum Phase {
    Ask,
    Vote,
    Result,
}

#[derive(Clone, Copy, Debug)]
enum Ans {
    Yes(bool),
    Num(f64),
    Pick(Pid),
}

impl Ans {
    fn json(self) -> Value {
        match self {
            Ans::Yes(b) => json!(b),
            Ans::Num(n) => json!(n),
            Ans::Pick(p) => json!(p),
        }
    }
}

struct Round {
    s: Start,
    phase: Phase,
    parts: Vec<Pid>,
    answers: BTreeMap<Pid, Ans>,
    spies: Vec<Pid>,
    first: Pid,
    heads: bool,
    peeked: bool,
}

pub struct Player {
    pub id: Pid,
    pub name: String,
    pub token: String,
    tx: Option<Sender<String>>,
    /// Laufende Nummer der Verbindung, damit eine abgelöste alte Verbindung nichts kaputt macht.
    conn: u64,
    offline: Option<Instant>,
}

pub struct Room {
    pub code: String,
    players: Vec<Player>,
    host: Pid,
    next_id: Pid,
    round: Option<Round>,
    n: u32,
    last_active: Pid,
    f: f64,
    born: Instant,
    touched: Instant,
}

/// Zufall vom Betriebssystem. Ohne Zufall läuft hier nichts sicher, deshalb ist ein Fehler fatal.
pub fn rnd(n: u32) -> u32 {
    assert!(n > 0);
    let limit = u32::MAX - u32::MAX % n;
    loop {
        let mut b = [0u8; 4];
        getrandom::fill(&mut b).expect("kein Zufall vom System");
        let x = u32::from_le_bytes(b);
        if x < limit {
            return x % n;
        }
    }
}

pub fn token() -> String {
    let mut b = [0u8; 16];
    getrandom::fill(&mut b).expect("kein Zufall vom System");
    b.iter().map(|x| format!("{x:02x}")).collect()
}

/// Steuerzeichen und unsichtbare Schriftrichtungs-Zeichen raus, Leerraum zusammenfassen, kürzen.
pub fn clean(s: &str, max: usize) -> String {
    let bad = |c: char| {
        matches!(c, '\u{200B}'..='\u{200C}' | '\u{200E}'..='\u{200F}' | '\u{2028}'..='\u{202E}' | '\u{2060}'..='\u{206F}' | '\u{FEFF}')
            || (c.is_control() && !c.is_whitespace())
    };
    let t: String = s.chars().filter(|c| !bad(*c)).collect();
    let t = t.split_whitespace().collect::<Vec<_>>().join(" ");
    t.chars().take(max).collect::<String>().trim().to_string()
}

impl Room {
    pub fn new(code: String, f: f64) -> Self {
        let now = Instant::now();
        Room { code, players: vec![], host: 0, next_id: 1, round: None, n: 0, last_active: 0, f: fix_f(f), born: now, touched: now }
    }

    pub fn join(&mut self, name: &str, tx: Sender<String>, conn: u64) -> Result<(Pid, String), &'static str> {
        let name = clean(name, 16);
        if name.is_empty() {
            return Err("name_empty");
        }
        if self.players.iter().any(|p| p.name.to_lowercase() == name.to_lowercase()) {
            return Err("name_taken");
        }
        if self.players.len() >= MAX_PLAYERS {
            return Err("full");
        }
        let id = self.next_id;
        self.next_id += 1;
        let token = token();
        self.players.push(Player { id, name, token: token.clone(), tx: Some(tx), conn, offline: None });
        if self.players.len() == 1 {
            self.host = id;
        }
        self.touched = Instant::now();
        Ok((id, token))
    }

    pub fn rejoin(&mut self, token: &str, tx: Sender<String>, conn: u64) -> Option<Pid> {
        let p = self.players.iter_mut().find(|p| p.token == token)?;
        p.tx = Some(tx); // der alte Kanal fällt weg, die alte Verbindung endet dadurch
        p.conn = conn;
        p.offline = None;
        Some(p.id)
    }

    pub fn disconnect(&mut self, id: Pid, conn: u64) {
        if let Some(p) = self.players.iter_mut().find(|p| p.id == id && p.conn == conn) {
            p.tx = None;
            p.offline = Some(Instant::now());
            self.broadcast();
        }
    }

    /// Gehört diese Verbindung noch zu dem Spieler?
    pub fn is_current(&self, id: Pid, conn: u64) -> bool {
        self.players.iter().any(|p| p.id == id && p.conn == conn)
    }

    fn remove(&mut self, id: Pid) {
        self.players.retain(|p| p.id != id);
        if self.host == id {
            self.new_host();
        }
        if let Some(r) = &mut self.round {
            if r.phase != Phase::Result {
                let key = r.spies.contains(&id) || (r.s.game == Game::Paranoia && r.first == id);
                r.parts.retain(|p| *p != id);
                r.answers.remove(&id);
                r.answers.retain(|_, a| !matches!(a, Ans::Pick(p) if *p == id));
                if r.first == id {
                    r.first = r.parts.first().copied().unwrap_or(0);
                }
                if key || r.parts.len() < r.s.game.min() {
                    self.round = None;
                }
            }
        }
        self.check_done();
    }

    fn new_host(&mut self) {
        if let Some(p) = self.players.iter().find(|p| p.tx.is_some()).or(self.players.first()) {
            self.host = p.id;
        }
    }

    /// Regelmäßiges Aufräumen. false = Raum löschen.
    pub fn tick(&mut self, now: Instant) -> bool {
        let before = (self.players.len(), self.host);
        let gone: Vec<Pid> = self
            .players
            .iter()
            .filter(|p| p.offline.is_some_and(|t| now.duration_since(t) > OFFLINE_KICK))
            .map(|p| p.id)
            .collect();
        for id in gone {
            self.remove(id);
        }
        let host_away = self
            .players
            .iter()
            .any(|p| p.id == self.host && p.offline.is_some_and(|t| now.duration_since(t) > HOST_GRACE));
        if host_away && self.players.iter().any(|p| p.tx.is_some()) {
            self.new_host();
        }
        if before != (self.players.len(), self.host) {
            self.broadcast();
        }
        !self.players.is_empty() && now.duration_since(self.touched) < ROOM_IDLE && now.duration_since(self.born) < ROOM_MAX_AGE
    }

    /// Verarbeitet einen Befehl. Unerlaubtes wird still ignoriert.
    pub fn handle(&mut self, id: Pid, cmd: Cmd) {
        self.touched = Instant::now();
        let host = id == self.host;
        match cmd {
            Cmd::Start(s) if host => self.start(s),
            Cmd::Answer { v } => self.answer(id, &v),
            Cmd::Next if host => match &mut self.round {
                Some(r) if r.s.game == Game::Spion && r.phase == Phase::Ask => r.phase = Phase::Vote,
                // ohne Namen gibt es bei Paranoia nichts aufzulösen
                Some(r) if r.s.game != Game::Paranoia && r.phase != Phase::Result && !r.answers.is_empty() => r.phase = Phase::Result,
                _ => return,
            },
            Cmd::Lobby if host => self.round = None,
            Cmd::Kick { id: other } if host && other != id => {
                if let Some(p) = self.players.iter().find(|p| p.id == other) {
                    if let Some(tx) = &p.tx {
                        let _ = tx.try_send(json!({"t": "bye", "why": "kicked"}).to_string());
                    }
                    self.remove(other);
                }
            }
            Cmd::Peek => match &mut self.round {
                Some(r) if r.s.game == Game::Paranoia && r.phase == Phase::Result && !r.heads && r.target() == Some(id) => r.peeked = true,
                _ => return,
            },
            Cmd::Leave => self.remove(id),
            _ => return,
        }
        self.broadcast();
    }

    fn start(&mut self, mut s: Start) {
        s.text = clean(&s.text, 300);
        s.unit = clean(&s.unit, 40);
        s.sol = clean(&s.sol, 120);
        let parts: Vec<Pid> = self.players.iter().filter(|p| p.tx.is_some()).map(|p| p.id).collect();
        if s.text.is_empty() || parts.len() < s.game.min() || !s.lo.is_finite() || !s.hi.is_finite() {
            return;
        }
        self.f = fix_f(s.f);
        self.n += 1;
        let mut spies = vec![];
        let first = match s.game {
            Game::Spion => {
                let mut pool = parts.clone();
                for _ in 0..if parts.len() >= 6 { 2 } else { 1 } {
                    spies.push(pool.swap_remove(rnd(pool.len() as u32) as usize));
                }
                parts[rnd(parts.len() as u32) as usize]
            }
            // reihum: der Nächste nach dem zuletzt Gefragten
            Game::Paranoia => {
                let a = parts.iter().copied().find(|p| *p > self.last_active).unwrap_or(parts[0]);
                self.last_active = a;
                a
            }
            _ => 0,
        };
        self.round = Some(Round { s, phase: Phase::Ask, parts, answers: BTreeMap::new(), spies, first, heads: rnd(2) == 0, peeked: false });
    }

    fn answer(&mut self, id: Pid, v: &Value) {
        let Some(r) = &mut self.round else { return };
        if !r.parts.contains(&id) || r.answers.contains_key(&id) {
            return;
        }
        let pick = || v.as_u64().and_then(|x| Pid::try_from(x).ok()).filter(|x| r.parts.contains(x)).map(Ans::Pick);
        let a = match (r.s.game, r.phase) {
            (Game::Wwe, Phase::Ask) => pick(),
            (Game::Spion, Phase::Vote) => pick().filter(|a| !matches!(a, Ans::Pick(p) if *p == id)),
            (Game::Paranoia, Phase::Ask) if r.first == id => pick().filter(|a| !matches!(a, Ans::Pick(p) if *p == id)),
            (Game::Nie, Phase::Ask) => v.as_bool().map(Ans::Yes),
            (Game::Schaetzen, Phase::Ask) => v.as_f64().filter(|x| x.is_finite() && x.abs() < 1e15).map(Ans::Num),
            _ => None,
        };
        if let Some(a) = a {
            r.answers.insert(id, a);
            self.check_done();
        }
    }

    fn check_done(&mut self) {
        if let Some(r) = &mut self.round {
            let need = if r.s.game == Game::Paranoia { 1 } else { r.parts.len() };
            if r.phase != Phase::Result && !r.answers.is_empty() && r.answers.len() >= need {
                r.phase = Phase::Result;
            }
        }
    }

    /// Schickt jedem seine eigene Sicht auf den Raum. Wer nicht mitliest, wird getrennt.
    pub fn broadcast(&mut self) {
        let out: Vec<(usize, String)> =
            self.players.iter().enumerate().filter(|(_, p)| p.tx.is_some()).map(|(i, p)| (i, self.view(p.id).to_string())).collect();
        for (i, msg) in out {
            let p = &mut self.players[i];
            if p.tx.as_ref().is_some_and(|tx| tx.try_send(msg).is_err()) {
                p.tx = None;
                p.offline = Some(Instant::now());
            }
        }
    }

    fn view(&self, me: Pid) -> Value {
        let players: Vec<Value> = self.players.iter().map(|p| json!({"id": p.id, "name": p.name, "on": p.tx.is_some()})).collect();
        json!({"t": "state", "code": self.code, "you": me, "host": self.host, "f": self.f, "players": players,
               "round": self.round.as_ref().map(|r| r.view(me, self.n))})
    }
}

impl Round {
    fn target(&self) -> Option<Pid> {
        match self.answers.get(&self.first) {
            Some(Ans::Pick(p)) => Some(*p),
            _ => None,
        }
    }

    fn view(&self, me: Pid, n: u32) -> Value {
        let end = self.phase == Phase::Result;
        let part = self.parts.contains(&me);
        let mut v = json!({
            "game": self.s.game.id(), "n": n, "dbl": self.s.dbl, "parts": self.parts, "part": part,
            "phase": match self.phase { Phase::Ask => "ask", Phase::Vote => "vote", Phase::Result => "result" },
            "done": self.answers.keys().collect::<Vec<_>>(),
            "mine": self.answers.get(&me).map(|a| a.json()),
        });
        match self.s.game {
            Game::Wwe | Game::Nie => v["text"] = json!(self.s.text),
            Game::Schaetzen => {
                v["text"] = json!(self.s.text);
                v["unit"] = json!(self.s.unit);
                if end {
                    v["sol"] = json!(self.s.sol);
                    v["lo"] = json!(self.s.lo);
                    v["hi"] = json!(self.s.hi);
                }
            }
            Game::Spion => {
                v["first"] = json!(self.first);
                v["nspies"] = json!(self.spies.len());
                let spy = self.spies.contains(&me);
                if part {
                    v["spy"] = json!(spy);
                }
                if end || (part && !spy) {
                    v["text"] = json!(self.s.text);
                }
                if end {
                    v["spies"] = json!(self.spies);
                }
            }
            Game::Paranoia => {
                v["first"] = json!(self.first);
                if end {
                    v["target"] = json!(self.target());
                    v["heads"] = json!(self.heads);
                    v["peeked"] = json!(self.peeked);
                }
                if me == self.first || (end && (self.heads || (self.peeked && self.target() == Some(me)))) {
                    v["text"] = json!(self.s.text);
                }
            }
        }
        if end && self.s.game != Game::Paranoia {
            v["answers"] = json!(self.answers.iter().map(|(p, a)| json!([p, a.json()])).collect::<Vec<_>>());
        }
        v
    }
}

fn fix_f(f: f64) -> f64 {
    if f.is_finite() {
        f.clamp(1.0, 2.0)
    } else {
        1.0
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tokio::sync::mpsc::{channel, Receiver};

    fn room(n: usize) -> (Room, Vec<Receiver<String>>) {
        let mut r = Room::new("TEST2".into(), 1.5);
        let rx = (0..n)
            .map(|i| {
                let (tx, rx) = channel(64);
                r.join(&format!("P{i}"), tx, i as u64).unwrap();
                rx
            })
            .collect();
        (r, rx)
    }
    fn cmd(s: &str) -> Cmd {
        serde_json::from_str(s).unwrap()
    }
    fn start(g: &str) -> Cmd {
        cmd(&format!(r#"{{"t":"start","game":"{g}","text":"GEHEIM","sol":"LOESUNG","lo":5,"hi":7,"f":2}}"#))
    }

    #[test]
    fn nur_host_darf_steuern() {
        let (mut r, _rx) = room(3);
        r.handle(2, start("wwe"));
        assert!(r.round.is_none());
        r.handle(2, cmd(r#"{"t":"kick","id":1}"#));
        assert_eq!(r.players.len(), 3);
        r.handle(1, start("wwe"));
        assert!(r.round.is_some());
        r.handle(2, cmd(r#"{"t":"next"}"#));
        r.handle(2, cmd(r#"{"t":"lobby"}"#));
        assert!(r.round.as_ref().unwrap().phase == Phase::Ask);
    }

    #[test]
    fn stimmen_bleiben_geheim_bis_alle_fertig() {
        let (mut r, _rx) = room(3);
        r.handle(1, start("wwe"));
        r.handle(1, cmd(r#"{"t":"answer","v":2}"#));
        r.handle(1, cmd(r#"{"t":"answer","v":3}"#)); // zweite Stimme zählt nicht
        r.handle(2, cmd(r#"{"t":"answer","v":99}"#)); // gibt es nicht
        let v = r.view(3)["round"].clone();
        assert!(v.get("answers").is_none());
        assert_eq!(v["done"], json!([1]));
        assert_eq!(v["mine"], Value::Null);
        r.handle(2, cmd(r#"{"t":"answer","v":2}"#));
        r.handle(3, cmd(r#"{"t":"answer","v":1}"#));
        assert_eq!(r.view(3)["round"]["answers"], json!([[1, 2], [2, 2], [3, 1]]));
    }

    #[test]
    fn loesung_erst_am_ende() {
        let (mut r, _rx) = room(2);
        r.handle(1, start("schaetzen"));
        r.handle(1, cmd(r#"{"t":"answer","v":6.5}"#));
        for p in [1, 2] {
            assert!(!r.view(p).to_string().contains("LOESUNG"));
            assert!(r.view(p)["round"].get("lo").is_none());
        }
        r.handle(2, cmd(r#"{"t":"answer","v":"abc"}"#));
        assert!(r.round.as_ref().unwrap().phase == Phase::Ask);
        r.handle(1, cmd(r#"{"t":"next"}"#));
        assert!(r.view(2).to_string().contains("LOESUNG"));
    }

    #[test]
    fn spion_sieht_wort_nicht() {
        for n in 3..9 {
            let (mut r, _rx) = room(n);
            r.handle(1, start("spion"));
            let spies = r.round.as_ref().unwrap().spies.clone();
            assert_eq!(spies.len(), if n >= 6 { 2 } else { 1 });
            for p in 1..=n as Pid {
                let s = r.view(p).to_string();
                assert_eq!(s.contains("GEHEIM"), !spies.contains(&p));
                assert!(!s.contains("\"spies\""));
            }
            // Wer später dazukommt, erfährt auch nichts
            let (tx, _rx2) = channel(8);
            let (late, _) = r.join("Spaet", tx, 99).unwrap();
            let s = r.view(late);
            assert!(!s.to_string().contains("GEHEIM") && s["round"].get("spy").is_none());
            r.handle(1, cmd(r#"{"t":"next"}"#));
            assert!(r.round.as_ref().unwrap().phase == Phase::Vote);
            r.handle(2, cmd(r#"{"t":"answer","v":2}"#)); // nicht sich selbst
            assert!(r.round.as_ref().unwrap().answers.is_empty());
        }
    }

    #[test]
    fn paranoia_bleibt_geheim() {
        for _ in 0..40 {
            let (mut r, _rx) = room(4);
            r.handle(1, start("paranoia"));
            for p in 2..=4 {
                assert!(!r.view(p).to_string().contains("GEHEIM"));
            }
            r.handle(2, cmd(r#"{"t":"answer","v":3}"#)); // nicht dran
            assert!(r.round.as_ref().unwrap().answers.is_empty());
            r.handle(1, cmd(r#"{"t":"answer","v":3}"#));
            let heads = r.round.as_ref().unwrap().heads;
            assert_eq!(r.view(4).to_string().contains("GEHEIM"), heads);
            r.handle(4, cmd(r#"{"t":"peek"}"#)); // nicht gemeint
            assert_eq!(r.view(4).to_string().contains("GEHEIM"), heads);
            r.handle(3, cmd(r#"{"t":"peek"}"#));
            assert!(r.view(3).to_string().contains("GEHEIM"));
            assert_eq!(r.view(4).to_string().contains("GEHEIM"), heads);
            r.handle(1, start("paranoia"));
            assert_eq!(r.round.as_ref().unwrap().first, 2);
        }
    }

    #[test]
    fn fremde_token_nie_in_der_ansicht() {
        let (mut r, _rx) = room(3);
        r.handle(1, start("nie"));
        for p in 1..=3 {
            let s = r.view(p).to_string();
            assert!(r.players.iter().all(|x| !s.contains(&x.token)));
        }
        let (tx, _) = channel(1);
        assert!(r.rejoin("", tx, 5).is_none());
    }

    #[test]
    fn alte_verbindung_stoert_nicht() {
        let (mut r, _rx) = room(2);
        let t = r.players[1].token.clone();
        let (tx, _rx2) = channel(8);
        assert_eq!(r.rejoin(&t, tx, 77), Some(2));
        r.disconnect(2, 1); // die abgelöste Verbindung meldet sich ab
        assert!(r.players[1].tx.is_some());
        assert!(!r.is_current(2, 1) && r.is_current(2, 77));
    }

    #[test]
    fn host_wandert_und_raum_raeumt_auf() {
        let (mut r, mut rx) = room(3);
        rx.remove(0);
        r.disconnect(1, 0);
        let now = Instant::now();
        assert!(r.tick(now) && r.host == 1);
        assert!(r.tick(now + HOST_GRACE + Duration::from_secs(1)) && r.host == 2);
        assert!(r.tick(now + OFFLINE_KICK + Duration::from_secs(1)) && r.players.len() == 2);
        r.handle(2, Cmd::Leave);
        assert_eq!(r.host, 3);
        r.handle(3, Cmd::Leave);
        assert!(!r.tick(now));
    }

    #[test]
    fn rauswurf_mitten_in_der_runde() {
        for g in ["wwe", "nie", "schaetzen", "spion", "paranoia"] {
            let (mut r, _rx) = room(5);
            r.handle(1, start(g));
            for id in 2..=5 {
                r.handle(1, cmd(r#"{"t":"answer","v":2}"#));
                r.handle(1, cmd(&format!(r#"{{"t":"kick","id":{id}}}"#)));
                let _ = r.view(1);
            }
            assert_eq!(r.players.len(), 1);
        }
    }

    #[test]
    fn eingaben_werden_gesaeubert() {
        assert_eq!(clean("  a\u{202E}b \n\t c\u{0}  ", 16), "ab c");
        assert_eq!(clean(&"x".repeat(99), 16).len(), 16);
        assert_eq!(clean("👨‍👩‍👧", 16), "👨‍👩‍👧");
        let (mut r, _rx) = room(1);
        let (tx, _) = channel(1);
        assert_eq!(r.join(" p0 ", tx.clone(), 9).unwrap_err(), "name_taken");
        assert_eq!(r.join("\u{200B} ", tx, 9).unwrap_err(), "name_empty");
        assert!(serde_json::from_str::<Cmd>(r#"{"t":"start","game":"x","text":"a","f":1}"#).is_err());
        assert!(serde_json::from_str::<Cmd>(r#"{"t":"kick","id":-1}"#).is_err());
        assert_eq!(fix_f(1e300), 2.0);
    }

    #[test]
    fn raum_ist_irgendwann_voll() {
        let (mut r, _rx) = room(MAX_PLAYERS);
        let (tx, _) = channel(1);
        assert_eq!(r.join("neu", tx, 9).unwrap_err(), "full");
    }
}
