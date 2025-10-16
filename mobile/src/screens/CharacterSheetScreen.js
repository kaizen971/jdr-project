import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { characterService } from '../config/api';

export default function CharacterSheetScreen({ route, navigation }) {
  const { userId } = route.params;
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCharacter();
  }, []);

  const loadCharacter = async () => {
    try {
      const response = await characterService.get(userId);
      setCharacter(response.data);
    } catch (error) {
      console.error('Erreur chargement personnage:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadCharacter();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  if (!character) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Personnage non trouvé</Text>
      </View>
    );
  }

  const healthPercentage = (character.health.current / character.health.max) * 100;
  const xpPercentage = (character.experience / (character.level * 100)) * 100;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* En-tête personnage */}
      <View style={styles.header}>
        <Text style={styles.characterName}>{character.name}</Text>
        <Text style={styles.characterInfo}>
          {character.class} • {character.personality}
        </Text>
        <Text style={styles.level}>Niveau {character.level}</Text>
      </View>

      {/* Barres de santé et XP */}
      <View style={styles.barsContainer}>
        <View style={styles.barWrapper}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>❤️ Santé</Text>
            <Text style={styles.barValue}>
              {character.health.current}/{character.health.max}
            </Text>
          </View>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                { width: `${healthPercentage}%`, backgroundColor: '#e74c3c' },
              ]}
            />
          </View>
        </View>

        <View style={styles.barWrapper}>
          <View style={styles.barHeader}>
            <Text style={styles.barLabel}>⭐ Expérience</Text>
            <Text style={styles.barValue}>
              {character.experience}/{character.level * 100}
            </Text>
          </View>
          <View style={styles.barBackground}>
            <View
              style={[
                styles.barFill,
                { width: `${xpPercentage}%`, backgroundColor: '#f39c12' },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Monnaie */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💰 Monnaie</Text>
        <View style={styles.currencyContainer}>
          <View style={styles.currencyItem}>
            <Text style={styles.currencyIcon}>🪙</Text>
            <Text style={styles.currencyAmount}>{character.currency.gold}</Text>
            <Text style={styles.currencyLabel}>Or</Text>
          </View>
          <View style={styles.currencyItem}>
            <Text style={styles.currencyIcon}>🥈</Text>
            <Text style={styles.currencyAmount}>{character.currency.silver}</Text>
            <Text style={styles.currencyLabel}>Argent</Text>
          </View>
          <View style={styles.currencyItem}>
            <Text style={styles.currencyIcon}>🟫</Text>
            <Text style={styles.currencyAmount}>{character.currency.copper}</Text>
            <Text style={styles.currencyLabel}>Cuivre</Text>
          </View>
        </View>
      </View>

      {/* Statistiques */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Statistiques</Text>
        <View style={styles.statsGrid}>
          {Object.entries(character.stats).map(([stat, value]) => {
            const modifier = Math.floor((value - 10) / 2);
            return (
              <View key={stat} style={styles.statCard}>
                <Text style={styles.statName}>{stat.toUpperCase()}</Text>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statModifier}>
                  {modifier >= 0 ? '+' : ''}
                  {modifier}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Compétences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>✨ Compétences</Text>
        {character.skills.map((skill, index) => (
          <View key={index} style={styles.skillCard}>
            <View style={styles.skillHeader}>
              <Text style={styles.skillName}>{skill.name}</Text>
              <Text style={styles.skillLevel}>Niv. {skill.level}</Text>
            </View>
            <Text style={styles.skillDescription}>{skill.description}</Text>
            {skill.cooldown > 0 && (
              <Text style={styles.skillCooldown}>
                Cooldown: {skill.cooldown} jours
              </Text>
            )}
          </View>
        ))}
      </View>

      {/* Équipement */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚔️ Équipement</Text>
        <View style={styles.equipmentContainer}>
          <View style={styles.equipmentSlot}>
            <Text style={styles.equipmentLabel}>Arme</Text>
            <Text style={styles.equipmentItem}>
              {character.equipment.weapon?.name || 'Aucune'}
            </Text>
          </View>
          <View style={styles.equipmentSlot}>
            <Text style={styles.equipmentLabel}>Armure</Text>
            <Text style={styles.equipmentItem}>
              {character.equipment.armor?.name || 'Aucune'}
            </Text>
          </View>
          <View style={styles.equipmentSlot}>
            <Text style={styles.equipmentLabel}>Accessoire</Text>
            <Text style={styles.equipmentItem}>
              {character.equipment.accessory?.name || 'Aucun'}
            </Text>
          </View>
        </View>
      </View>

      {/* Boutons d'action */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Event', { userId })}
        >
          <Text style={styles.actionButtonText}>📜 Événement du Jour</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.secondaryButton]}
          onPress={() => navigation.navigate('Inventory', { userId, character })}
        >
          <Text style={styles.actionButtonText}>🎒 Inventaire</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.startStoryButton]}
          onPress={() =>
            navigation.navigate('StartStory', {
              userId,
              characterId: character._id,
              characterName: character.name,
            })
          }
        >
          <Text style={styles.actionButtonText}>🌟 Commencer une Histoire</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Créé le: {new Date(character.createdAt).toLocaleDateString('fr-FR')}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a2e',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 16,
  },
  header: {
    backgroundColor: '#16213e',
    padding: 20,
    borderBottomWidth: 3,
    borderBottomColor: '#e74c3c',
    alignItems: 'center',
  },
  characterName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 5,
  },
  characterInfo: {
    fontSize: 16,
    color: '#bdc3c7',
    marginBottom: 10,
  },
  level: {
    fontSize: 14,
    color: '#f39c12',
    fontWeight: 'bold',
  },
  barsContainer: {
    padding: 20,
    backgroundColor: '#16213e',
    marginBottom: 10,
  },
  barWrapper: {
    marginBottom: 15,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  barLabel: {
    fontSize: 14,
    color: '#ecf0f1',
  },
  barValue: {
    fontSize: 14,
    color: '#bdc3c7',
    fontWeight: 'bold',
  },
  barBackground: {
    height: 20,
    backgroundColor: '#2c3e50',
    borderRadius: 10,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 10,
  },
  section: {
    padding: 20,
    backgroundColor: '#16213e',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 15,
  },
  currencyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  currencyItem: {
    alignItems: 'center',
  },
  currencyIcon: {
    fontSize: 32,
    marginBottom: 5,
  },
  currencyAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#f39c12',
    marginBottom: 2,
  },
  currencyLabel: {
    fontSize: 12,
    color: '#bdc3c7',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '30%',
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  statName: {
    fontSize: 10,
    color: '#bdc3c7',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 2,
  },
  statModifier: {
    fontSize: 12,
    color: '#95a5a6',
  },
  skillCard: {
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  skillName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ecf0f1',
  },
  skillLevel: {
    fontSize: 14,
    color: '#3498db',
  },
  skillDescription: {
    fontSize: 14,
    color: '#bdc3c7',
    marginBottom: 5,
  },
  skillCooldown: {
    fontSize: 12,
    color: '#e74c3c',
    fontStyle: 'italic',
  },
  equipmentContainer: {
    gap: 10,
  },
  equipmentSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 8,
  },
  equipmentLabel: {
    fontSize: 14,
    color: '#bdc3c7',
  },
  equipmentItem: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#ecf0f1',
  },
  actionButtons: {
    padding: 20,
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#3498db',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#2ecc71',
  },
  startStoryButton: {
    backgroundColor: '#f39c12',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
});
