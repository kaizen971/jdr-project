const mongoose = require('mongoose');

const CharacterSchema = new mongoose.Schema({
  // Informations de base
  name: {
    type: String,
    required: true,
    trim: true
  },
  userId: {
    type: String,
    required: true,
    unique: true
  },

  // Personnalité et classe
  personality: {
    type: String,
    required: true,
    enum: [
      'Courageux', 'Rusé', 'Sage', 'Charismatique',
      'Mystérieux', 'Brutal', 'Bienveillant', 'Calculateur'
    ]
  },
  class: {
    type: String,
    required: true,
    enum: ['Guerrier', 'Mage', 'Voleur', 'Clerc', 'Rôdeur', 'Barde']
  },
  description: {
    type: String,
    maxlength: 500
  },

  // Statistiques
  stats: {
    force: { type: Number, default: 10, min: 1, max: 20 },
    dexterité: { type: Number, default: 10, min: 1, max: 20 },
    constitution: { type: Number, default: 10, min: 1, max: 20 },
    intelligence: { type: Number, default: 10, min: 1, max: 20 },
    sagesse: { type: Number, default: 10, min: 1, max: 20 },
    charisme: { type: Number, default: 10, min: 1, max: 20 }
  },

  // Points de vie et niveau
  health: {
    current: { type: Number, default: 100 },
    max: { type: Number, default: 100 }
  },
  level: {
    type: Number,
    default: 1
  },
  experience: {
    type: Number,
    default: 0
  },

  // Système de monnaie (1 or = 10 argent = 100 cuivre)
  currency: {
    gold: { type: Number, default: 10 },
    silver: { type: Number, default: 50 },
    copper: { type: Number, default: 100 }
  },

  // Compétences spécifiques à la classe
  skills: [{
    name: { type: String, required: true },
    description: { type: String },
    level: { type: Number, default: 1 },
    cooldown: { type: Number, default: 0 }, // En jours
    lastUsed: { type: Date, default: null }
  }],

  // Inventaire
  inventory: {
    maxSlots: { type: Number, default: 20 },
    items: [{
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
      name: { type: String, required: true },
      type: {
        type: String,
        enum: ['weapon', 'armor', 'potion', 'food', 'quest', 'misc'],
        required: true
      },
      description: { type: String },
      quantity: { type: Number, default: 1 },
      rarity: {
        type: String,
        enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
        default: 'common'
      },
      stats: {
        damage: { type: Number, default: 0 },
        defense: { type: Number, default: 0 },
        healing: { type: Number, default: 0 },
        bonusStat: { type: String, enum: ['force', 'dexterité', 'constitution', 'intelligence', 'sagesse', 'charisme'] },
        bonusValue: { type: Number, default: 0 }
      },
      equipped: { type: Boolean, default: false }
    }]
  },

  // Équipement actuel
  equipment: {
    weapon: { type: mongoose.Schema.Types.Mixed, default: null },
    armor: { type: mongoose.Schema.Types.Mixed, default: null },
    accessory: { type: mongoose.Schema.Types.Mixed, default: null }
  },

  // Statut du personnage
  status: {
    type: String,
    enum: ['alive', 'unconscious', 'dead'],
    default: 'alive'
  },

  // Progression narrative
  storyProgress: {
    currentChapter: { type: Number, default: 1 },
    completedQuests: [{ type: String }],
    activeQuests: [{ type: String }],
    decisions: [{
      eventId: { type: String },
      choice: { type: String },
      timestamp: { type: Date, default: Date.now }
    }]
  },

  // Métadonnées
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastActive: {
    type: Date,
    default: Date.now
  }
});

// Méthode pour calculer les stats totales (incluant équipement)
CharacterSchema.methods.getTotalStats = function() {
  const baseStats = { ...this.stats };

  // Ajouter bonus d'équipement
  this.inventory.items.forEach(item => {
    if (item.equipped && item.stats.bonusStat) {
      baseStats[item.stats.bonusStat] += item.stats.bonusValue;
    }
  });

  return baseStats;
};

// Méthode pour ajouter de la monnaie
CharacterSchema.methods.addCurrency = function(gold = 0, silver = 0, copper = 0) {
  this.currency.copper += copper;
  this.currency.silver += silver;
  this.currency.gold += gold;

  // Conversion automatique (100 cuivre = 1 argent, 10 argent = 1 or)
  if (this.currency.copper >= 100) {
    this.currency.silver += Math.floor(this.currency.copper / 100);
    this.currency.copper = this.currency.copper % 100;
  }

  if (this.currency.silver >= 10) {
    this.currency.gold += Math.floor(this.currency.silver / 10);
    this.currency.silver = this.currency.silver % 10;
  }
};

// Méthode pour retirer de la monnaie
CharacterSchema.methods.removeCurrency = function(gold = 0, silver = 0, copper = 0) {
  // Convertir tout en cuivre pour simplifier
  const totalNeeded = (gold * 1000) + (silver * 100) + copper;
  const totalAvailable = (this.currency.gold * 1000) + (this.currency.silver * 100) + this.currency.copper;

  if (totalAvailable < totalNeeded) {
    return false; // Pas assez de monnaie
  }

  let remaining = totalAvailable - totalNeeded;

  this.currency.gold = Math.floor(remaining / 1000);
  remaining = remaining % 1000;
  this.currency.silver = Math.floor(remaining / 100);
  this.currency.copper = remaining % 100;

  return true;
};

// Méthode pour ajouter un item à l'inventaire
CharacterSchema.methods.addItem = function(item) {
  if (this.inventory.items.length >= this.inventory.maxSlots) {
    return { success: false, message: 'Inventaire plein' };
  }

  // Si l'item existe déjà et est empilable, augmenter la quantité
  const existingItem = this.inventory.items.find(i => i.name === item.name && i.type !== 'weapon' && i.type !== 'armor');

  if (existingItem) {
    existingItem.quantity += item.quantity || 1;
  } else {
    this.inventory.items.push(item);
  }

  return { success: true, message: 'Item ajouté' };
};

module.exports = mongoose.model('Character', CharacterSchema);
