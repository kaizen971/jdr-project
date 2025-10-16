import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { characterService } from '../config/api';

export default function InventoryScreen({ route, navigation }) {
  const { userId } = route.params;
  const [character, setCharacter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    loadCharacter();
  }, []);

  const loadCharacter = async () => {
    try {
      const response = await characterService.get(userId);
      setCharacter(response.data);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de charger l\'inventaire');
    } finally {
      setLoading(false);
    }
  };

  const handleEquip = async (itemIndex) => {
    try {
      await characterService.equipItem(userId, itemIndex);
      Alert.alert('Succès', 'Item équipé');
      loadCharacter();
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'équiper l\'item');
    }
  };

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'legendary':
        return '#f39c12';
      case 'epic':
        return '#9b59b6';
      case 'rare':
        return '#3498db';
      case 'uncommon':
        return '#2ecc71';
      default:
        return '#95a5a6';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'weapon':
        return '⚔️';
      case 'armor':
        return '🛡️';
      case 'potion':
        return '🧪';
      case 'food':
        return '🍖';
      case 'quest':
        return '📜';
      default:
        return '📦';
    }
  };

  const filterItems = () => {
    if (!character) return [];

    if (selectedFilter === 'all') {
      return character.inventory.items;
    }

    return character.inventory.items.filter(
      (item) => item.type === selectedFilter
    );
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

  const filteredItems = filterItems();

  return (
    <View style={styles.container}>
      {/* En-tête */}
      <View style={styles.header}>
        <Text style={styles.headerText}>
          🎒 Inventaire: {character.inventory.items.length}/
          {character.inventory.maxSlots}
        </Text>
      </View>

      {/* Filtres */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
      >
        {['all', 'weapon', 'armor', 'potion', 'food', 'quest', 'misc'].map(
          (filter) => (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter && styles.filterTextActive,
                ]}
              >
                {filter === 'all' ? 'Tout' : filter}
              </Text>
            </TouchableOpacity>
          )
        )}
      </ScrollView>

      {/* Liste des items */}
      <ScrollView style={styles.itemsContainer}>
        {filteredItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun item dans cette catégorie</Text>
          </View>
        ) : (
          filteredItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.itemCard,
                { borderLeftColor: getRarityColor(item.rarity) },
                item.equipped && styles.itemCardEquipped,
              ]}
              onPress={() => {
                if (item.type === 'weapon' || item.type === 'armor') {
                  Alert.alert(
                    item.name,
                    item.description +
                      '\n\n' +
                      (item.equipped ? 'Actuellement équipé' : 'Équiper cet item ?'),
                    item.equipped
                      ? [{ text: 'OK' }]
                      : [
                          { text: 'Annuler', style: 'cancel' },
                          { text: 'Équiper', onPress: () => handleEquip(index) },
                        ]
                  );
                } else {
                  Alert.alert(item.name, item.description);
                }
              }}
            >
              <View style={styles.itemHeader}>
                <View style={styles.itemTitleRow}>
                  <Text style={styles.itemIcon}>{getTypeIcon(item.type)}</Text>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={[styles.itemRarity, { color: getRarityColor(item.rarity) }]}>
                      {item.rarity}
                    </Text>
                  </View>
                </View>
                {item.quantity > 1 && (
                  <View style={styles.quantityBadge}>
                    <Text style={styles.quantityText}>x{item.quantity}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.itemDescription} numberOfLines={2}>
                {item.description}
              </Text>

              {/* Stats */}
              {(item.stats.damage > 0 ||
                item.stats.defense > 0 ||
                item.stats.healing > 0) && (
                <View style={styles.statsRow}>
                  {item.stats.damage > 0 && (
                    <Text style={styles.statBadge}>⚔️ +{item.stats.damage}</Text>
                  )}
                  {item.stats.defense > 0 && (
                    <Text style={styles.statBadge}>🛡️ +{item.stats.defense}</Text>
                  )}
                  {item.stats.healing > 0 && (
                    <Text style={styles.statBadge}>❤️ +{item.stats.healing}</Text>
                  )}
                  {item.stats.bonusStat && (
                    <Text style={styles.statBadge}>
                      ✨ {item.stats.bonusStat} +{item.stats.bonusValue}
                    </Text>
                  )}
                </View>
              )}

              {item.equipped && (
                <View style={styles.equippedBadge}>
                  <Text style={styles.equippedText}>✓ ÉQUIPÉ</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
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
    borderBottomWidth: 2,
    borderBottomColor: '#2ecc71',
  },
  headerText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ecf0f1',
  },
  filterContainer: {
    backgroundColor: '#16213e',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#2c3e50',
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    marginHorizontal: 5,
    borderRadius: 20,
    backgroundColor: '#2c3e50',
  },
  filterButtonActive: {
    backgroundColor: '#3498db',
  },
  filterText: {
    color: '#bdc3c7',
    fontSize: 14,
    textTransform: 'capitalize',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  itemsContainer: {
    flex: 1,
    padding: 15,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#7f8c8d',
    fontSize: 16,
  },
  itemCard: {
    backgroundColor: '#16213e',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  itemCardEquipped: {
    backgroundColor: '#1e3a5f',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  itemIcon: {
    fontSize: 30,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ecf0f1',
    marginBottom: 2,
  },
  itemRarity: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  quantityBadge: {
    backgroundColor: '#2c3e50',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quantityText: {
    color: '#ecf0f1',
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemDescription: {
    fontSize: 14,
    color: '#bdc3c7',
    marginBottom: 8,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  statBadge: {
    backgroundColor: '#2c3e50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    fontSize: 12,
    color: '#3498db',
    fontWeight: 'bold',
  },
  equippedBadge: {
    backgroundColor: '#2ecc71',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  equippedText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
