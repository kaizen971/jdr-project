const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  type: {
    type: String,
    enum: ['weapon', 'armor', 'potion', 'food', 'quest', 'misc'],
    required: true
  },
  description: {
    type: String,
    required: true
  },

  // Valeur marchande
  value: {
    gold: { type: Number, default: 0 },
    silver: { type: Number, default: 0 },
    copper: { type: Number, default: 0 }
  },

  rarity: {
    type: String,
    enum: ['common', 'uncommon', 'rare', 'epic', 'legendary'],
    default: 'common'
  },

  // Statistiques (pour armes/armures)
  stats: {
    damage: { type: Number, default: 0 },
    defense: { type: Number, default: 0 },
    healing: { type: Number, default: 0 },
    bonusStat: {
      type: String,
      enum: ['force', 'dexterité', 'constitution', 'intelligence', 'sagesse', 'charisme']
    },
    bonusValue: { type: Number, default: 0 }
  },

  // Consommable
  consumable: {
    type: Boolean,
    default: false
  },

  // Empilable
  stackable: {
    type: Boolean,
    default: true
  },

  maxStack: {
    type: Number,
    default: 99
  },

  imageUrl: {
    type: String
  }
});

module.exports = mongoose.model('Item', ItemSchema);
