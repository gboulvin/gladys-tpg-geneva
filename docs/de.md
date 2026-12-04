# tpg Geneva

Nächste Tram- und Busabfahrten des tpg-Netzes in Genf (Schweiz) für die Haltestellen Ihrer Wahl.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **tpg Geneva** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container startet: Die Integration erscheint in der Liste.

## Konfiguration

Fordern Sie einen kostenlosen API-Schlüssel bei [tpg open data](https://opendata.tpg.ch) an und öffnen Sie den Tab **Konfiguration**:

- **tpg-API-Schlüssel**: Ihr Schlüssel.
- **Haltestellencodes**: tpg-Haltestellencodes, durch Kommas getrennt (z. B. `CVIN, MAIL`).
- **Alarmschwelle**: Minuten vor der Abfahrt, bei denen der Auslöser `departure_soon` feuert (Standard 5).
- **Aktualisierungsintervall**: Sekunden zwischen zwei Abfragen (mindestens 60).

Die Taste **Verbindung testen** prüft den Schlüssel und die erste Haltestelle. Der Dienst deckt nur die Schweiz ab und braucht Internet (Cloud).

## Verwendung

Jede Haltestelle ist ein Gerät im Tab Erkennung mit drei Merkmalen: Minuten bis zur nächsten Abfahrt, Minuten bis zur folgenden und die nächste Linie mit ihrem Fahrtziel.

## Szenen und Dashboards

- **Auslöser `Abfahrt bald`**: feuert einmal, wenn die nächste Abfahrt einer Haltestelle unter der Alarmschwelle liegt. Filter: Haltestelle und Linie; Variablen: Haltestelle, Linie, Fahrtziel, Minuten.
- **Aktion `Nächste Abfahrt abrufen`**: liest eine Haltestelle live (optional eine Linie); Ausgaben: gefunden, Minuten, Linie, Fahrtziel.
- **Widget `Nächste Abfahrten`**: eine Zeile pro Haltestelle mit nächster Linie und Wartezeit sowie eine Aktualisieren-Taste.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-tpg-geneva/issues).
