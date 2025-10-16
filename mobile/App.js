import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import CharacterCreationScreen from './src/screens/CharacterCreationScreen';
import CharacterSheetScreen from './src/screens/CharacterSheetScreen';
import EventScreen from './src/screens/EventScreen';
import InventoryScreen from './src/screens/InventoryScreen';
import StartStoryScreen from './src/screens/StartStoryScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <>
      <StatusBar style="light" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#2c3e50',
            },
            headerTintColor: '#ecf0f1',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'JDR Adventure' }}
          />
          <Stack.Screen
            name="CharacterCreation"
            component={CharacterCreationScreen}
            options={{ title: 'Création de Personnage' }}
          />
          <Stack.Screen
            name="CharacterSheet"
            component={CharacterSheetScreen}
            options={{ title: 'Fiche de Personnage' }}
          />
          <Stack.Screen
            name="Event"
            component={EventScreen}
            options={{ title: 'Événement du Jour' }}
          />
          <Stack.Screen
            name="Inventory"
            component={InventoryScreen}
            options={{ title: 'Inventaire' }}
          />
          <Stack.Screen
            name="StartStory"
            component={StartStoryScreen}
            options={{ title: 'Commencer une Histoire' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
