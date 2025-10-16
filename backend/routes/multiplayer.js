const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Character = require('../models/Character');
const Story = require('../models/Story');

/**
 * Récupérer l'événement multi-joueurs du jour pour une histoire
 */
router.get('/event/:storyId', async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId).populate('players.characterId');

    if (!story) {
      return res.status(404).json({ error: 'Histoire non trouvée' });
    }

    // Trouver l'événement actif pour ce chapitre
    const event = await Event.findOne({
      active: true,
      chapter: story.currentChapter
    }).sort({ generatedDate: -1 });

    if (!event) {
      return res.status(404).json({ error: 'Aucun événement disponible' });
    }

    // Vérifier quels joueurs ont déjà fait leur choix
    const playersWhoActed = story.eventHistory
      .filter(h => h.eventId && h.eventId.toString() === event._id.toString())
      .map(h => h.resolvedBy);

    const playerStatus = story.players.map(player => ({
      userId: player.userId,
      characterName: player.characterId?.name,
      hasActed: playersWhoActed.includes(player.userId),
    }));

    res.json({
      event,
      story: {
        _id: story._id,
        title: story.title,
        currentChapter: story.currentChapter,
      },
      players: playerStatus,
      allPlayersReady: playerStatus.every(p => p.hasActed),
      waitingFor: playerStatus.filter(p => !p.hasActed).map(p => p.characterName),
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Résoudre un événement multi-joueurs
 * Les choix de tous les joueurs sont pris en compte
 */
router.post('/resolve', async (req, res) => {
  try {
    const { userId, storyId, eventId, choiceId } = req.body;

    const story = await Story.findById(storyId);
    const character = await Character.findOne({ userId });
    const event = await Event.findById(eventId);

    if (!story || !character || !event) {
      return res.status(404).json({ error: 'Ressource non trouvée' });
    }

    // Vérifier si le joueur a déjà fait son choix
    const alreadyActed = story.eventHistory.some(
      h => h.eventId && h.eventId.toString() === eventId && h.resolvedBy === userId
    );

    if (alreadyActed) {
      return res.status(400).json({ error: 'Vous avez déjà fait votre choix pour cet événement' });
    }

    // Résoudre le choix pour ce joueur
    const resolution = event.resolveChoice(character, choiceId);

    if (!resolution.success) {
      return res.status(400).json({ error: resolution.message });
    }

    // Appliquer les conséquences au personnage
    await applyConsequences(character, resolution);

    // Enregistrer le choix dans l'historique de l'histoire
    story.eventHistory.push({
      eventId: event._id,
      resolvedBy: userId,
      choiceMade: choiceId,
      outcome: resolution.outcome,
      timestamp: new Date()
    });

    // Enregistrer dans les décisions du personnage
    character.storyProgress.decisions.push({
      eventId: eventId,
      choice: choiceId,
      timestamp: new Date()
    });

    await story.save();
    await character.save();

    // Vérifier si tous les joueurs ont fait leur choix
    const playerIds = story.players.map(p => p.userId);
    const actionsForThisEvent = story.eventHistory.filter(
      h => h.eventId && h.eventId.toString() === eventId
    );

    const allPlayersActed = playerIds.every(playerId =>
      actionsForThisEvent.some(action => action.resolvedBy === playerId)
    );

    // Si tous les joueurs ont agi, désactiver l'événement
    if (allPlayersActed) {
      event.active = false;
      await event.save();

      // Créer un résumé des actions de tous
      const summary = await generateEventSummary(story, event, actionsForThisEvent);

      return res.json({
        message: 'Tous les joueurs ont agi !',
        yourOutcome: resolution.outcome,
        yourNarrative: resolution.result.narrative,
        yourRollResult: resolution.rollResult,
        yourCharacter: character,
        allPlayersReady: true,
        eventComplete: true,
        summary: summary
      });
    }

    // Sinon, indiquer qu'on attend les autres joueurs
    const waitingFor = playerIds.filter(
      playerId => !actionsForThisEvent.some(action => action.resolvedBy === playerId)
    );

    res.json({
      message: 'Choix enregistré. En attente des autres joueurs...',
      yourOutcome: resolution.outcome,
      yourNarrative: resolution.result.narrative,
      yourRollResult: resolution.rollResult,
      yourCharacter: character,
      allPlayersReady: false,
      waitingForCount: waitingFor.length,
      eventComplete: false
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Récupérer le résumé d'un événement complété
 */
router.get('/summary/:storyId/:eventId', async (req, res) => {
  try {
    const { storyId, eventId } = req.params;

    const story = await Story.findById(storyId);
    const event = await Event.findById(eventId);

    if (!story || !event) {
      return res.status(404).json({ error: 'Ressource non trouvée' });
    }

    const actionsForEvent = story.eventHistory.filter(
      h => h.eventId && h.eventId.toString() === eventId
    );

    const summary = await generateEventSummary(story, event, actionsForEvent);

    res.json(summary);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Récupérer l'état du groupe (tous les personnages de l'histoire)
 */
router.get('/party/:storyId', async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId);

    if (!story) {
      return res.status(404).json({ error: 'Histoire non trouvée' });
    }

    const playerIds = story.players.map(p => p.characterId);
    const characters = await Character.find({ _id: { $in: playerIds } });

    const partyInfo = characters.map(char => ({
      name: char.name,
      class: char.class,
      level: char.level,
      health: char.health,
      status: char.status,
      equipment: {
        weapon: char.equipment.weapon?.name || 'Aucune',
        armor: char.equipment.armor?.name || 'Aucune'
      }
    }));

    res.json({
      story: {
        title: story.title,
        currentChapter: story.currentChapter
      },
      party: partyInfo,
      partySize: characters.length
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Fonctions utilitaires

async function applyConsequences(character, resolution) {
  const result = resolution.result;
  const outcome = resolution.outcome;

  // Récompenses (succès ou critique)
  if (outcome === 'success' || outcome === 'critical') {
    if (result.rewards) {
      // XP
      if (result.rewards.experience) {
        character.experience += result.rewards.experience;

        // Level up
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

    // Perte de monnaie
    if (result.consequences.currencyLoss) {
      character.removeCurrency(
        result.consequences.currencyLoss.gold || 0,
        result.consequences.currencyLoss.silver || 0,
        result.consequences.currencyLoss.copper || 0
      );
    }
  }
}

async function generateEventSummary(story, event, actions) {
  // Récupérer les détails de chaque action
  const actionDetails = await Promise.all(
    actions.map(async (action) => {
      const character = await Character.findOne({ userId: action.resolvedBy });
      const choice = event.choices.find(c => c.id === action.choiceMade);

      return {
        character: character ? character.name : 'Inconnu',
        class: character ? character.class : '',
        choice: choice ? choice.text : action.choiceMade,
        outcome: action.outcome
      };
    })
  );

  // Compter les résultats
  const outcomes = {
    success: actionDetails.filter(a => a.outcome === 'success').length,
    critical: actionDetails.filter(a => a.outcome === 'critical').length,
    failure: actionDetails.filter(a => a.outcome === 'failure').length
  };

  // Déterminer le résultat global
  let globalOutcome = 'mixed';
  if (outcomes.critical > 0 || outcomes.success > outcomes.failure) {
    globalOutcome = 'success';
  } else if (outcomes.failure > outcomes.success) {
    globalOutcome = 'failure';
  }

  return {
    eventTitle: event.title,
    eventType: event.type,
    playerActions: actionDetails,
    outcomes: outcomes,
    globalOutcome: globalOutcome,
    totalPlayers: actionDetails.length,
    narrative: event.multiplayerContext || event.description
  };
}

module.exports = router;
