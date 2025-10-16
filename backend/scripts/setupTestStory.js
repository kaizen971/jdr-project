/**
 * Script pour créer une histoire de test avec plusieurs joueurs
 * Usage: node scripts/setupTestStory.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Story = require('../models/Story');
const Character = require('../models/Character');

async function main() {
  try {
    // Connecter à MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Connecté à MongoDB');

    console.log('\n🎭 Création d\'une histoire de test multi-joueurs...\n');

    // Créer 3 personnages
    const characters = [];

    const char1Data = {
      name: 'Aragorn',
      userId: 'test_user1',
      personality: 'Courageux',
      class: 'Guerrier',
      description: 'Un guerrier noble et brave'
    };

    const char2Data = {
      name: 'Gandalf',
      userId: 'test_user2',
      personality: 'Sage',
      class: 'Mage',
      description: 'Un mage puissant et mystérieux'
    };

    const char3Data = {
      name: 'Legolas',
      userId: 'test_user3',
      personality: 'Rusé',
      class: 'Rôdeur',
      description: 'Un archer elfe agile'
    };

    // Supprimer les personnages existants avec ces userIds
    await Character.deleteMany({ userId: { $in: ['test_user1', 'test_user2', 'test_user3'] } });

    console.log('📝 Création des personnages...');

    for (const charData of [char1Data, char2Data, char3Data]) {
      const character = new Character(charData);

      // Définir les stats de base selon la classe
      const baseStats = getClassBaseStats(charData.class);
      character.stats = baseStats;

      // Ajouter compétences et équipement de départ
      character.skills = getClassSkills(charData.class);
      character.inventory.items = getStartingItems(charData.class);

      await character.save();
      characters.push(character);
      console.log(`   ✓ ${character.name} (${character.class})`);
    }

    // Créer une histoire
    console.log('\n📖 Création de l\'histoire...');

    const story = new Story({
      title: 'La Quête du Dragon Ancien',
      description: 'Trois héros se rencontrent sur la route et découvrent qu\'ils partagent un destin commun : vaincre le dragon ancien qui terrorise le royaume.',
      chapters: [
        { number: 1, title: 'La Rencontre', description: 'Les destins se croisent', unlocked: true, completed: false },
        { number: 2, title: 'La Première Épreuve', description: 'Unis face au danger', unlocked: false, completed: false },
        { number: 3, title: 'Le Repaire du Dragon', description: 'L\'affrontement final', unlocked: false, completed: false }
      ],
      players: characters.map(char => ({
        userId: char.userId,
        characterId: char._id
      })),
      currentChapter: 1,
      active: true
    });

    await story.save();
    console.log(`   ✓ ${story.title}`);

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('✅ Histoire de test créée avec succès!\n');
    console.log(`Story ID: ${story._id}`);
    console.log(`Chapitres: ${story.chapters.length}`);
    console.log(`Joueurs: ${characters.length}\n`);

    characters.forEach(char => {
      console.log(`👤 ${char.name} (${char.class}) - userId: ${char.userId}`);
      console.log(`   Character ID: ${char._id}`);
    });

    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('\n🚀 Prochaines étapes:\n');
    console.log('1. Générer un événement:');
    console.log(`   node scripts/testEventGeneration.js ${story._id}\n`);
    console.log('2. Ou lancer le générateur quotidien:');
    console.log(`   const { generateDailyEvent } = require('./services/eventGenerator');`);
    console.log(`   generateDailyEvent();\n`);
    console.log('3. Résoudre avec les 3 joueurs:');
    console.log(`   POST /api/multiplayer/resolve`);
    console.log(`   { userId: "test_user1", storyId: "${story._id}", eventId: "...", choiceId: "..." }\n`);

  } catch (error) {
    console.error('\n❌ Erreur:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Déconnecté de MongoDB\n');
  }
}

// Fonctions utilitaires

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
      { name: 'Frappe Puissante', description: '+50% dégâts', level: 1, cooldown: 2 },
      { name: 'Second Souffle', description: 'Récupère 30% PV', level: 1, cooldown: 3 }
    ],
    'Mage': [
      { name: 'Boule de Feu', description: 'Projectile destructeur', level: 1, cooldown: 1 },
      { name: 'Bouclier Arcanique', description: 'Protection magique', level: 1, cooldown: 3 }
    ],
    'Rôdeur': [
      { name: 'Tir Précis', description: 'Tir d\'arc mortel', level: 1, cooldown: 1 },
      { name: 'Piste', description: 'Trouve indices et évite pièges', level: 1, cooldown: 2 }
    ]
  };
  return skills[charClass] || [];
}

function getStartingItems(charClass) {
  const items = {
    'Guerrier': [
      { name: 'Épée Longue', type: 'weapon', description: 'Épée équilibrée', quantity: 1, rarity: 'common', stats: { damage: 8 } },
      { name: 'Potion de Soin', type: 'potion', description: 'Restaure 50 PV', quantity: 3, rarity: 'common', stats: { healing: 50 } }
    ],
    'Mage': [
      { name: 'Bâton de Sorcier', type: 'weapon', description: 'Amplifie sorts', quantity: 1, rarity: 'common', stats: { damage: 4, bonusStat: 'intelligence', bonusValue: 2 } },
      { name: 'Potion de Mana', type: 'potion', description: 'Restaure énergie', quantity: 5, rarity: 'common', stats: { healing: 30 } }
    ],
    'Rôdeur': [
      { name: 'Arc Long', type: 'weapon', description: 'Arc puissant', quantity: 1, rarity: 'common', stats: { damage: 7 } },
      { name: 'Potion de Soin', type: 'potion', description: 'Restaure 50 PV', quantity: 3, rarity: 'common', stats: { healing: 50 } }
    ]
  };
  return items[charClass] || [];
}

main();
