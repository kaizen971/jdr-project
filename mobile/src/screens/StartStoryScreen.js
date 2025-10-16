import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { storyService } from '../config/api';

export default function StartStoryScreen({ route, navigation }) {
  const { userId, characterId, characterName } = route.params;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [availableCharacters, setAvailableCharacters] = useState([]);
  const [selectedCharacters, setSelectedCharacters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCharacterModal, setShowCharacterModal] = useState(false);

  useEffect(() => {
    loadAvailableCharacters();
  }, []);

  const loadAvailableCharacters = async () => {
    try {
      const response = await storyService.getAvailableCharacters();
      // Filtrer pour ne pas inclure le personnage actuel
      const filtered = response.data.filter((char) => char._id !== characterId);
      setAvailableCharacters(filtered);
    } catch (error) {
      console.error('Erreur chargement personnages:', error);
      Alert.alert('Erreur', 'Impossible de charger les personnages disponibles');
    } finally {
      setLoading(false);
    }
  };

  const toggleCharacterSelection = (character) => {
    const isSelected = selectedCharacters.some((c) => c._id === character._id);

    if (isSelected) {
      setSelectedCharacters(
        selectedCharacters.filter((c) => c._id !== character._id)
      );
    } else {
      // Limite à 3 coéquipiers supplémentaires
      if (selectedCharacters.length >= 3) {
        Alert.alert('Limite atteinte', 'Maximum 3 coéquipiers supplémentaires');
        return;
      }
      setSelectedCharacters([...selectedCharacters, character]);
    }
  };

  const handleStartStory = async () => {
    // Validation
    if (!title.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer un titre pour votre histoire');
      return;
    }

    if (selectedCharacters.length === 0) {
      Alert.alert(
        'Confirmation',
        'Voulez-vous commencer l\'histoire en solo sans coéquipiers ?',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Continuer', onPress: () => createStory() },
        ]
      );
    } else {
      createStory();
    }
  };

  const createStory = async () => {
    setCreating(true);

    try {
      const invitedPlayers = selectedCharacters.map((char) => ({
        characterId: char._id,
      }));

      const response = await storyService.start(
        userId,
        characterId,
        title,
        description,
        invitedPlayers
      );

      Alert.alert(
        'Succès !',
        `Histoire "${response.data.story.title}" créée avec ${response.data.partySize} membre(s)`,
        [
          {
            text: 'OK',
            onPress: () => {
              navigation.navigate('CharacterSheet', { userId });
            },
          },
        ]
      );
    } catch (error) {
      console.error('Erreur création histoire:', error);
      Alert.alert(
        'Erreur',
        error.response?.data?.error || 'Impossible de créer l\'histoire'
      );
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🌟 Nouvelle Aventure</Text>
        <Text style={styles.headerSubtitle}>
          Menée par {characterName}
        </Text>
      </View>

      {/* Formulaire */}
      <View style={styles.section}>
        <Text style={styles.label}>Titre de l'histoire *</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: La Quête du Dragon"
          placeholderTextColor="#7f8c8d"
          value={title}
          onChangeText={setTitle}
          maxLength={50}
        />

        <Text style={styles.label}>Description (optionnel)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Décrivez votre aventure..."
          placeholderTextColor="#7f8c8d"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          maxLength={200}
        />
      </View>

      {/* Coéquipiers sélectionnés */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            👥 Coéquipiers ({selectedCharacters.length}/3)
          </Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowCharacterModal(true)}
          >
            <Text style={styles.addButtonText}>+ Ajouter</Text>
          </TouchableOpacity>
        </View>

        {selectedCharacters.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              Aucun coéquipier sélectionné
            </Text>
            <Text style={styles.emptySubtext}>
              Vous pouvez partir seul ou inviter des alliés
            </Text>
          </View>
        ) : (
          <View style={styles.characterList}>
            {selectedCharacters.map((character) => (
              <View key={character._id} style={styles.selectedCharacterCard}>
                <View style={styles.characterInfo}>
                  <Text style={styles.characterName}>{character.name}</Text>
                  <Text style={styles.characterClass}>
                    {character.class} • Niv. {character.level}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => toggleCharacterSelection(character)}
                >
                  <Text style={styles.removeButton}>❌</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          💡 L'histoire sera générée automatiquement et un nouvel événement
          apparaîtra chaque jour pour votre groupe.
        </Text>
      </View>

      {/* Boutons d'action */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
          disabled={creating}
        >
          <Text style={styles.buttonText}>Annuler</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.startButton]}
          onPress={handleStartStory}
          disabled={creating}
        >
          {creating ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>🚀 Commencer</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Modal de sélection des personnages */}
      <Modal
        visible={showCharacterModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCharacterModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Choisir des coéquipiers
              </Text>
              <TouchableOpacity
                onPress={() => setShowCharacterModal(false)}
              >
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll}>
              {availableCharacters.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>
                    Aucun personnage disponible
                  </Text>
                </View>
              ) : (
                availableCharacters.map((character) => {
                  const isSelected = selectedCharacters.some(
                    (c) => c._id === character._id
                  );

                  return (
                    <TouchableOpacity
                      key={character._id}
                      style={[
                        styles.characterCard,
                        isSelected && styles.characterCardSelected,
                      ]}
                      onPress={() => toggleCharacterSelection(character)}
                    >
                      <View style={styles.characterInfo}>
                        <Text style={styles.characterName}>
                          {character.name}
                        </Text>
                        <Text style={styles.characterClass}>
                          {character.class} • Niv. {character.level}
                        </Text>
                        <Text style={styles.characterPersonality}>
                          {character.personality}
                        </Text>
                      </View>
                      {isSelected && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowCharacterModal(false)}
            >
              <Text style={styles.modalCloseButtonText}>Fermer</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  loadingText: {
    color: '#ecf0f1',
    marginTop: 10,
    fontSize: 16,
  },
  header: {
    backgroundColor: '#16213e',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: '#3498db',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#bdc3c7',
  },
  section: {
    padding: 20,
    backgroundColor: '#16213e',
    marginTop: 10,
  },
  label: {
    fontSize: 14,
    color: '#ecf0f1',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: '#2c3e50',
    borderRadius: 8,
    padding: 12,
    color: '#ecf0f1',
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#34495e',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ecf0f1',
  },
  addButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 5,
  },
  emptySubtext: {
    fontSize: 12,
    color: '#95a5a6',
    textAlign: 'center',
  },
  characterList: {
    gap: 10,
  },
  selectedCharacterCard: {
    backgroundColor: '#2c3e50',
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#3498db',
  },
  characterInfo: {
    flex: 1,
  },
  characterName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 3,
  },
  characterClass: {
    fontSize: 13,
    color: '#bdc3c7',
    marginBottom: 2,
  },
  characterPersonality: {
    fontSize: 12,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
  removeButton: {
    fontSize: 20,
  },
  infoBox: {
    backgroundColor: '#34495e',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  infoText: {
    fontSize: 13,
    color: '#ecf0f1',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    gap: 10,
  },
  button: {
    flex: 1,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#7f8c8d',
  },
  startButton: {
    backgroundColor: '#2ecc71',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    margin: 20,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#2c3e50',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
  },
  closeButton: {
    fontSize: 24,
    color: '#e74c3c',
    fontWeight: 'bold',
  },
  modalScroll: {
    padding: 20,
  },
  characterCard: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  characterCardSelected: {
    borderColor: '#2ecc71',
    backgroundColor: '#1e3a2e',
  },
  checkmark: {
    fontSize: 24,
    color: '#2ecc71',
  },
  modalCloseButton: {
    backgroundColor: '#3498db',
    margin: 20,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
