const express = require('express');
const router = express.Router();
const Character = require('../models/Character');

// Créer un nouveau personnage
router.post('/create', async (req, res) => {
  try {
    const { name, userId, personality, class: charClass, description } = req.body;

    // Vérifier si l'utilisateur a déjà un personnage
    const existingChar = await Character.findOne({ userId });
    if (existingChar) {
      return res.status(400).json({ error: 'Utilisateur a déjà un personnage' });
    }

    // Définir les stats de base selon la classe
    const baseStats = getClassBaseStats(charClass);

    // Définir les compétences selon la classe
    const skills = getClassSkills(charClass);

    // Équipement de départ
    const startingItems = getStartingItems(charClass);

    const character = new Character({
      name,
      userId,
      personality,
      class: charClass,
      description,
      stats: baseStats,
      skills: skills,
      inventory: {
        maxSlots: 20,
        items: startingItems
      }
    });

    await character.save();
    res.status(201).json({
      message: 'Personnage créé avec succès',
      character
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer un personnage par userId
router.get('/:userId', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mettre à jour le personnage
router.patch('/:userId', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        character[key] = req.body[key];
      }
    });

    await character.save();
    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ajouter un item à l'inventaire
router.post('/:userId/inventory/add', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    const result = character.addItem(req.body.item);

    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    await character.save();
    res.json({ message: result.message, character });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ajouter de la monnaie
router.post('/:userId/currency/add', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    const { gold, silver, copper } = req.body;
    character.addCurrency(gold, silver, copper);

    await character.save();
    res.json({
      message: 'Monnaie ajoutée',
      currency: character.currency
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Retirer de la monnaie
router.post('/:userId/currency/remove', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    const { gold, silver, copper } = req.body;
    const success = character.removeCurrency(gold, silver, copper);

    if (!success) {
      return res.status(400).json({ error: 'Monnaie insuffisante' });
    }

    await character.save();
    res.json({
      message: 'Monnaie retirée',
      currency: character.currency
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Équiper un item
router.post('/:userId/equip/:itemIndex', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    const itemIndex = parseInt(req.params.itemIndex);
    const item = character.inventory.items[itemIndex];

    if (!item) {
      return res.status(404).json({ error: 'Item non trouvé' });
    }

    // Déséquiper l'ancien item du même slot
    if (item.type === 'weapon' || item.type === 'armor') {
      character.inventory.items.forEach(i => {
        if (i.type === item.type && i.equipped) {
          i.equipped = false;
        }
      });
    }

    item.equipped = true;

    if (item.type === 'weapon') {
      character.equipment.weapon = item;
    } else if (item.type === 'armor') {
      character.equipment.armor = item;
    }

    await character.save();
    res.json({ message: 'Item équipé', character });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fonctions utilitaires pour la génération de personnage

function getClassBaseStats(charClass) {
  const baseStats = {
    'Guerrier': { force: 15, dexterité: 12, constitution: 14, intelligence: 8, sagesse: 10, charisme: 9 },
    'Mage': { force: 8, dexterité: 10, constitution: 10, intelligence: 16, sagesse: 14, charisme: 11 },
    'Voleur': { force: 10, dexterité: 16, constitution: 11, intelligence: 12, sagesse: 11, charisme: 13 },
    'Clerc': { force: 12, dexterité: 10, constitution: 13, intelligence: 11, sagesse: 16, charisme: 14 },
    'Rôdeur': { force: 13, dexterité: 15, constitution: 12, intelligence: 11, sagesse: 14, charisme: 10 },
    'Barde': { force: 10, dexterité: 13, constitution: 11, intelligence: 12, sagesse: 11, charisme: 16 }
  };

  return baseStats[charClass] || { force: 10, dexterité: 10, constitution: 10, intelligence: 10, sagesse: 10, charisme: 10 };
}

function getClassSkills(charClass) {
  const skills = {
    'Guerrier': [
      { name: 'Frappe Puissante', description: 'Attaque dévastatrice qui inflige +50% de dégâts', level: 1, cooldown: 2 },
      { name: 'Second Souffle', description: 'Récupère 30% des PV', level: 1, cooldown: 3 }
    ],
    'Mage': [
      { name: 'Boule de Feu', description: 'Projectile magique destructeur', level: 1, cooldown: 1 },
      { name: 'Bouclier Arcanique', description: 'Protection magique temporaire', level: 1, cooldown: 3 }
    ],
    'Voleur': [
      { name: 'Attaque Sournoise', description: 'Frappe précise avec bonus de dégâts', level: 1, cooldown: 2 },
      { name: 'Évasion', description: 'Évite une attaque dangereuse', level: 1, cooldown: 3 }
    ],
    'Clerc': [
      { name: 'Soins Divins', description: 'Restaure 40% des PV', level: 1, cooldown: 2 },
      { name: 'Châtiment Sacré', description: 'Attaque sacrée contre les ténèbres', level: 1, cooldown: 2 }
    ],
    'Rôdeur': [
      { name: 'Tir Précis', description: 'Tir d\'arc mortel', level: 1, cooldown: 1 },
      { name: 'Piste', description: 'Trouve des indices et évite les pièges', level: 1, cooldown: 2 }
    ],
    'Barde': [
      { name: 'Chant Inspirant', description: 'Booste les chances de réussite', level: 1, cooldown: 3 },
      { name: 'Charme', description: 'Influence les PNJ', level: 1, cooldown: 2 }
    ]
  };

  return skills[charClass] || [];
}

function getStartingItems(charClass) {
  const items = {
    'Guerrier': [
      {
        name: 'Épée Longue',
        type: 'weapon',
        description: 'Une épée bien équilibrée',
        quantity: 1,
        rarity: 'common',
        stats: { damage: 8 },
        equipped: false
      },
      {
        name: 'Armure de Cuir Renforcé',
        type: 'armor',
        description: 'Protection basique mais efficace',
        quantity: 1,
        rarity: 'common',
        stats: { defense: 5 },
        equipped: false
      },
      {
        name: 'Potion de Soin',
        type: 'potion',
        description: 'Restaure 50 PV',
        quantity: 3,
        rarity: 'common',
        stats: { healing: 50 }
      }
    ],
    'Mage': [
      {
        name: 'Bâton de Sorcier',
        type: 'weapon',
        description: 'Amplifie les sorts',
        quantity: 1,
        rarity: 'common',
        stats: { damage: 4, bonusStat: 'intelligence', bonusValue: 2 },
        equipped: false
      },
      {
        name: 'Robe Mystique',
        type: 'armor',
        description: 'Tissu enchanté',
        quantity: 1,
        rarity: 'common',
        stats: { defense: 2 },
        equipped: false
      },
      {
        name: 'Potion de Mana',
        type: 'potion',
        description: 'Restaure l\'énergie magique',
        quantity: 5,
        rarity: 'common',
        stats: { healing: 30 }
      }
    ],
    'Voleur': [
      {
        name: 'Dagues Jumelles',
        type: 'weapon',
        description: 'Parfaites pour les attaques rapides',
        quantity: 1,
        rarity: 'common',
        stats: { damage: 6, bonusStat: 'dexterité', bonusValue: 1 },
        equipped: false
      },
      {
        name: 'Armure de Cuir Souple',
        type: 'armor',
        description: 'Légère et silencieuse',
        quantity: 1,
        rarity: 'common',
        stats: { defense: 3 },
        equipped: false
      },
      {
        name: 'Outils de Crochetage',
        type: 'misc',
        description: 'Pour ouvrir les serrures',
        quantity: 1,
        rarity: 'common'
      }
    ]
  };

  // Items communs à toutes les classes
  const commonItems = [
    {
      name: 'Pain',
      type: 'food',
      description: 'Nourriture de base',
      quantity: 5,
      rarity: 'common',
      stats: { healing: 10 }
    }
  ];

  return [...(items[charClass] || []), ...commonItems];
}

module.exports = router;
