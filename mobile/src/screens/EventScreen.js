import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { eventService, characterService, storyService } from '../config/api';

export default function EventScreen({ route, navigation }) {
  const { userId } = route.params;
  const [event, setEvent] = useState(null);
  const [character, setCharacter] = useState(null);
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resolving, setResolving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([loadEvent(), loadCharacter(), loadStory()]);
    setLoading(false);
  };

  const loadEvent = async () => {
    try {
      const response = await eventService.getDaily(userId);
      setEvent(response.data);
    } catch (error) {
      console.log('Aucun événement disponible');
      setEvent(null);
    }
  };

  const loadCharacter = async () => {
    try {
      const response = await characterService.get(userId);
      setCharacter(response.data);
    } catch (error) {
      console.error('Erreur chargement personnage:', error);
    }
  };

  const loadStory = async () => {
    try {
      const response = await storyService.getByPlayer(userId);
      setStory(response.data);
    } catch (error) {
      console.log('Aucune histoire active');
      setStory(null);
    }
  };

  const handleGenerateEvent = async () => {
    if (!story) {
      Alert.alert(
        'Pas d\'histoire',
        'Vous devez d\'abord commencer une histoire pour générer des événements.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
      return;
    }

    Alert.alert(
      'Générer un événement',
      'Voulez-vous générer un nouvel événement pour votre histoire ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Générer',
          onPress: async () => {
            setGenerating(true);
            try {
              const response = await storyService.generateEvent(story._id);
              Alert.alert('Succès', response.data.message);
              // Recharger l'événement
              await loadEvent();
            } catch (error) {
              Alert.alert(
                'Erreur',
                error.response?.data?.error || 'Impossible de générer l\'événement'
              );
            } finally {
              setGenerating(false);
            }
          },
        },
      ]
    );
  };

  const handleChoice = async (choiceId) => {
    Alert.alert(
      'Confirmer le choix',
      'Êtes-vous sûr de votre décision ? Elle sera définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: () => resolveChoice(choiceId),
        },
      ]
    );
  };

  const resolveChoice = async (choiceId) => {
    setResolving(true);

    try {
      const response = await eventService.resolve(userId, event._id, choiceId);
      setResult(response.data);
      setShowResult(true);
    } catch (error) {
      Alert.alert('Erreur', error.response?.data?.error || 'Erreur lors de la résolution');
    } finally {
      setResolving(false);
    }
  };

  const handleContinue = () => {
    setShowResult(false);
    navigation.goBack();
  };

  const getOutcomeColor = (outcome) => {
    switch (outcome) {
      case 'critical':
        return '#f39c12';
      case 'success':
        return '#2ecc71';
      case 'failure':
        return '#e74c3c';
      default:
        return '#95a5a6';
    }
  };

  const getOutcomeLabel = (outcome) => {
    switch (outcome) {
      case 'critical':
        return '🌟 CRITIQUE !';
      case 'success':
        return '✅ SUCCÈS';
      case 'failure':
        return '❌ ÉCHEC';
      default:
        return '';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'combat':
        return '⚔️';
      case 'exploration':
        return '🗺️';
      case 'social':
        return '💬';
      case 'enigma':
        return '🧩';
      case 'rest':
        return '🛏️';
      default:
        return '📜';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Aucun événement disponible</Text>
        <Text style={styles.infoText}>
          {story
            ? 'Générez un nouvel événement pour continuer votre aventure'
            : 'Commencez une histoire pour débuter'}
        </Text>

        {story && (
          <TouchableOpacity
            style={[styles.button, styles.generateButton]}
            onPress={handleGenerateEvent}
            disabled={generating}
          >
            {generating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>✨ Générer un Événement</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <>
      <ScrollView style={styles.container}>
        {/* En-tête événement */}
        <View style={styles.header}>
          <Text style={styles.eventIcon}>{getTypeIcon(event.type)}</Text>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventType}>{event.type.toUpperCase()}</Text>
        </View>

        {/* Description */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.description}>{event.description}</Text>
        </View>

        {/* Choix disponibles */}
        <View style={styles.choicesContainer}>
          <Text style={styles.choicesTitle}>Que faites-vous ?</Text>

          {event.choices.map((choice) => (
            <TouchableOpacity
              key={choice.id}
              style={styles.choiceCard}
              onPress={() => handleChoice(choice.id)}
              disabled={resolving}
            >
              <View style={styles.choiceHeader}>
                <Text style={styles.choiceText}>{choice.text}</Text>
                {choice.rollStat !== 'none' && (
                  <View style={styles.difficultyBadge}>
                    <Text style={styles.difficultyText}>
                      {choice.rollStat.toUpperCase().slice(0, 3)} {choice.difficulty}
                    </Text>
                  </View>
                )}
              </View>

              {choice.description && (
                <Text style={styles.choiceDescription}>{choice.description}</Text>
              )}

              {character && choice.rollStat !== 'none' && (
                <View style={styles.statsInfo}>
                  <Text style={styles.statInfoText}>
                    Votre {choice.rollStat}: {character.stats[choice.rollStat]} (
                    {Math.floor((character.stats[choice.rollStat] - 10) / 2) >= 0
                      ? '+'
                      : ''}
                    {Math.floor((character.stats[choice.rollStat] - 10) / 2)})
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {resolving && (
          <View style={styles.resolvingContainer}>
            <ActivityIndicator size="large" color="#3498db" />
            <Text style={styles.resolvingText}>Résolution en cours...</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal résultat */}
      <Modal
        visible={showResult}
        animationType="slide"
        transparent={true}
        onRequestClose={handleContinue}
      >
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalContent}>
            <View
              style={[
                styles.modalHeader,
                { backgroundColor: getOutcomeColor(result?.outcome) },
              ]}
            >
              <Text style={styles.modalTitle}>
                {getOutcomeLabel(result?.outcome)}
              </Text>
            </View>

            {/* Jet de dé */}
            {result?.rollResult && (
              <View style={styles.rollResultContainer}>
                <Text style={styles.rollTitle}>🎲 Jet de dé</Text>
                <View style={styles.rollDetails}>
                  <Text style={styles.rollText}>
                    Dé: {result.rollResult.dice}
                  </Text>
                  <Text style={styles.rollText}>
                    Modificateur: {result.rollResult.modifier >= 0 ? '+' : ''}
                    {result.rollResult.modifier}
                  </Text>
                  <Text style={styles.rollText}>
                    Total: {result.rollResult.total}
                  </Text>
                  <Text style={styles.rollText}>
                    Difficulté: {result.rollResult.difficulty}
                  </Text>
                </View>
              </View>
            )}

            {/* Narrative */}
            <View style={styles.narrativeContainer}>
              <Text style={styles.narrative}>{result?.narrative}</Text>
            </View>

            {/* Récompenses */}
            {result?.rewards && (
              <View style={styles.rewardsContainer}>
                <Text style={styles.rewardsTitle}>🎁 Récompenses</Text>

                {result.rewards.experience > 0 && (
                  <Text style={styles.rewardText}>
                    ⭐ +{result.rewards.experience} XP
                  </Text>
                )}

                {(result.rewards.gold > 0 ||
                  result.rewards.silver > 0 ||
                  result.rewards.copper > 0) && (
                  <Text style={styles.rewardText}>
                    💰{' '}
                    {result.rewards.gold > 0 && `${result.rewards.gold} Or `}
                    {result.rewards.silver > 0 && `${result.rewards.silver} Argent `}
                    {result.rewards.copper > 0 && `${result.rewards.copper} Cuivre`}
                  </Text>
                )}

                {result.rewards.items && result.rewards.items.length > 0 && (
                  <>
                    {result.rewards.items.map((item, index) => (
                      <Text key={index} style={styles.rewardText}>
                        🎒 {item.name} ({item.rarity})
                      </Text>
                    ))}
                  </>
                )}
              </View>
            )}

            {/* Conséquences */}
            {result?.consequences && (
              <View style={styles.consequencesContainer}>
                <Text style={styles.consequencesTitle}>⚠️ Conséquences</Text>

                {result.consequences.healthChange !== 0 && (
                  <Text
                    style={[
                      styles.consequenceText,
                      result.consequences.healthChange > 0
                        ? styles.positiveText
                        : styles.negativeText,
                    ]}
                  >
                    ❤️{' '}
                    {result.consequences.healthChange > 0 ? '+' : ''}
                    {result.consequences.healthChange} PV
                  </Text>
                )}

                {result.consequences.currencyLoss && (
                  <Text style={styles.negativeText}>
                    💸 Perte de monnaie
                  </Text>
                )}
              </View>
            )}

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinue}
            >
              <Text style={styles.continueButtonText}>Continuer</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </>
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
    fontSize: 18,
    marginBottom: 10,
    textAlign: 'center',
  },
  infoText: {
    color: '#bdc3c7',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  generateButton: {
    backgroundColor: '#f39c12',
    marginBottom: 10,
  },
  header: {
    backgroundColor: '#16213e',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#e74c3c',
  },
  eventIcon: {
    fontSize: 50,
    marginBottom: 10,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ecf0f1',
    textAlign: 'center',
    marginBottom: 5,
  },
  eventType: {
    fontSize: 12,
    color: '#3498db',
    fontWeight: 'bold',
  },
  descriptionContainer: {
    padding: 20,
    backgroundColor: '#16213e',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#ecf0f1',
    lineHeight: 24,
    textAlign: 'center',
  },
  choicesContainer: {
    padding: 20,
  },
  choicesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 15,
  },
  choiceCard: {
    backgroundColor: '#16213e',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#3498db',
  },
  choiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  choiceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ecf0f1',
    flex: 1,
  },
  difficultyBadge: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  difficultyText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  choiceDescription: {
    fontSize: 14,
    color: '#bdc3c7',
    marginBottom: 8,
  },
  statsInfo: {
    backgroundColor: '#2c3e50',
    padding: 8,
    borderRadius: 6,
  },
  statInfoText: {
    fontSize: 12,
    color: '#3498db',
  },
  resolvingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  resolvingText: {
    color: '#ecf0f1',
    marginTop: 10,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    borderRadius: 12,
    maxHeight: '90%',
  },
  modalHeader: {
    padding: 20,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  rollResultContainer: {
    padding: 20,
    backgroundColor: '#16213e',
    borderBottomWidth: 1,
    borderBottomColor: '#2c3e50',
  },
  rollTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 10,
    textAlign: 'center',
  },
  rollDetails: {
    alignItems: 'center',
  },
  rollText: {
    fontSize: 16,
    color: '#bdc3c7',
    marginBottom: 5,
  },
  narrativeContainer: {
    padding: 20,
  },
  narrative: {
    fontSize: 16,
    color: '#ecf0f1',
    lineHeight: 24,
    textAlign: 'center',
  },
  rewardsContainer: {
    padding: 20,
    backgroundColor: '#16213e',
    marginHorizontal: 20,
    marginBottom: 10,
    borderRadius: 8,
  },
  rewardsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2ecc71',
    marginBottom: 10,
  },
  rewardText: {
    fontSize: 14,
    color: '#ecf0f1',
    marginBottom: 5,
  },
  consequencesContainer: {
    padding: 20,
    backgroundColor: '#16213e',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 8,
  },
  consequencesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e74c3c',
    marginBottom: 10,
  },
  consequenceText: {
    fontSize: 14,
    marginBottom: 5,
  },
  positiveText: {
    color: '#2ecc71',
  },
  negativeText: {
    color: '#e74c3c',
  },
  continueButton: {
    backgroundColor: '#3498db',
    margin: 20,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
