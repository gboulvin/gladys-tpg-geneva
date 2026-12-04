# tpg Geneva

Next tram and bus departures of the tpg network in Geneva (Switzerland), for the stops you choose.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **tpg Geneva** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Request a free API key from [tpg open data](https://opendata.tpg.ch), then open the **Configuration** tab:

- **tpg API key**: your key.
- **Stop codes**: tpg stop codes separated by commas (e.g. `CVIN, MAIL`).
- **Alert threshold**: minutes before departure at which the `departure_soon` trigger fires (default 5).
- **Refresh interval**: seconds between two reads (60 minimum).

The **Test the connection** button checks the key and the first stop. The service only covers Switzerland and needs Internet access (cloud).

## Usage

Each stop is a device in the Discovery tab, with three features: minutes before the next departure, minutes before the following one, and the next line with its destination.

## Scenes and dashboards

- **Trigger `Departure soon`**: fires once when the next departure of a stop is within the alert threshold. Filter by stop and line; variables: stop, line, destination, minutes.
- **Action `Get the next departure`**: reads a stop live (optionally one line); outputs: found, minutes, line, destination.
- **Widget `Next departures`**: one row per stop with the next line and its waiting time, and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-tpg-geneva/issues).
