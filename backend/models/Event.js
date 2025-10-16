const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  // Informations de base
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },

  // Type d'événement
  type: {
    type: String,
    enum: ['combat', 'exploration', 'social', 'enigma', 'rest', 'quest'],
    required: true
  },

  // Lien avec la trame narrative
  chapter: {
    type: Number,
    required: true
  },
  priority: {
    type: String,
    enum: ['main', 'side', 'random'],
    default: 'random'
  },

  // Choix disponibles
  choices: [{
    id: { type: String, required: true },
    text: { type: String, required: true },
    description: { type: String },

    // Condition pour afficher ce choix
    requirements: {
      minLevel: { type: Number, default: 1 },
      requiredClass: { type: String },
      requiredItem: { type: String },
      minStat: {
        stat: { type: String, enum: ['force', 'dexterité', 'constitution', 'intelligence', 'sagesse', 'charisme'] },
        value: { type: Number }
      }
    },

    // Difficulté du jet (1-20)
    difficulty: {
      type: Number,
      default: 10,
      min: 1,
      max: 20
    },

    // Stat utilisée pour le jet
    rollStat: {
      type: String,
      enum: ['force', 'dexterité', 'constitution', 'intelligence', 'sagesse', 'charisme', 'none'],
      default: 'none'
    },

    // Résultats possibles
    outcomes: {
      success: {
        narrative: { type: String, required: true },
        rewards: {
          experience: { type: Number, default: 0 },
          gold: { type: Number, default: 0 },
          silver: { type: Number, default: 0 },
          copper: { type: Number, default: 0 },
          items: [{
            name: String,
            type: String,
            description: String,
            rarity: String
          }]
        },
        consequences: {
          healthChange: { type: Number, default: 0 },
          relationshipChange: [{ faction: String, value: Number }],
          storyFlags: [{ type: String }]
        }
      },
      failure: {
        narrative: { type: String, required: true },
        consequences: {
          healthChange: { type: Number, default: 0 },
          currencyLoss: {
            gold: { type: Number, default: 0 },
            silver: { type: Number, default: 0 },
            copper: { type: Number, default: 0 }
          },
          itemLoss: [{ type: String }],
          storyFlags: [{ type: String }]
        }
      },
      critical: {
        narrative: { type: String },
        rewards: {
          experience: { type: Number, default: 0 },
          gold: { type: Number, default: 0 },
          silver: { type: Number, default: 0 },
          copper: { type: Number, default: 0 },
          items: [{ type: mongoose.Schema.Types.Mixed }]
        }
      }
    }
  }],

  // Image ou illustration (optionnel)
  imageUrl: {
    type: String
  },

  // Date de génération
  generatedDate: {
    type: Date,
    default: Date.now
  },

  // Actif ou non
  active: {
    type: Boolean,
    default: true
  },

  // Événements déclenchés après résolution
  triggersEvents: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event'
  }]
});

// Méthode pour calculer le résultat d'un choix
EventSchema.methods.resolveChoice = function(character, choiceId) {
  const choice = this.choices.find(c => c.id === choiceId);

  if (!choice) {
    return { success: false, message: 'Choix invalide' };
  }

  // Vérifier les prérequis
  if (choice.requirements.minLevel && character.level < choice.requirements.minLevel) {
    return { success: false, message: 'Niveau insuffisant' };
  }

  if (choice.requirements.requiredClass && character.class !== choice.requirements.requiredClass) {
    return { success: false, message: 'Classe requise non correspondante' };
  }

  // Effectuer le jet de dé si nécessaire
  let outcome = 'success';
  let rollResult = null;

  if (choice.rollStat !== 'none') {
    const stat = character.getTotalStats()[choice.rollStat];
    const diceRoll = Math.floor(Math.random() * 20) + 1; // d20
    const total = diceRoll + Math.floor((stat - 10) / 2); // Modificateur de stat

    rollResult = {
      dice: diceRoll,
      modifier: Math.floor((stat - 10) / 2),
      total: total,
      difficulty: choice.difficulty
    };

    // Critique (nat 20)
    if (diceRoll === 20 && choice.outcomes.critical) {
      outcome = 'critical';
    }
    // Réussite
    else if (total >= choice.difficulty) {
      outcome = 'success';
    }
    // Échec
    else {
      outcome = 'failure';
    }
  }

  return {
    success: true,
    outcome: outcome,
    result: choice.outcomes[outcome],
    rollResult: rollResult
  };
};

module.exports = mongoose.model('Event', EventSchema);
