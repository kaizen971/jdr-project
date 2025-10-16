const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Character = require('../models/Character');
const Story = require('../models/Story');

// Récupérer l'événement actif du jour
router.get('/daily/:userId', async (req, res) => {
  try {
    const character = await Character.findOne({ userId: req.params.userId });

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    // Trouver l'événement actif correspondant au chapitre actuel
    const event = await Event.findOne({
      active: true,
      chapter: character.storyProgress.currentChapter
    }).sort({ generatedDate: -1 });

    if (!event) {
      return res.status(404).json({ error: 'Aucun événement disponible' });
    }

    // Filtrer les choix selon les prérequis du personnage
    const availableChoices = event.choices.filter(choice => {
      if (choice.requirements.minLevel && character.level < choice.requirements.minLevel) {
        return false;
      }
      if (choice.requirements.requiredClass && character.class !== choice.requirements.requiredClass) {
        return false;
      }
      return true;
    });

    res.json({
      ...event.toObject(),
      choices: availableChoices
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Résoudre un choix d'événement
router.post('/resolve', async (req, res) => {
  try {
    const { userId, eventId, choiceId } = req.body;

    const character = await Character.findOne({ userId });
    const event = await Event.findById(eventId);

    if (!character) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    if (!event) {
      return res.status(404).json({ error: 'Événement non trouvé' });
    }

    // Résoudre le choix
    const resolution = event.resolveChoice(character, choiceId);

    if (!resolution.success) {
      return res.status(400).json({ error: resolution.message });
    }

    // Appliquer les conséquences
    const result = resolution.result;
    const outcome = resolution.outcome;

    // Récompenses (succès ou critique)
    if (outcome === 'success' || outcome === 'critical') {
      if (result.rewards) {
        // XP
        if (result.rewards.experience) {
          character.experience += result.rewards.experience;

          // Level up si nécessaire
          const xpNeeded = character.level * 100;
          if (character.experience >= xpNeeded) {
            character.level += 1;
            character.experience -= xpNeeded;
            character.health.max += 10;
            character.health.current = character.health.max;
          }
        }

        // Monnaie
        character.addCurrency(
          result.rewards.gold || 0,
          result.rewards.silver || 0,
          result.rewards.copper || 0
        );

        // Items
        if (result.rewards.items && result.rewards.items.length > 0) {
          result.rewards.items.forEach(item => {
            character.addItem(item);
          });
        }
      }
    }

    // Conséquences (tous les outcomes)
    if (result.consequences) {
      // Santé
      if (result.consequences.healthChange) {
        character.health.current += result.consequences.healthChange;
        character.health.current = Math.max(0, Math.min(character.health.current, character.health.max));

        if (character.health.current === 0) {
          character.status = 'unconscious';
        }
      }

      // Perte de monnaie (échec)
      if (result.consequences.currencyLoss) {
        character.removeCurrency(
          result.consequences.currencyLoss.gold || 0,
          result.consequences.currencyLoss.silver || 0,
          result.consequences.currencyLoss.copper || 0
        );
      }

      // Story flags
      if (result.consequences.storyFlags) {
        result.consequences.storyFlags.forEach(flag => {
          if (!character.storyProgress.completedQuests.includes(flag)) {
            character.storyProgress.completedQuests.push(flag);
          }
        });
      }
    }

    // Enregistrer la décision
    character.storyProgress.decisions.push({
      eventId: eventId,
      choice: choiceId,
      timestamp: new Date()
    });

    // Mettre à jour l'histoire
    const story = await Story.findOne({ 'players.userId': userId });
    if (story) {
      story.eventHistory.push({
        eventId: event._id,
        resolvedBy: userId,
        choiceMade: choiceId,
        outcome: outcome,
        timestamp: new Date()
      });

      // Vérifier si cet événement fait progresser la trame principale
      // Si l'événement est résolu avec succès ou critique, avancer dans la trame
      if ((outcome === 'success' || outcome === 'critical') && story.mainPlot) {
        const currentPoint = story.mainPlot.currentPlotPoint;
        const totalKeyEvents = story.mainPlot.keyEvents?.length || 0;

        // Avancer au prochain point de trame (pas à chaque événement, mais périodiquement)
        // Par exemple, après quelques événements réussis
        const eventsInCurrentChapter = story.eventHistory.filter(
          e => e.outcome === 'success' || e.outcome === 'critical'
        ).length;

        // Avancer le plot point tous les 3-4 événements réussis
        if (eventsInCurrentChapter > 0 && eventsInCurrentChapter % 3 === 0) {
          if (currentPoint < totalKeyEvents - 1) {
            story.mainPlot.currentPlotPoint = currentPoint + 1;
            console.log(`📖 Progression de la trame: ${currentPoint + 1}/${totalKeyEvents}`);
            console.log(`   Prochain événement clé: ${story.mainPlot.keyEvents[currentPoint + 1]}`);
          }
        }
      }

      await story.save();
    }

    await character.save();

    // Désactiver l'événement
    event.active = false;
    await event.save();

    res.json({
      message: 'Événement résolu',
      outcome: outcome,
      narrative: result.narrative,
      rollResult: resolution.rollResult,
      character: character,
      rewards: result.rewards,
      consequences: result.consequences,
      plotProgression: story?.mainPlot ? {
        currentPoint: story.mainPlot.currentPlotPoint,
        totalPoints: story.mainPlot.keyEvents?.length || 0
      } : null
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Créer un événement (admin/test)
router.post('/create', async (req, res) => {
  try {
    const event = new Event(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer tous les événements
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ generatedDate: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
