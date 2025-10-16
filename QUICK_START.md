# ⚡ Quick Start - Multi-Joueurs avec IA

Guide rapide pour démarrer avec le système multi-joueurs et génération IA.

## 🎯 Objectif

Créer une aventure où **plusieurs joueurs jouent ensemble** avec des événements **générés dynamiquement par ChatGPT** qui font **se croiser leurs histoires**.

## 📋 Prérequis

- ✅ Node.js installé
- ✅ MongoDB installé et démarré
- ✅ Clé API OpenAI (https://platform.openai.com/api-keys)

## 🚀 Installation (5 minutes)

### 1. Backend

```bash
# Cloner/Accéder au projet
cd jdr-project/backend

# Installer dépendances
npm install

# Configurer
cp .env.example .env
nano .env  # Ajouter votre OPENAI_API_KEY

# Démarrer MongoDB (macOS)
brew services start mongodb-community

# Lancer le serveur
npm run dev
```

✅ Backend prêt sur `http://localhost:3000`

### 2. Créer une Histoire de Test (1 minute)

```bash
# Depuis backend/
node scripts/setupTestStory.js
```

**Résultat** :
```
✅ Histoire de test créée avec succès!

Story ID: 67abc123def456789...
Joueurs: 3

👤 Aragorn (Guerrier) - userId: test_user1
   Character ID: 67abc...
👤 Gandalf (Mage) - userId: test_user2
   Character ID: 67def...
👤 Legolas (Rôdeur) - userId: test_user3
   Character ID: 67ghi...
```

📝 **Notez le Story ID** - vous en aurez besoin !

### 3. Générer un Événement avec l'IA (30 secondes)

```bash
# Remplacer STORY_ID par celui obtenu à l'étape 2
node scripts/testEventGeneration.js STORY_ID
```

**Résultat** :
```
🎲 Génération d'un événement test...

═══════════════════════════════════════════
📜 Titre: Le Dragon de la Montagne
🎭 Type: combat
📖 Chapitre: 1
═══════════════════════════════════════════

📝 Description:
Aragorn, Gandalf et Legolas arrivent au pied de la montagne
quand un dragon surgit des nuages. Le trio doit agir vite !

👥 Contexte Multi-Joueurs:
Aragorn peut attirer l'attention du dragon, pendant que
Gandalf prépare un sort et Legolas vise ses points faibles.

⚔️ Choix disponibles (4):

1. Aragorn charge le dragon
   Description: Le guerrier attaque frontalement
   Recommandé pour: Guerrier
   Difficulté: 14 (force)

2. Gandalf lance un sort de glace
   Description: Ralentir le dragon avec magie
   Recommandé pour: Mage
   Difficulté: 15 (intelligence)

3. Legolas vise les ailes
   Description: Empêcher le dragon de voler
   Recommandé pour: Rôdeur
   Difficulté: 13 (dexterité)

4. Chercher un abri ensemble
   Description: Se replier stratégiquement
   Difficulté: 11 (sagesse)

═══════════════════════════════════════════
ID de l'événement: 67jkl123mno456789...
```

📝 **Notez l'Event ID** !

### 4. Simuler 3 Joueurs Résolvant l'Événement

**Joueur 1 - Aragorn (Guerrier)** :
```bash
curl -X POST http://localhost:3000/api/multiplayer/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user1",
    "storyId": "STORY_ID",
    "eventId": "EVENT_ID",
    "choiceId": "choice_id_du_choix_1"
  }'
```

**Résultat** :
```json
{
  "message": "Choix enregistré. En attente des autres joueurs...",
  "yourOutcome": "success",
  "yourNarrative": "Aragorn charge bravement le dragon...",
  "yourRollResult": {
    "dice": 16,
    "modifier": 2,
    "total": 18,
    "difficulty": 14
  },
  "allPlayersReady": false,
  "waitingForCount": 2
}
```

**Joueur 2 - Gandalf (Mage)** :
```bash
curl -X POST http://localhost:3000/api/multiplayer/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user2",
    "storyId": "STORY_ID",
    "eventId": "EVENT_ID",
    "choiceId": "choice_id_du_choix_2"
  }'
```

**Joueur 3 - Legolas (Rôdeur)** :
```bash
curl -X POST http://localhost:3000/api/multiplayer/resolve \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user3",
    "storyId": "STORY_ID",
    "eventId": "EVENT_ID",
    "choiceId": "choice_id_du_choix_3"
  }'
```

**Résultat final** (quand tous ont agi) :
```json
{
  "message": "Tous les joueurs ont agi !",
  "allPlayersReady": true,
  "eventComplete": true,
  "summary": {
    "eventTitle": "Le Dragon de la Montagne",
    "playerActions": [
      {
        "character": "Aragorn",
        "class": "Guerrier",
        "choice": "Aragorn charge le dragon",
        "outcome": "success"
      },
      {
        "character": "Gandalf",
        "class": "Mage",
        "choice": "Gandalf lance un sort de glace",
        "outcome": "critical"
      },
      {
        "character": "Legolas",
        "class": "Rôdeur",
        "choice": "Legolas vise les ailes",
        "outcome": "success"
      }
    ],
    "outcomes": {
      "success": 2,
      "critical": 1,
      "failure": 0
    },
    "globalOutcome": "success"
  }
}
```

✅ **Événement résolu collectivement !**

### 5. Voir l'État du Groupe

```bash
curl http://localhost:3000/api/multiplayer/party/STORY_ID
```

**Résultat** :
```json
{
  "story": {
    "title": "La Quête du Dragon Ancien",
    "currentChapter": 1
  },
  "party": [
    {
      "name": "Aragorn",
      "class": "Guerrier",
      "level": 1,
      "health": {"current": 90, "max": 100},
      "status": "alive",
      "equipment": {
        "weapon": "Épée Longue",
        "armor": "Aucune"
      }
    },
    {
      "name": "Gandalf",
      "class": "Mage",
      "level": 1,
      "health": {"current": 100, "max": 100},
      "status": "alive",
      "equipment": {
        "weapon": "Bâton de Sorcier",
        "armor": "Aucune"
      }
    },
    {
      "name": "Legolas",
      "class": "Rôdeur",
      "level": 1,
      "health": {"current": 95, "max": 100},
      "status": "alive",
      "equipment": {
        "weapon": "Arc Long",
        "armor": "Aucune"
      }
    }
  ],
  "partySize": 3
}
```

## 🎮 Workflow de Jeu Réel

### Jour 1 (9h00)

**Système** : Cron job génère événement IA
```
🏰 "Aragorn, Gandalf et Legolas se rencontrent à la taverne..."
```

**Joueur 1** (10h30) : Se connecte, lit l'événement, choisit
```
"Je négocie avec le tavernier" → En attente...
```

**Joueur 2** (13h00) : Se connecte, fait son choix
```
"Je cherche des informations" → En attente...
```

**Joueur 3** (18h00) : Se connecte, fait son choix
```
"Je commande à boire pour le groupe" → RÉSOLUTION !
```

**Résultat** : Tous reçoivent le résumé collectif
```
Grâce aux négociations d'Aragorn, aux informations de Gandalf,
et à la convivialité de Legolas, le groupe apprend qu'un dragon
menace la région...
```

### Jour 2 (9h00)

**Système** : IA génère le prochain événement
```
🐉 "Suite aux informations obtenues à la taverne, le groupe
    part à la recherche du dragon..."
```

↻ Le cycle continue avec continuité narrative !

## 💡 Astuces

### Personnaliser les Événements

Modifier `backend/services/openaiService.js` :
```javascript
// Ligne ~8 dans buildSystemPrompt()
const systemPrompt = `Tu es un Maître de Jeu expert...

STYLE NARRATIF: [Ajouter vos préférences]
- Ton : Épique et sérieux
- Thème : Dark fantasy
- Niveau de difficulté : Élevé
...`;
```

### Utiliser GPT-4 pour Meilleure Qualité

Dans `.env` :
```env
OPENAI_MODEL=gpt-4  # Au lieu de gpt-4o-mini
```

Coût : ~5-10 centimes par événement (vs <1 centime)

### Ajouter Plus de Joueurs

```bash
# Créer personnages supplémentaires
curl -X POST http://localhost:3000/api/characters/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Gimli",
    "userId": "test_user4",
    "personality": "Brutal",
    "class": "Guerrier"
  }'

# Rejoindre l'histoire
curl -X POST http://localhost:3000/api/stories/STORY_ID/join \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test_user4",
    "characterId": "CHARACTER_ID"
  }'
```

L'IA adaptera automatiquement les événements pour 4+ joueurs !

### Générer Plusieurs Événements d'Affilée

```bash
# Événement 1
node scripts/testEventGeneration.js STORY_ID

# Résoudre pour tous les joueurs...

# Événement 2
node scripts/testEventGeneration.js STORY_ID

# L'IA référencera l'événement 1 !
```

## 🐛 Dépannage

### "OpenAI API Error"
- Vérifier `OPENAI_API_KEY` dans `.env`
- Vérifier crédit sur compte OpenAI
- Système utilisera événement de secours

### "Histoire non trouvée"
- Vérifier que `STORY_ID` est correct
- Lancer `node scripts/setupTestStory.js`

### "Personnage non trouvé"
- Les personnages doivent rejoindre l'histoire
- Vérifier `Story.players` contient le personnage

### MongoDB ne démarre pas
```bash
# macOS
brew services restart mongodb-community

# Vérifier statut
brew services list
```

## 📚 Prochaines Étapes

1. **Lire la doc complète** : [MULTIPLAYER_GUIDE.md](./MULTIPLAYER_GUIDE.md)
2. **Implémenter interface mobile** pour multi-joueurs
3. **Ajouter notifications** quand tous ont agi
4. **Créer vos propres histoires** !

## 🎯 Checklist de Succès

- [ ] Backend démarré
- [ ] Histoire créée avec 3 joueurs
- [ ] Événement généré par l'IA
- [ ] 3 joueurs ont résolu l'événement
- [ ] Résumé collectif reçu
- [ ] État du groupe vérifié
- [ ] Deuxième événement généré (avec continuité)

## 🎉 Résultat Final

Vous avez maintenant :
- ✅ Système multi-joueurs fonctionnel
- ✅ Génération d'événements par IA
- ✅ Histoires qui se croisent
- ✅ Continuité narrative
- ✅ Résolution collective

**Temps total** : ~10 minutes

**Prêt à jouer !** 🎲⚔️🤖
