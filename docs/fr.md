# tpg Geneva

Prochains départs de trams et bus du réseau tpg à Genève (Suisse), pour les arrêts de votre choix.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **tpg Geneva** et cliquez sur **Installer**.
3. Attendez que le conteneur démarre : l'intégration apparaît dans la liste.

## Configuration

Demandez une clé d'API gratuite sur [tpg open data](https://opendata.tpg.ch), puis ouvrez l'onglet **Configuration** :

- **Clé d'API tpg** : votre clé.
- **Codes des arrêts** : codes d'arrêt tpg séparés par des virgules (ex. `CVIN, MAIL`).
- **Seuil d'alerte** : minutes avant le départ auxquelles le déclencheur `departure_soon` part (5 par défaut).
- **Intervalle de rafraîchissement** : secondes entre deux lectures (60 minimum).

Le bouton **Tester la connexion** vérifie la clé et le premier arrêt. Le service ne couvre que la Suisse et nécessite Internet (cloud).

## Utilisation

Chaque arrêt est un appareil de l'onglet Découverte, avec trois fonctionnalités : minutes avant le prochain départ, minutes avant le suivant, et la prochaine ligne avec sa destination.

## Scènes et tableaux de bord

- **Déclencheur `Départ imminent`** : part une fois quand le prochain départ d'un arrêt est sous le seuil d'alerte. Filtres : arrêt et ligne ; variables : arrêt, ligne, destination, minutes.
- **Action `Lire le prochain départ`** : lit un arrêt en direct (une ligne au choix) ; sorties : trouvé, minutes, ligne, destination.
- **Widget `Prochains départs`** : une ligne par arrêt avec la prochaine ligne et son attente, et un bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez un ticket sur le [dépôt GitHub](https://github.com/gboulvin/gladys-tpg-geneva/issues).
