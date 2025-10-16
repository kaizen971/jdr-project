const express = require('express');
const router = express.Router();
const Story = require('../models/Story');
const Character = require('../models/Character');
const Event = require('../models/Event');
const { generateStoryEvent, suggestNextEventType, generateMainPlot } = require('../services/openaiService');

// Créer une nouvelle histoire
router.post('/create', async (req, res) => {
  try {
    const { title, description, chapters } = req.body;

    const story = new Story({
      title,
      description,
      chapters: chapters || [
        { number: 1, title: 'Le Commencement', description: 'Votre aventure débute', unlocked: true, completed: false }
      ]
    });

    await story.save();
    res.status(201).json(story);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ajouter un joueur à l'histoire
router.post('/:storyId/join', async (req, res) => {
  try {
    const { userId, characterId } = req.body;
    const story = await Story.findById(req.params.storyId);

    if (!story) {
      return res.status(404).json({ error: 'Histoire non trouvée' });
    }

    // Vérifier si le joueur n'est pas déjà dans l'histoire
    const alreadyJoined = story.players.some(p => p.userId === userId);
    if (alreadyJoined) {
      return res.status(400).json({ error: 'Joueur déjà dans l\'histoire' });
    }

    story.players.push({ userId, characterId });
    await story.save();

    res.json({ message: 'Joueur ajouté à l\'histoire', story });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer l'histoire d'un joueur
router.get('/player/:userId', async (req, res) => {
  try {
    const story = await Story.findOne({ 'players.userId': req.params.userId })
      .populate('players.characterId');

    if (!story) {
      return res.status(404).json({ error: 'Aucune histoire trouvée pour ce joueur' });
    }

    res.json(story);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Récupérer toutes les histoires
router.get('/', async (req, res) => {
  try {
    const stories = await Story.find().populate('players.characterId');
    res.json(stories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Démarrer une nouvelle histoire avec des coéquipiers
router.post('/start', async (req, res) => {
  try {
    const { userId, characterId, title, description, invitedPlayers } = req.body;

    // Validation
    if (!userId || !characterId) {
      return res.status(400).json({ error: 'userId et characterId sont requis' });
    }

    // Vérifier que le personnage existe
    const hostCharacter = await Character.findById(characterId);
    if (!hostCharacter || hostCharacter.userId !== userId) {
      return res.status(404).json({ error: 'Personnage non trouvé ou non autorisé' });
    }

    // Collecter tous les personnages pour la génération de trame
    const allCharacters = [hostCharacter];

    // Ajouter les joueurs invités
    if (invitedPlayers && Array.isArray(invitedPlayers)) {
      for (const player of invitedPlayers) {
        if (player.characterId && player.characterId !== characterId) {
          const invitedChar = await Character.findById(player.characterId);
          if (invitedChar) {
            allCharacters.push(invitedChar);
          }
        }
      }
    }

    console.log(`📖 Génération de la trame pour ${allCharacters.length} personnages...`);

    // Générer la trame narrative avec l'IA
    const mainPlot = await generateMainPlot(
      allCharacters,
      title || `L'Aventure de ${hostCharacter.name}`,
      description || 'Une nouvelle aventure commence...'
    );

    // Créer l'histoire avec la trame générée
    const story = new Story({
      title: title || `L'Aventure de ${hostCharacter.name}`,
      description: description || 'Une nouvelle aventure commence...',
      mainPlot: {
        synopsis: mainPlot.synopsis,
        theme: mainPlot.theme,
        antagonist: mainPlot.antagonist,
        endGoal: mainPlot.endGoal,
        keyEvents: mainPlot.keyEvents,
        currentPlotPoint: 0
      },
      chapters: mainPlot.chapters.map(ch => ({
        number: ch.number,
        title: ch.title,
        description: ch.description,
        plotGoal: ch.plotGoal,
        unlocked: ch.number === 1,
        completed: false
      })),
      players: allCharacters.map(char => ({
        userId: char.userId,
        characterId: char._id
      })),
      currentChapter: 1,
      active: true
    });

    await story.save();

    // Mettre à jour tous les personnages participants
    for (const player of story.players) {
      const character = await Character.findById(player.characterId);
      if (character) {
        character.storyProgress.currentChapter = 1;
        character.storyProgress.storyId = story._id;
        await character.save();
      }
    }

    // Populer les données des personnages pour la réponse
    await story.populate('players.characterId');

    console.log(`✅ Histoire créée avec trame: "${mainPlot.theme}"`);

    res.status(201).json({
      message: 'Histoire créée avec succès',
      story,
      partySize: story.players.length,
      mainPlot: {
        synopsis: mainPlot.synopsis,
        theme: mainPlot.theme,
        antagonist: mainPlot.antagonist?.name
      }
    });

  } catch (error) {
    console.error('❌ Erreur création histoire:', error);
    res.status(500).json({ error: error.message });
  }
});

// Récupérer tous les personnages disponibles pour invitation
router.get('/available-characters', async (req, res) => {
  try {
    // Récupérer tous les personnages qui ne sont pas déjà dans une histoire active
    const characters = await Character.find();

    const availableCharacters = [];

    for (const character of characters) {
      // Vérifier si le personnage est déjà dans une histoire active
      const existingStory = await Story.findOne({
        'players.characterId': character._id,
        active: true
      });

      if (!existingStory) {
        availableCharacters.push({
          _id: character._id,
          userId: character.userId,
          name: character.name,
          class: character.class,
          level: character.level,
          personality: character.personality
        });
      }
    }

    res.json(availableCharacters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Générer manuellement un événement pour une histoire
router.post('/:storyId/generate-event', async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId);

    if (!story) {
      return res.status(404).json({ error: 'Histoire non trouvée' });
    }

    if (!story.active) {
      return res.status(400).json({ error: 'Cette histoire n\'est plus active' });
    }

    // Vérifier s'il y a déjà un événement actif
    const existingEvent = await Event.findOne({
      chapter: story.currentChapter,
      active: true
    });

    if (existingEvent) {
      return res.status(400).json({
        error: 'Un événement est déjà actif pour ce chapitre',
        event: existingEvent
      });
    }

    // Récupérer tous les personnages de cette histoire
    const playerIds = story.players.map(p => p.characterId);
    const characters = await Character.find({ _id: { $in: playerIds } });

    if (characters.length === 0) {
      return res.status(400).json({ error: 'Aucun personnage trouvé pour cette histoire' });
    }

    // Construire le contexte pour la génération
    const context = await buildGenerationContext(story, characters);

    // Suggérer le type d'événement
    const suggestedType = await suggestNextEventType(context);
    context.eventType = suggestedType;

    console.log(`📝 Génération manuelle événement ${suggestedType} pour ${characters.length} joueurs...`);

    // Générer l'événement avec OpenAI
    const generatedEventData = await generateStoryEvent(context);

    // Créer l'événement dans la DB
    const newEvent = new Event(generatedEventData);
    await newEvent.save();

    // Mettre à jour l'histoire
    story.lastEventGenerated = new Date();
    await story.save();

    console.log(`✅ Événement généré manuellement: "${newEvent.title}" (${newEvent.type})`);

    res.status(201).json({
      message: 'Événement généré avec succès',
      event: newEvent,
      players: characters.map(c => ({ name: c.name, class: c.class }))
    });

  } catch (error) {
    console.error('❌ Erreur génération manuelle:', error);
    res.status(500).json({ error: error.message });
  }
});

// Fonction helper pour construire le contexte
async function buildGenerationContext(story, characters) {
  const recentEvents = story.eventHistory.slice(-5);

  const storyHistory = recentEvents.map(event => ({
    title: event.eventId ? 'Événement résolu' : 'Événement',
    outcome: event.outcome,
    resolvedBy: event.resolvedBy,
    timestamp: event.timestamp
  }));

  const allDecisions = characters.flatMap(char =>
    (char.storyProgress.decisions || []).slice(-3).map(decision => ({
      character: char.name,
      description: `${char.name} a choisi: ${decision.choice}`
    }))
  );

  const players = characters.map(char => ({
    name: char.name,
    class: char.class,
    level: char.level,
    personality: char.personality,
    health: char.health,
    stats: char.stats,
    equipment: char.equipment,
    skills: char.skills
  }));

  return {
    chapter: story.currentChapter,
    players: players,
    storyHistory: storyHistory,
    previousDecisions: allDecisions,
    storyFlags: story.storyFlags || new Map(),
    storyTitle: story.title,
    storyDescription: story.description
  };
}

// Avancer au chapitre suivant
router.post('/:storyId/next-chapter', async (req, res) => {
  try {
    const story = await Story.findById(req.params.storyId);

    if (!story) {
      return res.status(404).json({ error: 'Histoire non trouvée' });
    }

    // Marquer le chapitre actuel comme complété
    const currentChapterIndex = story.chapters.findIndex(c => c.number === story.currentChapter);
    if (currentChapterIndex !== -1) {
      story.chapters[currentChapterIndex].completed = true;
    }

    // Débloquer et passer au chapitre suivant
    const nextChapterIndex = currentChapterIndex + 1;
    if (nextChapterIndex < story.chapters.length) {
      story.chapters[nextChapterIndex].unlocked = true;
      story.currentChapter += 1;

      // Mettre à jour tous les personnages
      for (const player of story.players) {
        const character = await Character.findById(player.characterId);
        if (character) {
          character.storyProgress.currentChapter = story.currentChapter;
          await character.save();
        }
      }
    }

    await story.save();
    res.json({ message: 'Chapitre suivant débloqué', story });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
