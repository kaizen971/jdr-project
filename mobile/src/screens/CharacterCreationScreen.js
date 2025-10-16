import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { characterService } from '../config/api';

const PERSONALITIES = [
  'Courageux',
  'Rusé',
  'Sage',
  'Charismatique',
  'Mystérieux',
  'Brutal',
  'Bienveillant',
  'Calculateur',
];

const CLASSES = [
  {
    name: 'Guerrier',
    description: 'Maître du combat rapproché',
    icon: '⚔️',
    stats: { force: 15, dexterité: 12, constitution: 14, intelligence: 8, sagesse: 10, charisme: 9 },
  },
  {
    name: 'Mage',
    description: 'Manipulateur des arcanes',
    icon: '🔮',
    stats: { force: 8, dexterité: 10, constitution: 10, intelligence: 16, sagesse: 14, charisme: 11 },
  },
  {
    name: 'Voleur',
    description: 'Maître de la discrétion',
    icon: '🗡️',
    stats: { force: 10, dexterité: 16, constitution: 11, intelligence: 12, sagesse: 11, charisme: 13 },
  },
  {
    name: 'Clerc',
    description: 'Guérisseur divin',
    icon: '✨',
    stats: { force: 12, dexterité: 10, constitution: 13, intelligence: 11, sagesse: 16, charisme: 14 },
  },
  {
    name: 'Rôdeur',
    description: 'Chasseur expert',
    icon: '🏹',
    stats: { force: 13, dexterité: 15, constitution: 12, intelligence: 11, sagesse: 14, charisme: 10 },
  },
  {
    name: 'Barde',
    description: 'Artiste enchanteur',
    icon: '🎵',
    stats: { force: 10, dexterité: 13, constitution: 11, intelligence: 12, sagesse: 11, charisme: 16 },
  },
];

export default function CharacterCreationScreen({ route, navigation }) {
  const { userId } = route.params;
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedPersonality, setSelectedPersonality] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateCharacter = async () => {
    if (!name || !selectedClass || !selectedPersonality) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);

    try {
      const characterData = {
        name,
        userId,
        personality: selectedPersonality,
        class: selectedClass.name,
        description: description || `Un ${selectedClass.name.toLowerCase()} ${selectedPersonality.toLowerCase()}`,
      };

      await characterService.create(characterData);

      // Sauvegarder l'userId localement pour retrouver le personnage
      await AsyncStorage.setItem('userId', userId);

      Alert.alert('Succès', 'Personnage créé avec succès !', [
        {
          text: 'OK',
          onPress: () => navigation.replace('CharacterSheet', { userId }),
        },
      ]);
    } catch (error) {
      Alert.alert('Erreur', error.response?.data?.error || 'Impossible de créer le personnage');
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Étape 1: Nom du personnage</Text>
      <TextInput
        style={styles.input}
        placeholder="Entrez le nom de votre personnage"
        placeholderTextColor="#7f8c8d"
        value={name}
        onChangeText={setName}
        maxLength={30}
      />
      <TouchableOpacity
        style={[styles.button, !name && styles.buttonDisabled]}
        onPress={() => name && setStep(2)}
        disabled={!name}
      >
        <Text style={styles.buttonText}>Suivant ➡️</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Étape 2: Choisissez votre classe</Text>
      <ScrollView style={styles.classContainer}>
        {CLASSES.map((cls) => (
          <TouchableOpacity
            key={cls.name}
            style={[
              styles.classCard,
              selectedClass?.name === cls.name && styles.classCardSelected,
            ]}
            onPress={() => setSelectedClass(cls)}
          >
            <Text style={styles.classIcon}>{cls.icon}</Text>
            <View style={styles.classInfo}>
              <Text style={styles.className}>{cls.name}</Text>
              <Text style={styles.classDescription}>{cls.description}</Text>
              <View style={styles.statsContainer}>
                <Text style={styles.statText}>FOR: {cls.stats.force}</Text>
                <Text style={styles.statText}>DEX: {cls.stats.dexterité}</Text>
                <Text style={styles.statText}>INT: {cls.stats.intelligence}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <View style={styles.navigationButtons}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => setStep(1)}
        >
          <Text style={styles.buttonText}>⬅️ Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, !selectedClass && styles.buttonDisabled]}
          onPress={() => selectedClass && setStep(3)}
          disabled={!selectedClass}
        >
          <Text style={styles.buttonText}>Suivant ➡️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.stepTitle}>Étape 3: Personnalité</Text>
      <View style={styles.personalityContainer}>
        {PERSONALITIES.map((personality) => (
          <TouchableOpacity
            key={personality}
            style={[
              styles.personalityChip,
              selectedPersonality === personality && styles.personalityChipSelected,
            ]}
            onPress={() => setSelectedPersonality(personality)}
          >
            <Text
              style={[
                styles.personalityText,
                selectedPersonality === personality && styles.personalityTextSelected,
              ]}
            >
              {personality}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.stepTitle}>Description (optionnel)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Décrivez votre personnage..."
        placeholderTextColor="#7f8c8d"
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
        maxLength={500}
      />

      <View style={styles.navigationButtons}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => setStep(2)}
        >
          <Text style={styles.buttonText}>⬅️ Retour</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, (!selectedPersonality || loading) && styles.buttonDisabled]}
          onPress={handleCreateCharacter}
          disabled={!selectedPersonality || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>✨ Créer</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Création de Personnage</Text>
        <Text style={styles.progress}>Étape {step}/3</Text>
      </View>

      <View style={styles.content}>
        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    padding: 20,
    backgroundColor: '#16213e',
    borderBottomWidth: 2,
    borderBottomColor: '#e74c3c',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 5,
  },
  progress: {
    fontSize: 14,
    color: '#3498db',
  },
  content: {
    padding: 20,
  },
  stepTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#16213e',
    color: '#ecf0f1',
    padding: 15,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#34495e',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#3498db',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  secondaryButton: {
    backgroundColor: '#2c3e50',
  },
  buttonDisabled: {
    backgroundColor: '#34495e',
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  classContainer: {
    maxHeight: 400,
    marginBottom: 20,
  },
  classCard: {
    flexDirection: 'row',
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#34495e',
  },
  classCardSelected: {
    borderColor: '#3498db',
    backgroundColor: '#1e3a5f',
  },
  classIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 5,
  },
  classDescription: {
    fontSize: 14,
    color: '#bdc3c7',
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statText: {
    fontSize: 12,
    color: '#3498db',
    fontWeight: 'bold',
  },
  personalityContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  personalityChip: {
    backgroundColor: '#16213e',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#34495e',
  },
  personalityChipSelected: {
    backgroundColor: '#3498db',
    borderColor: '#3498db',
  },
  personalityText: {
    color: '#bdc3c7',
    fontSize: 14,
  },
  personalityTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});
