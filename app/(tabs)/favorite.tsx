import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Food } from '../../types/food';
import { getFavorites, removeFavorite, clearFavorites } from '../../utils/storage';
import { FoodItem } from '../../components/FoodItem';

export default function FavoriteScreen() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Food[]>([]);

  const loadFavoritesList = async () => {
    const data = await getFavorites();
    setFavorites(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadFavoritesList();
    }, [])
  );

  const handleRemoveSingle = (food: Food) => {
    Alert.alert(
      'Remove Favorite',
      `Are you sure you want to remove "${food.foodName}" from your favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeFavorite(food.id);
            await loadFavoritesList();
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (favorites.length === 0) return;
    Alert.alert(
      'Clear All Favorites',
      'Are you sure you want to remove all foods from your favorite list?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearFavorites();
            await loadFavoritesList();
          },
        },
      ]
    );
  };

  const handleNavigateDetail = (item: Food) => {
    router.push({
      pathname: '/detail',
      params: { food: JSON.stringify(item) },
    });
  };

  return (
    <View style={styles.container}>
      {/* Header bar with Clear All action */}
      <View style={styles.topHeader}>
        <Text style={styles.countText}>
          Saved Items ({favorites.length})
        </Text>
        {favorites.length > 0 && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleClearAll}
            style={styles.clearAllBtn}
          >
            <Ionicons name="trash-outline" size={16} color="#d32f2f" />
            <Text style={styles.clearAllText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="heart-dislike-outline" size={64} color="#bdbdbd" />
            <Text style={styles.emptyTitle}>No Favorite Foods Yet</Text>
            <Text style={styles.emptySubText}>
              Browse the Home screen or Gourmet section to add your favorite dishes!
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <FoodItem
            food={item}
            isFav={true}
            onPress={() => handleNavigateDetail(item)}
            onToggleFavorite={() => handleRemoveSingle(item)}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  countText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#333333',
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#ffebee',
    gap: 4,
  },
  clearAllText: {
    color: '#d32f2f',
    fontSize: 13,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#616161',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9e9e9e',
    textAlign: 'center',
    lineHeight: 20,
  },
});
