const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Génère un événement narratif avec ChatGPT basé sur le contexte de l'histoire et des joueurs
 */
async function generateStoryEvent(context) {
  const {
    chapter,
    players,
    storyHistory,
    previousDecisions,
    storyFlags,
    eventType = 'random'
  } = context;

  try {
    // Construire le prompt avec le contexte
    console.log('📝 Construction du prompt...');
    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildUserPrompt(context);

    console.log('🤖 Appel à OpenAI...');
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 2000,
      response_format: { type: 'json_object' }
    });

    console.log('✅ Réponse reçue de OpenAI');
    const generatedEvent = JSON.parse(completion.choices[0].message.content);

    console.log('🔧 Formatage de l\'événement...');

    // Debug: afficher les items bruts
    if (generatedEvent.choices?.[0]?.outcomes?.success?.rewards?.items) {
      console.log('Debug - Items bruts:', JSON.stringify(generatedEvent.choices[0].outcomes.success.rewards.items, null, 2));
    }

    // Valider et formater l'événement
    const formatted = formatEvent(generatedEvent, chapter);

    // Debug: vérifier ce qui est retourné
    if (formatted.choices?.[0]?.outcomes?.success?.rewards?.items) {
      console.log('Debug - Items formatés:', JSON.stringify(formatted.choices[0].outcomes.success.rewards.items, null, 2));
    }

    return formatted;

  } catch (error) {
    console.error('❌ Erreur génération OpenAI:', error);
    throw error;
  }
}

function buildSystemPrompt() {
  return `Tu es un Maître de Jeu expert créant des événements narratifs pour un jeu de rôle multi-joueurs.

RÈGLES IMPORTANTES:
1. Les événements doivent impliquer TOUS les joueurs ensemble (événements coopératifs)
2. Les histoires des joueurs doivent se croiser et s'influencer mutuellement
3. Les décisions passées de TOUS les joueurs affectent les événements futurs
4. Créer des synergies entre les classes (ex: le Mage et le Guerrier combinent leurs forces)
5. Les choix d'un joueur peuvent aider ou compliquer la situation des autres

SYSTÈME DE COMBAT:
- Utiliser le système de choix narratifs (pas de combat au tour par tour)
- Chaque choix a une difficulté (1-20) et utilise une statistique (force, dexterité, constitution, intelligence, sagesse, charisme)
- 3 résultats possibles: échec, succès, critique (nat 20)
- Les choix doivent permettre à différentes classes de briller

TYPES D'ÉVÉNEMENTS:
- combat: Rencontre hostile nécessitant coopération
- exploration: Découverte de lieu mystérieux
- social: Interaction avec PNJ ou entre joueurs
- enigma: Puzzle nécessitant différentes compétences
- rest: Moment de repos et développement des relations

FORMAT DE RÉPONSE (JSON):
{
  "title": "Titre de l'événement",
  "description": "Description narrative impliquant TOUS les joueurs nommément. Mentionner leurs interactions.",
  "type": "combat|exploration|social|enigma|rest",
  "multiplayerContext": "Explication de comment les joueurs collaborent",
  "choices": [
    {
      "id": "choix1",
      "text": "Action à effectuer",
      "description": "Description détaillée",
      "recommendedFor": "Guerrier|Mage|Voleur|Clerc|Rôdeur|Barde (classe qui excelle)",
      "difficulty": 10-15,
      "rollStat": "force|dexterité|constitution|intelligence|sagesse|charisme",
      "outcomes": {
        "success": {
          "narrative": "Résultat positif mentionnant contribution des joueurs",
          "rewards": {
            "experience": 40-100,
            "gold": 0-5,
            "silver": 0-10,
            "copper": 0-50,
            "items": []
          },
          "consequences": {
            "healthChange": -10 à +20,
            "storyFlags": ["flag_événement_complet"]
          }
        },
        "failure": {
          "narrative": "Résultat négatif mais avec possibilité de rebond",
          "consequences": {
            "healthChange": -30 à 0,
            "currencyLoss": {"gold": 0-2, "silver": 0-5, "copper": 0-50},
            "storyFlags": ["flag_échec"]
          }
        },
        "critical": {
          "narrative": "Résultat exceptionnel avec bonus d'équipe",
          "rewards": {
            "experience": 100-200,
            "gold": 5-10,
            "items": []
          }
        }
      }
    }
  ]
}`;
}

function buildUserPrompt(context) {
  const {
    chapter,
    players,
    storyHistory,
    previousDecisions,
    storyFlags,
    eventType
  } = context;

  let prompt = `Génère un événement pour le chapitre ${chapter}.\n\n`;

  // Informations sur les joueurs
  prompt += `JOUEURS (${players.length}):\n`;
  players.forEach((player, index) => {
    prompt += `${index + 1}. ${player.name} - ${player.class} niveau ${player.level}\n`;
    prompt += `   Personnalité: ${player.personality}\n`;
    prompt += `   PV: ${player.health.current}/${player.health.max}\n`;
    prompt += `   Stats principales: FOR ${player.stats.force}, DEX ${player.stats.dexterité}, INT ${player.stats.intelligence}\n`;
    if (player.equipment?.weapon) {
      prompt += `   Équipement: ${player.equipment.weapon.name}\n`;
    }
    prompt += `\n`;
  });

  // Historique récent
  if (storyHistory && storyHistory.length > 0) {
    prompt += `HISTORIQUE RÉCENT:\n`;
    storyHistory.slice(-3).forEach(event => {
      prompt += `- ${event.title}: ${event.outcome} (par ${event.resolvedBy})\n`;
    });
    prompt += `\n`;
  }

  // Décisions passées importantes
  if (previousDecisions && previousDecisions.length > 0) {
    prompt += `DÉCISIONS IMPORTANTES:\n`;
    previousDecisions.slice(-5).forEach(decision => {
      prompt += `- ${decision.description}\n`;
    });
    prompt += `\n`;
  }

  // Flags narratifs actifs
  if (storyFlags && storyFlags.size > 0) {
    prompt += `CONTEXTE NARRATIF ACTIF:\n`;
    storyFlags.forEach((value, key) => {
      if (value) prompt += `- ${key}\n`;
    });
    prompt += `\n`;
  }

  // Type d'événement demandé
  if (eventType !== 'random') {
    prompt += `TYPE D'ÉVÉNEMENT SOUHAITÉ: ${eventType}\n\n`;
  }

  prompt += `CONSIGNES SPÉCIFIQUES:
1. L'événement doit impliquer TOUS les ${players.length} joueurs
2. Créer des interactions entre les personnages (dialogue, entraide, conflit constructif)
3. Faire référence aux événements passés pour créer une continuité
4. Les choix doivent permettre à chaque classe d'être utile
5. Créer 3-4 choix variés (au moins un pour combat, un pour social, un créatif)
6. Assure-toi que le JSON est valide et complet

Génère l'événement maintenant.`;

  return prompt;
}

function formatEvent(generatedEvent, chapter) {
  // Fonction helper pour parser les items si c'est une string
  const parseItems = (items) => {
    if (!items) return [];
    if (Array.isArray(items)) {
      // Vérifier si les éléments du tableau sont des strings à parser
      return items.map(item => {
        if (typeof item === 'string') {
          try {
            // Convertir syntaxe JS en JSON valide
            let cleaned = item
              .replace(/(\w+):/g, '"$1":')  // name: -> "name":
              .replace(/:\s*'([^']*)'/g, ': "$1"');  // : 'value' -> : "value"
            return JSON.parse(cleaned);
          } catch {
            return null;
          }
        }
        return item;
      }).filter(item => item !== null);
    }
    if (typeof items === 'string') {
      try {
        // Convertir syntaxe JS en JSON valide
        let cleaned = items
          .trim()
          .replace(/(\w+):/g, '"$1":')  // name: -> "name":
          .replace(/:\s*'([^']*)'/g, ': "$1"');  // : 'value' -> : "value"

        // Si c'est un tableau stringifié, le parser
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          return parsed;
        }
        return [parsed];
      } catch (e) {
        // Si le parsing échoue, retourner tableau vide
        console.log('⚠️ Impossible de parser les items:', items?.substring?.(0, 100), 'Error:', e.message);
        return [];
      }
    }
    return [];
  };

  // Fonction helper pour formater les rewards
  const formatRewards = (rewards) => {
    if (!rewards) return {};
    return {
      experience: rewards.experience || 0,
      gold: rewards.gold || 0,
      silver: rewards.silver || 0,
      copper: rewards.copper || 0,
      items: parseItems(rewards.items)
    };
  };

  // Valider et assurer que l'événement a la structure correcte
  return {
    title: generatedEvent.title,
    description: generatedEvent.description,
    type: generatedEvent.type || 'random',
    chapter: chapter,
    priority: 'main',
    multiplayerContext: generatedEvent.multiplayerContext,
    choices: generatedEvent.choices.map(choice => ({
      id: choice.id,
      text: choice.text,
      description: choice.description || '',
      recommendedFor: choice.recommendedFor,
      requirements: {
        minLevel: 1
      },
      difficulty: choice.difficulty || 12,
      rollStat: choice.rollStat || 'none',
      outcomes: {
        success: {
          narrative: choice.outcomes.success.narrative,
          rewards: formatRewards(choice.outcomes.success.rewards),
          consequences: choice.outcomes.success.consequences || {}
        },
        failure: {
          narrative: choice.outcomes.failure.narrative,
          consequences: choice.outcomes.failure.consequences || {}
        },
        critical: choice.outcomes.critical ? {
          narrative: choice.outcomes.critical.narrative,
          rewards: formatRewards(choice.outcomes.critical.rewards)
        } : {
          narrative: choice.outcomes.success.narrative + ' (Critique!)',
          rewards: {
            ...formatRewards(choice.outcomes.success.rewards),
            experience: (choice.outcomes.success.rewards?.experience || 50) * 2
          }
        }
      }
    })),
    generatedDate: new Date(),
    active: true
  };
}

/**
 * Génère un résumé narratif des actions récentes pour contexte
 */
async function generateNarrativeSummary(events) {
  try {
    const prompt = `Résume ces événements récents en 2-3 phrases pour créer une continuité narrative:\n\n${
      events.map(e => `- ${e.title}: ${e.outcome}`).join('\n')
    }`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Tu es un narrateur de JDR créant des résumés d\'histoire.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 200
    });

    return completion.choices[0].message.content;

  } catch (error) {
    console.error('Erreur génération résumé:', error);
    return '';
  }
}

/**
 * Suggère le prochain type d'événement basé sur l'historique
 */
async function suggestNextEventType(context) {
  const recentTypes = context.storyHistory?.slice(-5).map(e => e.type) || [];

  // Logique simple: éviter trop de répétition
  const typeCounts = recentTypes.reduce((acc, type) => {
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const allTypes = ['combat', 'exploration', 'social', 'enigma', 'rest'];
  const leastUsed = allTypes.filter(type => !typeCounts[type] || typeCounts[type] < 2);

  return leastUsed[Math.floor(Math.random() * leastUsed.length)] || 'random';
}

/**
 * Génère une trame narrative principale pour une histoire
 */
async function generateMainPlot(players, storyTitle, storyDescription) {
  try {
    console.log('📖 Génération de la trame narrative principale...');

    const systemPrompt = `Tu es un Maître de Jeu expert créant une trame narrative complète pour un jeu de rôle multi-joueurs.

CONSIGNES:
1. Créer une histoire épique en 3 actes avec un début, milieu, et fin claire
2. L'histoire doit permettre à chaque personnage de briller et évoluer
3. Inclure un antagoniste mémorable avec des motivations crédibles
4. Définir des événements clés qui feront progresser l'intrigue
5. Créer des rebondissements et des moments émotionnels forts
6. L'histoire doit être adaptée aux niveaux et classes des personnages

STRUCTURE DE LA TRAME (JSON):
{
  "synopsis": "Résumé complet de l'histoire en 3-5 phrases",
  "theme": "Thème principal (ex: Rédemption, Découverte, Vengeance, Sacrifice, etc.)",
  "antagonist": {
    "name": "Nom de l'antagoniste principal",
    "description": "Description physique et personnalité",
    "motivation": "Pourquoi fait-il ce qu'il fait"
  },
  "endGoal": "Objectif final que les héros doivent accomplir",
  "keyEvents": [
    "Événement clé 1: Introduction du conflit",
    "Événement clé 2: Première confrontation",
    "Événement clé 3: Révélation importante",
    "Événement clé 4: Point de non-retour",
    "Événement clé 5: Confrontation finale"
  ],
  "chapters": [
    {
      "number": 1,
      "title": "Titre du chapitre 1",
      "description": "Description courte",
      "plotGoal": "Ce qui doit être accompli dans ce chapitre"
    },
    {
      "number": 2,
      "title": "Titre du chapitre 2",
      "description": "Description courte",
      "plotGoal": "Ce qui doit être accompli dans ce chapitre"
    },
    {
      "number": 3,
      "title": "Titre du chapitre 3",
      "description": "Description courte",
      "plotGoal": "Ce qui doit être accompli dans ce chapitre"
    }
  ]
}`;

    // Construire le prompt avec les informations des joueurs
    let userPrompt = `Crée une trame narrative épique pour une aventure de JDR.\n\n`;
    userPrompt += `TITRE SOUHAITÉ: ${storyTitle}\n`;
    userPrompt += `CONCEPT: ${storyDescription || 'Une aventure épique'}\n\n`;

    userPrompt += `GROUPE D'AVENTURIERS (${players.length}):\n`;
    players.forEach((player, index) => {
      userPrompt += `${index + 1}. ${player.name} - ${player.class} niveau ${player.level}\n`;
      userPrompt += `   Personnalité: ${player.personality}\n`;
      if (player.background) {
        userPrompt += `   Historique: ${player.background}\n`;
      }
    });

    userPrompt += `\nCRÉE UNE HISTOIRE ÉPIQUE:
- Qui met en valeur les forces de chaque personnage
- Avec des enjeux élevés et personnels
- Incluant des choix moraux difficiles
- Permettant développement et croissance des personnages
- Avec des twists et surprises narratives

Génère la trame complète maintenant.`;

console.log('userPrompt', userPrompt);
console.log('systemPrompt', systemPrompt);

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.9,
      max_tokens: 2500,
      response_format: { type: 'json_object' }
    });

    const mainPlot = JSON.parse(completion.choices[0].message.content);
    console.log('✅ Trame narrative générée:', mainPlot.theme);

    return mainPlot;

  } catch (error) {
    console.error('❌ Erreur génération trame:', error);
    throw error;
  }
}

module.exports = {
  generateStoryEvent,
  generateNarrativeSummary,
  suggestNextEventType,
  generateMainPlot
};
