import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Food } from '../../types/food';
import { getFoods } from '../../services/foodService';
import { getFavorites, addFavorite, removeFavorite } from '../../utils/storage';
import { FoodItem } from '../../components/FoodItem';

export default function GourmetScreen() {
  const router = useRouter();
  const [foods, setFoods] = useState<Food[]>([]);
  const [favorites, setFavorites] = useState<Food[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadGourmetData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await getFoods();
      // Filter 3 conditions: isVegetarian === true & rating >= 4 & calories > 800
      const filtered = data.filter(
        (item) => item.isVegetarian === true && item.rating >= 4 && item.calories > 800
      );

      // Automated sorting function: Ascending order by nation (A-Z)
      const sorted = filtered.sort((a, b) => a.nation.localeCompare(b.nation));
      setFoods(sorted);
    } catch (error: any) {
      setErrorMessage(error?.message || 'Error loading gourmet foods.');
    } finally {
      setLoading(false);
    }
  };

  const loadFavs = async () => {
    const favs = await getFavorites();
    setFavorites(favs);
  };

  useFocusEffect(
    useCallback(() => {
      loadGourmetData();
      loadFavs();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadGourmetData();
    await loadFavs();
    setRefreshing(false);
  };

  const handleToggleFavorite = async (item: Food) => {
    const isFav = favorites.some((f) => f.id === item.id);

    if (isFav) {
      // Alert confirmation to remove from favorite
      Alert.alert(
        'Remove Favorite',
        `Are you sure you want to remove "${item.foodName}" from your favorites?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: async () => {
              await removeFavorite(item.id);
              await loadFavs();
            },
          },
        ]
      );
    } else {
      // Alert confirmation to add to favorite
      Alert.alert(
        'Add to Favorite',
        `Do you want to add "${item.foodName}" to your favorite list?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Add',
            onPress: async () => {
              await addFavorite(item);
              await loadFavs();
            },
          },
        ]
      );
    }
  };

  const handleNavigateDetail = (item: Food) => {
    router.push({
      pathname: '/detail',
      params: { food: JSON.stringify(item) },
    });
  };

  return (
    <View style={styles.container}>
      {/* Banner info */}
      <View style={styles.banner}>
        <Ionicons name="sparkles" size={20} color="#f57c00" />
        <Text style={styles.bannerText}>
          Gourmet Selection: Vegetarian • Rating ≥ 4★ • Calories {'>'} 800 (Sorted A-Z Nation)
        </Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.loadingText}>Filtering Gourmet dishes...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorTitle}>Error Loading Data</Text>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadGourmetData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={foods}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1976d2']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="filter-outline" size={56} color="#bdbdbd" />
              <Text style={styles.emptyTitle}>No Gourmet Dishes Found</Text>
              <Text style={styles.emptySubText}>
                No vegetarian dishes meet the criteria (rating ≥ 4 stars & calories {'>'} 800).
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isFav = favorites.some((f) => f.id === item.id);
            return (
              <FoodItem
                food={item}
                isFav={isFav}
                onPress={() => handleNavigateDetail(item)}
                onToggleFavorite={() => handleToggleFavorite(item)}
              />
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ffe0b2',
    gap: 8,
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e65100',
    flex: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#616161',
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#c62828',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#616161',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#1976d2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#616161',
    marginTop: 12,
    marginBottom: 6,
  },
  emptySubText: {
    fontSize: 13,
    color: '#9e9e9e',
    textAlign: 'center',
  },
});
