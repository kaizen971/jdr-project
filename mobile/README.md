# Application Mobile JDR - React Native

Application mobile pour le jeu de rôle narratif avec système de combat par choix.

## Installation

```bash
cd mobile
npm install
```

## Configuration

Modifier l'URL de l'API dans `src/config/api.js` :

```javascript
const API_BASE_URL = 'http://votre-ip:3000/api';  // Remplacer par votre IP locale
```

**Important** : Pour tester sur un appareil physique, utiliser votre IP locale (pas localhost).

Trouver votre IP :
```bash
# macOS
ipconfig getifaddr en0

# Windows
ipconfig

# Linux
hostname -I
```

## Lancement

```bash
# Démarrer Expo
npm start

# Ou directement sur iOS
npm run ios

# Ou directement sur Android
npm run android
```

Scanner le QR code avec Expo Go (iOS/Android).

## Structure de l'Application

```
mobile/
├── src/
│   ├── config/
│   │   └── api.js              # Configuration API et services
│   └── screens/
│       ├── HomeScreen.js       # Écran d'accueil
│       ├── CharacterCreationScreen.js  # Création personnage
│       ├── CharacterSheetScreen.js     # Feuille de personnage
│       ├── EventScreen.js      # Événements quotidiens
│       └── InventoryScreen.js  # Inventaire
├── App.js                      # Navigation principale
└── app.json                    # Configuration Expo
```

## Fonctionnalités

### 1. Création de Personnage
- Choix du nom
- Sélection de 6 classes (Guerrier, Mage, Voleur, Clerc, Rôdeur, Barde)
- Sélection de la personnalité (8 options)
- Description optionnelle

### 2. Feuille de Personnage
- **Stats** : Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme
- **Santé** : Barre de PV avec current/max
- **Expérience** : Barre d'XP avec progression niveau
- **Monnaie** : Or, Argent, Cuivre avec conversion automatique
- **Compétences** : 2 compétences par classe avec cooldown
- **Équipement** : Arme, Armure, Accessoire

### 3. Événements Quotidiens
- Un nouvel événement généré chaque jour
- Types : Combat, Exploration, Social, Énigme, Repos
- **Système de choix** :
  - Plusieurs options disponibles
  - Jet de dé (1d20 + modificateur de stat)
  - Difficulté variable (1-20)
  - 3 résultats : Échec, Succès, Critique (nat 20)

#### Exemple de Combat
```
Événement : Bandits sur la route
Choix 1 : Attaquer (Force, difficulté 12)
Choix 2 : Négocier (Charisme, difficulté 14)
Choix 3 : Contourner (Dextérité, difficulté 13)
```

**Résolution** :
- Jet : 1d20 + modificateur
- Si total ≥ difficulté → Succès
- Si dé = 20 → Critique
- Sinon → Échec

**Récompenses/Conséquences** :
- XP gain/perte
- Monnaie gain/perte
- Items trouvés/perdus
- PV gain/perte

### 4. Inventaire
- Système d'emplacements (20 par défaut)
- Filtres par type (arme, armure, potion, nourriture, etc.)
- Système de rareté :
  - Common (gris)
  - Uncommon (vert)
  - Rare (bleu)
  - Epic (violet)
  - Legendary (or)
- Items empilables
- Équipement avec bonus de stats
- Affichage des stats (dégâts, défense, soin)

## Système de Monnaie

Conversion automatique :
- 100 cuivre = 1 argent
- 10 argent = 1 or

Exemple :
```
Vous avez : 12 or, 9 argent, 150 cuivre
Ajout : 5 argent, 80 cuivre
→ Résultat : 13 or, 5 argent, 30 cuivre
```

## Navigation

```
HomeScreen
├── CharacterCreationScreen → CharacterSheetScreen
└── CharacterSheetScreen
    ├── EventScreen
    └── InventoryScreen
```

## API Services

Tous les appels API sont dans `src/config/api.js` :

```javascript
// Exemple d'utilisation
import { characterService, eventService } from '../config/api';

// Créer personnage
await characterService.create(characterData);

// Récupérer personnage
const response = await characterService.get(userId);

// Résoudre événement
await eventService.resolve(userId, eventId, choiceId);
```

## Personnalisation

### Couleurs du thème (styles)
- Background principal : `#1a1a2e`
- Background secondaire : `#16213e`
- Accent : `#3498db` (bleu)
- Succès : `#2ecc71` (vert)
- Danger : `#e74c3c` (rouge)
- Warning : `#f39c12` (orange)

### Ajouter une nouvelle classe

Modifier `CharacterCreationScreen.js` :
```javascript
const CLASSES = [
  // ...
  {
    name: 'Druide',
    description: 'Maître de la nature',
    icon: '🌿',
    stats: { force: 11, dexterité: 12, constitution: 13, intelligence: 14, sagesse: 15, charisme: 10 },
  }
];
```

## Dépendances Principales

- **React Native** : Framework mobile
- **Expo** : Toolchain de développement
- **React Navigation** : Navigation entre écrans
- **Axios** : Requêtes HTTP
- **AsyncStorage** : Stockage local

## Prochaines Fonctionnalités

- [ ] Notifications push pour événements quotidiens
- [ ] Système de guildes/groupes
- [ ] Chat entre joueurs
- [ ] Boutique d'items
- [ ] Système de craft
- [ ] Achievements/Succès
- [ ] Mode hors-ligne

## Troubleshooting

### Erreur de connexion API
- Vérifier que le backend est démarré
- Vérifier l'URL dans `api.js`
- Si sur appareil physique, utiliser IP locale (pas localhost)

### Personnage non trouvé
- Vérifier que le personnage existe dans MongoDB
- Vérifier le userId dans AsyncStorage

### Événement non disponible
- Le backend doit avoir généré un événement
- Utiliser `/api/events/create` pour créer un événement test
- Ou attendre le cron job quotidien
