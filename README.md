# 🎲 JDR Adventure - Jeu de Rôle Narratif Multi-Joueurs

Application de jeu de rôle avec système de combat narratif par choix, **génération d'événements dynamiques par IA**, et système **multi-joueurs coopératif**.

## 📋 Vue d'ensemble

- **Backend** : Node.js + Express + MongoDB
- **Mobile** : React Native + Expo
- **IA Dynamique** : 🤖 **ChatGPT génère des événements uniques** basés sur l'historique
- **Multi-Joueurs** : 👥 **Les histoires des joueurs se croisent** - jeu coopératif
- **Système de Combat** : Choix narratifs avec jets de dé (d20)
- **Génération d'Événements** : Quotidienne automatique avec continuité narrative
- **Monnaie** : Or, Argent, Cuivre avec conversion automatique
- **Inventaire** : Système complet avec rareté et équipement

## 🚀 Démarrage Rapide

### 1. Backend

```bash
# Installation
cd backend
npm install

# Configuration
cp .env.example .env
# IMPORTANT: Ajouter votre clé OpenAI dans .env
# OPENAI_API_KEY=sk-votre_cle_ici

# Lancer MongoDB
brew services start mongodb-community  # macOS

# Démarrer le serveur
npm run dev
```

Le backend sera accessible sur `http://localhost:3000`

### ⚡ Test Rapide Multi-Joueurs

```bash
# 1. Créer une histoire de test avec 3 joueurs
node scripts/setupTestStory.js

# 2. Générer un événement avec l'IA
node scripts/testEventGeneration.js [STORY_ID]
```

### 2. Mobile

```bash
# Installation
cd mobile
npm install

# Important : Configurer l'URL API dans src/config/api.js
# Utiliser votre IP locale si test sur appareil physique

# Démarrer l'app
npm start
```

Scanner le QR code avec Expo Go.

## 🎮 Fonctionnalités

### 🤖 Génération Dynamique avec ChatGPT (NOUVEAU!)

**Chaque jour à 9h00**, ChatGPT génère automatiquement un événement unique :

✨ **Caractéristiques** :
- 📖 **Contexte Narratif** : L'IA se base sur l'historique de TOUS les joueurs
- 👥 **Multi-Joueurs** : Les événements impliquent tous les personnages ensemble
- 🔗 **Continuité** : Référence les décisions passées de chaque joueur
- 🎭 **Histoires Croisées** : Les actions d'un joueur affectent les autres
- ⚡ **Synergies** : Choix adaptés aux différentes classes du groupe

**Exemple d'événement généré** :
```
🏰 Le Retour des Bandits

"Aragorn, Gandalf et Legolas campent dans la forêt quand ils
entendent des voix familières. Ce sont les bandits qu'Aragorn
avait négociés hier ! Mais cette fois, ils sont poursuivis par
une créature des ombres et supplient votre aide..."

Choix :
1. Aragorn se place en première ligne (Force 13)
2. Gandalf bannit la créature (Intelligence 14)
3. Legolas vise le point faible (Dextérité 12)
4. Battre en retraite ensemble (Sagesse 11)
```

👉 **Voir le guide complet** : [MULTIPLAYER_GUIDE.md](./MULTIPLAYER_GUIDE.md)

### ⚔️ Combat Narratif (Option 2)

Au lieu d'un système de combat traditionnel, les joueurs font des **choix narratifs** :

**Exemple** :
```
🗡️ Bandits sur la route

Vous tombez sur un groupe de bandits...

Choix :
1. ⚔️ Attaquer (Force - Difficulté 12)
   → Succès : +50 XP, 2 or, -10 PV
   → Critique : +100 XP, 5 or, Épée rare
   → Échec : -30 PV, perte de monnaie

2. 💬 Négocier (Charisme - Difficulté 14)
   → Succès : +40 XP, passe sans combat
   → Échec : -15 PV, perte d'argent

3. 🏃 Contourner (Dextérité - Difficulté 13)
   → Succès : +30 XP, trouve une bourse
   → Échec : -20 PV
```

**Mécanique** :
- Jet de 1d20 + modificateur de stat
- Critique automatique sur nat 20
- Récompenses/conséquences selon résultat

### 💰 Système de Monnaie

Trois types de monnaie avec conversion automatique :
- **Or** 🪙 (1 or = 10 argent)
- **Argent** 🥈 (1 argent = 100 cuivre)
- **Cuivre** 🟫

Conversion automatique lors des gains :
```
15 argent → 1 or + 5 argent
250 cuivre → 2 argent + 50 cuivre
```

### 🎒 Inventaire

- **20 emplacements** par défaut
- **Types** : Arme, Armure, Potion, Nourriture, Quête, Divers
- **Rareté** : Common, Uncommon, Rare, Epic, Legendary
- **Équipement** : Système de stats avec bonus
- **Empilables** : Les consommables se stackent

Exemple d'item :
```json
{
  "name": "Épée Longue",
  "type": "weapon",
  "rarity": "common",
  "stats": {
    "damage": 8
  }
}
```

### 📊 Personnages

**6 Classes** :
- Guerrier ⚔️ : Spécialiste combat rapproché
- Mage 🔮 : Maître des arcanes
- Voleur 🗡️ : Expert en discrétion
- Clerc ✨ : Guérisseur divin
- Rôdeur 🏹 : Chasseur expert
- Barde 🎵 : Artiste enchanteur

**Stats** : Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme

**Système de level** :
- XP requis = niveau × 100
- +10 PV max par niveau

### 📅 Événements Quotidiens

Un cron job génère automatiquement des événements chaque jour à 9h00.

**Types d'événements** :
- ⚔️ Combat
- 🗺️ Exploration
- 💬 Social
- 🧩 Énigme
- 🛏️ Repos

## 📁 Structure du Projet

```
jdr-project/
├── backend/
│   ├── models/           # Modèles Mongoose
│   │   ├── Character.js
│   │   ├── Event.js
│   │   ├── Item.js
│   │   └── Story.js
│   ├── routes/           # Routes API
│   │   ├── character.js
│   │   ├── event.js
│   │   ├── item.js
│   │   └── story.js
│   ├── services/
│   │   └── eventGenerator.js  # Génération quotidienne
│   └── server.js
├── mobile/
│   ├── src/
│   │   ├── config/
│   │   │   └── api.js
│   │   └── screens/
│   │       ├── HomeScreen.js
│   │       ├── CharacterCreationScreen.js
│   │       ├── CharacterSheetScreen.js
│   │       ├── EventScreen.js
│   │       └── InventoryScreen.js
│   └── App.js
└── README.md
```

## 🔧 API Endpoints

### Personnages
- `POST /api/characters/create` - Créer un personnage
- `GET /api/characters/:userId` - Récupérer un personnage
- `POST /api/characters/:userId/currency/add` - Ajouter monnaie
- `POST /api/characters/:userId/inventory/add` - Ajouter item
- `POST /api/characters/:userId/equip/:itemIndex` - Équiper item

### Événements
- `GET /api/events/daily/:userId` - Événement du jour
- `POST /api/events/resolve` - Résoudre un événement
- `POST /api/events/create` - Créer événement (admin)

### Histoire
- `POST /api/stories/create` - Créer histoire
- `POST /api/stories/:storyId/join` - Rejoindre histoire
- `GET /api/stories/player/:userId` - Histoire du joueur

## 💡 Exemple de Résolution de Combat

```javascript
// Personnage : Guerrier niveau 1
// Force : 15 (+2)
// Choix : Attaquer frontalement

// Jet de dé
const roll = 15  // 1d20
const modifier = 2  // (15-10)/2
const total = 17  // roll + modifier

// Difficulté : 12
// 17 >= 12 → SUCCÈS !

// Résultat
{
  outcome: "success",
  narrative: "Votre attaque est foudroyante !",
  rewards: {
    experience: 50,
    gold: 2,
    silver: 5,
    copper: 20
  },
  consequences: {
    healthChange: -10
  }
}

// Personnage mis à jour
// PV : 100 → 90
// XP : 0 → 50
// Monnaie : 10 or, 50 argent, 100 cuivre
//        → 12 or, 56 argent, 20 cuivre (après conversion)
```

## 🎯 Prochaines Étapes

### Intégration IA (Recommandé)

Remplacer les templates d'événements par génération dynamique :

```javascript
// Utiliser OpenAI ou Anthropic
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [{
    role: "system",
    content: `Tu es un maître de jeu créant des événements pour un JDR.

    Contexte :
    - Classe : ${character.class}
    - Niveau : ${character.level}
    - Chapitre actuel : ${story.currentChapter}
    - Décisions passées : ${character.storyProgress.decisions}

    Génère un événement ${eventType} avec 3 choix narratifs.`
  }]
});
```

### Fonctionnalités Futures

- [ ] **Multi-joueurs** : Événements coopératifs
- [ ] **Système de guildes**
- [ ] **Boutique d'items**
- [ ] **Craft d'items**
- [ ] **PvP narratif**
- [ ] **Achievements**
- [ ] **Génération procédurale de donjons**
- [ ] **IA pour PNJ dynamiques**

## 📚 Documentation

- [Backend README](./backend/README.md) - API détaillée
- [Mobile README](./mobile/README.md) - Guide app mobile
- [Exemple de Combat](./backend/scripts/exampleCombat.md) - Mécanique détaillée

## 🤝 Contribution

Le projet est conçu pour être extensible :

1. **Ajouter une classe** : Modifier `CharacterCreationScreen.js` et `character.js`
2. **Ajouter un type d'événement** : Créer template dans `eventGenerator.js`
3. **Nouveaux types d'items** : Étendre `Item.js` schema

## 📝 Notes Importantes

### Système de Combat - Option 2 ✓

Le système implémenté utilise **l'Option 2** (combat narratif par choix), comme demandé :
- Choix multiples avec difficulté
- Jet de dé + modificateur de stat
- 3 résultats possibles (échec/succès/critique)
- Rewards et conséquences narratives

### Système de Monnaie ✓

Système complet avec 3 types de monnaie :
- Or, Argent, Cuivre
- Conversion automatique (100 cuivre = 1 argent, 10 argent = 1 or)
- Méthodes `addCurrency()` et `removeCurrency()`

### Inventaire ✓

Système complet :
- Items avec types, rareté, stats
- Système d'équipement
- Empilage automatique des consommables
- Limite d'emplacements

## 🐛 Troubleshooting

### Backend ne démarre pas
- Vérifier MongoDB est lancé : `brew services list`
- Vérifier `.env` est configuré

### Mobile ne se connecte pas
- Vérifier l'URL API dans `mobile/src/config/api.js`
- Utiliser IP locale sur appareil physique (pas `localhost`)

### Aucun événement disponible
- Attendre le cron job (9h00)
- Ou créer manuellement : `POST /api/events/create`

## 📄 Licence

Projet éducatif - Libre d'utilisation

---

**Bon jeu ! 🎲⚔️**
