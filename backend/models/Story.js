const mongoose = require('mongoose');

const StorySchema = new mongoose.Schema({
  // Trame principale
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },

  // Trame narrative générée par l'IA
  mainPlot: {
    synopsis: { type: String }, // Résumé de l'histoire complète
    theme: { type: String }, // Thème principal (vengeance, découverte, sauvetage, etc.)
    antagonist: {
      name: { type: String },
      description: { type: String },
      motivation: { type: String }
    },
    endGoal: { type: String }, // Objectif final de l'histoire
    keyEvents: [{ type: String }], // Événements clés qui doivent se produire
    currentPlotPoint: { type: Number, default: 0 } // Où en est-on dans la trame
  },

  // Chapitres
  chapters: [{
    number: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String },
    plotGoal: { type: String }, // Objectif narratif du chapitre
    unlocked: { type: Boolean, default: false },
    completed: { type: Boolean, default: false }
  }],

  // Participants (joueurs)
  players: [{
    userId: { type: String, required: true },
    characterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Character' },
    joinedAt: { type: Date, default: Date.now }
  }],

  // État actuel de l'histoire
  currentChapter: {
    type: Number,
    default: 1
  },

  // Drapeaux narratifs (pour suivre les choix importants)
  storyFlags: {
    type: Map,
    of: Boolean,
    default: new Map()
  },

  // Relations avec les factions
  factions: [{
    name: { type: String, required: true },
    reputation: { type: Number, default: 0, min: -100, max: 100 },
    description: { type: String }
  }],

  // Historique des événements résolus
  eventHistory: [{
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    resolvedBy: { type: String }, // userId
    choiceMade: { type: String },
    outcome: { type: String },
    timestamp: { type: Date, default: Date.now }
  }],

  // Métadonnées
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastEventGenerated: {
    type: Date,
    default: Date.now
  },
  active: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Story', StorySchema);
