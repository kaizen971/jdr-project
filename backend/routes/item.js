const express = require('express');
const router = express.Router();
const Item = require('../models/Item');

// Créer un item
router.post('/create', async (req, res) => {
  try {
    const item = new Item(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer tous les items
router.get('/', async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer un item par nom
router.get('/:name', async (req, res) => {
  try {
    const item = await Item.findOne({ name: req.params.name });

    if (!item) {
      return res.status(404).json({ error: 'Item non trouvé' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
