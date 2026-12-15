# Pegel – Backlog für autonome Verbesserungsrunden

Ablauf pro Runde: 1 Punkt umsetzen → Klick-Test (app/_test.html) + Screenshot prüfen → commit/push (Pages aktualisiert sich) → bei größeren Schritten APK bauen + Release.

## Ideen (oben = als Nächstes)
- [x] Neues Spiel: Spion (v1.1.0)
- [x] Neues Spiel: Saufrad (v1.2.0)
- [x] Neues Spiel: Paranoia (v1.3.0)
- [x] Neues Spiel: Reaktionsduell (v1.4.0)
- [x] Neues Spiel: Saufpyramide (v1.5.0)
- [x] Mehr Inhalte (Runde 6: Vorglühen 175, Nie 152, WWE 126, WoP 70/67, Bombe 106)
- [x] Schluck-Zähler „Pegel-Stand“ (v1.6.0): automatisch in Spielen mit klarem Verlierer, manuell per 🍺-Knopf, Podium auf Startseite
- [x] Wischen + Zurückblättern in Vorglühen, Nie, WWE, Ring of Fire (v1.7.0, noch nicht als APK)
- [x] Startseite: Animationen, Deko-Kacheln, Filter-Chips, Zufallsspiel (Release v1.7.0, App zeigt 1.8.0)
- [x] Faire Spielerauswahl in Vorglühen & Co. (jeder kommt gleich oft dran)
- [-] Einstellungen Spicy/Shots an/aus – bewusst weggelassen, der User will beides

## Neue Ideen (Runde 10)
- [x] Neues Spiel: Schätzfragen (v1.9.0)
- [x] Neues Spiel: Wer bin ich? (v1.10.0)
- [x] Neues Spiel: Saufroulette (8 Becher, Pott, goldener Becher)
- [x] v1.14.0: Saufjack, Abend-Bilanz (Kassenbon teilen), helles Redesign „Kneipe um 23 Uhr“, neues Icon
- [x] v1.16.0: Inhalte stark erweitert (Wer bin ich 1807, Vorglühen 548 + 40 Endboss, Bombe 433, Nie 424, WWE 352, Spion 299, Schätzen 191, Wahrheit 188 / Pflicht 172, Paranoia 183). `memBag` merkt sich gezogene Karten auch nach App-Neustart (localStorage pegel.bag.*)
- [x] v1.17.0: „Jeder am eigenen Handy“ (app/online.js + Rust-Server in server/): Wer würde eher, Nie, Schätzfragen, Spion, Paranoia. Tests: cargo test, server/tests/angriff.py, server/tests/handys.py. Braucht pegel.timecraften.de (DNS + nginx + certbot, siehe server/pegel.nginx.conf)
- [ ] Neues Spiel: Daumenkino/Kategorie-Countdown (Timer, so viele Begriffe wie möglich)
- [x] Vorglühen: Endboss-Karten alle 20–30 Karten (15 Stück)
- [x] Ton- und Vibrations-Schalter (v1.12.0)
- [ ] Party-Modus: Spiele wechseln automatisch alle X Minuten / Runden
- [ ] Neues Spiel: Kategorie-Countdown (30 Sek., so viele Begriffe wie möglich, Gruppe zählt)
- [ ] Neues Spiel: Flunkyball-Begleiter? (eher nicht – braucht Ball) → stattdessen „Zahlen-Duell“ / „Wer zuerst blinzelt“
- [ ] Neues Spiel: Codewort / Tabu-light (Begriff erklären ohne verbotene Wörter, Team gegen Team)
- [ ] Spieler-Avatare (Farbe/Emoji wählbar)

## Erledigt
- v1.0.0: 10 Spiele, Härte, Spieler, APK-Release
