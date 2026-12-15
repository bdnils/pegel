/* Pegel – Inhalte der Spiele.
   Platzhalter: {p} / {p2} = zufällige Spieler, {3} = "3 Schlücke" (wird mit der Härte multipliziert). */
'use strict';

/* ---------- Vorglühen ----------
   Typen: a = Aufgabe, g = Alle, d = Duell, s = Shot, v = Virus-Regel (zweiter Text = Ende der Regel) */
const VORGLUEHEN = [
  ['a', '{p}, trink {2}. Einfach so. Weil Vorglühen ist.'],
  ['a', '{p}, verteile {4}. Gerne alles an einen.'],
  ['a', '{p}, nenn 5 Biermarken in 10 Sekunden. Geschafft: verteile {3}. Nicht geschafft: trink {3}.'],
  ['a', '{p}, zeig der Runde das letzte Foto in deiner Galerie. Oder trink {4}.'],
  ['a', '{p}, lies die letzte Nachricht vor, die du bekommen hast. Verweigern: {5}.'],
  ['a', '{p}, mach 15 Liegestütze. Schaffst du sie nicht: {4}.'],
  ['a', '{p}, trink dein Glas halb leer. Jetzt.'],
  ['a', '{p}, wer hier hat den schlechtesten Musikgeschmack? Der trinkt {3} und du suchst das nächste Lied aus.'],
  ['a', '{p}, mach jemanden aus der Runde nach. Wer zuerst errät, wen, verteilt {3}. Errät es keiner: du trinkst {3}.'],
  ['a', '{p}, sag {p2} ein ernst gemeintes Kompliment. Lacht er, trinkt er {2}. Lachst du, trinkst du {3}.'],
  ['a', '{p}, wer von euch macht heute am ehesten eine Frau klar? Der trinkt {2}, du auch {2}. Aus Respekt.'],
  ['a', '{p}, sag das Alphabet rückwärts ab M. Ein Fehler: {3}.'],
  ['a', '{p}, schick einem zufälligen Kontakt die Sprachnachricht „Ich denk an dich.“ Oder trink {5}.'],
  ['a', '{p}, beschreib deinen letzten Kuss in drei Worten. Oder {3}.'],
  ['a', '{p}, die Runde bestimmt deinen WhatsApp-Status für eine Stunde. Weigerst du dich: einen Shot.'],
  ['a', '{p}, wer hier ist am längsten Single? Der trinkt {3}. Bist du es selbst: {4}.'],
  ['a', '{p}, zeig deinen besten Torjubel. Die Runde gibt Punkte von 1 bis 10. Unter 7: {3}.'],
  ['a', '{p}, stell {p2} eine Quizfrage. Weiß er es nicht: {3} für ihn. Weiß er es: {3} für dich.'],
  ['a', '{p}, erzähl etwas, das hier noch keiner von dir weiß. Oder {4}.'],
  ['a', '{p}, stell dich auf ein Bein, bis du wieder drankommst. Setzt du ab: {3}.'],
  ['a', '{p}, sing den Refrain von einem Ballermann-Hit. Wer nicht mitsingt: {2}.'],
  ['a', '{p}, lies deinen letzten Chat mit einer Frau vor. Oder {5}.'],
  ['a', '{p}, mit welchem Promi hättest du gern eine Nacht? Wer dieselbe gewählt hätte, trinkt {2} mit dir.'],
  ['a', '{p}, wie viele Frauen hast du schon geküsst? Wer mehr hat, trinkt {2}. Wer weniger hat, auch {2}.'],
  ['a', '{p}, du bist ab jetzt Barkeeper. Wer leer ist, holt sich bei dir Nachschub. Auf den neuen Job: {2}.'],
  ['a', '{p}, trink {2}. {p2} trinkt mit, weil ihr beste Kumpels seid.'],
  ['a', '{p}, nenn einen Fußballer für jeden Buchstaben von A bis F. Pro Lücke: {1}.'],
  ['a', '{p}, wähle einen Kumpel. Ihr trinkt beide {3}.'],
  ['a', '{p}, was war dein peinlichster Moment mit einer Frau? Erzählen oder {4}.'],
  ['a', '{p}, wen aus der Runde würdest du als Frau daten? Der trinkt {2}, du verteilst {2}.'],
  ['a', '{p}, wie viele Schlücke hattest du heute schon? Trink nochmal halb so viele, mindestens {2}.'],
  ['a', '{p}, du darfst eine Person fragen, was du willst. Antwortet er nicht: {4} für ihn.'],
  ['a', '{p}, zeig der Runde deine Bildschirmzeit von gestern. Mehr als 5 Stunden: {3}.'],
  ['a', '{p}, nenn drei Ex-Freundinnen von Leuten aus der Runde. Pro Name verteilst du {1}. Weißt du keine: {3}.'],
  ['a', '{p}, rülps das Alphabet so weit du kommst. Unter E: {3}.'],
  ['a', '{p}, mach 20 Sekunden Planke. Fällst du vorher: {3}.'],
  ['a', '{p}, liken oder trinken: Like das zehnte Bild deines letzten Crushs. Oder {5}.'],
  ['a', '{p}, wer hier hat die schlimmste Ex? Du entscheidest, er trinkt {3}.'],
  ['a', '{p}, wer hier verträgt am wenigsten? Der trinkt {2} zum Üben.'],
  ['a', '{p}, wer hier sieht heute am besten aus? Der verteilt {3}. Wählst du dich selbst: {4}.'],
  ['a', '{p}, sprich bis zu deiner nächsten Karte mit Akzent. Vergisst du es: {3}.'],
  ['a', '{p}, tausch das Getränk mit {p2} für einen Schluck. Beide trinken {2} aus dem fremden Glas.'],
  ['a', '{p}, schreib deiner Mutter „Mama, ich muss dir was gestehen.“ und warte 2 Minuten mit der Auflösung. Oder einen Shot.'],
  ['a', '{p}, zeig deine letzten drei Google-Suchen. Oder {4}.'],
  ['a', '{p}, wer in der Runde war zuletzt im Bett mit einer Frau? Zeig auf ihn. Liegst du richtig: er trinkt {3}. Falsch: du {3}.'],
  ['a', '{p}, sag ein Wort. Jeder muss reihum ein Reimwort finden. Wer stockt: {3}.'],
  ['a', '{p}, schätz, wie viel {p2} wiegt. Mehr als 5 kg daneben: {3}. Sonst trinkt er {3}.'],
  ['a', '{p}, nimm den nächsten Schluck ohne Hände. Wenn du kleckerst: {3}.'],
  ['a', '{p}, du darfst eine Regel für die nächsten 5 Karten aufstellen. Wer sie bricht: {2}.'],
  ['a', '{p}, gib {p2} dein entsperrtes Handy für 30 Sekunden. Oder trink {5}.'],
  ['a', '{p}, flirte 20 Sekunden mit {p2}, als wäre er die heißeste Frau im Club. Wer lacht, trinkt {2}.'],
  ['a', '{p}, nenn deinen Bodycount. Ehrlich. Oder {5}.'],
  ['a', '{p}, wer hier würde zuerst heiraten? Der trinkt {3}.'],
  ['a', '{p}, du bist der Schiedsrichter. Wähle die zwei, die sich am meisten zoffen. Beide {3}.'],
  ['a', '{p}, rate die Lieblingsfarbe von {p2}. Falsch: {2}. Richtig: er {2}.'],
  ['a', '{p}, mach deinen Sex-Gesichtsausdruck. Lacht jemand: der trinkt {2}. Lacht keiner: du {3}.'],
  ['a', '{p}, nenn alle Mitspieler mit Nachnamen. Pro Fehler: {2}.'],

  ['g', 'Alle, die gerade ein Bier in der Hand haben: {2}. Der Rest: {3}, weil kein Bier.'],
  ['g', 'Wasserfall! {p} fängt an. Keiner hört auf, bevor sein Vordermann aufhört.'],
  ['g', 'Alle Singles trinken {3}. Die Vergebenen {2} auf das Elend.'],
  ['g', 'Wer zuletzt die Hand auf dem Kopf hat, trinkt {3}.'],
  ['g', 'Wer zuletzt den Boden berührt, trinkt {3}.'],
  ['g', 'Alle trinken {3}. Prost, Jungs!'],
  ['g', 'Kategorie: Automarken. {p} fängt an, dann reihum. Wer stockt oder wiederholt: {3}.'],
  ['g', 'Kategorie: Bundesliga-Vereine. {p} fängt an. Wer stockt: {3}.'],
  ['g', 'Kategorie: Sexstellungen. {p} fängt an. Wer stockt: {3}.'],
  ['g', 'Kategorie: Schnapssorten. {p} fängt an. Wer stockt: {3}.'],
  ['g', 'Kategorie: Rapper. {p} fängt an. Wer stockt: {3}.'],
  ['g', 'Der Jüngste trinkt {3}.'],
  ['g', 'Der Älteste verteilt {4}.'],
  ['g', 'Handy-Check: Wer den wenigsten Akku hat, trinkt {3}.'],
  ['g', 'Wer zuletzt mit einer Frau geschrieben hat, trinkt {2}. Wer seit über einer Woche keiner Frau geschrieben hat: {4}.'],
  ['g', 'Alle, die schon mal vom Saufen gekotzt haben: {2}.'],
  ['g', 'Wer das größte Glas hat, trinkt {2}. Physik.'],
  ['g', 'Auf drei zeigen alle auf den, der heute als Erster abschmiert. Wer die meisten Finger hat: {4}.'],
  ['g', 'Auf drei zeigen alle auf den größten Aufreißer. Wer die meisten Finger hat, verteilt {4}.'],
  ['g', 'Auf drei zeigen alle auf den, der am meisten labert. Wer die meisten Finger hat: {3}.'],
  ['g', 'Alle, die heute noch in den Club wollen: {2}. Wer nicht will: {4}, damit er es sich anders überlegt.'],
  ['g', 'Wer schon mal mit einer Ex wieder was angefangen hat: {3}.'],
  ['g', 'Alle, die heute schon was gegessen haben: {2}. Unterlage muss verdient werden.'],
  ['g', 'Wer zuletzt „Prost!“ ruft, trinkt {3}.'],
  ['g', 'Wer im Moment Tinder auf dem Handy hat: {2}. Zeig dein Profil oder trink nochmal {2}.'],
  ['g', 'Alle, die Bayern-Fans sind: {3}. Alle anderen: {1} aus Mitleid.'],
  ['g', 'Wer schon mal auf Malle war: {2}. Wer noch nie: {4}. Schande.'],
  ['g', 'Wer den letzten Schluck im Glas hat: Exen. Der Rest {2}.'],
  ['g', 'Alle stehen auf. Der Letzte: {3}.'],
  ['g', 'Wer Brusthaare hat, trinkt {2}. Wer keine hat, trinkt {2}. Keiner kommt raus.'],
  ['g', 'Reihum: Jeder sagt eine Zahl, die durch 3 teilbar ist, wird durch „Prost“ ersetzt. Wer patzt: {3}.'],

  ['d', '{p} gegen {p2}: Wer zuerst sein Glas leer hat, verteilt {4}.'],
  ['d', '{p} gegen {p2}: Schere, Stein, Papier, Best of 3. Verlierer: {4}.'],
  ['d', '{p} gegen {p2}: Anstarren. Wer zuerst lacht oder wegguckt: {3}.'],
  ['d', '{p} gegen {p2}: Armdrücken. Verlierer: {4}.'],
  ['d', '{p} gegen {p2}: Abwechselnd Champions-League-Sieger nennen. Wer stockt: {3}.'],
  ['d', '{p} gegen {p2}: Daumencatchen. Verlierer: {3}.'],
  ['d', '{p} gegen {p2}: Wer kennt den Geburtstag des anderen? Wer falsch liegt: {3}.'],
  ['d', '{p} gegen {p2}: Längster Rülpser. Die Runde entscheidet. Verlierer: {3}.'],
  ['d', '{p} gegen {p2}: Wer hält länger die Luft an? Verlierer: {3}.'],
  ['d', '{p} gegen {p2}: Liegestütz-Duell. Wer zuerst aufgibt: {4}.'],
  ['d', '{p} gegen {p2}: Wer hat mehr Instagram-Follower? Der mit weniger: {3}.'],
  ['d', '{p} gegen {p2}: Wer hat zuletzt eine Frau geküsst? Der andere: {3}.'],
  ['d', '{p} gegen {p2}: Abwechselnd Biermarken nennen. Wer stockt: {3}.'],
  ['d', '{p} gegen {p2}: Wer zuletzt geduscht hat, gewinnt. Der andere: {3}.'],

  ['s', '{p}, einen Shot. Keine Diskussion.'],
  ['s', 'Gruppen-Shot! Alle trinken einen Shot. Jetzt.'],
  ['s', '{p} und {p2}: Ihr trinkt zusammen einen Shot, Arme verschränkt.'],
  ['s', '{p}, du bestimmst: Entweder du trinkst einen Shot, oder alle anderen trinken {2}.'],
  ['s', 'Der, der zuletzt aufs Klo war, trinkt einen Shot.'],
  ['s', '{p}, Shot oder Wahrheit: Die Runde stellt dir eine Frage. Antworte ehrlich oder trink einen Shot.'],
  ['s', 'Wer heute den teuersten Schnaps mitgebracht hat, darf ihn mit {p} teilen: Shot für euch beide.'],

  ['v', 'Ab jetzt darf niemand mehr „trinken“ sagen. Wer es sagt: {2}.', 'Ihr dürft wieder „trinken“ sagen.'],
  ['v', '{p} ist Fragenmeister. Wer ihm eine Frage beantwortet, trinkt {2}.', '{p} ist kein Fragenmeister mehr.'],
  ['v', 'Keine Vornamen mehr! Wer jemanden beim Namen nennt: {2}.', 'Vornamen sind wieder erlaubt.'],
  ['v', 'Nur noch mit links trinken. Wer mit rechts trinkt: {2}.', 'Ihr dürft wieder mit rechts trinken.'],
  ['v', '{p} und {p2} sind Trinkpartner. Trinkt einer, trinkt der andere mit.', '{p} und {p2} sind keine Trinkpartner mehr.'],
  ['v', 'Wer flucht, trinkt {1}.', 'Ihr dürft wieder fluchen.'],
  ['v', '{p} ist Daumenmeister. Legt er den Daumen auf den Tisch, machen alle nach. Der Letzte: {3}.', '{p} ist kein Daumenmeister mehr.'],
  ['v', 'Jeder Satz endet mit „Digga“. Wer es vergisst: {1}.', 'Ihr müsst nicht mehr „Digga“ sagen.'],
  ['v', 'Nur noch Englisch! Wer Deutsch redet: {2}.', 'Ihr dürft wieder Deutsch reden.'],
  ['v', '{p} darf nicht mehr lachen. Jedes Lachen: {2}.', '{p} darf wieder lachen.'],
  ['v', 'Handyverbot! Wer aufs Handy schaut (außer fürs Spiel): {2}.', 'Das Handyverbot ist aufgehoben.'],
  ['v', '{p} ist König. Jeder spricht ihn mit „Eure Majestät“ an. Sonst {2}.', '{p} ist nicht mehr König.'],
  ['v', 'Vor jedem Schluck sagt man „Prost {p}“. Wer es vergisst, trinkt nochmal {1}.', 'Ihr müsst nicht mehr „Prost {p}“ sagen.'],
  ['v', 'Wer aufs Klo geht, trinkt vorher {2}.', 'Klo ist wieder gratis.'],
  ['v', '{p} muss bei jedem Schluck aufstehen. Vergisst er es: {2}.', '{p} darf beim Trinken wieder sitzen bleiben.'],
  ['v', 'Wer zu {p} „du“ sagt, trinkt {1}. Er wird gesiezt.', '{p} darf wieder geduzt werden.'],
  ['v', 'Gläser nur noch mit dem kleinen Finger abgespreizt halten. Wer es vergisst: {1}.', 'Der kleine Finger hat Feierabend.'],
];

/* ---------- Ich hab noch nie ---------- */
const NIE = [
  'beim Saufen gekotzt', 'einen kompletten Filmriss gehabt', 'mit einer Ex wieder was angefangen', 'nackt gebadet',
  'eine Frau geküsst, deren Namen ich nicht wusste', 'Sex im Auto gehabt', 'einen One-Night-Stand gehabt',
  'ein Nacktbild verschickt', 'ein Nacktbild bekommen', 'mich mit einem Tinder-Match getroffen',
  'beim Wildpinkeln erwischt worden', 'Hausverbot in einem Club bekommen', 'was mit der Ex eines Kumpels gehabt',
  'beim Sex erwischt worden', 'Sex an einem öffentlichen Ort gehabt', 'einen Dreier gehabt',
  'an einem Abend mit zwei Frauen rumgemacht', 'eine Frau geghostet', 'mich in eine Lehrerin verknallt',
  'die Mutter eines Kumpels heiß gefunden', 'bei meinem Bodycount gelogen', 'mich wegen Kater krankgemeldet',
  'im Club Stress mit Türstehern gehabt', 'im Schwimmbad ins Becken gepinkelt', 'wegen einer Frau geweint',
  'besoffen meine Mutter angerufen', 'nachts besoffen der Ex geschrieben', 'ein Tattoo bereut',
  'beim Sex eingeschlafen', 'mehr als 100 € beim Wetten verloren', 'auf Malle gefeiert',
  'eine Nacht im Krankenhaus wegen Alkohol verbracht', 'mit Klamotten in einen Pool gesprungen', 'ein Fake-Profil gehabt',
  'heimlich die Nachrichten von jemand anderem gelesen', 'mit der Schwester eines Kumpels rumgemacht',
  'per WhatsApp Schluss gemacht', 'per Nachricht verlassen worden', '„heute trink ich nichts“ gesagt und war am Ende voll',
  'im Suff mein Handy verloren', 'im Zug eingepennt und an der Endstation aufgewacht', 'mit Essen in der Hand eingeschlafen',
  'in einer fremden Wohnung aufgewacht und nicht gewusst, wo ich bin', 'ohne Hose aufgewacht und nicht gewusst, warum',
  'mich mit einer Lüge aus einem Date gerettet', 'eine Frau angesprochen und es komplett verkackt',
  'im Gym für eine Frau extra Gewicht draufgepackt', 'ein Oben-ohne-Selfie gepostet', 'ein Sexvideo gedreht',
  'beim Selbstbefriedigen erwischt worden', 'eine Klasse wiederholt', 'bei einer Prüfung gespickt', 'was geklaut',
  'über 24 Stunden am Stück durchgefeiert', 'eine Frau aus dem Club mit nach Hause genommen', 'einen Kumpel nach Hause getragen',
  'mich geprügelt', 'was mit einer Frau gehabt, die über 10 Jahre älter war', 'mit einer Lehrerin geflirtet',
  'einen Lapdance bekommen', 'einen Stripclub von innen gesehen', 'Sex im Bett meiner Eltern gehabt',
  'im Urlaub was mit einer Frau gehabt', 'eine Frau auf Englisch angebaggert, weil sie keine Deutsche war',
  'in ein Glas gerülpst und es dann getrunken', 'im Stehen eingeschlafen', 'einen Polizisten angelogen',
  'heimlich das Handy meiner Freundin durchsucht', 'eine Freundin betrogen', 'rumgemacht und es am nächsten Tag bereut',
  'einen Korb bekommen und es danach nochmal versucht', 'meine Nachbarn mit Sexgeräuschen wach gehalten',
  'Kondome gekauft und mich dabei geschämt', 'mich auf einer Hochzeit danebenbenommen', 'auf einer Party eingeschlafen und angemalt worden',
  'eine Frau aus der Uni oder Arbeit geküsst', 'Pornos auf dem Handy eines anderen geschaut', 'einen Joint geraucht',
  'mehr als zehn Shots an einem Abend getrunken', 'Bier zum Frühstück getrunken', 'Sangria aus einem Eimer getrunken',
  'einen Bierbong exen müssen', 'meine Unterwäsche zwei Tage hintereinander getragen', 'mich unter falschem Namen vorgestellt',
  'auf Instagram eine Frau angeschrieben, die ich nicht kenne', 'mich auf OnlyFans angemeldet', 'für Sex gelogen',
  'einen Kumpel vor einer Frau blamiert', 'mir die Augenbrauen gezupft', 'Make-up getragen', 'auf der Toilette im Club rumgemacht',
  'meinen Kumpel für eine Frau sitzen lassen', 'im Taxi gekotzt', 'mit einer Frau geschlafen, ohne ihren Nachnamen zu kennen',
  'mich in die Freundin eines Kumpels verliebt', 'eine Frau zum Lachen gebracht, nur damit sie mich küsst',
  'den Namen einer anderen Frau im Bett gesagt', 'einen Liebesbrief geschrieben', 'bei „Titanic“ geweint',
  'etwas gegessen, das auf den Boden gefallen ist, weil keiner hingeschaut hat', 'vor einer Frau gefurzt und so getan, als wäre ich es nicht',
  'nackt vor einem Fenster gestanden, ohne Vorhang', 'Viagra genommen', 'Sex länger als eine Stunde am Stück gehabt',
  'mit einer Frau geschlafen, die einen Freund hatte', 'nach dem Sex abgehauen, bevor sie wach war',
];

/* ---------- Wer würde eher ---------- */
const WWE = [
  'heute als Erster kotzen', 'heute noch eine Frau klarmachen', 'im Knast landen', 'als Erster heiraten', 'als Letzter Single bleiben',
  'wieder mit seiner Ex zusammenkommen', 'für 100 € nackt durch die Straße rennen', 'einen OnlyFans-Account starten',
  'Millionär werden', 'mit 30 pleite sein', 'im Club auf der Bank einpennen', 'bei einer Schlägerei als Erster wegrennen',
  'heute sein Handy verlieren', 'die Freundin eines Kumpels anbaggern', 'in der Ausnüchterungszelle aufwachen',
  'bei einer Datingshow mitmachen', 'einen Dreier organisieren', 'heute Nacht der Ex schreiben', 'um 5 Uhr morgens einen Döner bestellen',
  'auf Malle hängen bleiben und nie zurückkommen', 'wegen Kater blaumachen', 'besoffen vergessen, wo er wohnt',
  'von Mama von der Party abgeholt werden', 'mit einem Sangria-Eimer im Arm einschlafen', 'zum Bodybuilder werden',
  'eine Sugar Mommy haben', 'als Erster Vater werden', 'als Erster eine Glatze haben', 'eine Tinder-Bekanntschaft heiraten',
  'sich den Namen seiner Freundin tätowieren lassen', 'sich im Urlaub besoffen ein Tattoo stechen lassen', 'aus dem Stadion fliegen',
  'eine Party wegen einer Frau früh verlassen', 'sich in die Schwester eines Kumpels verlieben', 'als Trauzeuge die Rede verkacken',
  'in der Kneipe die ganze Runde ausgeben', 'Influencer werden', 'beim ersten Mal „Ich liebe dich“ sagen',
  'den DJ anpöbeln', 'in einem fremden Bett aufwachen', 'heimlich die Ex auf Instagram stalken', 'wegen Saufen den Job verlieren',
  'heute als Erster einschlafen', 'mit einer 40-Jährigen was anfangen', 'einen Porno drehen', 'beim Sex erwischt werden',
  'einen Kumpel für eine Frau sitzen lassen', 'im Club die Brieftasche verlieren', 'bei einer Polizeikontrolle frech werden',
  'nackt auf dem Balkon eingesperrt werden', 'seine Freundin betrügen', 'eine Frau mit einem schlechten Spruch anmachen',
  'nach dem Sex abhauen, bevor sie wach ist', 'auf der Hochzeit eines Kumpels mit der Brautjungfer verschwinden',
  'heute noch eine Schlägerei anfangen', 'mit über 30 noch bei Mama wohnen', 'eine Stripperin heiraten',
  'sich in eine Kellnerin verlieben', 'sich besoffen ein Auto online kaufen', 'Geld für Bilder auf OnlyFans ausgeben',
  'zum Spaß einen Heiratsantrag machen', 'beim Flirten über seine Ex reden', 'ein Date in die Pommesbude ausführen',
  'ein Selfie mit der Polizei machen', 'auf einer Hochzeit eine Rede halten, die keiner hören will', 'im Urlaub einen Sonnenbrand am Hintern kriegen',
  'die Nacht in der Notaufnahme verbringen', 'mit einem Promi rummachen', 'eine Bar eröffnen', 'auswandern',
  'die meisten Kinder haben', 'als Erster einen Herzinfarkt kriegen', 'vor einer Frau ohnmächtig werden',
  'als Erster sein Glas umkippen', 'beim Vortrinken mehr reden als trinken', 'sich heute als DJ aufspielen',
  'im Taxi kotzen', 'den Taxifahrer zum Kumpel machen', 'sich beim Tanzen verletzen', 'am nächsten Tag von nichts mehr wissen',
  'beim Flaschendrehen schummeln', 'heimlich einen Liebesroman lesen', 'Fotos von Füßen verkaufen',
  'eine Frau abschleppen und danach vergessen, wie sie heißt', 'sich mit dem Türsteher anfreunden', 'in einer Boyband singen',
];

/* ---------- Wahrheit oder Pflicht ---------- */
const WAHRHEIT = [
  'Wie viele Frauen hast du schon geküsst?', 'Wie hoch ist dein Bodycount? Ehrlich.', 'Was war dein peinlichster Moment im Bett?',
  'Was war dein schlimmster Filmriss? Was weißt du noch?', 'Welcher Frau hast du zuletzt geschrieben und was?',
  'Hast du jemanden hier schon mal angelogen? Wobei?', 'Was ist deine geheimste Fantasie?', 'Was war der schlechteste Sex deines Lebens?',
  'Wen aus deinen Insta-Follows würdest du sofort daten?', 'Wie lang war deine längste Durststrecke?', 'Was ist das Peinlichste in deinem Browserverlauf?',
  'Wer hier nervt dich manchmal am meisten und warum?', 'Hast du schon mal wegen einer Frau geweint? Wann?', 'Was hältst du ehrlich von der Ex von {p}?',
  'Was ist das Verrückteste, das du nüchtern gemacht hast?', 'Was ist das Verrückteste, das du besoffen gemacht hast?',
  'Auf welche Frau im Bekanntenkreis stehst du heimlich?', 'Hast du schon mal jemanden betrogen?', 'Wann hattest du zuletzt Sex?',
  'Was war das Erste, was du heute Morgen gemacht hast? Ehrlich.', 'Wer hier hätte bei Frauen die besten Chancen und warum nicht du?',
  'Welche Lüge erzählst du am häufigsten?', 'Was war dein schlimmster Korb?', 'Hattest du schon mal was mit jemandem, den {p} kennt?',
  'Was ist das Teuerste, das du für eine Frau ausgegeben hast?', 'Was ist dein größter Turn-on?', 'Was ist dein größter Turn-off?',
  'Welchen Kumpel hier würdest du als Letzten anrufen, wenn du Hilfe brauchst?', 'Wovor hast du richtig Angst?',
  'Wann hast du das letzte Mal geweint?', 'Welche App würdest du nie jemandem zeigen?', 'Was war dein peinlichster Spitzname?',
  'Welche Frau aus der Schule hättest du gern gehabt?', 'Welchen Song hörst du heimlich und schämst dich dafür?',
  'Hast du schon mal ein Nacktbild von jemandem weitergeschickt?', 'Was ist dein schlimmster Anmachspruch, den du benutzt hast?',
  'Hast du schon mal eine Frau angelogen, um sie ins Bett zu kriegen? Wie?', 'Was denkst du ehrlich über {p}?',
  'Was ist das Ekligste, das du je gegessen hast?', 'Was würdest du ändern, wenn du einen Tag eine Frau wärst?',
  'Mit welcher Promi-Frau würdest du sofort eine Nacht verbringen?', 'Was ist das Dümmste, das du je für Likes gemacht hast?',
  'Welches Geheimnis hast du über jemanden hier?', 'Was war dein schlechtestes Date?', 'Hast du einer Frau schon mal gesagt, es war geil, obwohl es schlecht war?',
  'Was ist das Längste, das du ohne Duschen ausgehalten hast?', 'Was war dein erster Kuss und wie schlimm war er?',
  'Wenn du einen hier ins Bett lassen müsstest, wen?', 'Wann hast du das letzte Mal gelogen und bei wem?', 'Was bereust du am meisten?',
];
const PFLICHT = [
  'Schick deiner Ex „Ich vermiss dich“. Ohne Auflösung.', 'Lass {p} eine Nachricht an deinen letzten Chat schreiben und abschicken.',
  'Mach 20 Liegestütze.', 'Exe dein Glas.', 'Tanz 30 Sekunden so sexy, wie du kannst.', 'Halte 1 Minute die Planke.',
  'Trink einen Schluck von dem Mix, den {p} dir aus allem auf dem Tisch zusammenmischt.', 'Poste eine Story: „Wer kommt heute noch mit raus?“',
  'Schreib deiner Mutter „Ich hab dich lieb“.', 'Iss einen Teelöffel Senf, Ketchup oder was gerade da ist.', 'Sing einen Refrain komplett und laut.',
  'Die Runde schreibt deine Insta-Bio für 24 Stunden um.', 'Ruf die fünfte Person in deinen Kontakten an und sing „Happy Birthday“.',
  'Gib {p} einen 15-Sekunden-Lapdance.', 'Zieh dein T-Shirt bis zum Spielende verkehrt herum an.', 'Trink deinen nächsten Schluck aus dem Glas von {p}.',
  'Sag eine Minute lang zu allem „Ja, Daddy“.', 'Lass {p} 30 Sekunden durch deine Galerie scrollen.', 'Like die drei ältesten Bilder deines Crushs auf Instagram.',
  'Mach eine Sprachnachricht an die letzte Frau in deinem Chat: Stöhn 5 Sekunden. Oder schick ein Herz-Emoji ohne Kontext.',
  'Lass dich von {p} mit Edding auf dem Arm bemalen.', 'Rede bis zu deiner nächsten Runde wie ein Pirat.', 'Lass {p} dir einen Spitznamen geben, der den Rest des Abends gilt.',
  'Zeig deinen besten Strip, bis zum T-Shirt.', 'Imitiere eine Frau, die dich anmacht.', 'Ruf einen Kumpel, der nicht hier ist, an und sag ihm, dass du ihn liebst.',
  'Trink einen Schluck Wasser mit Salz.', 'Mach 10 Kniebeugen mit {p} auf dem Rücken. Oder trink stattdessen einen Shot.', 'Exe ein halbes Bier ohne abzusetzen.',
  'Mach dein bestes Orgasmus-Geräusch.', 'Zieh die Socken aus und lass {p} daran riechen. Wer kotzt, trinkt.', 'Erzähl einen Witz. Lacht keiner: noch eine Pflicht.',
  'Schreib einer Frau „Bist du heute Abend unterwegs?“', 'Gib jedem Mitspieler ein ernstes Kompliment.', 'Mach ein Selfie mit Doppelkinn und schick es in eure Gruppe.',
  'Halte deine Hand 30 Sekunden in Eiswasser oder auf Eiswürfel.', 'Leck dir den Ellbogen. Wer es nicht schafft, trinkt {2}.',
  'Lass {p} deine nächste Insta-Story aussuchen und posten.', 'Mach 30 Sekunden den Hampelmann und sing dabei.', 'Trink {4} ohne Hände.',
  'Lass dich von {p} massieren, 20 Sekunden, und bedank dich überschwänglich.', 'Schreib deinem Chef oder Lehrer „Ich bin so stolz auf uns“.',
  'Erzähl, wie dein letzter Sex lief. Mit Details.', 'Führ ein Gespräch mit {p}, als wärt ihr ein altes Ehepaar.',
  'Zeig das letzte Foto, das du gelöscht hast. Falls noch im Papierkorb.', 'Geh zum Fenster und ruf „Ich bin Single!“ raus.',
  'Wähle einen Mitspieler, der einen Shot mit dir trinkt.', 'Lass {p} einen Satz sagen, den du zu deiner Mutter am Telefon sagen musst.',
  'Lass dir einen Schnurrbart aufmalen. Bleibt bis zum Ende.',
];

/* ---------- Bombe: Kategorien ---------- */
const BOMBE = [
  'Biermarken', 'Automarken', 'Bundesliga-Vereine', 'Fußballer', 'Rapper', 'Sexstellungen', 'Länder in Europa', 'Hauptstädte',
  'Schnapssorten', 'Cocktails', 'Ballermann-Hits', 'Dinge im Kühlschrank', 'Ausreden fürs Zuspätkommen', 'Fast-Food-Ketten',
  'Superhelden', 'Pokémon', 'Disney-Filme', 'Supermärkte', 'Kosewörter', 'Wörter, die auf -ung enden', 'Tiere mit vier Beinen',
  'Dinge, die man im Club verliert', 'Schimpfwörter', 'Tattoo-Motive', 'Sportarten', 'Musikinstrumente', 'Klamottenmarken',
  'Videospiele', 'Dinge, die man im Bett sagt', 'Gründe für einen Kater', 'Städte in Deutschland', 'Partyorte auf Malle',
  'Körperteile', 'Gemüsesorten', 'Obstsorten', 'Schauspieler', 'Serien', 'Netflix-Serien', 'Formel-1-Fahrer', 'Uhrenmarken',
  'Handymarken', 'Biersorten (Pils, Weizen …)', 'Sachen, die rot sind', 'Dinge im Badezimmer', 'Berufe', 'Jungennamen mit M',
  'Mädchennamen mit S', 'Wörter mit „Sch“', 'Pizzasorten', 'Saucen', 'Süßigkeiten', 'Länder in Afrika', 'Flüsse',
  'Dinge, die man im Urlaub einpackt', 'Ausreden für die Freundin', 'Promis mit Skandal', 'Comedians', 'Schlagerstars',
  'Dinge, die vibrieren', 'Verhütungsmittel', 'Anmachsprüche', 'Werkzeuge', 'Waffen in Filmen', 'Champions-League-Sieger',
  'Nationalmannschaften', 'Wörter, die mit X anfangen', 'Haarfarben und Frisuren', 'Dinge, die man nach dem Feiern isst',
  'Social-Media-Apps', 'Tanzstile', 'Möbel', 'Sportwagen', 'Energy-Drinks', 'YouTuber', 'Wörter, die sich auf „Bier“ reimen',
  'Dinge, die man im Club sagt', 'Sexy Berufe', 'Bundesländer', 'Inseln', 'Marken für Turnschuhe', 'Dinge, die klebrig sind',
];

/* ---------- Spion: Begriffe ---------- */
const SPION = [
  'Bierpong', 'Ballermann', 'Döner', 'Freibad', 'Tinder', 'Kondom', 'Stripclub', 'Polizeikontrolle', 'Fitnessstudio', 'Oktoberfest',
  'Kater', 'McDonald’s um 4 Uhr', 'Schützenfest', 'Karneval', 'Tattoo-Studio', 'Mallorca', 'Flughafen', 'Hochzeit', 'Casino', 'Sauna',
  'Kneipe', 'Fußballstadion', 'Uni-Party', 'Fahrschule', 'Grillabend', 'Zeltlager', 'Shisha-Bar', 'Festival', 'Tankstelle', 'Taxi',
  'Club-Toilette', 'Junggesellenabschied', 'Handschellen', 'Sangria-Eimer', 'Jägermeister', 'Bierkasten', 'Ex-Freundin', 'Schwiegermutter',
  'FIFA-Abend', 'Champions-League-Finale', 'Netflix and Chill', 'Pizza-Lieferdienst', 'Wasserbett', 'Whirlpool', 'Kreuzfahrt', 'Kirmes',
  'Autoscooter', 'Achterbahn', 'Feuerwehr', 'Gefängnis', 'Strand', 'Sonnencreme', 'Protein-Shake', 'Bodybuilding-Wettkampf', 'Lapdance',
  'Erstes Date', 'One-Night-Stand', 'Walk of Shame', 'Morgenlatte', 'Dreier', 'Swingerclub', 'Sexshop', 'Pornodreh', 'Krankenhaus',
  'Notaufnahme', 'Hausparty', 'Afterhour', 'Türsteher', 'VIP-Bereich', 'Barkeeper', 'Schnapsleiche', 'Kotztüte', 'Wodka-Energy',
  'Weihnachtsmarkt', 'Glühwein', 'Abi-Ball', 'Klassenfahrt', 'Bundeswehr', 'Baustelle', 'Kebab-Haus', 'Spielhalle', 'Wettbüro',
  'Bowling', 'Karaoke', 'Paintball', 'Kart-Bahn', 'Skiurlaub', 'Après-Ski', 'Freizeitpark', 'Zoo', 'Dönerspieß', 'Trampolinhalle',
];

/* ---------- Paranoia: geheime Fragen, Antwort ist immer ein Name aus der Runde ---------- */
const PARANOIA = [
  'Wer hier hat den kleinsten?', 'Mit wessen Mutter würdest du am ehesten was anfangen?', 'Wer hier ist am schlechtesten im Bett?',
  'Wer von uns wird als Erster Vater?', 'Wen hier würdest du als Frau daten?', 'Wer hier ist heimlich verliebt?',
  'Wer hier hat den schlimmsten Körpergeruch?', 'Wer ist der größte Lügner der Runde?', 'Wer hier würde für Geld mit einem Mann schlafen?',
  'Wer hier hat die heißeste Schwester?', 'Wem würdest du nie deine Freundin vorstellen?', 'Wer von uns hat die meisten Frauen gehabt?',
  'Wer hier ist am geizigsten?', 'Wer von uns landet als Erster im Knast?', 'Wer hier hat am meisten Pornos geschaut?',
  'Wem würdest du am wenigsten ein Geheimnis anvertrauen?', 'Wer hier kommt im Bett am schnellsten?', 'Wer ist der schlechteste Autofahrer?',
  'Wer von uns ist am ehesten bisexuell?', 'Wer hier hat den peinlichsten Musikgeschmack?', 'Mit wem hier würdest du am ehesten in eine Schlägerei gehen?',
  'Wer hier sieht nackt am besten aus?', 'Wessen Ex war die heißeste?', 'Wer hier wurde am häufigsten betrogen?',
  'Wer hier würde seine Freundin am ehesten betrügen?', 'Wer ist der nervigste Betrunkene?', 'Wer hier würde heute Nacht am ehesten mit einer Hässlichen heimgehen?',
  'Wen würdest du als Ersten aus der Gruppe werfen?', 'Wer hier hat die meisten Geheimnisse?', 'Wer von uns ist am ehesten ein Muttersöhnchen?',
  'Wer hier ist am meisten auf Tinder unterwegs?', 'Wer hier hat am wenigsten Erfahrung mit Frauen?', 'Wem würdest du am ehesten eine reinhauen?',
  'Wer hier hat den hässlichsten Penis? Geschätzt.', 'Wer würde als Erster nackt für Geld tanzen?', 'Wer hier ist am meisten Simp?',
  'Wer hier hat schon mal eine Hässliche gehabt und es verheimlicht?', 'Wen würdest du mit auf eine einsame Insel nehmen?',
  'Wer hier ist am ehesten noch Jungfrau im Kopf?', 'Wer hier würde am ehesten bei einer Datingshow mitmachen?', 'Wessen Mutter ist am heißesten?',
  'Wer hier hat die schlechteste Frisur?', 'Wer von uns hat das peinlichste Insta?', 'Wer hier hat am ehesten schon mal einen Mann geküsst?',
  'Wer hier trinkt am wenigsten und tut nur so?', 'Wer ist das größte Großmaul der Runde?', 'Wer hier wird mit 40 am fettesten sein?',
  'Wen hier findest du heimlich am attraktivsten?', 'Wer hier würde für 1000 € seine Ex zurücknehmen?', 'Wer hier hat am meisten Angst vor Frauen?',
  'Wer hier labert am meisten Scheiße über andere?', 'Wem hier würdest du am wenigsten Geld leihen?', 'Wer hier hat den schlechtesten Kleidungsstil?',
  'Wer würde am ehesten auf OnlyFans Geld ausgeben?', 'Wer hier wäre der schlechteste Vater?', 'Wer hier würde am ehesten seine Freundin teilen?',
  'Wen würdest du als Trauzeugen nehmen?', 'Wer hier ist am ehesten heimlich in eine von unseren Ex verliebt?', 'Wer hier stinkt nach dem Feiern am meisten?',
  'Mit wem hier würdest du dir ein Bett teilen, wenn du müsstest?',
];

/* ---------- Erweiterung v1.6 ---------- */
VORGLUEHEN.push(
  ['a', '{p}, trink, bis {p2} „Stopp“ sagt – höchstens 5 Sekunden.'],
  ['a', '{p}, zeig der Runde deinen letzten Chat mit deiner Mutter. Oder {4}.'],
  ['a', '{p}, wähle zwei Leute, die heute Abend Trinkpartner sind. Du selbst trinkst {2} zur Feier.'],
  ['a', '{p}, sag in 5 Sekunden drei Sachen, die du an {p2} hasst. Schaffst du es nicht: {3}.'],
  ['a', '{p}, mach eine Sprachnachricht in eure Gruppe: „Ich bin heute der Fahrer.“ Oder {4}.'],
  ['a', '{p}, nenn die Namen deiner letzten drei Küsse. Pro fehlendem Namen: {2}.'],
  ['a', '{p}, erzähl in 30 Sekunden deine beste Sauf-Story. Wenn keiner lacht: {3}.'],
  ['a', '{p}, tausch für eine Runde den Platz mit {p2}. Beide trinken {1} zum Abschied.'],
  ['a', '{p}, sag ein Wort. {p2} muss sofort ein Lied mit diesem Wort singen. Schafft er es nicht: {3}.'],
  ['a', '{p}, rate die Größe von {p2} in Zentimetern. Mehr als 3 cm daneben: {3}.'],
  ['a', '{p}, wie viel Geld hast du letztes Wochenende verballert? Pro 20 € ein Schluck, mindestens {2}.'],
  ['a', '{p}, poste ein Selfie mit der Runde in deine Story. Oder {5}.'],
  ['a', '{p}, wer hier hat die schönsten Augen? Sag es ihm ins Gesicht. Lacht einer: {2} für beide.'],
  ['a', '{p}, sag ein Geheimnis über {p2}. Stimmt er zu, dass es peinlich ist: er trinkt {3}. Sonst du.'],
  ['a', '{p}, imitier deinen Vater, wenn er sauer ist. Die Runde bewertet. Unter 6: {3}.'],
  ['a', '{p}, nenn 5 Frauen, mit denen du geschrieben hast. Pro Lücke: {1}.'],
  ['a', '{p}, trink {3}. Aber nur durch einen Strohhalm oder ohne Hände.'],
  ['a', '{p}, du bist bis zu deiner nächsten Karte Kellner. Jeder darf dich einmal schicken. Wer nichts will: {1} für ihn.'],
  ['a', '{p}, rück bis zur nächsten Karte keinen Zentimeter von {p2} weg. Wer sich entfernt: {3}.'],
  ['a', '{p}, sag, was du an deinem Körper am meisten magst. Die Runde widerspricht? {3}.'],
  ['g', 'Wer heute schon geduscht hat: {1}. Wer nicht: {4}. Ehrlich sein!'],
  ['g', 'Alle, die schon mal in einer Beziehung fremdgegangen sind: {3}.'],
  ['g', 'Wer jemanden aus der Runde schon mal nackt gesehen hat: {2}.'],
  ['g', 'Wer gerade ein Getränk unter 5 % hat: {4}. Kinderkram.'],
  ['g', 'Wer zuletzt einen Schluck getrunken hat, trinkt gleich nochmal {2}.'],
  ['g', 'Alle, die schon mal einen Dreier wollten: {2}. Wer es geschafft hat: {4}.'],
  ['g', 'Alle mit Freundin: {3}. Ihr müsst euch heute noch rechtfertigen.'],
  ['g', 'Auf drei zeigen alle auf den, der heute die schlimmste Frau abschleppt. Wer die meisten Finger hat: {4}.'],
  ['g', 'Auf drei zeigen alle auf den, der am meisten Scheiße gebaut hat dieses Jahr. Meiste Finger: {3}.'],
  ['g', 'Kategorie: Dinge, die man nicht beim ersten Date sagen sollte. {p} beginnt. Wer stockt: {3}.'],
  ['g', 'Kategorie: Gründe, warum deine Ex Schluss gemacht hat. {p} beginnt. Wer stockt: {3}.'],
  ['g', 'Kategorie: Ballermann-Hits. {p} beginnt. Wer stockt: {3}.'],
  ['g', 'Wer das kleinste Handy hat, trinkt {2}. Kompensation.'],
  ['g', 'Alle, die schon mal in der Öffentlichkeit gekotzt haben: {2}. Danach Prost!'],
  ['g', 'Reihum zählen bis 21. Bei 7 und Vielfachen von 7 „Bumm“ sagen. Wer patzt: {3}.'],
  ['d', '{p} gegen {p2}: Wer kann länger auf einem Bein stehen, Augen zu? Verlierer: {3}.'],
  ['d', '{p} gegen {p2}: Rap-Battle, 4 Zeilen jeder. Die Runde entscheidet. Verlierer: {4}.'],
  ['d', '{p} gegen {p2}: Wer zuerst ein Bild von seiner Ex findet. Der Langsamere: {3}.'],
  ['d', '{p} gegen {p2}: Wer kennt mehr Pornodarstellerinnen? Abwechselnd nennen. Wer stockt: {3}.'],
  ['d', '{p} gegen {p2}: Exen auf Zeit. Wer länger braucht: {2} extra.'],
  ['d', '{p} gegen {p2}: Kniebeugen-Duell. Wer zuerst aufhört: {4}.'],
  ['s', '{p} und {p2}: Ihr stoßt an und trinkt jeder einen Shot. Blickkontakt halten!'],
  ['s', 'Der mit dem leersten Glas trinkt einen Shot. Der mit dem vollsten auch.'],
  ['s', '{p}, wähle: Einen Shot – oder dein Glas exen.'],
  ['v', '{p} ist DJ. Jeder, der ein Lied skippt oder meckert, trinkt {2}.', '{p} ist kein DJ mehr.'],
  ['v', 'Keiner darf auf sein Handy schauen. Wer erwischt wird: {3}.', 'Handys sind wieder erlaubt.'],
  ['v', 'Wer „ja“ oder „nein“ sagt, trinkt {1}.', '„Ja“ und „Nein“ sind wieder erlaubt.'],
  ['v', '{p} ist Fotograf: Wer auf seinem Foto blinzelt oder nicht grinst, trinkt {2}.', '{p} hat Feierabend als Fotograf.'],
  ['v', 'Wer lacht, trinkt {1}. Ernsthaftigkeit, Jungs.', 'Ihr dürft wieder lachen.'],
);
NIE.push(
  'eine Freundin eines Kumpels angebaggert', 'mit zwei Schwestern was gehabt', 'Sex auf einer Party in einem fremden Zimmer gehabt', 'ein Kondom kaufen lassen, weil ich mich geschämt habe',
  'im Club eine Frau angetanzt, die einen Freund dabeihatte', 'meinen Namen beim Sex rufen lassen', 'eine Frau angelogen, dass ich Single bin',
  'einen Kumpel angelogen, wo ich die Nacht war', 'nach einem Date nicht mehr geantwortet', 'Sex im Freien gehabt', 'Sex in einer Umkleide gehabt',
  'im Urlaub was mit einer Kellnerin angefangen', 'mich aus einem Fenster geschlichen', 'die Polizei vor der Tür gehabt wegen Lärm',
  'auf einer Party etwas kaputt gemacht und es verschwiegen', 'Nachrichten von einer Frau einem Kumpel vorgelesen', 'Screenshots von Chats rumgeschickt',
  'besoffen im falschen Haus geklingelt', 'einen Kater mit noch mehr Alkohol bekämpft', 'Bier aus einem Schuh getrunken', 'Schnaps direkt aus der Flasche getrunken',
  'mir Bilder von meiner Ex angeschaut, während ich vergeben war', 'heimlich einen Kumpel um seine Freundin beneidet', 'einen Kuss ausgeschlagen',
  'mich in eine Frau aus dem Fitnessstudio verknallt', 'auf ein Konzert nur wegen einer Frau gegangen', 'einer Frau Blumen geschenkt',
  'mehr als 3 Dates in einer Woche gehabt', 'Sex gehabt, während jemand im selben Raum geschlafen hat', 'meine Unterhose auf dem Heimweg verloren',
  'einen Knutschfleck verstecken müssen', 'mich nach dem Feiern an nichts erinnert und Fotos gesehen, die mich schockiert haben', 'auf Snapchat etwas verschickt, das ich bereut habe',
  'mit einer Frau geschlafen, die ich auf Insta angeschrieben habe', 'am Strand rumgemacht', 'in einer Sauna eine Erektion gehabt',
  'mir eine Frau schöngetrunken', 'beim Flaschendrehen mit einem Mann geknutscht', 'meinem besten Kumpel eine reingehauen', 'einen Kumpel verpetzt',
  'eine Nacht ohne Schlaf durchgefeiert und dann gearbeitet', 'Pornos mit Kumpels zusammen geschaut', 'eine Ex auf einer Party wiedergetroffen und rumgemacht',
  'etwas Peinliches im Schlaf gesagt', 'mich als Single ausgegeben, obwohl ich vergeben war', 'einen Lapdance gegeben',
);
WWE.push(
  'mit der Ex eines Kumpels schlafen', 'beim Junggesellenabschied verhaftet werden', 'einen Kumpel ans Messer liefern, um selbst sauber zu bleiben',
  'heute noch nackt baden gehen', 'heute auf der Tanzfläche das Shirt ausziehen', 'heute noch Hausverbot bekommen', 'bei der Ex vor der Tür stehen',
  'heute als Erster einen Shot verweigern', 'für eine Frau ins Ausland ziehen', 'heimlich Liebesbriefe schreiben', 'als Erster einen Bierbauch haben',
  'sich auf einer Party in der Badewanne schlafen legen', 'für Freibier einen Tag lang ein Kleid tragen', 'in eine Pornoszene einsteigen, wenn sie gut bezahlt',
  'sich mit einem Türsteher prügeln', 'im Stripclub sein ganzes Geld lassen', 'bei Mama anrufen, wenn er Liebeskummer hat', 'den letzten Döner klauen',
  'einer Frau einen Heiratsantrag nach drei Wochen machen', 'betrunken einen Hund adoptieren', 'nackt im Garten aufwachen', 'auf einer Hochzeit die Braut anbaggern',
  'von seiner Freundin das Handy kontrolliert bekommen', 'heimlich Bachelor schauen', 'als Erster aus der Runde einen Porsche fahren', 'eine Kneipenschlägerei schlichten',
  'als Letzter zur Party kommen und als Erster gehen', 'für eine Wette eine Woche nicht duschen', 'die Runde heute mit nach Hause bringen und Mama weckt alle',
  'sich vor einer Frau übergeben', 'heute Nacht mit zwei Frauen nach Hause gehen', 'beim Bierpong nie treffen', 'sich ein Tattoo mit dem Namen der Runde stechen',
  'im Urlaub den Flug verpassen', 'mit einer Lehrerin was anfangen', 'eine Woche lang nur Döner essen', 'auf Malle eine Frau heiraten',
  'den Kater mit einem Konterbier bekämpfen', 'als Erster in der Runde Opa werden', 'wegen Fremdgehen aus der Wohnung fliegen',
);
WAHRHEIT.push(
  'Was ist das Schlimmste, das du je über jemanden hier gedacht hast?', 'Welche Frau aus dem Freundeskreis würdest du sofort daten?', 'Hattest du schon mal Gefühle für die Freundin eines Kumpels?',
  'Was ist das Ekligste, das du im Bett gemacht hast?', 'Welche Lüge hast du deiner Ex erzählt?', 'Wie oft am Tag denkst du an Sex?', 'Wann hast du dich zuletzt richtig geschämt?',
  'Was hast du heimlich gegoogelt, das keiner wissen darf?', 'Hast du schon mal ein Date nur fürs Essen ausgenutzt?', 'Wer hier ist der beste Kumpel und wer der schlechteste?',
  'Welchen Porno-Suchbegriff hast du zuletzt benutzt?', 'Hast du schon mal was mit einer deutlich Älteren gehabt?', 'Was war deine längste Beziehung und warum ging sie kaputt?',
  'Was würdest du machen, wenn du einen Tag unsichtbar wärst?', 'Bist du schon mal beim Lügen erwischt worden? Wobei?', 'Wem hier hast du schon mal etwas geneidet?',
  'Wie viele Nacktbilder hast du auf dem Handy?', 'Was war der dümmste Grund, aus dem du mit jemandem Schluss gemacht hast?', 'Welche Promi-Frau ist dein absoluter Favorit?',
  'Wen würdest du aus deiner Kontaktliste sofort löschen?',
);
PFLICHT.push(
  'Lass die Runde deine nächste Tinder-Nachricht schreiben und schick sie ab.', 'Trink einen Schluck aus jedem Glas am Tisch.', 'Exe dein Glas, während alle „Ausziehen!“ rufen.',
  'Sprich die nächsten 3 Runden nur in der dritten Person über dich.', 'Ruf deinen Vater an und frag ihn, wie man eine Frau rumkriegt.', 'Lass {p} deinen Insta-Account 1 Minute lang benutzen.',
  'Mach eine Sprachnachricht an eine Frau und sing ihr 10 Sekunden ein Liebeslied.', 'Lass dich von {p} mit einem Kuli tätowieren.', 'Zieh ein Kleidungsstück von {p} an, bis du wieder dran bist.',
  'Gib jedem in der Runde einen Spitznamen. Wer sich beschwert, trinkt.', 'Halte einen Eiswürfel im Mund, bis er geschmolzen ist.', 'Mach 30 Sekunden einen Twerk-Versuch.',
  'Erzähl die peinlichste Geschichte über {p}, die du kennst.', 'Lass {p} das nächste Getränk für dich mischen. Ein großer Schluck.', 'Rede 2 Minuten lang wie ein Sportreporter über alles, was passiert.',
  'Schick der fünften Frau in deinem Chat ein Zwinker-Emoji. Ohne Kontext.', 'Halte 45 Sekunden den Wandsitz.', 'Mach einen Heiratsantrag an {p}, auf Knien, mit Rede.',
);
BOMBE.push(
  'Biersorten aus Bayern', 'Schnapssorten mit Frucht', 'Bundesliga-Torhüter', 'Rapper aus Deutschland', 'Dinge, die man im Puff sieht', 'Ausreden fürs Nicht-Mittrinken',
  'Dinge im Kulturbeutel', 'Gründe, warum man Single ist', 'Club-Namen', 'Getränke mit Wodka', 'Fernsehsender', 'Automarken aus Deutschland', 'Sachen, die man am Strand macht',
  'Dinge, die man mit einer Gurke machen kann', 'Wörter, die mit „Bier“ beginnen', 'Kneipenspiele', 'Pornokategorien', 'Spitznamen für Penisse', 'Dinge, die schnell vorbei sind',
  'Dinge, die man nicht seiner Mutter erzählt', 'Länder, in denen man feiern kann', 'Partyorte in Deutschland', 'Fußballspieler mit K', 'Zeichentrickserien', 'Getränke mit Rum',
);

/* ---------- Schätzfragen: [Frage, Lösung als Text] ---------- */
const SCHAETZ = [
  ['Wie hoch ist die Zugspitze?', '2.962 Meter'], ['Wie viele Knochen hat ein erwachsener Mensch?', '206'], ['Wie hoch ist der Eiffelturm?', '330 Meter'],
  ['In welchem Jahr fiel die Berliner Mauer?', '1989'], ['In welchem Jahr landeten Menschen zum ersten Mal auf dem Mond?', '1969'], ['Wie viele Länder sind in der EU?', '27'],
  ['Wie lang ist der Rhein?', 'rund 1.230 Kilometer'], ['Wie hoch ist der Mount Everest?', '8.849 Meter'], ['Wie tief ist der Marianengraben an der tiefsten Stelle?', 'knapp 11.000 Meter'],
  ['Wie alt wurde Elvis Presley?', '42 Jahre'], ['Wie weit ist der Mond im Schnitt von der Erde entfernt?', 'rund 384.400 Kilometer'], ['Wie viele Sekunden hat ein Tag?', '86.400'],
  ['Wie viele Zähne hat ein Erwachsener mit Weisheitszähnen?', '32'], ['Wie viele Mitgliedsstaaten haben die Vereinten Nationen?', '193'], ['Wie lang ist ein Marathon?', '42,195 Kilometer'],
  ['Wie viele Tasten hat ein normales Klavier?', '88'], ['Wie hoch ist der Berliner Fernsehturm?', '368 Meter'], ['In welchem Jahr wurde das deutsche Reinheitsgebot erlassen?', '1516'],
  ['Wie breit ist ein Fußballtor?', '7,32 Meter'], ['Wie hoch ist ein Fußballtor?', '2,44 Meter'], ['In welchem Jahr startete die Fußball-Bundesliga?', '1963'],
  ['Wie viele WM-Titel haben die deutschen Männer?', '4'], ['Wie viele Herzen hat ein Oktopus?', '3'], ['Wie viele Felder hat ein Schachbrett?', '64'],
  ['Wie viele Karten hat ein Skatblatt?', '32'], ['Wie viele Sterne hat die US-Flagge?', '50'], ['Wie viele Tage hat ein Schaltjahr?', '366'],
  ['Wie viele Bundeskanzler hatte die Bundesrepublik – Friedrich Merz mitgezählt?', '10'], ['Wie viele Muskeln hat der Mensch ungefähr?', 'rund 650'],
  ['Wie lange dauert Sex laut einer Studie mit 500 Paaren im Schnitt (reine Penetration)?', 'etwa 5,4 Minuten'], ['Wie lang ist ein erigierter Penis im Schnitt laut einer großen Auswertung mit über 15.000 Männern?', 'etwa 13 Zentimeter'],
  ['Wie viele Kalorien hat ein halber Liter Pils ungefähr?', 'rund 210 kcal'], ['Wie viel Prozent Alkohol hat Jägermeister?', '35 %'], ['Wie viele Flaschen sind in einem normalen Kasten Bier (0,5 l)?', '20'],
  ['Wie viel Liter sind in einer Maß?', '1 Liter'], ['Wie viele Einwohner hat Deutschland ungefähr?', 'rund 84 Millionen'], ['Wie viele Einwohner hat Berlin ungefähr?', 'rund 3,8 Millionen'],
  ['Wie viele Bundesländer hat Deutschland?', '16'], ['Wie viele Beine hat eine Spinne?', '8'], ['Wie groß ist der Durchmesser der Erde?', 'rund 12.742 Kilometer'],
  ['Wie viele Kilometer läuft ein Fußballprofi im Schnitt pro Spiel?', 'etwa 10 bis 12 Kilometer'], ['Wie viele Spieler stehen bei einem Fußballspiel insgesamt auf dem Platz?', '22'],
  ['Wie schnell fliegt ein Passagierjet ungefähr in Reiseflughöhe?', 'rund 900 km/h'], ['Wie viele Haare hat ein Mensch ungefähr auf dem Kopf?', 'rund 100.000'],
  ['Wie viele Liter Blut hat ein erwachsener Mann ungefähr?', 'etwa 5 bis 6 Liter'], ['Wie viele Minuten dauert ein Fußballspiel regulär?', '90'], ['Wie viele Zentimeter hat ein Meter? Nein, ernsthaft: Wie viele Millimeter hat ein Kilometer?', '1.000.000'],
  ['In welchem Jahr wurde Deutschland zuletzt Weltmeister?', '2014'], ['Wie viele Tore fielen beim WM-Halbfinale Brasilien gegen Deutschland 2014 insgesamt?', '8 (1:7)'],
  ['Wie viele Kilometer lang ist die Chinesische Mauer mit allen Abschnitten ungefähr?', 'rund 21.000 Kilometer'], ['Wie viele Zeitzonen hat Russland?', '11'],
];

/* ---------- Wer bin ich? (Stirn-Raten) ---------- */
const STIRN_PROMIS = [
  'Dieter Bohlen', 'Helene Fischer', 'Cristiano Ronaldo', 'Lionel Messi', 'Thomas Müller', 'Manuel Neuer', 'Angela Merkel', 'Olaf Scholz', 'Elon Musk', 'Donald Trump',
  'Taylor Swift', 'Rihanna', 'Kim Kardashian', 'Shakira', 'Capital Bra', 'Apache 207', 'Bushido', 'Sido', 'Heidi Klum', 'Til Schweiger', 'Mickie Krause', 'DJ Ötzi',
  'Jürgen Klopp', 'Boris Becker', 'Michael Schumacher', 'Arnold Schwarzenegger', 'Dwayne „The Rock“ Johnson', 'Brad Pitt', 'Leonardo DiCaprio', 'Harry Potter',
  'SpongeBob', 'Homer Simpson', 'James Bond', 'Batman', 'Spider-Man', 'Darth Vader', 'Shrek', 'Pikachu', 'Super Mario', 'Neymar', 'Zlatan Ibrahimović',
  'Kylian Mbappé', 'Erling Haaland', 'Jamal Musiala', 'MontanaBlack', 'Knossi', 'Barbie', 'Rocky Balboa', 'Tony Montana', 'Walter White', 'Jack Sparrow',
  'Dracula', 'der Weihnachtsmann', 'der Osterhase', 'Hulk', 'Tarzan', 'Bob der Baumeister', 'Biene Maja', 'Gollum', 'Thor', 'Mr. Bean', 'Johnny Depp',
  'Eminem', 'Snoop Dogg', 'Drake', 'Justin Bieber', 'Kanye West', 'Lady Gaga', 'Beyoncé', 'Michael Jackson', 'Freddie Mercury', 'Elvis Presley',
  'Albert Einstein', 'Napoleon', 'Julius Caesar', 'Kleopatra', 'Mahatma Gandhi', 'die Queen', 'Wladimir Putin', 'Barack Obama', 'Mark Zuckerberg', 'Steve Jobs',
];

/* ---------- Vorglühen: Endboss-Karten (ca. alle 20–30 Karten) ---------- */
const ENDBOSS = [
  'Alle exen ihr Glas. Der Letzte trinkt zusätzlich einen Shot.',
  'Shot-Runde für alle! Wer am meisten das Gesicht verzieht, trinkt noch {2}.',
  'Bodycount-Runde: Jeder sagt ehrlich seine Zahl. Der Höchste verteilt {6}, der Niedrigste trinkt {4}.',
  'Jeder erzählt reihum sein peinlichstes Erlebnis mit einer Frau. Die Runde kürt das schlimmste – der verteilt {6}, alle anderen trinken {3}.',
  'Alle stehen auf und trinken {4}. Wer sich als Erster wieder setzt, trinkt nochmal {3}.',
  'Shot, dann Wasserfall! Alle kippen einen Shot, danach Wasserfall – {p} fängt an.',
  'Jeder schreibt einer Frau aus seinen Kontakten „Bist du noch wach?“. Wer sich weigert: Shot. Wer bis zur nächsten Endboss-Karte eine Antwort hat, verteilt {5}.',
  'Armdrück-Turnier: Jeder gegen jeden. Pro verlorenem Duell {2}.',
  'Gruppenfoto in die Story, Bildunterschrift schreibt {p}. Wer nicht mit drauf will: Shot.',
  'Kategorie-Marathon: Biermarken, reihum, ohne Pause. Wer stockt oder wiederholt, trinkt einen Shot.',
  'Jeder trinkt so viele Schlücke, wie er heute schon Getränke hatte – mindestens {3}.',
  'Auf drei zeigen alle auf den größten Lauch der Runde. Wer die meisten Finger hat, exet sein Glas.',
  'Bierkönig: Wer als Erster sein Glas leer hat, ist König und darf bis zur nächsten Endboss-Karte einmal pro Runde {2} verteilen. Der Letzte trinkt {4}.',
  'Ehrlichkeitsrunde: Jeder sagt, wen aus der Runde er heute am wenigsten abfüllen will. Wer am häufigsten genannt wird, trinkt einen Shot.',
  'Alle Handys in die Mitte. Wer in den nächsten 5 Karten zuerst zu seinem Handy greift, trinkt einen Shot.',
];

/* ---------- Große Erweiterung v1.16 ----------
   Ein Eintrag pro Zeile (Begriffe auch mit | getrennt). Doppelte fliegen am Dateiende automatisch raus. */
const zeilen = s => s.split('\n').map(x => x.trim()).filter(Boolean);
const worte = s => s.split(/[|\n]/).map(x => x.trim()).filter(Boolean);
const paare = s => zeilen(s).map(z => z.split('|').map(x => x.trim()));

SPION.push(...worte(`
Bierzelt|Biergarten|Weinprobe|Cocktailbar|Strandbar|Poolparty|Schaumparty|Mottoparty|Silvester|Feuerwerk|WG-Party|Studentenwohnheim|Vatertag|Bollerwagen|Flunkyball
Flaschendrehen|Schlagerparty|Rockkonzert|Techno-Club|DJ-Pult|Tanzfläche|Garderobe|Gästeliste|Happy Hour|Zapfhahn|Bierdeckel|Aschenbecher|Feuerzeug|Katerfrühstück|Aspirin
Imbissbude|Currywurst|Pommes|Burgerladen|Sushi|All-you-can-eat|Eisdiele|Bäckerei|Supermarktkasse|Pfandautomat|Baumarkt|IKEA|Flohmarkt|Einkaufszentrum|Umkleidekabine
Friseur|Barbershop|Zahnarzt|Urologe|Blutspende|Massage|Solarium|Nagelstudio|Schönheits-OP|Wartezimmer|Apotheke|Tierarzt|Altersheim|Friedhof|Beerdigung|Taufe|Standesamt
Flitterwochen|Scheidung|Heiratsantrag|Blind Date|Speed-Dating|Fernbeziehung|Affäre|Eifersucht|Liebesbrief|Knutschfleck|Erster Kuss|Dessous|FKK-Strand|Striptease|Kamasutra
Gleitgel|Vibrator|Viagra|Schwangerschaftstest|Kreißsaal|Babysitter|Kindergeburtstag|Hüpfburg|Spielplatz|Kindergarten|Grundschule|Nachsitzen|Elternabend|Mathearbeit|Spickzettel|Zeugnis
Bibliothek|Hörsaal|Praktikum|Bewerbungsgespräch|Büro|Kaffeeküche|Weihnachtsfeier|Gehaltserhöhung|Kündigung|Homeoffice|Finanzamt|Steuererklärung|Gericht|Anwalt|Banküberfall
Museum|Theater|Kino|Oper|Zirkus|Zaubershow|Comedy-Show|Fernsehstudio|Casting-Show|Escape Room|Minigolf|Golfplatz|Billard|Dart|Pokerabend|Lottogewinn|Schachturnier
Boxkampf|Wrestling|Formel 1|Marathon|Olympische Spiele|Schwimmbad|Zehnmeterturm|Wasserrutsche|Surfkurs|Tauchen|Angeln|Segelboot|Kanutour|U-Boot|Piratenschiff
Camping|Wohnmobil|Lagerfeuer|Wanderung|Berghütte|Klettern|Fallschirmsprung|Bungee-Jumping|Heißluftballon|Hubschrauber|Flugzeugtoilette|Autobahn|Stau|Raststätte|Werkstatt|Waschstraße|Parkhaus|Abschleppdienst|Blitzer
U-Bahn|Nachtzug|Jugendherberge|Hotelbuffet|Zimmerservice|Minibar|Wüste|Dschungel|Einsame Insel|Vulkan|Iglu|Safari|Bauernhof|Kuhstall|Traktor|Reiterhof|Jagd
Schloss|Geisterbahn|Spukhaus|Halloween|Zombie-Apokalypse|Raumschiff|Mondlandung|Zeitreise|Labor|Atomkraftwerk|Schießstand|Polizeiwache|Kirche|Beichtstuhl|Kloster
Badewanne|Dixi-Klo|Waschmaschine|Keller|Dachboden|Balkon|Garage|Garten|Rasenmäher|Umzug|Putzplan|Mülltonne|Nachbarschaftsstreit|Aufzug|Rolltreppe|Grillmeister
`));

const STIRN_NEU = worte(`
Thomas Gottschalk|Günther Jauch|Stefan Raab|Joko Winterscheidt|Klaas Heufer-Umlauf|Barbara Schöneberger|Oliver Pocher|Mario Barth|Otto Waalkes|Hape Kerkeling|Anke Engelke|Bastian Pastewka|Michael „Bully“ Herbig|Christoph Maria Herbst
Jan Böhmermann|Oliver Welke|Markus Lanz|Hella von Sinnen|Kai Pflaume|Sonja Zietlow|Daniel Hartwich|Frank Rosin|Tim Mälzer|Steffen Henssler|Frank Thelen|Carsten Maschmeyer|Judith Williams|Harald Glööckler
Verona Pooth|Micaela Schäfer|Daniela Katzenberger|Lucas Cordalis|Bill Kaulitz|Tom Kaulitz|Cathy Hummels|Sophia Thomalla|Motsi Mabuse|Jorge González|Joachim Llambi|Detlef Soost|Bruce Darnell|Menowin Fröhlich
Elyas M’Barek|Matthias Schweighöfer|Moritz Bleibtreu|Jan Josef Liefers|Axel Prahl|Christoph Waltz|Diane Kruger|Nora Tschirner|Karoline Herfurth|Bud Spencer|Terence Hill|Heinz Erhardt|Loriot|Helge Schneider
Friedrich Merz|Robert Habeck|Markus Söder|Christian Lindner|Karl Lauterbach|Annalena Baerbock|Sahra Wagenknecht|Gregor Gysi|Gerhard Schröder|Helmut Kohl|Willy Brandt|Konrad Adenauer|Ursula von der Leyen
Wolodymyr Selenskyj|Emmanuel Macron|Joe Biden|Kamala Harris|Bill Clinton|George W. Bush|Kim Jong-un|Nelson Mandela|der Papst|König Charles|Prinz William|Prinz Harry|Meghan Markle|Lady Diana
Greta Thunberg|Martin Luther King|Abraham Lincoln|John F. Kennedy|Che Guevara|Winston Churchill|Dschingis Khan|Alexander der Große|Ludwig XIV.|Otto von Bismarck|Martin Luther|Jeanne d’Arc|Robin Hood|Störtebeker|Blackbeard
Christoph Kolumbus|Leonardo da Vinci|Pablo Picasso|Vincent van Gogh|Galileo Galilei|Isaac Newton|Charles Darwin|Stephen Hawking|Nikola Tesla|Thomas Edison|Sigmund Freud|Karl Marx|Johann Wolfgang von Goethe|William Shakespeare
Mozart|Beethoven|Neil Armstrong|Juri Gagarin|Marie Curie|Mutter Teresa|Buddha|Jeff Bezos|Bill Gates|Warren Buffett|Coco Chanel|Karl Lagerfeld|Hugh Hefner|Al Capone|Pablo Escobar|El Chapo
Franz Beckenbauer|Gerd Müller|Lothar Matthäus|Oliver Kahn|Uli Hoeneß|Jogi Löw|Rudi Völler|Julian Nagelsmann|Michael Ballack|Lukas Podolski|Bastian Schweinsteiger|Miroslav Klose|Philipp Lahm|Mario Götze|Mesut Özil|Toni Kroos
Marco Reus|Mats Hummels|Jérôme Boateng|Joshua Kimmich|Leroy Sané|Florian Wirtz|Antonio Rüdiger|Kai Havertz|Niclas Füllkrug|Harry Kane|Robert Lewandowski|Franck Ribéry|Arjen Robben|David Beckham|Wayne Rooney|Ronaldinho
Pelé|Diego Maradona|Zinédine Zidane|Thierry Henry|Luka Modrić|Sergio Ramos|Andrés Iniesta|Karim Benzema|Mohamed Salah|Lamine Yamal|Jude Bellingham|Vinícius Júnior|Kevin De Bruyne|Gianluigi Buffon|Pep Guardiola|José Mourinho
Max Verstappen|Lewis Hamilton|Sebastian Vettel|Nico Rosberg|Niki Lauda|Ayrton Senna|Fernando Alonso|Charles Leclerc|Dirk Nowitzki|Michael Jordan|LeBron James|Kobe Bryant|Shaquille O’Neal|Stephen Curry|Dennis Schröder
Muhammad Ali|Mike Tyson|Wladimir Klitschko|Henry Maske|Conor McGregor|Floyd Mayweather|Hulk Hogan|John Cena|The Undertaker|Roger Federer|Rafael Nadal|Novak Djokovic|Steffi Graf|Alexander Zverev|Serena Williams|Tiger Woods
Usain Bolt|Michael Phelps|Tom Brady|Lance Armstrong|Jan Ullrich|Magdalena Neuner|Sven Hannawald|Tony Hawk|Phil Taylor|Luke Littler|Michael van Gerwen|Gabriel Clemens|Magnus Carlsen|Reiner Calmund|Markus Rühl
Herbert Grönemeyer|Udo Lindenberg|Peter Maffay|Nena|Heino|Roland Kaiser|Andrea Berg|Wolfgang Petry|Jürgen Drews|Ikke Hüftgold|Mia Julia|Peter Wackel|Tim Toupet|Lorenz Büffel|Isi Glück|Julian Sommer|Costa Cordalis|Matthias Reim
Andreas Gabalier|Vicky Leandros|Die Toten Hosen|Die Ärzte|Rammstein|Tokio Hotel|Scooter|Modern Talking|Kraftwerk|Scorpions|Die Fantastischen Vier|Deichkind|Kraftklub|K.I.Z|SDP|Cro|Mark Forster
Lena Meyer-Landrut|Sarah Connor|Max Giesinger|Tim Bendzko|Clueso|Peter Fox|Jan Delay|Casper|Marteria|Kollegah|Farid Bang|Haftbefehl|Kool Savas|Fler|Samra|Luciano|Shirin David|Loredana|Nina Chuba|Ski Aggu|Finch|Pashanim|Bonez MC
Gzuz|RAF Camora|UFO361|Pietro Lombardi|Robin Schulz|Felix Jaehn|Paul Kalkbrenner|Ayliva|Alligatoah|Money Boy|badmómzjay|Summer Cem|Sven Väth|David Guetta|Avicii|Tiësto|Calvin Harris
Ed Sheeran|Adele|Harry Styles|Coldplay|Bruno Mars|The Weeknd|Travis Scott|50 Cent|Jay-Z|Dr. Dre|Tupac|Kendrick Lamar|Post Malone|Lil Wayne|Pitbull|Sean Paul|Usher|Bob Marley|Elton John|George Michael|Robbie Williams
Britney Spears|Christina Aguilera|Madonna|Cher|Katy Perry|Miley Cyrus|Ariana Grande|Billie Eilish|Dua Lipa|Selena Gomez|Jennifer Lopez|Nicki Minaj|Cardi B|P!nk|Amy Winehouse|Whitney Houston|Tina Turner|Céline Dion|Mariah Carey
ABBA|The Beatles|The Rolling Stones|AC/DC|Metallica|Nirvana|Linkin Park|Green Day|Backstreet Boys|Spice Girls|One Direction|Daft Punk|Mick Jagger|Ozzy Osbourne|Kurt Cobain|David Bowie|Frank Sinatra|Psy
Tom Cruise|Will Smith|Morgan Freeman|Samuel L. Jackson|Denzel Washington|Robert De Niro|Al Pacino|Tom Hanks|Matt Damon|Ben Affleck|George Clooney|Keanu Reeves|Nicolas Cage|Bruce Willis|Sylvester Stallone|Jackie Chan|Bruce Lee|Chuck Norris
Jason Statham|Vin Diesel|Jason Momoa|Hugh Jackman|Ryan Reynolds|Ryan Gosling|Robert Downey Jr.|Chris Hemsworth|Mark Wahlberg|Adam Sandler|Jim Carrey|Ben Stiller|Jack Black|Kevin Hart|Will Ferrell|Seth Rogen|Charlie Sheen|Ashton Kutcher
Daniel Craig|Sean Connery|Timothée Chalamet|Tom Holland|Zendaya|Margot Robbie|Scarlett Johansson|Angelina Jolie|Jennifer Aniston|Jennifer Lawrence|Megan Fox|Emma Watson|Emma Stone|Julia Roberts|Sandra Bullock|Pamela Anderson|Marilyn Monroe
Audrey Hepburn|Charlie Chaplin|Quentin Tarantino|Steven Spielberg|Oprah Winfrey|Paris Hilton|Kylie Jenner|Kendall Jenner|Gordon Ramsay|Jamie Oliver|Bear Grylls|Joe Rogan|MrBeast|Logan Paul|Jake Paul|KSI|PewDiePie|IShowSpeed
Gronkh|Rezo|LeFloid|Unge|Julien Bam|Bibi Claßen|Dagi Bee|Trymacs|EliasN97|Papaplatte|Rohat|Inscope21|Sascha Huber|Fritz Meinecke|Twenty4Tim|Younes Zarou|Tanzverbot|Sidney Friede
Hermine Granger|Ron Weasley|Dumbledore|Voldemort|Severus Snape|Hagrid|Dobby|Draco Malfoy|Frodo|Gandalf|Legolas|Aragorn|Sauron|Bilbo Beutlin|Luke Skywalker|Han Solo|Prinzessin Leia|Chewbacca|Yoda|R2-D2|C-3PO|Obi-Wan Kenobi|ein Stormtrooper
Iron Man|Captain America|Black Widow|Doctor Strange|Deadpool|Wolverine|Loki|Thanos|Groot|Black Panther|Ant-Man|Superman|Wonder Woman|Aquaman|The Flash|Catwoman|Joker|Harley Quinn|Robin|Bane|Venom|Green Goblin
Forrest Gump|Terminator|Indiana Jones|Rambo|Der Pate|John Wick|Neo aus Matrix|Hannibal Lecter|Freddy Krueger|Pennywise|Chucky, die Mörderpuppe|Michael Myers|Der weiße Hai|King Kong|Godzilla|E.T.|Alien|Predator|Borat|Ali G|Ace Ventura|Austin Powers
Stifler aus American Pie|Alan aus Hangover|The Dude|Mary Poppins|Edward Cullen|Bella Swan|Katniss Everdeen|Sherlock Holmes|Dr. Watson|Frankensteins Monster|der Grinch|Kevin allein zu Haus|Willy Wonka|Edward mit den Scherenhänden|Bernd Stromberg|Ernie aus Stromberg
Jesse Pinkman|Saul Goodman|Jon Snow|Daenerys Targaryen|Tyrion Lannister|der Nachtkönig|Tommy Shelby|Barney Stinson|Ted Mosby|Sheldon Cooper|Charlie Harper|Alan Harper|Dr. House|Dexter|Joey Tribbiani|Chandler Bing|Michael Scott|Dwight Schrute|Rick Sanchez|Morty
Der Professor aus Haus des Geldes|Wednesday Addams|Elfi aus Stranger Things|Alf|MacGyver|Mr. T|Magnum|Michael Knight|Schimanski|Werner|Meister Eder|Pumuckl|Pippi Langstrumpf|Michel aus Lönneberga|Ronja Räubertochter
Bart Simpson|Marge Simpson|Lisa Simpson|Mr. Burns|Krusty der Clown|Moe, der Barkeeper|Barney Gumble|Peter Griffin|Stewie Griffin|Eric Cartman|Kenny aus South Park|Fry aus Futurama|Bender|Patrick Star|Thaddäus Tentakel|Mr. Krabs|Plankton|Sandy Cheeks|Gary die Schnecke
Micky Maus|Donald Duck|Goofy|Dagobert Duck|Bugs Bunny|Duffy Duck|Tom und Jerry|Der rosarote Panther|Popeye|Garfield|Snoopy|Scooby-Doo|Fred Feuerstein|Asterix|Obelix|Lucky Luke|Tim und Struppi|Die Schlümpfe|Papa Schlumpf|Wickie|Heidi|Balu der Bär|Mogli|Simba
Timon und Pumbaa|Arielle|Schneewittchen|Cinderella|Dornröschen|Rapunzel|Elsa die Eiskönigin|Olaf der Schneemann|Aladdin|Dschinni|Pocahontas|Mulan|Peter Pan|Captain Hook|Pinocchio|Bambi|Dumbo|Winnie Puuh|I-Aah|Nemo|Dorie|Buzz Lightyear|Woody|Lightning McQueen
WALL-E|die Minions|Gru|Der Esel aus Shrek|der gestiefelte Kater|Po aus Kung Fu Panda|King Julien|Sid das Faultier|Scrat|die Maus|der kleine Maulwurf|Käpt’n Blaubär|Bernd das Brot|Sandmännchen|Shaun das Schaf|Peppa Wutz|Benjamin Blümchen|Bibi Blocksberg|Feuerwehrmann Sam
Son Goku|Vegeta|Naruto|Ruffy aus One Piece|Detektiv Conan|Sailor Moon|Ash Ketchum|Glurak|Relaxo|Mewtu|Enton|Yu-Gi-Oh|Luigi|Bowser|Prinzessin Peach|Yoshi|Donkey Kong|Sonic|Pac-Man|Link aus Zelda|Lara Croft|Kratos|Geralt von Riva|CJ aus GTA|Trevor aus GTA
Steve aus Minecraft|ein Creeper|Master Chief|Agent 47|Kirby|Crash Bandicoot|Among-Us-Männchen|Rotkäppchen|der böse Wolf|Hänsel und Gretel|Rumpelstilzchen|Frau Holle|Max und Moritz|Räuber Hotzenplotz|Der kleine Prinz|Baron Münchhausen|Till Eulenspiegel
Zeus|Poseidon|Herkules|Achilles|Medusa|Odin|der Teufel|Gott|Jesus|Adam und Eva|Moses|Noah mit der Arche|ein Engel|der Nikolaus|Krampus|die Zahnfee|Amor|der Sensenmann|ein Werwolf|Yeti|Bigfoot|das Monster von Loch Ness|eine Meerjungfrau|ein Einhorn|ein Drache
Meister Proper|Ronald McDonald|Käpt’n Iglo|der Michelin-Mann|Ken|der Monopoly-Mann|Playmobil-Männchen|ein Gartenzwerg|ein Furby|ein Glücksbärchi|Grumpy Cat|Lassie|Flipper|Free Willy|Hachiko|Kommissar Rex
Giraffe|Elefant|Faultier|Pinguin|Känguru|Koala|Gorilla|Schimpanse|Flamingo|Papagei|Eule|Adler|Taube|Möwe|Hahn|Truthahn|Schwein|Wildschwein|Ziege|Esel|Lama|Alpaka|Kamel|Nashorn|Nilpferd|Krokodil|Schildkröte|Chamäleon|Schlange
Frosch|Qualle|Oktopus|Delfin|Orca|Wal|Seestern|Seepferdchen|Krebs|Goldfisch|Igel|Maulwurf|Eichhörnchen|Biber|Waschbär|Stinktier|Dachs|Fuchs|Reh|Hirsch|Elch|Eisbär|Panda|Löwe|Gepard|Hyäne|Erdmännchen|Hamster|Meerschweinchen|Kaninchen
Dackel|Mops|Chihuahua|Schäferhund|Pudel|Wespe|Mücke|Zecke|Ameise|Schmetterling|Skorpion|Vogelspinne|Regenwurm|Fledermaus|Tyrannosaurus Rex|Mammut
Feuerwehrmann|Pilot|Stewardess|Chirurg|Krankenschwester|Polizist|Detektiv|Richter|Priester|Nonne|Bestatter|Bauer|Metzger|Bäcker|Koch|Kellner|Müllmann|Postbote|Schornsteinfeger|Dachdecker|Klempner|Elektriker|Gärtner|Förster|Jäger|Fischer
Kapitän|Astronaut|Taucher|Bademeister|Skilehrer|Fitnesstrainer|Schiedsrichter|Fußballtrainer|Balljunge|Cheerleader|Rennfahrer|Busfahrer|Lkw-Fahrer|Schaffner|Politesse|Gerichtsvollzieher|Bankräuber|Taschendieb|Geheimagent|Mafiaboss
Clown|Zauberer|Bauchredner|Stripper|Model|Fotograf|Regisseur|Dirigent|Straßenmusiker|Tätowierer|Wahrsagerin|Hypnotiseur|Politiker|Lehrer|Hausmeister|Influencer|Gamer|Hacker|Pirat|Ritter|Wikinger|Cowboy|Samurai|Ninja|Gladiator|König|Prinzessin|Hexe|Vampir|Zombie|Mumie|Geist|Roboter
Eiffelturm|Freiheitsstatue|Big Ben|Brandenburger Tor|Kölner Dom|Schloss Neuschwanstein|Kolosseum|Schiefer Turm von Pisa|Pyramiden|Sphinx|Chinesische Mauer|Taj Mahal|Golden Gate Bridge|Hollywood-Zeichen|Niagarafälle|Grand Canyon|Mount Everest|Las Vegas|New York|Paris|London|Amsterdam
Ibiza|Dubai|Tokio|Venedig|Rom|Sylt|Reeperbahn|Megapark|Bierkönig|Playa de Palma|Goldstrand|Disneyland|Hawaii|Nordpol|Bermudadreieck|Weißes Haus|Area 51|Mond
Toaster|Mikrowelle|Kühlschrank|Staubsauger|Föhn|Elektrische Zahnbürste|Klobürste|Klopapier|Dusche|Wasserkocher|Kaffeemaschine|Mixer|Dosenöffner|Korkenzieher|Schneebesen|Nudelsieb|Bratpfanne|Grillzange|Bügeleisen|Kleiderbügel|Wecker|Regenschirm|Sonnenbrille|Kontaktlinse|Zahnspange|Toupet|Rollator
Hammer|Kettensäge|Bohrmaschine|Akkuschrauber|Wasserwaage|Zollstock|Schubkarre|Laubbläser|Gartenschlauch|Hängematte|Luftmatratze|Schlafsack|Kompass|Fernglas|Taschenlampe|Taschenmesser|Schwimmflügel|Badelatschen|String-Tanga|BH|Boxershorts|Lederhose|Dirndl|Krawatte|Skimaske|High Heels|Leggings|Badekappe|Cowboyhut
Fahrrad|E-Scooter|Einrad|Skateboard|Motorrad|Vespa|Trabi|VW Käfer|Ferrari|Bagger|Gabelstapler|Panzer|Krankenwagen|Leichenwagen|Limousine|Cabrio|Golf GTI|Straßenbahn|ICE|Segelflugzeug|Jetski|Bananenboot|Tretboot|Rakete
Fernbedienung|Playstation|Laptop|Selfie-Stick|Drohne|USB-Stick|Kopfhörer|Gitarre|Schlagzeug|Blockflöte|Dudelsack|Trompete|Triangel|Klavier|Mundharmonika|Akkordeon|Mikrofon|Discokugel|Nebelmaschine|Luftballon|Konfetti|Wunderkerze|Böller|Adventskalender|Weihnachtsbaum|Osterei|Piñata|Partyhut|Bierbong|Bierfass|Shotglas|Strohhalm|Cocktailschirmchen|Eiswürfel
Dürüm|Lahmacun|Falafel|Pizza Hawaii|Spaghetti|Lasagne|Big Mac|Chicken Nuggets|Cheeseburger|Hotdog|Leberkäse|Weißwurst|Brezel|Schnitzel|Bratwurst|Mettbrötchen|Sauerkraut|Kartoffelsalat|Nudelsalat|Spiegelei|Rührei|Pfannkuchen|Waffel|Käsefondue|Raclette|Frühlingsrolle|Burrito|Taco|Nachos|Popcorn|Chips
Banane|Ananas|Wassermelone|Erdbeere|Zitrone|Avocado|Gurke|Möhre|Spargel|Knoblauch|Zwiebel|Chilischote|Kürbis|Brokkoli|Rosenkohl|Kokosnuss|Nutella|Gummibärchen|Überraschungsei|Schokoriegel|Lutscher|Kaugummi|Zuckerwatte|Softeis|Donut|Berliner|Schwarzwälder Kirschtorte|Käsekuchen|Tiramisu|Senf|Ketchup|Mayonnaise
Pils|Weizenbier|Radler|Alkoholfreies Bier|Altbier|Kölsch|Guinness|Aperol Spritz|Hugo|Caipirinha|Mojito|Long Island Iced Tea|Piña Colada|Sex on the Beach|White Russian|Cuba Libre|Gin Tonic|Espresso Martini|Tequila|Ouzo|Sambuca|Pfeffi|Berliner Luft|Klopfer|Kümmerling|Korn|Eierlikör|Baileys|Whisky|Champagner|Rotwein|Federweißer|Feuerzangenbowle|Red Bull|Cola|Capri-Sonne|Spezi|Club-Mate|Kakao|Buttermilch
Liegestütze|Kniebeugen|Yoga|Zumba|Stabhochsprung|Kugelstoßen|Synchronschwimmen|Curling|Bobfahren|Skispringen|Eiskunstlauf|Sumoringen|Fechten|Bogenschießen|Tauziehen|Sackhüpfen|Limbo|Macarena|Gangnam Style|Polonaise|Moonwalk|Ententanz|Discofox|Walzer|Ballett|Breakdance|Poledance|Twerken|Headbangen|Luftgitarre
Elfmeterschießen|Rote Karte|Schwalbe|Abseits|Videobeweis|Eigentor|La Ola|Stadionwurst|Pyrotechnik|Trikottausch|WM-Pokal|Meisterschale|Vuvuzela|Panini-Sticker|Kreisliga|Dritte Halbzeit|Trainingslager|Auswärtsfahrt|Torwandschießen
Sexting|Friendzone|Ghosting|Sugar Daddy|MILF|Morgenmuffel|Fremdgehen|Quickie|Vorspiel|Doggystyle|Missionarsstellung|Löffelchen|Peitsche|Latex-Anzug|Liebeskugeln|Gummipuppe|Pornostar|Domina|Bordell|Rotlichtviertel|Aktmodell|Nudist|Strapse|Body-Shot|Strip-Poker|Zungenkuss|Zungenpiercing|Intimrasur|Höhepunkt|Vasektomie|Antibabypille|Sex im Auto|Dating-App|Matratzensport|Schäferstündchen|Dirty Talk
Filmriss|Konterbier|Wegbier|Alkoholtest|Ausnüchterungszelle|Kneipenschlägerei|Polterabend|Zapfenstreich|Sperrstunde|Trinkgeld|Katerstimmung|Rausschmiss|Stempel am Handgelenk|Clubbändchen|Warteschlange vorm Klo|Nachtbus|Schnapsidee|Trinkspiel|Bierbauch|Freibier
Sonnenbrand|Muskelkater|Schluckauf|Niesanfall|Durchfall|Mundgeruch|Schweißfüße|Pickel|Blaues Auge|Gipsbein|Zahnschmerzen|Schnarchen|Schlafwandeln|Albtraum|Gänsehaut|Halbglatze|Vokuhila|Dreitagebart|Schnurrbart|Dreadlocks|Irokesenschnitt|Arschgeweih|Bauchnabelpiercing|Sixpack|Doppelkinn|Männergrippe|Midlife-Crisis|Lachkrampf|Höhenangst|Platzangst
Schwarzfahren|Falschparken|Führerscheinprüfung|Rückwärts einparken|Reifenpanne|Wildunfall|Koffer verloren|Flugzeug verpasst|Jetlag|Handtuch auf der Liege|Animateur|Bettwanzen|Sandburg|Strandkorb|Strandverkäufer|Schnorchel|Postkarte|Duty-free-Shop|Sicherheitskontrolle|Reiseleiter|Hütchenspieler
GZSZ|Tatort|Wetten, dass..?|Wer wird Millionär?|Germany’s Next Topmodel|DSDS|Dschungelcamp|Der Bachelor|Love Island|Are You The One?|Bauer sucht Frau|Schwiegertochter gesucht|Big Brother|Let’s Dance|The Masked Singer|Schlag den Raab|TV total|Galileo|Berlin – Tag & Nacht|Köln 50667|Frauentausch|Die Höhle der Löwen|Das perfekte Dinner|First Dates|Takeshi’s Castle|Squid Game|Game of Thrones|Breaking Bad|How I Met Your Mother|Two and a Half Men|The Walking Dead|Haus des Geldes
Titanic|Fluch der Karibik|Der König der Löwen|Herr der Ringe|Star Wars|Jurassic Park|Fast & Furious|Hangover|American Pie|Fack ju Göhte|Der Schuh des Manitu|Keinohrhasen|Dirty Dancing|Pretty Woman|Fifty Shades of Grey|The Wolf of Wall Street|Avatar|Inception|Top Gun|Ghostbusters|Zurück in die Zukunft|Pulp Fiction|Saw|Das Boot|Stirb langsam|Sharknado
Schere, Stein, Papier|Mensch ärgere dich nicht|Monopoly|UNO|Twister|Jenga|Scrabble|Topfschlagen|Blinde Kuh|Verstecken|Reise nach Jerusalem|Stille Post|Räuber und Gendarm|Fortnite|Minecraft|GTA|Call of Duty|Mario Kart|Wii Sports|Clash of Clans|Candy Crush|Tetris|Die Sims|Tamagotchi|Guitar Hero|Counter-Strike|Rocket League|Moorhuhn|Snake
ADAC|Aldi|Lidl|Deutsche Bahn|Ordnungsamt|TÜV|Amazon-Paket|Kleinanzeigen|PayPal|WhatsApp-Gruppe|Sprachnachricht|Passwort vergessen|WLAN-Passwort|Akku leer|Funkloch|Warteschleife|Wurzelbehandlung|Darmspiegelung|Wadenkrampf|Sekundenschlaf|Schwiegervater|Stammbaum|Bierfahne|Weihnachtspulli|Schrottwichteln|Bleigießen|Dinner for One
Rosenmontagszug|Kamelle|Karnevalswagen|Prinzenpaar|Funkenmariechen|Weiberfastnacht|Kostümparty|Schützenkönig|Dorfdisco|Scheunenfete|Maibaum|Osterfeuer|Landjugend|Freiwillige Feuerwehr
`);

NIE.push(...zeilen(`
auf dem Heimweg in einen Busch gepinkelt und wurde dabei angesprochen
auf einer Party im Bett der Gastgeber Sex gehabt
eine Frau mit dem falschen Namen angesprochen, obwohl wir schon was hatten
nach dem Feiern vor der eigenen Haustür geschlafen
ein Date wegen Durchfall abbrechen müssen
mir vor einem Date extra einen runtergeholt
so getan, als hätte ich eine Nachricht nicht gesehen, um cool zu wirken
eine Nachricht über jemanden aus Versehen an genau diese Person geschickt
ein Nacktbild an die falsche Person geschickt
in eine WhatsApp-Gruppe was Peinliches geschickt, das für jemand anderen war
nach einem One-Night-Stand nicht gewusst, wie ich nach Hause komme
die Wohnung von einem Date gesehen und wollte sofort wieder gehen
einen Orgasmus vorgetäuscht
zu früh gekommen und eine Ausrede erfunden
keinen hochgekriegt, weil ich zu voll war
Sex unter der Dusche gehabt
Sex im Pool gehabt
Sex im Zelt gehabt
Sex auf einem Festival gehabt
im Kino rumgemacht und vom Film nichts mitbekommen
Sex auf einem Balkon gehabt
Sex in der Küche gehabt
Sex auf der Waschmaschine gehabt
Sex bei laufendem Fußballspiel gehabt
Sex mit Socken an gehabt
beim Sex aus dem Bett gefallen
beim Sex ein Bett kaputt gemacht
beim Sex einen Lachanfall bekommen
beim Sex einen Krampf im Bein bekommen
beim Sex ans Handy gegangen
beim Sex an eine andere gedacht
beim Sex Musik angemacht und es war der völlig falsche Song
Sexspielzeug benutzt
Handschellen im Bett benutzt
Sahne, Schokolade oder anderes Essen mit ins Bett genommen
Rollenspiele im Bett ausprobiert
eine Frau massiert, nur um weiterzukommen
Telefonsex gehabt
in der Vorlesung oder auf der Arbeit Sexting gemacht
meinen Penis gemessen
meinen Penis gemessen und das Ergebnis aufgerundet
mir ein Kondom übergezogen, nur um zu üben
ein abgelaufenes Kondom im Portemonnaie gefunden
einen Schwangerschaftsschreck gehabt
die Pille danach mitbezahlt
einen Test auf Geschlechtskrankheiten gemacht
im Bett gefurzt und es auf den Hund geschoben
von der Mutter einer Frau am nächsten Morgen erwischt worden
nach einem One-Night-Stand beim Frühstück ihre Eltern kennengelernt
die Mitbewohnerin eines Dates heißer gefunden als das Date
zwei Dates an einem Tag gehabt
ein Date bei meinen Kumpels schlechtgemacht, obwohl ich den Korb bekommen hab
eine Frau nur gedatet, um über eine andere hinwegzukommen
„Ich liebe dich“ gesagt und es nicht so gemeint
„Danke“ geantwortet, als eine Frau „Ich liebe dich“ gesagt hat
eine Beziehung angefangen und es nach einer Woche bereut
rund um den Valentinstag Schluss gemacht, um mir das Geschenk zu sparen
mich von einer Frau komplett aushalten lassen
einem Kumpel bei einer Frau den Vortritt gelassen und es bereut
mich mit einem Kumpel um dieselbe Frau gestritten
als Wingman mehr Erfolg gehabt als mein Kumpel
was mit einer Kollegin angefangen
was mit einer Nachbarin gehabt
was mit der besten Freundin einer Ex gehabt
was mit der Cousine eines Kumpels gehabt
mit einer Frau rumgemacht, deren Sprache ich nicht spreche
an einem Abend mit drei oder mehr Frauen rumgemacht
mich im Club als jemand anderes ausgegeben
bei meinem Beruf gelogen, um bei einer Frau zu landen
meine Körpergröße im Dating-Profil hochgeschummelt
auf Tinder jemanden aus der Familie gesehen
auf Tinder eine Ex gesehen und trotzdem nach rechts gewischt
für Tinder bezahlt
das Insta-Profil einer Frau bis ganz nach unten durchgescrollt
beim Stalken aus Versehen ein uraltes Bild gelikt
ein zweites Insta-Profil zum Stalken benutzt
jemanden blockiert und wieder entblockt, um nachzugucken
eine Story nur für eine einzige Person gepostet
ein Bild gelöscht, weil es zu wenig Likes hatte
mein eigenes Bild gelikt
Geld für OnlyFans ausgegeben
einen Puff von innen gesehen
in einem Sexshop was gekauft
einen Swingerclub von innen gesehen
an einem FKK-Strand nackt gelegen
mit Kumpels nackt in einen See gesprungen
nackt durch einen Garten gerannt
Strip-Poker gespielt
jemandem aus einem fahrenden Bus den nackten Hintern gezeigt
besoffen einen Einkaufswagen mitgenommen
besoffen ein Straßenschild mit nach Hause genommen
besoffen online was bestellt und mich beim Paket gewundert
besoffen einen Flug oder eine Reise gebucht
besoffen gekocht und dabei fast die Küche abgefackelt
besoffen ein langes Gespräch mit einem Tier geführt
besoffen eine Rede gehalten
besoffen meinem Chef geschrieben
besoffen in den Kleiderschrank gepinkelt
besoffen eingeschlafen, während die Pizza im Ofen war
im Bad auf dem Boden geschlafen
auf einer Parkbank übernachtet
mir beim Feiern was gebrochen
mir auf einer Party die Hose zerrissen
auf einer Party die Schuhe verloren
mit einer fremden Jacke nach Hause gegangen
beim Feiern mein Portemonnaie verloren
an einem Abend über 150 € ausgegeben
am nächsten Morgen mein Konto gecheckt und fast geheult
den Deckel in einer Kneipe nicht bezahlt
so getan, als würde ich auf der Gästeliste stehen
mich am Türsteher vorbeigeschmuggelt
aus einer Kneipe geflogen
auf einer Firmenfeier komplett abgestürzt
auf einem Familienfest zu viel getrunken
besoffen vor den Eltern einer Freundin gestanden
auf einem Kindergeburtstag verkatert gewesen
verkatert eine Prüfung geschrieben
noch mit Restalkohol auf der Arbeit gesessen
Alkohol in eine Wasserflasche umgefüllt
Alkohol auf ein Festival oder ins Stadion geschmuggelt
den Schnaps meiner Eltern getrunken und die Flasche mit Wasser aufgefüllt
Absinth getrunken
ein Bier in unter fünf Sekunden geext
Wein aus dem Tetrapak getrunken
warmes Dosenbier getrunken und es gefeiert
das abgestandene Bier vom Vortag getrunken
aus einem fremden Glas getrunken, weil meins leer war
einen Monat lang komplett auf Alkohol verzichtet
„Nie wieder Alkohol“ gesagt und am nächsten Wochenende wieder getrunken
in einen Blumentopf gekotzt
in ein Waschbecken gekotzt
aus einem Fenster gekotzt
mir selbst auf die Schuhe gekotzt
gekotzt und danach direkt weitergetrunken
gekotzt und danach noch rumgeknutscht
jemanden angekotzt
meine Kotze jemand anderem in die Schuhe geschoben
einen Kumpel beim Kotzen gefilmt
einen Döner gegessen und keine Erinnerung daran gehabt
zwei Döner hintereinander gegessen
eine ganze Familienpizza alleine gegessen
fremdes Essen aus einem WG-Kühlschrank geklaut
Hundefutter probiert
ein Insekt gegessen
Karaoke vor fremden Leuten gesungen
auf einem Tisch getanzt
auf einer Theke getanzt
in einer Polonaise gelandet, ohne zu wissen, wie
einen Salto versucht und mich komplett blamiert
beim Tanzen jemandem ins Gesicht geschlagen
ein Foto mit einem Promi gemacht
im Fernsehen gewesen
überlegt, mich bei einer Datingshow zu bewerben
vor der Polizei weggelaufen
in einem Polizeiauto gesessen
in einer Zelle übernachtet
durch eine Fahrprüfung gefallen
ein Auto geschrottet
das Auto meiner Eltern beschädigt und es verschwiegen
beim Schwarzfahren erwischt worden
mich auf dem Zugklo vor dem Schaffner versteckt
einen Flug verpasst
im falschen Zug gesessen und es erst nach einer Stunde gemerkt
in ein fremdes Auto eingestiegen, weil ich es für meins gehalten habe
in einem Aufzug stecken geblieben
mich im Urlaub komplett verlaufen
im Urlaub mein Hotelzimmer nicht wiedergefunden
zu viert in einem Doppelzimmer geschlafen, ohne dem Hotel was zu sagen
Handtücher aus einem Hotel mitgenommen
am Strand geschlafen
auf Malle jemanden aus der Heimat getroffen
einen Ballermann-Song auswendig gekonnt, für den ich mich schäme
schon vor dem Abflug Bier am Gate getrunken
in einem Flugzeug gekotzt
Angst im Flugzeug gehabt und es nicht zugegeben
mich in einer Geisterbahn richtig erschreckt
auf einer Achterbahn geschrien wie ein kleines Kind
auf dem Zehner gestanden und die Treppe wieder runtergegangen
Fallschirm gesprungen
mich im Suff fast tätowieren lassen
ein Piercing gehabt
mir die Haare gefärbt
mir selbst die Haare geschnitten und es sofort bereut
mir die Brust rasiert
mir die Beine rasiert
mir den Hintern rasiert
mich beim Rasieren an einer ganz schlechten Stelle geschnitten
Wachsstreifen ausprobiert
Frauenklamotten getragen
mir die Nägel lackieren lassen
beim Friseur gesagt „Sieht super aus“ und danach zu Hause geheult
heimlich die Pflegeprodukte einer Frau benutzt
geheult, weil mein Verein verloren hat
wegen Fußball mit jemandem richtig Streit gehabt
den Lieblingsverein gewechselt
im Casino alles an einem Abend verzockt
im Casino gewonnen und es am selben Abend wieder verloren
Geld an einem Spielautomaten verloren
jemandem Geld geliehen und es nie wiedergesehen
jemandem Geld geschuldet und gehofft, er vergisst es
einen Krypto-Coin gekauft und damit Geld verloren
meine Eltern um Geld gebeten und beim Grund gelogen
meine Eltern beim Sex gehört
mit meiner Mutter über Sex geredet
von meiner Mutter Kondome bekommen
von meiner Oma einen versauten Witz gehört
mit meinem Vater zusammen abgestürzt
in einer Vorlesung eingeschlafen
eine Arbeit komplett von der KI schreiben lassen
eine Hausarbeit in der letzten Nacht geschrieben
mich krankgemeldet und bin danach feiern gegangen
auf der Arbeit auf dem Klo gepennt
auf der Arbeit einen Fehler vertuscht
einen Job am ersten Tag wieder hingeschmissen
in einem Bewerbungsgespräch dreist gelogen
über einen Chef gelästert, der hinter mir stand
ein Geheimnis von jemandem aus dieser Runde weitererzählt
jemanden aus dieser Runde angelogen
gehofft, dass jemand aus dieser Runde heute nicht kommt
einen Kumpel heimlich stummgeschaltet
so getan, als hätte ich keinen Empfang
abgesagt, weil ich „krank“ war, und einfach auf dem Sofa gelegen
den Geburtstag von einem guten Freund vergessen
ein Geschenk weiterverschenkt
zurückgewunken, obwohl ich gar nicht gemeint war
gegen eine Glastür gelaufen
auf offener Straße hingefallen und so getan, als wäre nichts
in Hundekacke getreten und es erst drinnen gemerkt
mir als Erwachsener in die Hose gemacht
beim Furzen zu viel riskiert
auf einem fremden Klo gemerkt, dass kein Papier da ist
ein fremdes Klo verstopft und bin abgehauen
unter der Dusche gepinkelt
ins Meer gepinkelt
in eine Flasche gepinkelt
nach dem Klo die Hände nicht gewaschen
drei Tage nicht geduscht
ein T-Shirt aus der Schmutzwäsche wieder angezogen
meine Bettwäsche länger als zwei Monate nicht gewechselt
an meinen eigenen Socken gerochen
den halben Tag mit offener Hose rumgelaufen
nach einem Horrorfilm das Licht angelassen
mit mir selbst geredet und wurde erwischt
vor dem Spiegel posiert und meine Muskeln bewundert
mich beim Bankdrücken unter der Stange eingeklemmt
ein Gym monatelang bezahlt, ohne hinzugehen
heimlich eine komplette Reality-Show durchgesuchtet
bei einem Disney-Film geheult
heimlich Taylor Swift gehört
einen Songtext jahrelang falsch gesungen
eine Serie ohne meine Freundin weitergeschaut
meinen Browserverlauf gelöscht, kurz bevor jemand ans Handy wollte
einen Porno geschaut und der Ton lief über die Bluetooth-Box
einen Porno mit einer Frau zusammen geschaut
einen Sextraum gehabt und die Person am nächsten Tag getroffen
von jemandem aus dieser Runde geträumt
einen Mann auf den Mund geküsst
mir mit jemandem aus dieser Runde ein Bett geteilt
eine Ex von jemandem aus dieser Runde heiß gefunden
den Jungs wegen einer Frau abgesagt und was anderes behauptet
einen Polnischen gemacht und bin wortlos abgehauen
nach dem „letzten Bier“ noch fünf weitere getrunken
bis zum Sonnenaufgang gefeiert
drei Tage hintereinander gefeiert
beim Vorglühen so abgestürzt, dass ich es nicht mehr in den Club geschafft hab
eine Runde für völlig Fremde ausgegeben
einer Frau einen Drink ausgegeben und sie ist direkt danach gegangen
mir von einer Frau einen Drink ausgeben lassen
im Club aus Versehen aufs Frauenklo gegangen
mit einem Fremden im Club beste Freunde fürs Leben geworden
von einer Frau eine falsche Nummer bekommen
selbst eine falsche Nummer rausgegeben
`));

WWE.push(...zeilen(`
beim Vortrinken so abstürzen, dass er den Club nie sieht
heute Nacht auf einer Parkbank schlafen
heute seine Jacke verlieren
heute als Erster am Dönerstand stehen
heute noch heulen
heute noch „Ich liebe euch, Jungs“ sagen
heute den Absacker vorschlagen
heute wortlos abhauen
heute mit dem Türsteher diskutieren
heute auf der Theke tanzen
heute auf dem Klo einschlafen
heute seine Schuhe verlieren
heute mit der falschen Jacke nach Hause gehen
morgen als Erster wieder ein Bier aufmachen
morgen „Nie wieder Alkohol“ sagen
morgen mit einem unbekannten Gegenstand im Bett aufwachen
einen Shot stehen lassen und hoffen, dass es keiner merkt
sein Bier mit unter die Dusche nehmen
auf eine fremde Party gehen und der Star des Abends werden
den Gastgeber nicht kennen und trotzdem dort schlafen
im Club nur an der Bar stehen und meckern
im Club seine Kumpels verlieren und es erst morgens merken
die Garderobenmarke verlieren
sich auf dem Frauenklo verquatschen
einen Fremden zum Trauzeugen ernennen
vom Barkeeper beim Vornamen gegrüßt werden
sich seine Post in die Stammkneipe liefern lassen
auf Malle auf die Bühne geholt werden
auf Malle schon am ersten Abend aufgeben
im Flieger nach Malle schon voll sein
im Urlaub den Pass verlieren
im Urlaub auf einen Hütchenspieler reinfallen
im Urlaub um sieben Uhr früh das Handtuch auf die Liege legen
im Urlaub nach zwei Tagen Heimweh haben
vom Bananenboot fallen und gerettet werden müssen
von einer Möwe beklaut werden
mit Socken in Sandalen rumlaufen
einen peinlichen Tanz auf TikTok posten
mit einem Video viral gehen, für das er sich schämt
bei Wer wird Millionär an der 100-Euro-Frage scheitern
bei Bauer sucht Frau mitmachen
ins Dschungelcamp gehen
bei Let’s Dance die Tanzpartnerin anmachen
bei Love Island als Erster rausfliegen
bei Temptation Island in der ersten Nacht schwach werden
für eine Million ein Jahr auf Sex verzichten
für 500 € einen Kumpel küssen
für 50 € eine ganze Chili essen
für einen Kasten Bier seine Haare abrasieren
für eine Wette in Unterwäsche einkaufen gehen
sein letztes Geld für eine Runde Shots ausgeben
sein Konto am Monatsanfang schon leer haben
im Lotto gewinnen und nach einem Jahr pleite sein
sein ganzes Geld in einen dummen Krypto-Coin stecken
auf einen Online-Betrug reinfallen
eine Frau nur wegen ihres Geldes heiraten
heimlich heiraten und es keinem erzählen
zweimal dieselbe Frau heiraten
dreimal geschieden werden
am Altar „Nein“ sagen
seine eigene Hochzeit verpennen
auf der eigenen Hochzeit als Erster umkippen
auf seinem Junggesellenabschied verloren gehen
beim Antrag den Ring verlieren
nach zwei Wochen mit einer Frau zusammenziehen
nach einer Nacht schon Kindernamen aussuchen
eine Fernbeziehung nach einer Woche aufgeben
eine offene Beziehung vorschlagen und es dann bereuen
fünf Frauen gleichzeitig schreiben und die Namen verwechseln
beim Date den Namen der Frau vergessen
beim ersten Date weinen
beim ersten Date seine Mutter mitbringen
beim ersten Date die Rechnung auf den Cent genau aufteilen
zu einem Date eine Stunde zu spät kommen
ein Date wegen Fußball absagen
eine Frau mit einem Zaubertrick beeindrucken wollen
auf Tinder die eigene Cousine finden
seine Körpergröße auf Tinder falsch angeben
ein Nacktbild in die Familiengruppe schicken
im Bett am meisten reden
im Bett zuerst fertig sein und sofort schlafen
im Bett die Socken anlassen
nach dem Sex „Danke“ sagen
beim Sex nach dem Spielstand schauen
Sex an einem völlig absurden Ort haben
sich beim Sex verletzen und in der Notaufnahme landen
eine Gummipuppe besitzen
die größte Sexspielzeug-Sammlung haben
im Sexshop einen Bekannten treffen
aus Versehen in einem Swingerclub landen und bleiben
sich am FKK-Strand den Hintern verbrennen
für ein Magazin nackt posieren
keine Woche ohne Frauen aushalten
zwei Stunden mit dem Handy auf dem Klo verbringen
drei Tage nicht duschen und es normal finden
seine Unterhose wenden, statt eine neue zu nehmen
das Klo eines Gastgebers verstopfen
im Aufzug furzen und jemand anderen beschuldigen
am lautesten schnarchen
im Schlaf peinliche Sachen reden
nachts zum Kühlschrank schlafwandeln
seinen Wecker zehnmal hintereinander wegdrücken
seinen eigenen Geburtstag verpennen
zu seiner eigenen Beerdigung zu spät kommen
den Geburtstag seiner Freundin vergessen
zwei Stunden im Bad brauchen
heimlich Make-up benutzen
sich den Bart färben
sich Haare transplantieren lassen
sich Botox spritzen lassen
im Gym nur vor dem Spiegel stehen
im Gym nach zehn Minuten aufgeben
bei einem Marathon nach zwei Kilometern ein Taxi nehmen
sich beim Aufstehen den Rücken verrenken
wegen einer Männergrippe sein Testament schreiben
beim Blutabnehmen umkippen
vor einer Spinne schreiend weglaufen
in einem Horrorfilm als Erster sterben
eine Zombie-Apokalypse überleben
auf einer einsamen Insel nach zwei Tagen durchdrehen
auf einer einsamen Insel als Erster Schnaps brennen
auf einer einsamen Insel die anderen aufessen
von einem Schwan verprügelt werden
einen Hund haben, der besser erzogen ist als er
eine Pflanze nach drei Tagen umbringen
beim Kochen die Feuerwehr auslösen
nur von Tiefkühlpizza leben
Nudeln anbrennen lassen
sein Essen fotografieren, bis es kalt ist
die leere Flasche zurück in den Kühlschrank stellen
das letzte Stück Pizza nehmen, ohne zu fragen
Essen bestellen, weil ihm der Weg zum Herd zu weit ist
genau am Tag vom Umzug „krank“ werden
sich eine Bohrmaschine leihen und sie nie zurückgeben
immer sein Portemonnaie vergessen, wenn es ans Zahlen geht
beim Monopoly das Brett umwerfen
beim Kartenspielen betrügen
nach einer Niederlage zwei Tage nicht mehr reden
wegen FIFA einen Controller zerstören
auf dem Fußballplatz nach fünf Minuten ein Sauerstoffzelt brauchen
für eine Schwalbe einen Oscar gewinnen
in der Kreisliga Rot sehen
den Schiedsrichter beleidigen und lebenslang gesperrt werden
mit leerem Tank auf der Autobahn liegen bleiben
seinen Führerschein als Erster verlieren
sich trotz Navi komplett verfahren
am Bahnhof in den falschen Zug steigen
seinen Koffer am Flughafen vergessen
sich vor Gericht selbst verteidigen und verlieren
bei einem Banküberfall den Fluchtwagen fahren
bei einem Banküberfall seinen Ausweis liegen lassen
bei der Polizei sofort alle verpetzen
ein Doppelleben führen
Geheimagent sein und es allen erzählen
eine Sekte gründen
in eine Sekte reingeraten, ohne es zu merken
Bundeskanzler werden
Bürgermeister von einem Kaff werden
Schützenkönig werden
Karnevalsprinz werden
ein Buch schreiben, das keiner liest
Schlagerstar werden
einen Ballermann-Hit schreiben
Mönch werden
Lehrer werden
mit einer komplett dummen Idee Millionen machen
eine Firma gründen und sie nach einem Monat gegen die Wand fahren
an seinem ersten Arbeitstag gefeuert werden
auf der Arbeit schlafen
auf der Weihnachtsfeier eine Kollegin küssen
auf der Weihnachtsfeier dem Chef die Meinung sagen
mit 40 noch jedes Wochenende im Club stehen
mit 60 noch auf Malle im Bierkönig sitzen
im Altersheim die Pflegerinnen anbaggern
sich in der Midlife-Crisis ein Motorrad kaufen
als Erster einen Minivan fahren
als Erster einen Schrebergarten haben
sich als Erster über laute Nachbarn beschweren
der peinlichste Vater der Welt werden
sein Kind nach einem Fußballer benennen
sein Kind nach einer Biermarke benennen
sein Kind im Supermarkt vergessen
bei den Schwiegereltern komplett abstürzen
von seiner Schwiegermutter gehasst werden
mit seiner Schwiegermutter flirten
seine Freundin mit dem Namen der Ex ansprechen
seiner Freundin einen Staubsauger zum Geburtstag schenken
von seiner Freundin Ausgangssperre bekommen
wegen seiner Freundin keine Zeit mehr für die Jungs haben
seine Freundin fragen, was er anziehen soll
einer Frau ein Gedicht schreiben
mit einer Gitarre unter ihrem Fenster stehen
sich wegen einer Frau komplett umstylen
wegen einer Frau vegan werden
sich in eine KI verlieben
mit ChatGPT seine Flirt-Nachrichten schreiben
um drei Uhr nachts eine Sprachnachricht von sechs Minuten schicken
eine Nachricht lesen und drei Wochen nicht antworten
als Erster zusagen und als Letzter absagen
ein Geheimnis keine zehn Minuten für sich behalten
über einen hier lästern, sobald der auf dem Klo ist
heimlich ein Tagebuch führen
heimlich reich sein und es keinem sagen
heimlich noch mit Kuscheltier schlafen
Helene Fischer komplett textsicher mitsingen
ein Karaoke-Duett mit einer völlig Fremden singen
einen Witz erzählen und als Einziger lachen
denselben Witz zum hundertsten Mal erzählen
im falschesten Moment lachen müssen
recht behalten wollen, obwohl er falsch liegt
den anderen ungefragt das Leben erklären
besoffen philosophisch werden
besoffen nur noch Englisch reden
besoffen kuscheln wollen
zu Fuß zehn Kilometer nach Hause laufen, weil das Taxi zu teuer ist
auf dem Heimweg mit einer Laterne reden
im falschen Haus auf dem Sofa einschlafen
mit Klamotten in der Dusche einschlafen
sich nackt aus der eigenen Wohnung aussperren
dem Pizzaboten nackt die Tür aufmachen
mit dem Pizzaboten ein Bier trinken
auf einem Festival sein Zelt nicht wiederfinden
auf einem Festival vier Tage nicht duschen
beim Crowdsurfen fallen gelassen werden
von einem Karnevalswagen fallen
auf dem Schützenfest mit der falschen Frau verschwinden
`));

WAHRHEIT.push(...zeilen(`
Was war dein peinlichster Moment im letzten Jahr?
Wann hast du zuletzt eine Frau angeschrieben und keine Antwort bekommen?
Wie viele Frauen schreibst du gerade parallel?
Was war das Schlimmste, das eine Frau im Bett zu dir gesagt hat?
Was war das beste Kompliment, das du im Bett bekommen hast?
Was magst du im Bett überhaupt nicht?
Was würdest du im Bett gern mal ausprobieren, hast dich aber nie getraut?
Lieber ein Jahr kein Sex oder ein Jahr kein Alkohol?
Was war der verrückteste Ort, an dem du Sex hattest?
Was ist deine Lieblingsstellung und warum?
Wie lange hältst du im Bett durch? Ehrlich.
Hattest du schon mal eine Panne im Bett? Was ist passiert?
Wie oft in der Woche legst du selbst Hand an?
Was ist das Peinlichste, wobei deine Eltern dich erwischt haben?
Hast du schon mal einen Orgasmus vorgetäuscht?
Worauf achtest du bei einer Frau als Erstes?
Was ist dein komischster Fetisch?
Brüste oder Hintern? Begründung vor der ganzen Runde.
Was ist das Verrückteste, das eine Frau mit dir gemacht hat?
Hast du dich schon mal beim Sex gefilmt?
Hast du schon mal für Sex bezahlt oder würdest du es tun?
Würdest du für 10.000 € mit einem Mann rummachen? Und für 1.000 €?
Welchen Mann findest du attraktiv?
Mit wem aus der Runde würdest du eher was anfangen, wenn du müsstest?
Wer aus der Runde wäre der beste Freund für deine Schwester? Wer der schlimmste?
Was hat dich an deiner letzten Freundin am meisten genervt?
Würdest du zu einer deiner Ex zurückgehen? Zu welcher?
Hast du noch Bilder oder Chats von einer Ex auf dem Handy?
Wann hast du zuletzt das Profil deiner Ex angeschaut?
Was würde deine Ex über dich sagen?
Wer hat in deiner letzten Beziehung Schluss gemacht und warum wirklich?
Was war der größte Fehler, den du in einer Beziehung gemacht hast?
Warst du schon mal die Affäre von jemandem?
Hast du schon mal jemanden abserviert und es bereut?
Bei welcher Frau denkst du heute noch: Da hätte ich was machen sollen?
Was ist das Romantischste, das du je gemacht hast?
Was ist das Erbärmlichste, das du je für eine Frau gemacht hast?
Was war deine dümmste Ausrede bei einer Frau?
Welche Lüge steht in deinem Dating-Profil?
Was war dein schlimmstes Tinder-Date?
Wie viele Nachrichten schickst du, bevor du aufgibst?
Wie viele Körbe hast du dieses Jahr kassiert?
Was ist dein peinlichster Chat, den du nie gelöscht hast?
Was ist das peinlichste Foto, das von dir existiert?
Was würden wir auf deinem Handy finden, das uns schockiert?
Wofür hast du zuletzt den Inkognito-Modus benutzt?
Was ist die peinlichste Sache, die du je bestellt hast?
Wofür gibst du viel zu viel Geld aus?
Wie viel Geld hast du gerade auf dem Konto?
Wie viel verdienst du im Monat?
Wem schuldest du gerade noch Geld?
Was war dein teuerster Abend und was davon weißt du noch?
Was war dein schlimmster Kater?
Wann hast du zuletzt gekotzt und wo?
Was ist das Schlimmste, das du jemals besoffen jemandem gesagt hast?
Was hat man dir nach einem Filmriss erzählt, das du nicht glauben wolltest?
Welchen Schnaps kannst du nie wieder trinken und warum?
Hast du heute Abend schon bei einem Schluck geschummelt?
Wer aus der Runde verträgt deiner Meinung nach am wenigsten?
Wer aus der Runde ist besoffen am anstrengendsten?
Mit wem aus der Runde würdest du nie alleine in den Urlaub fahren?
Wen aus der Runde würdest du nachts um vier anrufen?
Wer aus der Runde hat sich am meisten verändert? Zum Guten oder Schlechten?
Wen hier mochtest du am Anfang nicht?
Was nervt dich an {p} am meisten?
Was bewunderst du an {p}?
Was sollte {p} dringend ändern?
Was war dein erster Eindruck von {p}?
Was ist das Peinlichste, das du je mit {p} erlebt hast?
Was hast du {p} bisher verschwiegen?
Würdest du {p} mit deiner Schwester ausgehen lassen?
Wie hoch schätzt du den Bodycount von {p}?
Wenn du mit {p} einen Tag das Leben tauschen könntest: Was würdest du zuerst machen?
Hast du schon mal über {p} gelästert? Was hast du gesagt?
Wem aus der Runde würdest du dein entsperrtes Handy geben? Wem auf keinen Fall?
Wer aus der Runde wird es am weitesten bringen?
Wer aus der Runde sollte dringend zum Friseur?
Wer aus der Runde hatte die beste Freundin? Und wer die schlimmste?
Hast du schon mal ein Geheimnis von jemandem hier weitererzählt?
Was ist die größte Lüge, die du deinen Eltern erzählt hast?
Was dürfen deine Eltern niemals erfahren?
Was war der schlimmste Ärger, den du zu Hause bekommen hast?
Was ist das Illegalste, das du je gemacht hast?
Hattest du schon mal richtig Ärger mit der Polizei?
Was war deine schlimmste Schlägerei und wer hat gewonnen?
Was ist das Gemeinste, das du je jemandem angetan hast?
Bei wem müsstest du dich eigentlich noch entschuldigen?
Was ist dein größtes Talent, das keiner kennt?
Worauf bist du an dir richtig stolz?
Was ist deine größte Unsicherheit?
Was würdest du an deinem Körper sofort ändern?
Wie groß bist du wirklich? Und was sagst du immer?
Wann hast du zuletzt deine Bettwäsche gewechselt?
Wie lange trägst du eine Unterhose maximal?
Pinkelst du unter der Dusche?
Was ist deine ekligste Angewohnheit?
Was war dein peinlichster Moment auf einer Toilette?
Wovor hast du Angst, obwohl es total lächerlich ist?
Bei welchem Film hast du geheult?
Welche Serie schaust du heimlich?
Redest du mit dir selbst? Worüber?
Was war dein schlimmster Moment bei der Arbeit oder in der Uni?
Was würdest du deinem Chef gern mal ins Gesicht sagen?
Was wolltest du als Kind werden und was ist schiefgelaufen?
Wo siehst du dich in zehn Jahren? Ehrlich, nicht schöngeredet.
Glaubst du, dass du irgendwann heiratest?
Was war das Dümmste, worauf du je reingefallen bist?
Was war die dümmste Wette, die du je verloren hast?
Was war die beste Nacht deines Lebens?
Was war die schlimmste Nacht deines Lebens?
Wenn du morgen eine Million hättest: Wem aus der Runde würdest du was abgeben?
Was würdest du tun, wenn du nur noch 24 Stunden zu leben hättest?
Wann warst du zuletzt richtig eifersüchtig?
Was ist das Kindischste, das du immer noch machst?
Was war dein letzter Traum, den du keinem erzählen wolltest?
Wie alt dürfte eine Frau für dich höchstens sein?
Mit welcher Filmfigur würdest du sofort auf ein Date gehen?
Was hast du aus deinem letzten Absturz gelernt? Und hast du dich dran gehalten?
`));

PFLICHT.push(...zeilen(`
Mach 15 Burpees. Die Runde zählt laut mit.
Halte zwei volle Flaschen 45 Sekunden mit gestreckten Armen.
Mach 30 Sekunden Luftgitarre zu einem Song, den {p} aussucht.
Sing die Nationalhymne, aber als Schlager.
Tanz zu einem Ballermann-Hit, als wärst du der Star auf der Megapark-Bühne.
Rap 20 Sekunden über {p}.
Mach ein Liebesgedicht über {p}. Vier Zeilen, muss sich reimen.
Erfinde einen Werbespot für das Getränk von {p}.
Halte eine Trauerrede auf deine Leber.
Halte eine Hochzeitsrede für {p}, 30 Sekunden.
Rede bis zu deiner nächsten Runde mit bayerischem Akzent.
Rede bis zu deiner nächsten Runde mit Mickymaus-Stimme.
Flüster bis zu deiner nächsten Runde.
Beende bis zu deiner nächsten Runde jeden Satz mit „mein Herr“.
Antworte bis zu deiner nächsten Runde auf alles mit einer Gegenfrage.
Sag bis zu deiner nächsten Runde kein einziges Mal „ich“. Pro Fehler {1}.
Bleib bis zu deiner nächsten Runde stehen.
Setz dich bis zu deiner nächsten Runde auf den Boden.
Halte bis zu deiner nächsten Runde Händchen mit {p}.
Schau {p} 30 Sekunden tief in die Augen. Wer lacht, trinkt {3}.
Flirte {p} an, als wärt ihr beim ersten Date.
Mach {p} drei Komplimente, ohne zu lachen.
Bring einen Anmachspruch bei {p}. Die Runde gibt Punkte. Unter 6: {3}.
Gib {p} einen Kuss auf die Wange. Oder trink {5}.
Fütter {p} mit einem Snack. Ganz langsam.
Trink mit {p} Brüderschaft, jeder {3}.
Trag {p} einmal durchs Zimmer. Oder {4}.
Tausch mit {p} ein Kleidungsstück. Bis zum Spielende.
Lass {p} dir eine neue Frisur machen. Bleibt mindestens eine Stunde.
Lass {p} dein Profilbild für den Rest des Abends aussuchen.
Lass {p} deine Playlist laut vorlesen. Pro peinlichem Song {1}.
Lass {p} eine deiner WhatsApp-Unterhaltungen aussuchen und lies die letzten fünf Nachrichten vor.
Zeig der Runde deinen letzten Screenshot und erklär ihn.
Zeig der Runde das älteste Foto auf deinem Handy.
Zeig das hässlichste Selfie auf deinem Handy.
Zeig der Runde deine drei meistgenutzten Apps.
Zeig der Runde deine letzten drei Online-Bestellungen.
Lies deine letzte Nachricht an deine Mutter vor, aber mit Erotik-Stimme.
Lies eine beliebige Nachricht auf deinem Handy vor wie ein Nachrichtensprecher.
Lies die Rückseite einer Flasche vor, als wäre es ein Erotikroman.
Schick einem Kumpel, der nicht hier ist, ein Bild von deinem Fuß. Ohne Text.
Schick deinem letzten Chat nur das Wort „Interessant“.
Schick drei Leuten „Ich hab’s getan“ und antworte erst in einer Stunde.
Schick deiner Mutter „Was wäre, wenn ich auswandere?“.
Schick deinem Vater ein Herz. Nur ein Herz.
Schick eine Sprachnachricht mit einem Ballermann-Refrain an deinen letzten Chat.
Schick das beste Bild, das du von {p} hast, in eure Gruppe.
Antworte auf die erste Story, die du siehst, mit „Stark, weiter so!“.
Kommentier das neueste Bild in deinem Feed mit drei Feuer-Emojis.
Ruf einen Kumpel an und leg erst auf, wenn er lacht.
Ruf jemanden an und frag ganz ernst, wie man Nudeln kocht.
Bestell bei {p} „telefonisch“ eine Pizza. Er macht es dir so schwer wie möglich.
Frag deine Mutter per Nachricht, ob du adoptiert bist. Auflösen nach zwei Minuten.
Mach ein Selfie mit schlimmstem Duckface und nimm es eine Stunde als Profilbild.
Mach mit {p} ein Pärchenfoto für die Gruppe.
Stell mit {p} eine berühmte Filmszene nach. Die Runde muss sie erraten.
Stell mit {p} eine Sexstellung nach. Angezogen. Die Runde gibt ihr einen Namen.
Spiel eine Geburt nach. {p} ist die Hebamme.
Spiel eine Stripperin, die Feierabend haben will.
Spiel 20 Sekunden einen Gorilla, der um ein Weibchen wirbt.
Spiel ein Huhn, das gerade ein Ei legt.
Krabbel einmal um den Tisch und bell.
Klatsch bis zu deiner nächsten Runde nach jedem Witz wie eine Robbe.
Mach {p} nach, bis jemand lacht.
Lauf einmal wie ein Model durch den Raum, mit Drehung.
Mach den Moonwalk. Die Runde entscheidet, ob es einer war.
Balancier einen Bierdeckel auf dem Kopf, einmal durchs Zimmer. Fällt er: {3}.
Balancier einen Löffel 10 Sekunden auf der Nase. Fällt er: {2}.
Wirf einen Kronkorken aus zwei Metern in ein Glas. Du hast fünf Versuche, sonst {4}.
Zieh dir die Schuhe mit geschlossenen Augen aus und wieder an, mit Schleife.
Zieh deine Socken über die Hände, bis du wieder dran bist.
Zieh deine Hose auf links an. Oder trink {5}.
Zieh dein T-Shirt aus, bis du wieder dran bist.
Zeig deinen Bauch und spann ihn 20 Sekunden an. Die Runde zählt die Muskeln.
Lass {p} an deinen Achseln riechen. Er gibt eine ehrliche Bewertung.
Lass dir von {p} ein Gesicht auf den Bauch malen.
Schreib mit dem Hintern deinen Namen in die Luft.
Schreib deinen Namen mit der schwachen Hand. Kann ihn keiner lesen: {3}.
Zeichne in 30 Sekunden ein Porträt von {p}. Er entscheidet, ob du {4} trinkst.
Iss ein Stück Zitrone, ohne das Gesicht zu verziehen. Keine da: {4}.
Iss zwei Salzstangen oder Kekse und pfeif danach sofort ein Lied.
Trink {3} aus einem Gefäß, das kein Glas ist. {p} sucht es aus.
Trink {2}, während du auf einem Bein stehst.
Trink bis zu deiner nächsten Runde nur mit der schwachen Hand.
Hol allen in der Runde Nachschub. Wie ein Butler.
Sei der persönliche Diener von {p}, bis du wieder dran bist.
Jeder stellt dir eine Ja-Nein-Frage. Du antwortest ehrlich und sofort.
Nenn zu jedem in der Runde eine Schwäche. Wer beleidigt ist, trinkt {2}.
Sortier die Runde nach Attraktivität. Laut. Mit Begründung.
Sortier die Runde nach Trinkfestigkeit. Der Letzte trinkt {3} zum Üben.
Spiel deinen schlimmsten Korb nach. {p} spielt die Frau.
Erzähl einen Flachwitz. Wer lacht, trinkt {2}. Lacht keiner, trinkst du {4}.
Erklär in 30 Sekunden ernsthaft, warum {p} Bundeskanzler werden sollte.
Erklär der Runde die Abseitsregel, ohne „Ball“ und „Tor“ zu sagen.
Sag dreimal schnell „Brautkleid bleibt Brautkleid und Blaukraut bleibt Blaukraut“. Pro Fehler {2}.
Sag „Fischers Fritze fischt frische Fische“ fünfmal, immer schneller. Versprecher: {3}.
Zähl in einem Atemzug so weit, wie du kannst. Unter 50: {3}.
Nenn in 15 Sekunden zehn Frauennamen. Geschafft: verteile {4}. Nicht geschafft: {3}.
Geh vor die Tür und komm als völlig neuer Charakter wieder rein. Gilt bis zu deiner nächsten Runde.
Ruf aus dem Fenster: „Es ist angerichtet!“
Umarme jeden in der Runde. Mindestens drei Sekunden.
Mach zwei Minuten lang alles nach, was {p} macht. Auch trinken.
Spiel 30 Sekunden Fitnesstrainer. Alle müssen mitmachen, wer nicht will, trinkt {2}.
Hypnotisier {p}. Er muss mitspielen.
Lies {p} aus der Hand und sag ihm seine Zukunft mit Frauen voraus.
`));

const vg = (typ, s) => VORGLUEHEN.push(...paare(s).map(z => [typ, ...z]));

vg('a', `
{p}, nenn in 10 Sekunden 5 Cocktails. Geschafft: verteile {3}. Nicht geschafft: {3}.
{p}, nenn in 10 Sekunden 5 Schnapssorten. Geschafft: verteile {3}. Nicht geschafft: {3}.
{p}, nenn in 10 Sekunden 5 Kosenamen, die du nie benutzen würdest. Nicht geschafft: {3}.
{p}, nenn in 15 Sekunden 8 Bundesligavereine. Geschafft: verteile {4}. Nicht geschafft: {3}.
{p}, nenn in 15 Sekunden 7 Länder, die mit einem Vokal anfangen. Pro fehlendem Land {1}.
{p}, nenn in 10 Sekunden 5 Ballermann-Sänger. Nicht geschafft: {4}. Bildungslücke.
{p}, nenn 3 Lieder mit „Bier“ oder „Saufen“ im Text. Pro Lücke {2}.
{p}, buchstabier „Jägermeister“ rückwärts. Fehler: {3}.
{p}, buchstabier den Nachnamen von {p2} rückwärts. Fehler: {3}. Richtig: er {3}.
{p}, rechne 17 mal 6 im Kopf, fünf Sekunden Zeit. Falsch (nicht 102): {3}.
{p}, rechne 144 geteilt durch 12 plus 19, fünf Sekunden Zeit. Falsch (nicht 31): {3}.
{p}, sag alle Monate rückwärts auf, ohne Pause. Fehler: {3}.
{p}, schätz, wie spät es ist. Pro 10 Minuten daneben {1}.
{p}, schätz den Akkustand von {p2}. Mehr als 10 Prozent daneben: {3}. Sonst er {3}.
{p}, schätz, wie viele Kontakte {p2} im Handy hat. Mehr als 50 daneben: {3}. Sonst er {3}.
{p}, sag der Runde, welche Schuhgröße {p2} hat. Falsch: {2}. Richtig: er {3}.
{p}, welche Augenfarbe hat {p2}? Nicht hingucken! Falsch: {3}.
{p}, schließ die Augen. Was hat {p2} heute an? Pro Fehler {1}.
{p}, wo hast du {p2} kennengelernt? Seid ihr euch nicht einig, trinkt ihr beide {3}.
{p}, wann hat {p2} Geburtstag? Falsch: {4}. Richtig: verteile {4}.
{p}, erzähl die peinlichste Geschichte, die du mit {p2} erlebt hast. Er darf sich mit {4} freikaufen.
{p}, beschreib {p2} in drei Worten. Ist er beleidigt, trinkst du {3}. Ist er gerührt, trinkt er {3}.
{p}, gib {p2} einen neuen Spitznamen. Wer ihn in den nächsten Karten vergisst, trinkt {1}.
{p}, was war dein erster Eindruck von {p2}? War er schlecht, trinkst du {2}. War er gut, trinkt er {2}.
{p}, was würdest du an {p2} ändern, wenn du könntest? Danach trinkt ihr beide {2} auf die Freundschaft.
{p}, stoß mit {p2} an und trinkt beide {3}. Wer dabei wegguckt, trinkt nochmal {3}. Sieben Jahre schlechter Sex, ihr wisst Bescheid.
{p}, welchen Job würde {p2} niemals schaffen? Stimmt die Runde zu, trinkt er {3}.
{p}, verkauf der Runde {p2} als Traummann, 20 Sekunden. Überzeugt: er verteilt {3}. Nicht überzeugt: ihr beide {3}.
{p}, erfinde eine Tinder-Bio für {p2}. Lacht die Runde, trinkt er {3}. Lacht keiner, du.
{p}, such {p2} aus seinen Fotos ein neues Profilbild aus. Er nimmt es oder trinkt {4}.
{p}, schreib {p2} jetzt eine Liebes-SMS. Er liest sie laut vor. Wer zuerst lacht, trinkt {3}.
{p}, du bist Richter: Wer hat diese Woche den größten Mist gebaut? Urteil: {4}.
{p}, du bist Arzt. Stell {p2} eine Diagnose und verschreib ihm {3}.
{p}, du bist Reiseleiter. Wo geht es heute Abend noch hin? Wer meckert, trinkt {2}.
{p}, du bist ab jetzt Glücksbringer. Jeder, der mit dir anstößt, darf {1} verteilen. Gilt fünf Karten.
{p}, du bist König für eine Karte: Gib einen Befehl. Wer nicht gehorcht, trinkt {4}.
{p}, du bist zehn Sekunden Türsteher. {p2} muss rein und bettelt. Lässt du ihn nicht rein, trinkt er {3}. Sonst du.
{p}, erklär deinem Opa, was OnlyFans ist. {p2} spielt den Opa. Wer lacht, trinkt {3}.
{p}, erklär einen Film so schlecht wie möglich. Errät ihn keiner, trinken alle {2}. Sonst verteilt der Schnellste {3}.
{p}, summ ein Lied. Wer es zuerst errät, verteilt {3}. Errät es keiner, trinkst du {3}.
{p}, stell ein Tier ohne Geräusche dar. Errät es keiner in 15 Sekunden: {3}.
{p}, stell einen Promi dar, ohne zu reden. Errät ihn keiner in 20 Sekunden: {3}.
{p}, mach ein Geräusch, das du im Bett machst. Wer zuerst lacht, trinkt {2}.
{p}, sing den nächsten Satz, den du sagst. Vergisst du es: {3}.
{p}, jodel. Wirklich. Oder {4}.
{p}, pfeif die Melodie von einem Kinderlied. Errät sie keiner: {3}.
{p}, beatboxe, während {p2} rappt. Vier Zeilen. Findet die Runde es schlecht, trinkt ihr beide {3}.
{p}, sprich 20 Sekunden ohne „äh“ über das Thema Bierdeckel. Pro „äh“ {1}.
{p}, halte eine Rede, warum genau du heute Abend eine Frau kennenlernst. Glaubt dir keiner: {3}.
{p}, sag „Zwischen zwei Zwetschgenzweigen zwitschern zwei Schwalben“ dreimal schnell. Fehler: {3}.
{p}, sag „Der Cottbuser Postkutscher putzt den Cottbuser Postkutschkasten“. Fehler: {3}.
{p}, rede ab jetzt bis zu deiner nächsten Karte wie ein Adliger aus dem Mittelalter. Vergisst du es: {3}.
{p}, du darfst bis zu deiner nächsten Karte nur noch Fragen stellen. Pro Aussage {1}.
{p}, duz keinen mehr bis zu deiner nächsten Karte. Pro Fehler {1}.
{p}, trink bis zu deiner nächsten Karte nur mit dem kleinen Finger abgespreizt. Vergisst du es: {2}.
{p}, rede bis zu deiner nächsten Karte von dir nur in der dritten Person. Pro Fehler {1}.
{p}, leg deine Füße bis zu deiner nächsten Karte auf {p2}. Wer sich beschwert, trinkt {2}.
{p}, setz dich bis zur nächsten Karte auf den Schoß von {p2}. Oder ihr trinkt beide {4}.
{p}, setz dich bis zu deiner nächsten Karte unter den Tisch. Oder trink {5}.
{p}, gib {p2} ein High five. Verfehlt ihr euch oder klingt es lasch, trinkt ihr beide {2}.
{p}, umarm {p2} fünf Sekunden lang. Danach trinkt ihr beide {2}.
{p}, erfinde mit {p2} in 15 Sekunden einen Handschlag. Klappt er nicht auf Anhieb: beide {3}.
{p}, tanz 15 Sekunden ohne Musik. Wer mitmacht, darf {1} verteilen.
{p}, mach 10 Hampelmänner und zähl dabei rückwärts. Verzählst du dich: {3}.
{p}, mach 10 Kniebeugen. Bei jeder trinkt {p2} mitleidig einen winzigen Schluck. Danach du {2}.
{p}, berühr mit den Händen deine Zehen, Beine gerade. Schaffst du es nicht: {3}. Alter Mann.
{p}, balancier dein Glas auf dem Handrücken, fünf Sekunden. Verschüttest du was: {4}.
{p}, wirf einen Kronkorken in ein leeres Glas, drei Versuche. Pro Treffer verteilst du {2}. Kein Treffer: {3}.
{p}, dreh eine Flasche. Auf wen sie zeigt, der trinkt {3}. Zeigt sie auf dich, {5}.
{p}, flipp einen Bierdeckel und fang ihn, drei Versuche. Geschafft: verteile {4}. Sonst {3}.
{p}, mach einen Flaschenwurf mit einer Plastikflasche, drei Versuche. Steht sie: verteile {5}. Sonst {3}.
{p}, würfel oder nenn eine Zahl von 1 bis 6, {p2} rät sie. Richtig: du trinkst so viele Schlücke. Falsch: er.
{p}, denk an eine Zahl von 1 bis 10. Jeder rät einmal. Wer trifft, verteilt {3}. Trifft keiner, trinken alle {1}.
{p}, versteck einen Kronkorken in einer Hand. {p2} rät. Richtig: du {3}. Falsch: er {3}.
{p}, wirf eine Münze. Kopf: alle anderen {2}. Zahl: du {4}.
{p}, rechts oder links? Dein Nachbar auf der Seite trinkt {3}. Der auf der anderen darf {2} verteilen.
{p}, zeig mit geschlossenen Augen auf jemanden, nachdem du dich einmal gedreht hast. Der trinkt {3}.
{p}, wer hat dir zuletzt einen ausgegeben? Ist er hier, verteilt er {3}. Ist er nicht hier, trinkst du {3}.
{p}, wem hier schuldest du noch was? Der verteilt {3}. Fällt dir keiner ein, trinkst du {2}.
{p}, wer hier ist der schlechteste Wingman? Er trinkt {3}.
{p}, wer hier hat heute die schlechteste Laune? Der trinkt {3}, bis sie besser ist.
{p}, wer hier würde im Dschungel als Erster sterben? Der trinkt {3}.
{p}, wer hier würde dich für eine Million verraten? Der trinkt {3}. Streitet er es ab, nochmal {1}.
{p}, wer hier ist der beste Tänzer? Er beweist es zehn Sekunden oder trinkt {4}.
{p}, wer hier hat die peinlichsten Eltern? Der trinkt {2}. Auf die Eltern.
{p}, wer hier gibt am meisten mit Frauen an, obwohl nichts läuft? Der trinkt {4}.
{p}, wer hier hat dich schon mal am schlimmsten verarscht? Rache: {4}.
{p}, wer hier hat heute am wenigsten getrunken? Der holt auf mit {4}.
{p}, wer hier würde beim Banküberfall als Erster heulen? Der trinkt {3}.
{p}, such dir einen Beschützer. Bis zu deiner nächsten Karte trinkt er die Hälfte deiner Schlücke mit.
{p}, such dir einen Gegner. Immer wenn du trinkst, trinkt er einen mit. Gilt fünf Karten.
{p}, verteile {5}. Aber keiner darf mehr als {2} bekommen.
{p}, verteile {3} an den, der dir am nächsten sitzt. Danach {2} an den, der am weitesten weg sitzt.
{p}, verteile {6} – und trink selbst die Hälfte davon.
{p}, trink {3}. Oder verdopple und gib es an {p2} weiter. Er darf nicht zurückgeben.
{p}, trink {2} und schweig eine Minute. Redest du, nochmal {3}.
{p}, trink {3} in Zeitlupe. Die Runde macht die Geräusche dazu.
{p}, trink {2}, während {p2} dir das Glas hält. Kleckert er, trinkt er {3}.
{p}, trink einen Schluck für jedes Mal, dass du heute schon auf dem Klo warst. Mindestens {2}.
{p}, trink einen Schluck für jede Beziehung, die du hattest. Keine? Dann {4}.
{p}, trink einen Schluck für jeden Pflichtanruf bei deiner Oma, den du noch machen müsstest. Mindestens {2}.
{p}, trink einen Schluck für jeden Buchstaben in deinem Vornamen. Beschwer dich bei deinen Eltern.
{p}, trink {2} auf deine letzte Ex. Kennt jemand hier ihren Namen, trinkt er mit.
{p}, erzähl deinen schlimmsten Korb. Wer schon einen schlimmeren hatte, darf {3} verteilen. Sonst verteilst du.
{p}, erzähl zwei Wahrheiten und eine Lüge. Wer die Lüge nicht findet, trinkt {3}. Finden sie alle, trinkst du {4}.
{p}, erzähl eine Geschichte von dir. {p2} sagt: wahr oder erfunden? Wer falsch liegt, trinkt {3}.
{p}, erzähl einen Witz. Lacht {p2}, trinkt er {3}. Lacht er nicht, trinkst du {3}.
{p}, was war das Peinlichste, das dir beim Sex passiert ist? Erzählen oder {5}.
{p}, was war dein verrücktester Ort für Sex? Wer einen besseren hat, verteilt {3}. Hat keiner einen, verteilst du.
{p}, was war dein längstes Mal ohne Sex? Wer länger ausgehalten hat, verteilt {3}.
{p}, was ist dein bester Anmachspruch? Vorführen an {p2}. Wirkt er, trinkt er {2}. Wirkt er nicht, du {3}.
{p}, was ist deine Lieblingsstellung? Wer dieselbe hat, trinkt {2} mit dir.
{p}, was ist dein No-Go bei einer Frau? Wer schon mal mit so einer was hatte, trinkt {3}.
{p}, welche Serie würdest du nie zugeben? Zugeben oder {4}.
{p}, welcher Song ist dir peinlich, aber du kannst jedes Wort? Sing eine Zeile oder {4}.
{p}, welches Tier wäre {p2}? Die Runde stimmt zu: er trinkt {2}. Die Runde lacht ihn aus: {3}.
{p}, bestes Bier der Welt? Wer widerspricht, trinkt {2}. Widersprechen alle, trinkst du {4}.
{p}, Pizza mit Ananas: ja oder nein? Wer anderer Meinung ist als du, trinkt {2}.
{p}, öffne deine Musik-App. Das zuletzt gehörte Lied läuft jetzt. Ist es peinlich, trinkst du {4}.
{p}, zeig der Runde dein meistgenutztes Emoji. Ist es ein Herz, trinkst du {3}. Sonst verteilst du {2}.
{p}, öffne deine Notizen und lies die oberste vor. Oder {4}.
{p}, zeig der Runde dein Hintergrundbild. Die Runde bewertet. Unter 6: {3}.
{p}, öffne YouTube oder TikTok. Das erste Video auf der Startseite wird kommentiert. Ist es peinlich: {3}.
{p}, schick {p2} das schlimmste Bild, das du von ihm hast. Er trinkt {2}. Hast du keins, trinkst du {3}.
{p}, schreib deinem letzten Match oder Chat mit einer Frau „Weißt du, was ich an dir mag?“. Und dann erst mal nichts. Oder {5}.
{p}, schreib einem Kumpel, der heute nicht da ist: „Du fehlst. Leider hast du was verpasst.“ Antwortet er sofort, verteilst du {4}.
{p}, ruf jemanden an, der heute abgesagt hat, und alle rufen „Lauch!“. Geht er nicht ran, trinkst du {3}.
{p}, zeig der Runde deinen Standort von letztem Samstag um Mitternacht. Keine Ahnung mehr? {4}.
{p}, welcher Wochentag war der letzte, an dem du nichts getrunken hast? War es gestern, verteilst du {2}. Sonst {3}.
{p}, was ist das Dümmste, das du dir je gekauft hast? Wer es auch hat, trinkt {3} mit dir.
{p}, wie viel hast du heute schon für Alkohol ausgegeben? Wer mehr ausgegeben hat, verteilt {3}.
{p}, lies die Zutaten oder das Etikett deines Getränks sexy vor. Lacht einer, trinkt er {2}.
{p}, mach aus „{p2}“ einen Reim. Lacht die Runde, trinkt er {3}. Sonst du {2}.
{p}, flüster {p2} was ins Ohr. Wird er rot oder lacht, trinkt er {3}. Sonst du {3}.
{p}, gib {p2} eine Nackenmassage bis zur nächsten Karte. Oder {4}.
{p}, zeig deine Socken. Passen sie nicht zusammen oder haben ein Loch: {4}. Sonst verteilst du {2}.
{p}, riech an deinem T-Shirt. Wie frisch ist es? Lügst du, entscheidet {p2} und du trinkst {4}.
{p}, finde in 20 Sekunden etwas Rotes im Raum und bring es her. Zu langsam: {3}.
{p}, hol in 30 Sekunden den peinlichsten Gegenstand, den du in diesem Raum findest. Wem er gehört, der trinkt {3}.
{p}, du moderierst die nächsten drei Karten wie ein Boxkampf-Ansager. Vergisst du es: {3}.
{p}, du musst die nächsten drei Karten mit einem Trinkspruch eröffnen. Fällt dir keiner ein: {2}.
{p}, bring einen Trinkspruch, der sich reimt. Alle trinken {2}. Reimt er sich nicht, trinkst du {5}.
{p}, erfinde ein neues Trinkspiel in 20 Sekunden. Ist es gut, trinken alle {2}. Ist es Mist, du {4}.
{p}, welche drei Dinge nimmst du mit in den Club? Sagt jemand „Kondom“ vor dir, trinkst du {3}.
{p}, entscheide: Entweder {p2} trinkt {4} oder ihr trinkt beide {2}.
{p}, entscheide: Entweder du trinkst {5} oder alle anderen {2}. Die Runde merkt sich das.
`);

vg('g', `
Alle mit schwarzem Oberteil trinken {2}. Alle mit weißem auch. Der Rest {3}.
Alle, die Sneaker tragen: {2}. Wer nur Socken anhat: {3}.
Alle mit Bart trinken {2}. Alle ohne Bart {3}. Wachs mal.
Alle mit einem Tattoo: {2}. Wer keins hat, trinkt {3} auf die Haut seiner Mutter.
Alle, die größer als 1,80 m sind: {3}. Alle anderen {2} aus Solidarität.
Alle, die Brillen oder Kontaktlinsen tragen: {2}. Damit ihr auch was nicht seht.
Alle mit einem iPhone trinken {2}. Alle mit Android verteilen {1}.
Alle, deren Handy gerade unter 50 Prozent hat: {3}.
Alle, deren Vorname ein „a“ enthält: {3}. Der Rest {2}.
Alle, deren Vorname mehr als vier Buchstaben hat: {2}. Die anderen {3}, kurz und schmerzlos.
Alle, die im Winter geboren sind, trinken {3}. Sommerkinder {2}.
Alle mit einem älteren Bruder oder einer älteren Schwester: {2}. Einzelkinder {4}, endlich teilt mal jemand.
Alle, die noch bei ihren Eltern wohnen: {3}. Prost auf Mama.
Alle, die morgen arbeiten oder lernen müssen: {3}. Mutig.
Alle, die heute schon Sport gemacht haben, verteilen {2}. Alle anderen trinken {3}.
Alle, die heute noch kein Wasser getrunken haben: ein großer Schluck Wasser. Danach {2} vom Richtigen.
Alle, die diese Woche schon einmal betrunken waren: {3}.
Alle, die diese Woche Döner hatten, trinken {2}. Wer keinen hatte, {3}. Schwach.
Alle, die schon mal aus einem Club geflogen sind: {3}. Die anderen {1} auf die Anständigkeit.
Alle, die schon mal was mit einer Kollegin hatten: {3}.
Alle, die schon mal im Auto Sex hatten: {2}. Alle anderen {3} als Trost.
Alle, die schon mal nackt erwischt wurden: {3}.
Alle, die ihre Ex noch auf Insta haben: {3}.
Alle, die heute schon an ihre Ex gedacht haben: {3}. Ehrlich!
Alle, die diese Woche Pornos geschaut haben: {2}. Wer nicht trinkt, trinkt fürs Lügen {4}.
Alle, die gerade mit mehr als einer Frau schreiben: {4}.
Alle, die ein Kondom dabeihaben, verteilen {3}. Optimisten. Der Rest trinkt {2}.
Alle, die schon mal gesagt haben „Nur noch ein Bier“ und dann fünf hatten: {3}.
Alle, die schon mal beim Vorglühen eingeschlafen sind: {4}.
Alle, die schon mal mit fremder Jacke heimgegangen sind: {3}.
Alle, die einen Song von Helene Fischer komplett mitsingen können: {3}.
Alle, die schon mal besoffen bei McDonald’s eingepennt sind: {4}.
Alle, die schon mal im Krankenhaus gelandet sind, weil sie was Dummes gemacht haben: {3}.
Alle, die Schalke, den HSV oder einen anderen Leidensverein mögen: {3}. Ihr braucht es.
Alle, die heute ein Deo benutzt haben: {1}. Die anderen {4} und ab ins Bad.
Alle tauschen mit dem rechten Nachbarn das Glas und trinken {2}.
Alle wechseln den Platz. Wer zuletzt sitzt: {4}.
Alle machen ein Selfie mit hässlichem Gesicht. Der Schönste trinkt {3}.
Alle trinken {2} mit links. Wer rechts genommen hat, {3} hinterher.
Alle stoßen einzeln miteinander an, mit Blickkontakt. Wer wegguckt, trinkt {3}.
Alle trinken {2} mit geschlossenen Augen. Wer blinzelt, nochmal {2}.
Alle trinken {2} im Stehen. Wer sich zuerst setzt, trinkt {2} extra.
Alle trinken {2} auf den, der heute nicht dabei ist. Wer weiß, warum er fehlt, trinkt nochmal {1}.
Alle trinken {2} auf {p}. {p} trinkt {3} auf euch.
Alle trinken {3}, außer {p}. {p} darf zugucken und grinsen.
Alle halten ihr Glas hoch. Wer zuerst absetzt, trinkt {4}.
Alle halten den Atem an. Wer zuerst Luft holt: {3}.
Alle sagen gleichzeitig eine Zahl von 1 bis 5. Wer dieselbe hat wie ein anderer, trinkt {3}.
Alle zeigen gleichzeitig Schere, Stein oder Papier gegen {p}. Wer gegen ihn verliert, trinkt {3}.
Alle legen ihr Handy in die Mitte. Bei wem es zuerst vibriert, der trinkt {4}.
Alle summen dasselbe Lied, ohne sich abzusprechen. Klappt es nicht: alle {3}.
Wer zuletzt aufsteht und „Skandal!“ ruft, trinkt {3}.
Wer zuletzt einen Finger auf die Nase legt, trinkt {3}.
Wer zuletzt unter dem Tisch ist, trinkt {4}.
Wer zuletzt etwas Blaues berührt, trinkt {3}.
Wer zuletzt an die Wand fasst, trinkt {3}.
Wer zuletzt sein Glas hochhält, trinkt {3} daraus.
Wer zuletzt einen Schuh ausgezogen hat, trinkt {3}.
Wer zuletzt gekommen ist heute Abend, trinkt {3}. In der Tür, ihr Schweine.
Wer zuletzt beim Friseur war, verteilt {3}. Wer am längsten nicht war, trinkt sie.
Wer zuletzt gelacht hat, trinkt {2}.
Wer zuletzt auf sein Handy geguckt hat, trinkt {3}.
Wer zuletzt beim Sport war, verteilt {3}.
Wer den kürzesten Heimweg hat, trinkt {3}. Er schafft es ja noch.
Wer den weitesten Heimweg hat, trinkt {2} Wegzehrung.
Wer die meisten Apps offen hat, trinkt {3}.
Wer die längsten Haare hat, trinkt {3}. Wer die kürzesten hat, auch.
Wer die größte Schuhgröße hat, verteilt {3}. Ihr wisst, was man sagt.
Wer die meisten ungelesenen Nachrichten hat, trinkt {3}. Beliebt oder unhöflich?
Wer den ältesten Führerschein hat, trinkt {2}. Wer keinen hat, {4}.
Wer den teuersten Gegenstand am Körper trägt, trinkt {3}. Bonze.
Wer zuerst ein Feuerzeug auf den Tisch legt, verteilt {4}.
Wer zuerst einen Schlüssel auf den Tisch legt, verteilt {3}. Der Letzte trinkt sie.
Wer zuerst einen Fünf-Euro-Schein zeigt, verteilt {4}.
Wer zuerst ein Foto von {p} auf dem Handy findet, verteilt {4}.
Auf drei zeigen alle auf den schlechtesten Verlierer. Meiste Finger: {3}.
Auf drei zeigen alle auf den, der heute am frischesten aussieht. Meiste Finger: verteilt {4}.
Auf drei zeigen alle auf den, der am ehesten heimlich Schlager hört. Meiste Finger: {3}.
Auf drei zeigen alle auf den, der am längsten im Bad braucht. Meiste Finger: {3}.
Auf drei zeigen alle auf den, der am wenigsten schuftet. Meiste Finger: {4}.
Auf drei zeigen alle auf den größten Frauenversteher. Meiste Finger: verteilt {4}.
Auf drei zeigen alle auf den, der heute noch der Ex schreibt. Meiste Finger: {4} und Handy abgeben.
Auf drei zeigen alle auf den, den man am ehesten der Mutter vorstellen kann. Meiste Finger: {3}, du Langweiler.
Auf drei halten alle 1 bis 5 Finger hoch. Wer alleine mit seiner Zahl ist, verteilt {3}.
Daumenabstimmung: Ist {p} schon voll? Mehrheit ja: {p} trinkt ein Wasser. Mehrheit nein: {p} trinkt {4}.
Daumenabstimmung: Ist {p} heute gut angezogen? Mehrheit nein: {3}. Mehrheit ja: verteilt {3}.
Kategorie: Dinge, die man im Club verliert. {p} fängt an. Wer stockt: {3}.
Kategorie: Cocktails. {p} fängt an. Wer stockt: {3}.
Kategorie: Ausreden, um nicht mehr mitzutrinken. {p} fängt an. Wer stockt: {4}.
Kategorie: Städte auf Mallorca oder andere Urlaubsorte. {p} fängt an. Wer stockt: {3}.
Kategorie: Fußballer mit Glatze. {p} fängt an. Wer stockt: {3}.
Kategorie: Anmachsprüche. {p} fängt an. Wer stockt: {3}.
Kategorie: Wörter für „betrunken“. {p} fängt an. Wer stockt: {3}.
Kategorie: Wörter für Brüste. {p} fängt an. Wer stockt: {3}.
Kategorie: Wörter für Penis. {p} fängt an. Wer stockt: {3}.
Kategorie: Dinge, die länger halten als eure letzte Beziehung. {p} fängt an. Wer stockt: {3}.
Kategorie: Filme mit mindestens zwei Teilen. {p} fängt an. Wer stockt: {3}.
Kategorie: Dinge, die man nach Sex nicht sagen sollte. {p} fängt an. Wer stockt: {3}.
Kategorie: Dinge, die in jede Männerwohnung gehören. {p} fängt an. Wer stockt: {3}.
Kategorie: Frauennamen mit L. {p} fängt an. Wer stockt: {3}.
Kategorie: Dinge, die {p} gut kann. {p2} fängt an. Wer stockt: {3}.
Kategorie: Dinge, die {p} nicht kann. {p2} fängt an. Wer stockt: {3}.
Reihum: Jeder sagt ein Wort und ihr baut daraus einen versauten Satz. Wer ihn beendet, verteilt {3}.
Reihum: Jeder wiederholt „Ich packe meinen Koffer“ und nimmt was Versautes mit. Wer was vergisst: {3}.
Reihum: Jeder nennt ein Wort mit dem letzten Buchstaben vom vorherigen Wort. Wer stockt: {3}.
Reihum: Jeder sagt etwas Nettes über seinen rechten Nachbarn. Wer lacht oder nichts findet: {3}.
Reihum: Jeder macht ein Tiergeräusch, keins doppelt. Wer patzt: {3}.
Reihum: Zählt bis 10, aber keiner sagt, wer dran ist. Reden zwei gleichzeitig, trinken alle {2} und ihr fangt neu an. Drei Versuche.
Reihum: Jeder rülpst. Wer nicht kann: {3}.
Reihum: Jeder schätzt, wie alt {p} im Kopf ist. Wer am weitesten von der Ansage von {p} weg liegt: {3}.
Wasserfall andersrum! {p} fängt an, dann geht es links herum. Keiner hört auf, bevor sein Vordermann aufhört.
Stille Runde: Keiner redet bis zur nächsten Karte. Wer zuerst einen Ton macht, trinkt {3}.
Schweigeminute für alle toten Gehirnzellen. Danach trinken alle {3}.
Polonaise! Einmal ums Zimmer, {p} führt. Wer sitzen bleibt, trinkt {5}.
La Ola! {p} startet die Welle. Wer sie verpennt, trinkt {3}.
Macarena! Alle. Wer zuerst rauskommt, trinkt {3}.
Jeder trinkt für seinen linken Nachbarn {2}. Bedankt euch gefälligst.
Jeder verteilt {1}. Auf drei, alle gleichzeitig zeigen.
Die zwei, die am längsten befreundet sind, trinken {3} zusammen.
Die zwei, die sich am wenigsten kennen, stellen sich eine Frage und trinken {2}.
Der mit den meisten Geschwistern trinkt {3}.
Der Größte und der Kleinste trinken zusammen {3}.
Der Gastgeber verteilt {5}. Danke, dass wir hier sein dürfen.
Der, dessen Geburtstag als Nächstes kommt, trinkt {3}. Vorfeiern.
Der, der heute am meisten verteilt hat, trinkt {4}. Karma.
Trinkpause! Alle trinken ein paar Schlücke Wasser. Wer meckert, trinkt {4} Bier hinterher.
`);

vg('d', `
{p} gegen {p2}: Wer kann länger summen, ohne Luft zu holen? Verlierer: {3}.
{p} gegen {p2}: Abwechselnd Automarken nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd Schnapssorten nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd Ballermann-Hits nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd Wörter für „betrunken“ nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd Hauptstädte nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd Beleidigungen, die in einem Kindergarten erlaubt wären. Wer stockt oder lacht: {3}.
{p} gegen {p2}: Abwechselnd Komplimente machen. Wer zuerst lacht oder stockt: {3}.
{p} gegen {p2}: Abwechselnd Sexstellungen nennen. Wer stockt: {3}.
{p} gegen {p2}: Abwechselnd von 50 in Siebenerschritten runterzählen. Wer patzt: {3}.
{p} gegen {p2}: Flachwitz-Duell. Jeder erzählt einen. Wer lacht, trinkt {3}.
{p} gegen {p2}: Planke. Wer zuerst absetzt: {4}.
{p} gegen {p2}: Wandsitz. Wer zuerst aufgibt: {4}.
{p} gegen {p2}: Fingerhakeln. Verlierer: {4}.
{p} gegen {p2}: Handrücken-Klatschen, wer dreimal getroffen wird: {3}.
{p} gegen {p2}: Kopf oder Zahl, {p2} wählt. Verlierer: {4}.
{p} gegen {p2}: Wer würfelt höher? Ohne Würfel: Jeder zeigt auf drei 1 bis 6 Finger, die höhere Zahl trinkt {3}.
{p} gegen {p2}: Wer hat weniger Akku? Der trinkt {3}.
{p} gegen {p2}: Wer hat die meisten Bilder auf dem Handy? Der andere trinkt {3}.
{p} gegen {p2}: Wer hat die höhere Bildschirmzeit heute? Der trinkt {3}.
{p} gegen {p2}: Wer tippt „Donaudampfschifffahrtsgesellschaft“ schneller fehlerfrei? Der Langsamere: {3}.
{p} gegen {p2}: Wer findet schneller das älteste Foto auf seinem Handy? Der Langsamere: {3}.
{p} gegen {p2}: Wer bekommt schneller eine Antwort per WhatsApp? Los! Der Verlierer trinkt {4}.
{p} gegen {p2}: Wer kann besser twerken? Die Runde entscheidet. Verlierer: {4}.
{p} gegen {p2}: Wer macht den besseren Orgasmus nach? Die Runde entscheidet. Verlierer: {4}.
{p} gegen {p2}: Wer hat den besseren Anmachspruch? Die Runde entscheidet. Verlierer: {3}.
{p} gegen {p2}: Wer hat die schlimmere Ex-Geschichte? Verlierer: {3}, Gewinner auch {1} als Trost.
{p} gegen {p2}: Wer hat den peinlicheren Absturz? Der Harmlosere trinkt {3}.
{p} gegen {p2}: Wer kann einen Promi besser nachmachen? Verlierer: {3}.
{p} gegen {p2}: Wer kann lauter klatschen? Verlierer: {3}. Entschuldigt euch bei den Nachbarn.
{p} gegen {p2}: Wer hat die behaarteren Beine? Der Glattere trinkt {3}.
{p} gegen {p2}: Wer hat die größeren Hände? Handfläche an Handfläche. Der Kleinere trinkt {3}.
{p} gegen {p2}: Wer kommt im Stehen mit den Händen weiter runter? Verlierer: {3}.
{p} gegen {p2}: Wer balanciert länger einen Bierdeckel auf dem Kopf? Verlierer: {3}.
{p} gegen {p2}: Kronkorken in ein Glas werfen, abwechselnd. Wer zuerst trifft, verteilt {4}.
{p} gegen {p2}: Zungenbrecher „Fischers Fritze“, so schnell es geht. Wer sich verspricht: {3}.
{p} gegen {p2}: Ja-Nein-Verbot. Stellt euch eine Minute Fragen. Wer „ja“ oder „nein“ sagt: {3}.
{p} gegen {p2}: Führt ein Gespräch, das nur aus Fragen besteht. Wer eine Aussage macht: {3}.
{p} gegen {p2}: Beide malen den anderen in 30 Sekunden. Das schlechtere Bild trinkt {3}.
{p} gegen {p2}: Beide schreiben geheim eine Zahl von 1 bis 10. Die niedrigere trinkt die Differenz, mindestens {2}.
{p} gegen {p2}: Wer kann den Refrain von „Atemlos“ besser? Die Runde entscheidet. Verlierer: {3}.
{p} gegen {p2}: Schattenboxen, 15 Sekunden, kein Körperkontakt. Wer alberner aussieht, trinkt {3}.
{p} und {p2}: Antwortet gleichzeitig auf drei – Bier oder Schnaps? Verschiedene Antworten: beide {3}.
{p} und {p2}: Sagt auf drei gleichzeitig den Namen des Schönsten der Runde. Gleiche Antwort: Ihr verteilt {4}. Sonst beide {2}.
{p} und {p2}: Rücken an Rücken hinsetzen und ohne Hände aufstehen. Klappt es nicht: beide {3}.
{p} und {p2}: Ihr trinkt gleichzeitig {3}. Wer zuerst absetzt, trinkt nochmal {2}.
{p} und {p2}: Team-Aufgabe! Baut in 30 Sekunden eine Pyramide aus sechs Bechern oder Bierdeckeln. Nicht geschafft: beide {4}.
{p} und {p2}: Ihr habt 20 Sekunden für einen gemeinsamen Tanz. Die Runde bewertet, unter 6 trinkt ihr beide {3}.
`);

vg('s', `
{p}, such dir jemanden aus. Schere, Stein, Papier: Der Verlierer trinkt einen Shot.
{p}, wirf eine Münze. Kopf: Shot für dich. Zahl: Du gibst ihn {p2}.
{p}, rate eine Zahl von 1 bis 5, die {p2} sich denkt. Richtig: er trinkt einen Shot. Falsch: du.
{p}, du darfst einen Shot verschenken. Wer ihn ablehnt, trinkt stattdessen {5}.
{p}, du mixt {p2} einen Shot aus zwei Sachen vom Tisch. Er trinkt ihn oder nimmt {6}.
{p}, trink einen Shot und halt dabei Blickkontakt mit {p2}. Wer wegguckt oder lacht, trinkt {3}.
{p}, trink einen Shot, ohne das Gesicht zu verziehen. Verziehst du es: {3} hinterher.
{p}, bring einen Trinkspruch. Danach trinken alle einen Shot auf dich.
{p}, Shot oder Handy: Trink einen Shot oder lass {p2} eine Nachricht in deinem Namen in die Gruppe schreiben.
{p}, Shot oder Strip: Trink einen Shot oder zieh ein Kleidungsstück aus.
{p}, Shot oder Song: Trink einen Shot oder sing einen kompletten Refrain, vor allen, laut.
{p}, Shot oder Geständnis: Trink einen Shot oder erzähl etwas, das keiner hier weiß.
{p} gegen {p2}: Schere, Stein, Papier, ein Versuch. Der Verlierer trinkt einen Shot.
{p} und {p2}: Ihr füttert euch gegenseitig mit einem Shot. Wer kleckert, trinkt {3} hinterher.
Shot für den Ältesten. Und der Jüngste trinkt aus Respekt {3}.
Shot für den, der heute am wenigsten getrunken hat. Aufholen!
Auf drei zeigen alle auf den, der jetzt einen Shot verdient hat. Meiste Finger: prost.
Alle, die heute mit einer Frau geschrieben haben, sind sicher. Alle anderen: Shot oder {4}.
`);

vg('v', `
{p} ist Echo: Er muss jeden Trinkspruch wiederholen. Vergisst er es: {2}.|{p} ist kein Echo mehr.
Niemand darf mehr „Bier“ sagen. Es heißt „Gerstenkaltschale“. Pro Fehler {1}.|Bier heißt wieder Bier.
Niemand darf mehr auf {p} zeigen. Wer es tut, trinkt {2}.|Ihr dürft wieder auf {p} zeigen.
Wer trinkt, muss vorher „Für Deutschland!“ oder „Auf Malle!“ rufen. Vergessen: {1}.|Ihr dürft wieder still trinken.
Wer sich ins Gesicht fasst, trinkt {1}.|Gesichter dürfen wieder angefasst werden.
Wer die Beine überschlägt, trinkt {2}.|Beine überschlagen ist wieder erlaubt.
Wer die Ellbogen auf den Tisch legt, trinkt {2}. Benehmt euch.|Die Ellbogen dürfen wieder auf den Tisch.
Wer „ich“ sagt, trinkt {1}.|„Ich“ ist wieder erlaubt.
Wer „Alter“, „Digga“ oder „Bruder“ sagt, trinkt {1}.|Alter, ihr dürft wieder „Digga“ sagen.
Wer „nein“ sagt, trinkt {2}. Ab jetzt gibt es nur Ja-Sager.|Nein sagen ist wieder erlaubt.
Wer „okay“ sagt, trinkt {1}.|„Okay“ ist wieder okay.
Wer über Arbeit, Schule oder Uni redet, trinkt {2}.|Ihr dürft wieder über Arbeit jammern.
Wer über seine Ex redet, trinkt {3}.|Ihr dürft wieder über eure Ex heulen.
Wer gähnt, trinkt {3}.|Gähnen ist wieder erlaubt.
Wer sein Glas abstellt, ohne „Danke“ zu sagen, trinkt {1}.|Gläser werden wieder ohne „Danke“ abgestellt.
Das Glas darf den Tisch nicht berühren. Wer es abstellt: {2}.|Ihr dürft die Gläser wieder abstellen.
{p} ist Chef. Wer was trinken will, muss ihn fragen: „Darf ich, Chef?“ Vergessen: {1}.|{p} ist als Chef gefeuert.
{p} ist Lehrer. Wer reden will, meldet sich bei ihm. Wer reinredet: {1}.|Schulschluss! Keiner muss sich mehr bei {p} melden.
{p} ist Nasenmeister. Fasst er sich an die Nase, machen alle nach. Der Letzte: {2}.|{p} ist kein Nasenmeister mehr.
{p} ist Statue-Meister. Ruft er „Freeze!“, bewegt sich keiner. Wer zuckt: {2}.|{p} ist kein Statue-Meister mehr.
{p} ist Medusa. Wer ihm in die Augen schaut, trinkt {1}.|{p} ist nicht mehr Medusa. Ihr dürft ihn wieder ansehen.
{p} ist Dolmetscher. Alles, was {p2} sagt, übersetzt er in „Frauensprache“. Vergisst er es: {1}.|{p} hat Feierabend als Dolmetscher.
{p} ist Bodyguard von {p2}. Muss {p2} trinken, trinkt {p} mit.|{p} ist kein Bodyguard mehr.
{p} und {p2} dürfen nicht mehr miteinander reden. Pro Wort {1}.|{p} und {p2} dürfen wieder miteinander reden.
{p} und {p2} sind verheiratet. Sie nennen sich nur noch „Schatz“. Vergessen: {2}.|{p} und {p2} sind geschieden. Darauf {2} für beide.
{p} darf nur noch singen statt reden. Pro gesprochenem Satz {1}.|{p} darf wieder normal reden.
{p} muss nach jedem Schluck „Ahhh, lecker“ sagen. Vergisst er es: {1}.|{p} muss nicht mehr „Ahhh, lecker“ sagen.
{p} zählt als Barkeeper und schenkt allen nach. Wer sich selbst einschenkt, trinkt {2}.|{p} hat Feierabend an der Bar.
Alle haben neue Namen: Jeder heißt wie sein rechter Nachbar. Falscher Name: {1}.|Ihr habt eure eigenen Namen zurück.
Alle reden wie Piraten. Wer normal redet: {1}. Arrr!|Die Piraten gehen von Bord. Redet wieder normal.
Alle müssen flüstern. Wer laut wird: {1}.|Ihr dürft wieder schreien.
Wer aufsteht, muss vorher salutieren. Vergessen: {2}.|Ihr müsst nicht mehr salutieren.
Wer trinken muss und meckert, trinkt doppelt.|Meckern ist wieder kostenlos.
Der Boden ist Lava! Wer beim Aufstehen nicht auf Zehenspitzen geht, trinkt {2}.|Der Boden ist wieder Boden.
Wer das Handy mit dem Spiel anfasst, muss es vorher küssen. Vergessen: {2}.|Das Handy wird nicht mehr geküsst. Wischt es mal ab.
`);

ENDBOSS.push(...zeilen(`
Schere-Stein-Papier-Turnier: Jeder gegen jeden. Wer am Ende die meisten Niederlagen hat, trinkt einen Shot und {3}.
Beichtstuhl: Jeder beichtet reihum eine Sünde. Die Runde vergibt pro Sünde zwischen {1} und {5}.
Mein schlimmster Absturz: Jeder erzählt seinen. Die schlimmste Story verteilt einen Shot, der Harmloseste trinkt {5}.
Alle stehen auf einem Bein. Wer zuerst umfällt, trinkt einen Shot. Der Zweite {4}.
Plank-Finale: Alle gleichzeitig in die Planke. Wer zuerst aufgibt, trinkt einen Shot. Der Sieger verteilt {6}.
Anklagebank: {p} ist angeklagt. Jeder nennt ein Vergehen von ihm. Pro Vergehen trinkt er {1}. Danach verteilt er {5} als Rache.
Das große Schweigen: Die nächsten drei Karten wird nur geflüstert. Wer laut wird, trinkt einen Shot.
Wasserfall extrem: {p} fängt an, es geht reihum, danach sofort in die andere Richtung.
Schnapsroulette: Auf drei zeigt jeder 1 bis 3 Finger. Zählt zusammen und zählt ab {p} reihum ab. Auf wem es landet, der trinkt einen Shot.
Versteigerung! Der Pott sind {6} zum Verteilen. Reihum bieten, wie viel man selbst dafür trinkt. Der Höchste zahlt und verteilt.
Team-Schlacht: Teilt euch in zwei Teams. Das Team, das zuerst seine Gläser leer hat, gewinnt. Die Verlierer trinken {4} hinterher.
Handy-Roulette: Alle Handys in die Mitte. {p} zieht blind eins und liest die letzte Nachricht vor. Der Besitzer kann sich mit einem Shot freikaufen.
Ranking: Stellt euch ohne zu reden nach Alter auf. Steht einer falsch, trinken alle {4}.
Komplimente-Boss: Jeder sagt {p} etwas Ehrliches und Nettes. Danach trinken alle {3} auf ihn und er trinkt {3} auf euch.
Der Gastgeber ist der Boss: Er stellt eine Aufgabe für alle. Wer sie nicht schafft, trinkt einen Shot.
Wer hat den Pegel? Alle sagen das Alphabet reihum, Buchstabe für Buchstabe, so schnell es geht. Wer patzt, trinkt {4}. Drei Runden.
Duell der Giganten: Der Größte gegen den Kleinsten im Armdrücken. Alle wetten {3} auf einen. Wer falsch liegt, trinkt sie.
Karaoke-Boss: Alle singen zusammen einen Refrain. Wer nicht voll mitgeht, trinkt einen Shot.
Wahrheitsrunde: Jeder darf {p} eine Frage stellen. Pro verweigerter Antwort {3}.
Doppelt oder nichts: {p} wirft eine Münze. Kopf: alle trinken {5}. Zahl: keiner trinkt, außer {p}, der nimmt einen Shot.
Wasser-Boss: Alle exen ein Glas Wasser. Der Letzte trinkt danach {5} Bier. Morgen werdet ihr dankbar sein.
Das letzte Wort: Reihum ein Wort zum Thema „Saufen“. Wer wiederholt oder länger als drei Sekunden braucht, ist raus und trinkt {3}. Der Sieger verteilt einen Shot.
Blindverkostung: {p} macht die Augen zu und probiert drei Getränke vom Tisch. Pro falsch geratenem trinkt er {3}, pro richtigem verteilt er {3}.
Freundschafts-Check: {p} und {p2} beantworten gleichzeitig drei Fragen der Runde übereinander. Pro Fehler trinken beide {3}.
Plünderung: Jeder schiebt sein Glas nach links und trinkt {3} aus dem neuen.
`));

BOMBE.push(...worte(`
Biere, die man im Supermarkt bekommt|Cocktails mit Rum|Getränke mit Gin|Weinsorten|Alkoholfreie Getränke|Dinge, die man auf einer WG-Party findet|Dinge in einer Bar|Trinkspiele|Trinksprüche|Wörter für „betrunken“
Dinge, die man besoffen macht|Dinge, die man besoffen nicht tun sollte|Mittel gegen Kater|Orte zum Kotzen|Orte zum Einschlafen|Songs über Alkohol|Schlager-Hits|Karnevalslieder|Weihnachtslieder|Kinderlieder|Songs von den Ärzten oder Toten Hosen
Lieder mit einem Frauennamen|Lieder mit einer Farbe im Titel|Bands|DJs|Rockbands|Boybands|Sängerinnen|Deutsche Sänger|Rapper aus den USA|One-Hit-Wonder|Musikrichtungen|Festivals
Frauennamen mit A|Frauennamen mit L|Frauennamen mit J|Männernamen mit T|Männernamen mit L|Alte Vornamen|Typische Hundenamen|Nachnamen, die Berufe sind|Spitznamen aus der Runde
Bayern-Spieler|Dortmund-Spieler|Deutsche Nationalspieler|Brasilianische Fußballer|Französische Fußballer|Fußballtrainer|Fußballstadien|Vereine aus England|Vereine aus Spanien|Vereine aus Italien|Vereine aus der 2. Liga|Weltmeister-Nationen|Positionen im Fußball
Sportler, die keine Fußballer sind|Olympische Sportarten|Wintersportarten|Kampfsportarten|Ballsportarten|Wassersportarten|Boxer|Tennisspieler|Basketballer oder NBA-Teams|Übungen im Gym|Muskeln
Länder in Asien|Länder in Südamerika|Länder, in denen man Urlaub macht|Länder mit Rot in der Flagge|Länder, die am Meer liegen|Städte in den USA|Städte in Italien|Städte in Spanien|Städte in NRW|Städte in Bayern|Stadtteile von Berlin, Hamburg oder Köln|Autokennzeichen|Berge|Meere und Seen|Sprachen|Währungen|Sehenswürdigkeiten
Tiere im Zoo|Tiere auf dem Bauernhof|Tiere im Meer|Vögel|Insekten|Hunderassen|Ausgestorbene Tiere|Giftige Tiere|Tiere mit E|Tiere mit S|Haustiere|Tiergeräusche
Brotsorten und Brötchen|Käsesorten|Wurstsorten|Nudelsorten|Eissorten|Kuchen und Torten|Schokoriegel|Chipssorten|Gewürze|Dinge auf einem Burger|Dinge im Döner|Dinge auf einer Pizza|Dinge auf dem Frühstückstisch|Gerichte mit Kartoffeln|Gerichte aus Italien|Gerichte, die Mama kocht|Dinge, die man grillen kann|Suppen|Nüsse und Samen|Scharfe Sachen|Essen, das man mit den Händen isst
Filme mit Tom Cruise oder The Rock|Actionfilme|Horrorfilme|Komödien|Deutsche Filme|Filmreihen|Filmbösewichte|Marvel-Figuren|Figuren aus Harry Potter|Figuren aus den Simpsons|Figuren aus Star Wars|Disney-Figuren|Zeichentrickfiguren|Sitcoms|Krimiserien|Quizshows|Trash-TV-Sendungen|TV-Moderatoren|Schauspielerinnen|Regisseure
Konsolen|Ballerspiele|Spiele für das Handy|Brettspiele|Kartenspiele|Nintendo-Figuren|Waffen aus Videospielen|Apps auf deinem Handy|Webseiten|Passwörter, die jeder knackt|Dinge mit Akku|Dinge mit Knöpfen|Elektrogeräte
Automodelle von VW|Automodelle von BMW oder Mercedes|Motorradmarken|Teile am Auto|Dinge im Handschuhfach|Verkehrsmittel|Verkehrsschilder|Gründe, warum der Führerschein weg ist|Ausreden bei einer Polizeikontrolle|Dinge, die fliegen
Dinge im Schlafzimmer|Dinge unter dem Bett|Dinge in der Küche|Dinge auf dem Schreibtisch|Dinge in einer Handtasche|Dinge in der Hosentasche|Dinge im Keller|Dinge in der Garage|Dinge auf dem Klo|Dinge im Baumarkt|Dinge bei IKEA|Dinge beim Arzt|Dinge im Krankenhaus|Dinge in der Schule|Dinge im Büro|Dinge am Flughafen|Dinge in der Kirche|Dinge im Schwimmbad|Dinge auf dem Bauernhof|Dinge im Zelt|Dinge in einer Zaubershow
Dinge, die grün sind|Dinge, die gelb sind|Dinge, die rund sind|Dinge, die lang und hart sind|Dinge, die weich sind|Dinge, die stinken|Dinge, die laut sind|Dinge, die teuer sind|Dinge, die billig sind|Dinge, die heiß werden|Dinge, die kalt sind|Dinge, die nass sind|Dinge, die man aufblasen kann|Dinge, die man lutschen kann|Dinge, die man reinsteckt|Dinge mit Löchern|Dinge aus Holz|Dinge aus Leder|Dinge aus Gummi|Dinge, die platzen können|Dinge, die man verliert|Dinge, die man nur einmal benutzt|Dinge, die man teilt|Dinge, die man nicht teilt|Dinge, die man zählt|Dinge, die wachsen|Dinge, die größer werden, wenn man sie reibt
Dinge, die Frauen immer sagen|Dinge, die Männer immer sagen|Dinge, die Eltern immer sagen|Dinge, die Lehrer immer sagen|Dinge, die Türsteher sagen|Dinge, die Besoffene sagen|Dinge, die man beim Sex nicht sagt|Dinge, die man auf einer Beerdigung nicht sagt|Dinge, die man dem Chef nicht sagt|Dinge, die man nach dem Aufwachen neben einer Fremden sagt|Ausreden, um ein Date zu beenden|Gründe für einen Korb|Gründe, Schluss zu machen|Orte für ein erstes Date|Orte für Sex|Orte, an denen man nicht knutschen sollte|Geschenke zum Valentinstag|Geschenke für die Schwiegermutter
Wörter für Sex|Wörter für Brüste|Wörter für Hintern|Wörter für Toilette|Wörter für Geld|Wörter für Polizei|Unterwäsche-Arten|Sexspielzeuge|Dating-Apps|Dinge im Sexshop|Dinge, die Frauen anmachen|Dinge, die sofort abtörnen|Schlechte Tattoos|Körperstellen für ein Piercing|Dinge, die man nackt macht|Dinge, die man alleine macht|Dinge, die man heimlich macht|Dinge, die unter der Dusche passieren
Kleidungsstücke|Schuhmarken|Luxusmarken|Kopfbedeckungen|Kostüme für Karneval|Frisuren|Bartformen|Parfümmarken|Farben|Stoffe|Schmuck
Berufe mit Uniform|Berufe, die dreckig machen|Berufe, in denen man viel Geld verdient|Berufe im Krankenhaus|Handwerksberufe|Traumberufe von Kindern|Schulfächer|Studiengänge|Politiker|Parteien|Bundeskanzler|US-Präsidenten|Königshäuser und Adelige|Erfindungen|Planeten|Elemente aus dem Chemieunterricht|Krankheiten|Dinge, die wehtun|Phobien|Sternzeichen|Feiertage
Fluggesellschaften|Baumarktketten|Discounter|Tankstellen|Banken|Versicherungen|Kaffeemarken|Kaugummi- und Bonbonmarken|Zigarettenmarken|Wassermarken|Limonaden|Marken mit A|Werbesprüche|Möbelhäuser|Zeitungen und Zeitschriften
Wörter mit „Saft“|Wörter mit „Schwanz“|Wörter mit „Sau“ am Anfang|Wörter mit „Party“|Wörter mit „Ball“|Wörter mit „Wein“|Wörter mit drei gleichen Vokalen|Wörter mit Z|Wörter mit Q|Wörter mit Y|Wörter mit Doppel-T|Wörter, die auf -keit enden|Wörter, die auf -er enden|Wörter, die sich auf „Haus“ reimen|Wörter, die sich auf „Hose“ reimen|Wörter, die sich auf „Shot“ reimen|Wörter, die sich auf „Tisch“ reimen|Zusammengesetzte Wörter mit „Hand“|Englische Schimpfwörter|Jugendwörter|Dialektwörter|Wörter, die man nicht vor Oma sagt
Dinge, die man auf Malle macht|Dinge, die man in einen Sangria-Eimer kippt|Dinge, die man am Strand findet|Souvenirs|Urlaubsorte mit Strand|Skigebiete|Dinge, für die man sich am nächsten Tag schämt|Dinge, die nach Mitternacht passieren|Dinge, die man vor dem Feiern macht|Dinge, die man dem Taxifahrer erzählt|Märchen|Superkräfte|Dinge, die man mit einer Million macht|Gründe, zu spät zur Arbeit zu kommen|Dinge, die ein Kumpel niemals tun darf
`));

PARANOIA.push(...zeilen(`
Wer hier kann am schlechtesten küssen?
Wer hier hat den größten?
Wer hier ist im Bett am lautesten?
Wer hier redet im Bett am meisten Müll?
Wer hier hält im Bett am längsten durch?
Wer hier würde im Bett einschlafen, bevor es losgeht?
Wer hier hat den seltsamsten Fetisch?
Wer hier hat den schlimmsten Browserverlauf?
Wer hier legt am häufigsten selbst Hand an?
Wer hier würde am ehesten in einem Porno mitspielen?
Wer hier würde für 100 € seine Unterhose verkaufen?
Wer hier hat die längste Durststrecke hinter sich?
Wer hier lügt bei seinem Bodycount?
Wer hier erzählt Frauengeschichten, die nie passiert sind?
Wer hier würde sich am ehesten in seine Affäre verlieben?
Wer hier würde bei einem Dreier nur zugucken?
Wer hier würde beim Anblick einer nackten Frau ohnmächtig?
Wer hier bekommt heute garantiert keine ab?
Wer hier hätte heute die besten Chancen?
Wer hier hat am meisten Schlag bei älteren Frauen?
Wer hier sollte seiner Ex dringend nicht mehr schreiben?
Wer hier hängt noch an seiner Ex?
Wer hier hatte die nervigste Freundin?
Wer hier hätte eine bessere Freundin verdient?
Wer hier steht am meisten unter dem Pantoffel?
Wer hier würde die Jungs sofort für eine Frau sitzen lassen?
Mit wem hier würdest du am liebsten einen Tag den Körper tauschen?
Mit wem hier würdest du am ehesten rummachen, wenn du müsstest?
Wen hier würdest du nackt malen?
Wer hier hätte als Frau die meisten Verehrer?
Wer hier wäre die hässlichste Frau?
Wer hier würde im Knast am schnellsten eine Freundin sein?
Wer hier riecht am besten?
Wer hier duscht am seltensten?
Wer hier hat die ekligsten Füße?
Wer hier hat die schlimmste Wohnung oder das schlimmste Zimmer?
Wer hier wechselt seine Bettwäsche nie?
Bei wem hier würdest du niemals aufs Klo gehen?
Wer hier pinkelt garantiert unter der Dusche?
Wer hier hat sich als Letzter in die Hose gemacht?
Wer hier furzt am meisten und schiebt es auf andere?
Wer hier hat den größten Kopf?
Wer hier verliert als Erster seine Haare?
Wer hier braucht am längsten im Bad?
Wer hier hält sich für schöner, als er ist?
Wer hier ist schöner, als er denkt?
Wer hier ist der Dümmste der Runde?
Wer hier ist heimlich der Schlauste?
Wer hier hat am wenigsten Ahnung, tut aber so?
Wer hier nervt dich heute Abend?
Wer hier hört nie richtig zu?
Wer hier muss immer recht haben?
Wer hier ist der schlechteste Verlierer?
Wer hier schummelt heute beim Trinken?
Wer hier ist schon voller, als er zugibt?
Wer hier verträgt nichts und macht trotzdem auf dicke Hose?
Wer hier wird besoffen peinlich?
Wer hier wird besoffen aggressiv?
Wer hier wird besoffen anhänglich?
Wer hier kotzt heute als Erster?
Wen hier müssen wir heute nach Hause tragen?
Wer hier würde dich besoffen einfach liegen lassen?
Wen hier würdest du nüchtern nicht aushalten?
Wer hier hat die peinlichste Absturz-Geschichte?
Wer hier tanzt am schlechtesten?
Wer hier singt am schlechtesten, glaubt aber, dass er es kann?
Wer hier hat den schlechtesten Humor?
Wer hier lacht über seine eigenen Witze?
Wer hier erzählt immer dieselben Geschichten?
Wer hier übertreibt jede Geschichte?
Wer hier lästert am meisten?
Wer hier würde dein Geheimnis noch heute Abend ausplaudern?
Wer hier hat dich schon mal angelogen?
Wem hier würdest du blind dein Leben anvertrauen?
Wem hier würdest du nie dein Auto leihen?
Wem hier würdest du dein Passwort geben?
Wen hier würdest du nachts um vier anrufen?
Wer hier würde nachts um vier nicht rangehen?
Wer hier drückt sich immer ums Bezahlen?
Wer hier hat zu viel Geld und zeigt es auch?
Wer hier ist mit 30 pleite?
Wer hier wird mal richtig reich?
Wer hier landet im Privatfernsehen?
Wer hier würde in einer Sekte landen?
Wer hier würde eine Sekte gründen?
Wer hier hat das Zeug zum Serienmörder?
Wer hier würde bei der Polizei als Erster auspacken?
Wer hier würde im Horrorfilm als Erster sterben?
Wen hier würdest du auf einer einsamen Insel zuerst essen?
Wer hier würde dich auf einer einsamen Insel zuerst essen?
Wer hier weint heimlich bei Filmen?
Wer hier schläft noch mit Kuscheltier?
Wer hier hat am meisten Angst vor seiner Mutter?
Wer hier hat die coolsten Eltern?
Wer hier wird sein eigener Vater?
Wer hier wäre der beste Vater?
Wer hier heiratet die Falsche?
Wer hier wird als Erster geschieden?
Wer hier bleibt für immer Single?
Wer hier wird mit 50 noch auf Malle feiern?
Wer hier hat am meisten Glück im Leben und verdient es nicht?
Auf wen hier bist du manchmal neidisch?
Wer hier hat sich am meisten verändert?
Wer hier meldet sich nur, wenn er was braucht?
Wer hier sagt immer ab?
Wer hier kommt immer zu spät?
Wer hier sollte mal zum Friseur?
Wer hier sollte mal ins Gym?
Wer hier geht nur für Selfies ins Gym?
Wer hier postet die peinlichsten Storys?
Wer hier checkt heimlich, wer seine Story gesehen hat?
Wer hier hat ein geheimes Zweitprofil?
Wer hier schreibt Frauen mit ChatGPT?
Wen hier würdest du sofort als Mitbewohner nehmen?
Wen hier würdest du nach einer Woche als Mitbewohner rausschmeißen?
Mit wem hier würdest du sofort eine Firma gründen?
Wen hier würdest du sofort feuern?
Wer hier würde im Dschungelcamp gewinnen?
Wer hier wäre als Politiker die größte Katastrophe?
Wer hier ist der beste Mensch der Runde?
Wer hier ist der Schlimmste der Runde, aber man liebt ihn trotzdem?
Wer hier ist heimlich der Anführer?
Wer hier glaubt, er wäre der Anführer?
`));

SCHAETZ.push(...paare(`
Wie hoch ist der Kölner Dom?|rund 157 Meter
Wie hoch ist das höchste Gebäude der Welt, der Burj Khalifa?|828 Meter
Wie hoch ist die Freiheitsstatue mit Sockel?|rund 93 Meter
Wie hoch ist der Schiefe Turm von Pisa?|rund 56 Meter
Wie hoch ist das Ulmer Münster?|rund 161,5 Meter
Wie hoch ist der Brocken im Harz?|1.141 Meter
Wie hoch ist das Matterhorn?|4.478 Meter
Wie hoch ist der Kilimandscharo?|5.895 Meter
Wie hoch ist der höchste Berg auf Mallorca, der Puig Major?|rund 1.440 Meter
Wie tief ist der Bodensee an der tiefsten Stelle?|rund 250 Meter
Wie lang ist die Donau?|rund 2.850 Kilometer
Wie lang ist die Elbe?|rund 1.100 Kilometer
Wie lang ist der Nil?|rund 6.650 Kilometer
Wie lang ist die A7, die längste Autobahn Deutschlands?|rund 960 Kilometer
Wie lang ist das deutsche Autobahnnetz insgesamt?|rund 13.000 Kilometer
Wie lang ist der Gotthard-Basistunnel in der Schweiz?|rund 57 Kilometer
Wie lang ist der Eurotunnel zwischen Frankreich und England?|rund 50 Kilometer
Wie lang ist die Golden Gate Bridge?|rund 2,7 Kilometer
Wie lang war die Titanic?|rund 269 Meter
Wie viele Nachbarländer hat Deutschland?|9
Wie viele Länder gibt es in Afrika?|54
Wie viele Kantone hat die Schweiz?|26
Wie viele Bundesländer hat Österreich?|9
Wie viele Einwohner hat Österreich ungefähr?|rund 9 Millionen
Wie viele Einwohner hat die Schweiz ungefähr?|rund 9 Millionen
Wie viele Einwohner hat Hamburg ungefähr?|rund 1,9 Millionen
Wie viele Einwohner hat München ungefähr?|rund 1,5 Millionen
Wie viele Einwohner hat Köln ungefähr?|rund 1,1 Millionen
Wie viele Einwohner hat Mallorca ungefähr?|rund 950.000
Wie groß ist Mallorca in Quadratkilometern?|rund 3.640 km²
Wie groß ist Deutschland in Quadratkilometern?|rund 357.600 km²
Wie groß ist der Vatikan, das kleinste Land der Welt?|rund 0,44 km²
Wie viele Menschen leben ungefähr auf der Erde?|etwas über 8 Milliarden
Wie viele Planeten hat unser Sonnensystem?|8
Wie weit ist die Sonne im Schnitt von der Erde entfernt?|rund 150 Millionen Kilometer
Wie lange braucht das Licht von der Sonne zur Erde?|gut 8 Minuten
Wie schnell ist das Licht in Kilometern pro Sekunde?|rund 300.000 km/s
Wie schnell ist der Schall in der Luft ungefähr?|rund 1.235 km/h
Wie schnell fliegt die Raumstation ISS um die Erde?|rund 28.000 km/h
In welcher Höhe fliegt die Raumstation ISS ungefähr?|rund 400 Kilometer
Wie heiß ist die Oberfläche der Sonne ungefähr?|rund 5.500 °C
Wie viele Menschen standen bisher auf dem Mond (Apollo-Programm)?|12
In welchem Jahr endete der Zweite Weltkrieg?|1945
In welchem Jahr sank die Titanic?|1912
In welchem Jahr war das erste Oktoberfest?|1810
In welchem Jahr kam das erste iPhone raus?|2007
In welchem Jahr wurde Facebook gegründet?|2004
In welchem Jahr ging YouTube an den Start?|2005
In welchem Jahr wurde WhatsApp gegründet?|2009
In welchem Jahr startete Instagram?|2010
In welchem Jahr startete Tinder?|2012
In welchem Jahr wurde Google gegründet?|1998
In welchem Jahr kam das Euro-Bargeld?|2002
In welchem Jahr war die deutsche Wiedervereinigung?|1990
In welchem Jahr kam der erste Star-Wars-Film ins Kino?|1977
In welchem Jahr lief die erste Folge Tatort?|1970
In welchem Jahr lief die erste Folge GZSZ?|1992
In welchem Jahr lief SpongeBob zum ersten Mal im Fernsehen?|1999
In welchem Jahr war die erste Fußball-WM?|1930
In welchem Jahr waren die ersten Olympischen Spiele der Neuzeit?|1896
In welchem Jahr wurde Deutschland zum ersten Mal Fußball-Weltmeister?|1954
Wie viele EM-Titel haben die deutschen Männer im Fußball?|3 (1972, 1980, 1996)
Wie viele WM-Titel hat Brasilien im Männerfußball?|5
Wie viele WM-Tore hat Miroslav Klose geschossen?|16
Wie viele Bundesliga-Tore hat Gerd Müller geschossen?|365
Wie viele Tore schoss Robert Lewandowski in seiner Rekordsaison 2020/21 in der Bundesliga?|41
Wie viel Ablöse in Euro zahlte Paris 2017 für Neymar?|222 Millionen Euro
Wie viele Zuschauer passen ins Dortmunder Stadion?|rund 81.400
Wie groß ist Lionel Messi?|1,70 Meter
Wie groß ist Cristiano Ronaldo?|etwa 1,87 Meter
Wie weit ist der Elfmeterpunkt vom Tor entfernt? Achtung, Fangfrage.|11 Meter
Wie hoch hängt ein Basketballkorb?|3,05 Meter
Wie weit steht man beim Dart von der Scheibe weg?|2,37 Meter
Wie hoch hängt beim Dart das Bullseye?|1,73 Meter
Was ist das höchstmögliche Checkout beim Dart?|170
Wie viele Punkte schafft man beim Dart höchstens mit drei Pfeilen?|180
Wie viele Spieler pro Team stehen beim Handball auf dem Feld, mit Torwart?|7
Wie schnell ist der Weltrekord über 100 Meter von Usain Bolt?|9,58 Sekunden
Wie schnell war Usain Bolt in der Spitze?|rund 44 km/h
Wie weit ist der Weltrekord im Weitsprung der Männer von 1991?|8,95 Meter
Wie hoch ist der Hochsprung-Weltrekord der Männer von 1993?|2,45 Meter
Wie viele Formel-1-Titel hat Michael Schumacher?|7
Wie viele Formel-1-Rennen hat Michael Schumacher gewonnen?|91
Wie viele Formel-1-Titel hat Sebastian Vettel?|4
Wie alt war Boris Becker bei seinem ersten Wimbledon-Sieg?|17 Jahre
Wie viele Kugeln liegen beim Poolbillard auf dem Tisch, mit der weißen?|16
Wie viele Felder hat ein Roulette-Kessel in Europa?|37
Wie viele Löcher hat ein normaler Golfplatz?|18
Wie hoch ist die Chance auf 6 Richtige im Lotto (ohne Superzahl)?|rund 1 zu 14 Millionen
Wie viele Figuren stehen am Anfang auf einem Schachbrett?|32
Wie schnell kann ein Gepard rennen?|rund 110 km/h
Wie lang wird ein Blauwal ungefähr?|rund 30 Meter
Wie groß wird eine Giraffe ungefähr?|bis zu etwa 5,5 Meter
Wie viele Halswirbel hat eine Giraffe?|7, genau wie der Mensch
Wie lange ist ein Elefant schwanger?|rund 22 Monate
Wie viele Stunden am Tag schläft ein Koala ungefähr?|rund 20 Stunden
Wie viele Zähne hat ein ausgewachsener Hund?|42
Wie viele Milchzähne hat ein Kind?|20
Wie viele Rippen hat ein Mensch normalerweise?|24
Wie viele Chromosomen hat ein Mensch normalerweise?|46
Wie oft schlägt ein Herz ungefähr an einem Tag?|rund 100.000 Mal
Wie groß war der größte Mensch aller Zeiten, Robert Wadlow?|2,72 Meter
Wie alt wurde der älteste Mensch aller Zeiten, Jeanne Calment?|122 Jahre
Wie groß ist die Haut eines Erwachsenen ungefähr, ausgebreitet?|rund 2 Quadratmeter
Wie viele Spermien sind ungefähr in einem Samenerguss?|meist 40 bis 300 Millionen
Wie viele Kalorien verbrennt ein Mann laut einer Studie beim Sex im Schnitt?|rund 100 kcal
Wie viele Jahre ist ein Kondom ungefähr haltbar?|bis zu 5 Jahre
Ab wie viel Promille ist man mit dem Auto absolut fahruntüchtig?|1,1 Promille
Ab wie viel Promille ist man mit dem Fahrrad absolut fahruntüchtig?|1,6 Promille
Wie viel Promille baut der Körper ungefähr pro Stunde ab?|rund 0,1 bis 0,2 Promille
Wie viel Prozent Alkohol muss Wodka in der EU mindestens haben?|37,5 %
Aus wie vielen Kräutern, Wurzeln und Gewürzen besteht Jägermeister?|56
Wie viele Flaschen sind in einem normalen Kasten Bier mit 0,33-Liter-Flaschen?|24
Wie viele Liter passen in eine Magnumflasche?|1,5 Liter
Wie viele Brauereien gibt es ungefähr in Deutschland?|rund 1.500
Wie viel Liter Bier trinkt ein Deutscher im Schnitt pro Jahr?|knapp 90 Liter
Wie viele Besucher hatte das Oktoberfest 2023?|rund 7,2 Millionen
Wie viel Koffein steckt in einer kleinen Dose Red Bull (250 ml)?|80 Milligramm
Wie viele Kalorien hat ein Big Mac ungefähr?|rund 500 kcal
Wie viele Kalorien hat ein Wodka-Shot (4 cl) ungefähr?|rund 90 kcal
Wie viele Minuten hat ein Tag?|1.440
Wie viele Stunden hat eine Woche?|168
Wie viele Stunden hat ein normales Jahr?|8.760
Wie lang ist der Film „Titanic“?|rund 194 Minuten
Wie viele Oscars gewann der Film „Titanic“?|11
Wie viele Harry-Potter-Filme gibt es in der Hauptreihe?|8
Wie viele Folgen hat „Breaking Bad“?|62
Wie viele Folgen hat „Game of Thrones“?|73
Wie viele Jahre war Angela Merkel Bundeskanzlerin?|16 Jahre
Wie alt wurde Queen Elizabeth II.?|96 Jahre
Wie viele Jahre saß Queen Elizabeth II. auf dem Thron?|70 Jahre
Wie alt wurde Michael Jackson?|50 Jahre
Wie alt wurde Mozart?|35 Jahre
Wie alt wurde Kurt Cobain?|27 Jahre
Wie alt wurde Albert Einstein?|76 Jahre
Wie viele Sitze hat der Bundestag seit der Wahl 2025?|630
Bei wie vielen Punkten in Flensburg ist der Führerschein weg?|8
Welche Geschwindigkeit ist auf der Autobahn die Richtgeschwindigkeit?|130 km/h
Wie viele Saiten hat eine normale Gitarre?|6
Wie viele Buchstaben hat „Donaudampfschifffahrtsgesellschaft“?|34
`));

/* ---------- Abschluss: alles zusammenführen, Doppelte raus ---------- */
const STIRN = STIRN_PROMIS.concat(STIRN_NEU, SPION);
for (const liste of [VORGLUEHEN, NIE, WWE, WAHRHEIT, PFLICHT, BOMBE, SPION, PARANOIA, SCHAETZ, STIRN, ENDBOSS]) {
  const schon = new Set();
  const rein = liste.filter(x => { const k = (Array.isArray(x) ? (liste === SCHAETZ ? x[0] : x[1]) : x).toLowerCase(); if (schon.has(k)) return false; schon.add(k); return true; });
  liste.splice(0, liste.length, ...rein);
}
