const cron = require('node-cron');
const Event = require('../models/Event');
const Story = require('../models/Story');
const Character = require('../models/Character');
const { generateStoryEvent, suggestNextEventType } = require('./openaiService');

// Fonction pour générer un événement quotidien avec OpenAI
async function generateDailyEvent() {
  try {
    console.log('🎲 Génération d\'événement quotidien avec IA...');

    // Récupérer toutes les histoires actives
    const activeStories = await Story.find({ active: true });

    for (const story of activeStories) {
      try {
        // Désactiver les anciens événements
        await Event.updateMany(
          { chapter: story.currentChapter, active: true },
          { active: false }
        );

        // Récupérer tous les personnages de cette histoire
        const playerIds = story.players.map(p => p.characterId);
        const characters = await Character.find({ _id: { $in: playerIds } });

        if (characters.length === 0) {
          console.log(`⚠️ Aucun personnage trouvé pour l'histoire ${story.title}`);
          continue;
        }

        // Préparer le contexte pour la génération
        const context = await buildGenerationContext(story, characters);

        // Suggérer le type d'événement basé sur l'historique
        const suggestedType = await suggestNextEventType(context);
        context.eventType = suggestedType;

        console.log(`📝 Génération événement ${suggestedType} pour ${characters.length} joueurs...`);

        // Générer l'événement avec OpenAI
        const generatedEventData = await generateStoryEvent(context);

        // Créer l'événement dans la DB
        const newEvent = new Event(generatedEventData);
        await newEvent.save();

        // Mettre à jour l'histoire
        story.lastEventGenerated = new Date();
        await story.save();

        console.log(`✅ Événement généré: "${newEvent.title}" (${newEvent.type})`);
        console.log(`   Joueurs impliqués: ${characters.map(c => c.name).join(', ')}`);

      } catch (storyError) {
        console.error(`❌ Erreur pour l'histoire ${story.title}:`, storyError.message);
        // Continuer avec les autres histoires
      }
    }

  } catch (error) {
    console.error('❌ Erreur lors de la génération d\'événement:', error);
  }
}

/**
 * Construit le contexte nécessaire pour la génération d'événement
 */
async function buildGenerationContext(story, characters) {
  // Récupérer l'historique récent des événements
  const recentEvents = story.eventHistory.slice(-5);

  // Formater l'historique pour le contexte
  const storyHistory = recentEvents.map(event => ({
    title: event.eventId ? 'Événement résolu' : 'Événement',
    outcome: event.outcome,
    resolvedBy: event.resolvedBy,
    timestamp: event.timestamp
  }));

  // Extraire les décisions importantes
  const allDecisions = characters.flatMap(char =>
    (char.storyProgress.decisions || []).slice(-3).map(decision => ({
      character: char.name,
      description: `${char.name} a choisi: ${decision.choice}`
    }))
  );

  // Préparer les informations des joueurs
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
    storyDescription: story.description,
    mainPlot: story.mainPlot // Ajouter la trame principale au contexte
  };
}

/**
 * Génère un événement pour test/debug (sans cron)
 */
async function generateTestEvent(storyId) {
  try {
    const story = await Story.findById(storyId);
    if (!story) {
      throw new Error('Histoire non trouvée');
    }

    const playerIds = story.players.map(p => p.characterId);
    const characters = await Character.find({ _id: { $in: playerIds } });

    if (characters.length === 0) {
      throw new Error('Aucun personnage trouvé');
    }

    const context = await buildGenerationContext(story, characters);
    const generatedEventData = await generateStoryEvent(context);

    const newEvent = new Event(generatedEventData);
    await newEvent.save();

    console.log(`✅ Événement test généré: "${newEvent.title}"`);
    return newEvent;

  } catch (error) {
    console.error('❌ Erreur génération événement test:', error);
    throw error;
  }
}

/**
 * Génère un événement de secours si OpenAI échoue
 */
function generateFallbackEvent(chapter, players) {
  const playerNames = players.map(p => p.name).join(', ');

  return {
    title: 'Rencontre Mystérieuse',
    description: `${playerNames} tombent sur une situation étrange qui nécessite leur collaboration...`,
    type: 'exploration',
    chapter: chapter,
    priority: 'random',
    choices: [
      {
        id: 'investigate_together',
        text: 'Enquêter ensemble',
        description: 'Combiner vos compétences pour comprendre',
        difficulty: 12,
        rollStat: 'intelligence',
        outcomes: {
          success: {
            narrative: `${playerNames} travaillent en équipe et découvrent quelque chose d'intéressant.`,
            rewards: { experience: 50, silver: 5 }
          },
          failure: {
            narrative: 'La situation reste mystérieuse.',
            consequences: { healthChange: -10 }
          },
          critical: {
            narrative: 'Découverte majeure ! L\'équipe trouve un trésor.',
            rewards: { experience: 100, gold: 3 }
          }
        }
      },
      {
        id: 'be_cautious',
        text: 'Rester prudent',
        description: 'Observer avant d\'agir',
        difficulty: 0,
        rollStat: 'none',
        outcomes: {
          success: {
            narrative: 'Vous notez l\'emplacement pour revenir plus tard.',
            rewards: { experience: 20 }
          },
          failure: { narrative: '' }
        }
      }
    ],
    generatedDate: new Date(),
    active: true
  };
}

// Planifier la génération quotidienne (tous les jours à 9h00)
const eventGenerationTime = process.env.EVENT_GENERATION_TIME || '09:00';
const [hour, minute] = eventGenerationTime.split(':');

cron.schedule(`${minute} ${hour} * * *`, () => {
  console.log('⏰ Cron job déclenché - Génération d\'événement quotidien avec IA');
  generateDailyEvent();
});

console.log(`📅 Cron job configuré pour générer des événements IA tous les jours à ${eventGenerationTime}`);

// Fonction exposée pour tests/génération manuelle
module.exports = {
  generateDailyEvent,
  generateTestEvent,
  generateFallbackEvent
};
