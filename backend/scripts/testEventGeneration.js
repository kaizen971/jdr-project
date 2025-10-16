/**
 * Script de test pour générer un événement avec l'IA
 * Usage: node scripts/testEventGeneration.js [storyId]
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { generateTestEvent } = require('../services/eventGenerator');

async function main() {
  try {
    // Connecter à MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connecté à MongoDB');

    // Récupérer le storyId depuis les arguments
    const storyId = process.argv[2];

    if (!storyId) {
      console.log('❌ Usage: node scripts/testEventGeneration.js [storyId]');
      console.log('\nPour trouver un storyId, utilisez:');
      console.log('  curl http://localhost:3000/api/stories');
      process.exit(1);
    }

    console.log(`\n🎲 Génération d'un événement test pour l'histoire ${storyId}...\n`);

    // Générer l'événement
    const event = await generateTestEvent(storyId);

    console.log('\n✅ Événement généré avec succès!\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📜 Titre: ${event.title}`);
    console.log(`🎭 Type: ${event.type}`);
    console.log(`📖 Chapitre: ${event.chapter}`);
    console.log('═══════════════════════════════════════════════════════════\n');

    console.log('📝 Description:');
    console.log(event.description);
    console.log('\n');

    if (event.multiplayerContext) {
      console.log('👥 Contexte Multi-Joueurs:');
      console.log(event.multiplayerContext);
      console.log('\n');
    }

    console.log(`⚔️ Choix disponibles (${event.choices.length}):\n`);
    event.choices.forEach((choice, index) => {
      console.log(`${index + 1}. ${choice.text}`);
      console.log(`   ${choice.description}`);
      if (choice.recommendedFor) {
        console.log(`   Recommandé pour: ${choice.recommendedFor}`);
      }
      console.log(`   Difficulté: ${choice.difficulty} (${choice.rollStat})`);
      console.log('');
    });

    console.log('═══════════════════════════════════════════════════════════\n');
    console.log(`ID de l'événement: ${event._id}`);
    console.log('\nPour tester la résolution:');
    console.log(`curl -X POST http://localhost:3000/api/multiplayer/resolve \\`);
    console.log(`  -H "Content-Type: application/json" \\`);
    console.log(`  -d '{"userId":"USER_ID","storyId":"${storyId}","eventId":"${event._id}","choiceId":"${event.choices[0].id}"}'`);

  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
    if (error.response) {
      console.error('Détails:', error.response.data);
    }
  } finally {
    await mongoose.disconnect();
    console.log('\n👋 Déconnecté de MongoDB');
  }
}

main();
