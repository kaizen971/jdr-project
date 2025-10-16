# 🎮 Guide Multi-Joueurs avec IA Dynamique

## 🌟 Vue d'ensemble

Le système a été amélioré pour permettre aux joueurs de jouer **ensemble** avec des événements générés dynamiquement par ChatGPT qui font se **croiser les histoires**.

## 🤖 Génération Dynamique avec ChatGPT

### Configuration

1. Obtenir une clé API OpenAI : https://platform.openai.com/api-keys

2. Configurer le `.env` :
```bash
OPENAI_API_KEY=sk-votre_cle_api_ici
OPENAI_MODEL=gpt-4o-mini  # ou gpt-4 pour meilleure qualité
```

3. Installer les dépendances :
```bash
cd backend
npm install
```

### Comment ça fonctionne

**Chaque jour à 9h00**, le système :

1. **Récupère toutes les histoires actives**
2. **Pour chaque histoire** :
   - Récupère TOUS les personnages des joueurs
   - Analyse leur historique commun
   - Extrait les décisions importantes de chacun
   - Identifie le contexte narratif actuel

3. **Envoie à ChatGPT** :
   - Informations sur TOUS les joueurs (nom, classe, stats, équipement)
   - Historique des 5 derniers événements
   - Décisions passées de chaque joueur
   - Flags narratifs actifs

4. **ChatGPT génère** :
   - Un événement qui implique TOUS les joueurs nommément
   - Des choix qui permettent à chaque classe de contribuer
   - Une narrative qui fait référence aux actions passées
   - Des synergies entre les personnages

## 🎭 Système Multi-Joueurs

### Création d'une Histoire Partagée

```http
POST /api/stories/create
{
  "title": "La Quête du Dragon Ancien",
  "description": "Plusieurs héros se rencontrent...",
  "chapters": [
    {
      "number": 1,
      "title": "La Rencontre",
      "description": "Les destins se croisent",
      "unlocked": true
    }
  ]
}
```

### Rejoindre une Histoire

```http
POST /api/stories/:storyId/join
{
  "userId": "user1",
  "characterId": "character_id_123"
}
```

Répéter pour chaque joueur.

### Exemple d'Événement Généré

**Contexte** :
- Joueur 1 : Aragorn (Guerrier, niveau 2)
- Joueur 2 : Gandalf (Mage, niveau 2)
- Joueur 3 : Legolas (Rôdeur, niveau 2)

**Dernière décision** : Aragorn a négocié avec des bandits

**Événement généré par l'IA** :

```json
{
  "title": "Le Retour des Bandits",
  "description": "Aragorn, Gandalf et Legolas campent dans la forêt quand ils entendent des voix familières. Ce sont les bandits qu'Aragorn avait négociés hier ! Mais cette fois, ils sont poursuivis par une créature des ombres. Les bandits supplient votre aide.",
  "type": "combat",
  "multiplayerContext": "Aragorn reconnaît le chef des bandits. Gandalf sent une magie sombre. Legolas repère la créature dans les arbres.",
  "choices": [
    {
      "id": "aragorn_protects",
      "text": "Aragorn se place en première ligne",
      "description": "Le guerrier protège le groupe pendant que les autres agissent",
      "recommendedFor": "Guerrier",
      "difficulty": 13,
      "rollStat": "constitution",
      "outcomes": {
        "success": {
          "narrative": "Aragorn encaisse les coups de la créature, donnant à Gandalf le temps de préparer un sort et à Legolas de viser. Ensemble, vous triomphez !",
          "rewards": {
            "experience": 80,
            "gold": 3
          }
        }
      }
    },
    {
      "id": "gandalf_banish",
      "text": "Gandalf tente de bannir la créature",
      "description": "Utiliser la magie pour repousser les ténèbres",
      "recommendedFor": "Mage",
      "difficulty": 14,
      "rollStat": "intelligence",
      "outcomes": {
        "success": {
          "narrative": "Le sort de Gandalf illumine la forêt. Aragorn profite de la confusion pour frapper et Legolas achève la créature.",
          "rewards": {
            "experience": 90,
            "items": [{"name": "Cristal de Lumière", "type": "misc", "rarity": "rare"}]
          }
        }
      }
    },
    {
      "id": "legolas_snipe",
      "text": "Legolas vise le point faible",
      "description": "Tir de précision sur la créature",
      "recommendedFor": "Rôdeur",
      "difficulty": 12,
      "rollStat": "dexterité",
      "outcomes": {
        "success": {
          "narrative": "La flèche de Legolas trouve sa cible ! Aragorn charge pendant que Gandalf soutient avec sa magie. Victoire collective !",
          "rewards": {
            "experience": 85,
            "silver": 10
          }
        }
      }
    },
    {
      "id": "group_retreat",
      "text": "Battre en retraite ensemble",
      "description": "Fuir de manière coordonnée",
      "difficulty": 11,
      "rollStat": "sagesse",
      "outcomes": {
        "success": {
          "narrative": "Vous vous repliez de manière organisée. Les bandits vous suivent, reconnaissants.",
          "rewards": {"experience": 40}
        }
      }
    }
  ]
}
```

### Résolution Multi-Joueurs

**Étape 1** : Chaque joueur fait son choix

```http
POST /api/multiplayer/resolve
{
  "userId": "user1",
  "storyId": "story_id",
  "eventId": "event_id",
  "choiceId": "aragorn_protects"
}
```

Réponse si d'autres joueurs n'ont pas encore agi :
```json
{
  "message": "Choix enregistré. En attente des autres joueurs...",
  "yourOutcome": "success",
  "yourNarrative": "Aragorn encaisse les coups...",
  "allPlayersReady": false,
  "waitingForCount": 2
}
```

**Étape 2** : Quand tous ont agi

```json
{
  "message": "Tous les joueurs ont agi !",
  "allPlayersReady": true,
  "eventComplete": true,
  "summary": {
    "eventTitle": "Le Retour des Bandits",
    "playerActions": [
      {
        "character": "Aragorn",
        "class": "Guerrier",
        "choice": "Aragorn se place en première ligne",
        "outcome": "success"
      },
      {
        "character": "Gandalf",
        "class": "Mage",
        "choice": "Gandalf tente de bannir la créature",
        "outcome": "critical"
      },
      {
        "character": "Legolas",
        "class": "Rôdeur",
        "choice": "Legolas vise le point faible",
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

## 📊 API Multi-Joueurs

### Récupérer l'événement du jour pour le groupe

```http
GET /api/multiplayer/event/:storyId
```

Réponse :
```json
{
  "event": { /* événement complet */ },
  "players": [
    {
      "userId": "user1",
      "characterName": "Aragorn",
      "hasActed": true
    },
    {
      "userId": "user2",
      "characterName": "Gandalf",
      "hasActed": false
    }
  ],
  "allPlayersReady": false,
  "waitingFor": ["Gandalf", "Legolas"]
}
```

### Voir l'état du groupe

```http
GET /api/multiplayer/party/:storyId
```

Réponse :
```json
{
  "story": {
    "title": "La Quête du Dragon Ancien",
    "currentChapter": 2
  },
  "party": [
    {
      "name": "Aragorn",
      "class": "Guerrier",
      "level": 3,
      "health": {"current": 85, "max": 120},
      "status": "alive",
      "equipment": {
        "weapon": "Épée Longue",
        "armor": "Armure de Cuir Renforcé"
      }
    },
    {
      "name": "Gandalf",
      "class": "Mage",
      "level": 3,
      "health": {"current": 95, "max": 100},
      "status": "alive",
      "equipment": {
        "weapon": "Bâton de Sorcier",
        "armor": "Robe Mystique"
      }
    }
  ],
  "partySize": 2
}
```

## 🎯 Continuité Narrative

L'IA maintient la continuité en :

1. **Référençant les événements passés** :
   - "Vous retournez dans la grotte que vous aviez marquée hier..."
   - "Les bandits que Aragorn avait épargnés reviennent..."

2. **Créant des conséquences** :
   - Si vous avez négocié → PNJ amicaux
   - Si vous avez combattu → ennemis vengeurs
   - Si vous avez exploré → découvertes approfondies

3. **Faisant évoluer les relations** :
   - Entre joueurs (confiance, amitié)
   - Avec les factions (réputation)
   - Avec le monde (renommée)

## 🧪 Test du Système

### 1. Créer une histoire et ajouter des joueurs

```bash
# 1. Créer histoire
curl -X POST http://localhost:3000/api/stories/create \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Multi-Joueurs",
    "description": "Histoire de test"
  }'

# 2. Créer 2-3 personnages
curl -X POST http://localhost:3000/api/characters/create \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Aragorn",
    "userId": "user1",
    "personality": "Courageux",
    "class": "Guerrier"
  }'

# 3. Rejoindre l'histoire
curl -X POST http://localhost:3000/api/stories/STORY_ID/join \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user1",
    "characterId": "CHARACTER_ID"
  }'
```

### 2. Générer un événement test

```javascript
// Dans le backend, créer un script test
const { generateTestEvent } = require('./services/eventGenerator');

generateTestEvent('STORY_ID')
  .then(event => console.log('Événement généré:', event))
  .catch(err => console.error('Erreur:', err));
```

### 3. Simuler des joueurs

Chaque joueur fait son choix via :
```http
POST /api/multiplayer/resolve
```

## 💡 Conseils pour Optimiser

### Qualité des Événements

1. **Utiliser GPT-4** pour meilleure qualité narrative :
```env
OPENAI_MODEL=gpt-4
```

2. **Plus de joueurs = histoires plus riches** :
   - 2-4 joueurs : optimal
   - 5+ : très dynamique mais plus complexe

3. **Varier les classes** :
   - Chaque classe apporte des compétences uniques
   - L'IA créera des choix adaptés

### Réduire les Coûts

1. **Utiliser gpt-4o-mini** (moins cher) :
```env
OPENAI_MODEL=gpt-4o-mini
```

2. **Limiter la fréquence** :
```env
EVENT_GENERATION_TIME=09:00  # Une fois par jour
```

## 🔄 Workflow de Jeu

**Matin (9h00)** :
- Cron job génère l'événement du jour
- Notification aux joueurs (à implémenter)

**Pendant la journée** :
- Chaque joueur se connecte quand il peut
- Lit l'événement (mentionne tous les joueurs)
- Fait son choix
- Voit "En attente des autres..."

**Quand tous ont agi** :
- Événement résolu
- Résumé collectif généré
- Conséquences appliquées à tous
- Histoires se croisent pour le prochain événement

**Prochain jour** :
- L'IA génère un nouvel événement
- Référence les actions d'hier
- Continue l'histoire commune

## 🎨 Personnalisation

Modifier le prompt dans `openaiService.js` pour :
- Changer le ton (épique, humoristique, sombre)
- Ajuster la difficulté
- Définir des thèmes spécifiques
- Créer des arcs narratifs personnalisés

## 🚨 Gestion d'Erreurs

Si OpenAI échoue :
- Le système utilise `generateFallbackEvent()`
- Événement basique mais fonctionnel
- Les joueurs peuvent continuer

## 📈 Évolutions Futures

- [ ] Notifications push quand tous ont agi
- [ ] Chat entre joueurs
- [ ] Votes pour choix collectifs
- [ ] Compétences combo (2+ joueurs)
- [ ] Arcs narratifs sur plusieurs chapitres
- [ ] IA qui génère des PNJ récurrents
- [ ] Système de relations entre personnages

---

**Le système est maintenant prêt pour des aventures multi-joueurs dynamiques ! 🎲⚔️**
