import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { characterService } from '../config/api';

export default function HomeScreen({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [hasCharacter, setHasCharacter] = useState(false);
  const [userId] = useState('user123'); // En production, utiliser un vrai système d'auth

  useEffect(() => {
    checkCharacterExists();
  }, []);

  const checkCharacterExists = async () => {
    try {
      // Vérifier si le personnage existe localement
      const savedUserId = await AsyncStorage.getItem('userId');

      if (savedUserId) {
        // Vérifier sur le serveur avec le savedUserId
        const response = await characterService.get(savedUserId);
        if (response.data) {
          setHasCharacter(true);
        } else {
          // Le personnage n'existe pas sur le serveur, nettoyer le storage
          await AsyncStorage.removeItem('userId');
          setHasCharacter(false);
        }
      }
    } catch (error) {
      console.log('Aucun personnage trouvé');
      // En cas d'erreur 404 ou autre, nettoyer le storage
      await AsyncStorage.removeItem('userId');
      setHasCharacter(false);
    } finally {
      setLoading(false);
    }
  };

  const handleNewGame = async () => {
    await AsyncStorage.setItem('userId', userId);
    navigation.navigate('CharacterCreation', { userId });
  };

  const handleContinue = async () => {
    const savedUserId = await AsyncStorage.getItem('userId');
    navigation.navigate('CharacterSheet', { userId: savedUserId || userId });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>⚔️ JDR Adventure ⚔️</Text>
      <Text style={styles.subtitle}>
        Embarquez dans une aventure narrative épique
      </Text>

      <View style={styles.buttonContainer}>
        {hasCharacter ? (
          <>
            <TouchableOpacity style={styles.button} onPress={handleContinue}>
              <Text style={styles.buttonText}>📜 Continuer l'Aventure</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={() => {
                Alert.alert(
                  'Nouveau Personnage',
                  'Créer un nouveau personnage supprimera l\'ancien. Continuer ?',
                  [
                    { text: 'Annuler', style: 'cancel' },
                    { text: 'Créer', onPress: handleNewGame },
                  ]
                );
              }}
            >
              <Text style={styles.buttonText}>✨ Nouveau Personnage</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.button} onPress={handleNewGame}>
            <Text style={styles.buttonText}>⚔️ Nouvelle Aventure</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>🎲 Comment jouer :</Text>
        <Text style={styles.infoText}>
          • Créez votre personnage avec une classe et personnalité{'\n'}
          • Chaque jour, un nouvel événement apparaît{'\n'}
          • Faites des choix qui influencent l'histoire{'\n'}
          • Gagnez de l'XP, de la monnaie et des items{'\n'}
          • Progressez dans une trame narrative épique
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ecf0f1',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#bdc3c7',
    textAlign: 'center',
    marginBottom: 40,
  },
  buttonContainer: {
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#3498db',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  secondaryButton: {
    backgroundColor: '#2c3e50',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: '#16213e',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#e74c3c',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#bdc3c7',
    lineHeight: 22,
  },
});
