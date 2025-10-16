# Backend JDR - API Documentation

## Installation

```bash
cd backend
npm install
cp .env.example .env
# Éditer .env avec vos configurations
npm run dev
```

## Configuration MongoDB

Assurez-vous que MongoDB est installé et en cours d'exécution :

```bash
# macOS avec Homebrew
brew services start mongodb-community

# Ou manuellement
mongod --dbpath /chemin/vers/data
```

## Structure du Projet

```
backend/
├── models/          # Modèles Mongoose
│   ├── Character.js # Personnages joueurs
│   ├── Event.js     # Événements narratifs
│   ├── Item.js      # Items du jeu
│   └── Story.js     # Trames narratives
├── routes/          # Routes API
│   ├── character.js # CRUD personnages
│   ├── event.js     # Gestion événements
│   ├── item.js      # Gestion items
│   └── story.js     # Gestion histoires
├── services/        # Services backend
│   └── eventGenerator.js # Génération quotidienne
└── server.js        # Point d'entrée
```

## API Endpoints

### Personnages

#### Créer un personnage
```http
POST /api/characters/create
Content-Type: application/json

{
  "name": "Aragorn",
  "userId": "user123",
  "personality": "Courageux",
  "class": "Guerrier",
  "description": "Un guerrier noble"
}
```

#### Récupérer un personnage
```http
GET /api/characters/:userId
```

#### Ajouter de la monnaie
```http
POST /api/characters/:userId/currency/add
Content-Type: application/json

{
  "gold": 5,
  "silver": 10,
  "copper": 50
}
```

#### Ajouter un item
```http
POST /api/characters/:userId/inventory/add
Content-Type: application/json

{
  "item": {
    "name": "Épée Longue",
    "type": "weapon",
    "description": "Une épée bien équilibrée",
    "rarity": "common",
    "stats": { "damage": 8 }
  }
}
```

#### Équiper un item
```http
POST /api/characters/:userId/equip/:itemIndex
```

### Événements

#### Récupérer l'événement du jour
```http
GET /api/events/daily/:userId
```

#### Résoudre un événement
```http
POST /api/events/resolve
Content-Type: application/json

{
  "userId": "user123",
  "eventId": "event_id",
  "choiceId": "attack"
}
```

### Histoire

#### Créer une histoire
```http
POST /api/stories/create
Content-Type: application/json

{
  "title": "La Quête du Dragon",
  "description": "Une aventure épique",
  "chapters": [
    {
      "number": 1,
      "title": "Le Commencement",
      "description": "Votre aventure débute",
      "unlocked": true
    }
  ]
}
```

#### Rejoindre une histoire
```http
POST /api/stories/:storyId/join
Content-Type: application/json

{
  "userId": "user123",
  "characterId": "character_id"
}
```

## Système de Combat Narratif

Le combat utilise un système de choix avec jets de dés (d20) :

1. **Difficulté** : Chaque choix a une difficulté (1-20)
2. **Jet de dé** : 1d20 + modificateur de stat
3. **Résultats** :
   - **Critique (nat 20)** : Réussite exceptionnelle avec bonus
   - **Succès** : Total ≥ difficulté
   - **Échec** : Total < difficulté

### Modificateur de stat
```javascript
modificateur = Math.floor((valeur_stat - 10) / 2)
```

Exemple : Force 15 → modificateur +2

## Système de Monnaie

Conversion automatique :
- 100 cuivre = 1 argent
- 10 argent = 1 or

## Classes et Stats de Base

| Classe   | FOR | DEX | CON | INT | SAG | CHA |
|----------|-----|-----|-----|-----|-----|-----|
| Guerrier | 15  | 12  | 14  | 8   | 10  | 9   |
| Mage     | 8   | 10  | 10  | 16  | 14  | 11  |
| Voleur   | 10  | 16  | 11  | 12  | 11  | 13  |
| Clerc    | 12  | 10  | 13  | 11  | 16  | 14  |
| Rôdeur   | 13  | 15  | 12  | 11  | 14  | 10  |
| Barde    | 10  | 13  | 11  | 12  | 11  | 16  |

## Génération d'Événements

Un cron job génère automatiquement des événements quotidiens à l'heure configurée dans `.env` (par défaut 9h00).

Pour générer manuellement :
```javascript
const { generateDailyEvent } = require('./services/eventGenerator');
generateDailyEvent();
```

## TODO : Intégration IA

Pour générer des événements dynamiques avec l'IA, remplacer les templates dans `eventGenerator.js` par des appels API :

```javascript
// Exemple avec OpenAI
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [{
    role: "system",
    content: "Tu es un maître de jeu créant des événements pour un JDR..."
  }]
});
```
