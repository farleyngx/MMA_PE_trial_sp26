import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { FoodItem } from '../../components/FoodItem';
import { getFoods } from '../../services/foodService';
import { Food } from '../../types/food';
import { addFavorite, getFavorites } from '../../utils/storage';

export default function HomeScreen() {
  const router = useRouter();
  const [foods, setFoods] = useState<Food[]>([]);
  const [favorites, setFavorites] = useState<Food[]>([]);
  const [selectedNation, setSelectedNation] = useState<string>('All');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await getFoods();
      // Descending order by calories
      const sorted = [...data].sort((a, b) => b.calories - a.calories);
      setFoods(sorted);
    } catch (error: any) {
      setErrorMessage(error?.message || 'Error loading foods list.');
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
      loadData();
      loadFavs();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await loadFavs();
    setRefreshing(false);
  };

  // Extract unique nations for filter chips
  const nations = useMemo(() => {
    const nationSet = new Set<string>();
    foods.forEach((item) => {
      if (item.nation) nationSet.add(item.nation);
    });
    return ['All', ...Array.from(nationSet).sort()];
  }, [foods]);

  // Filter foods by selected nation
  const filteredFoods = useMemo(() => {
    if (selectedNation === 'All') return foods;
    return foods.filter((item) => item.nation === selectedNation);
  }, [foods, selectedNation]);

  const handleToggleFavorite = async (item: Food) => {
    const isFav = favorites.some((f) => f.id === item.id);
    if (!isFav) {
      await addFavorite(item);
      await loadFavs();
      Alert.alert('Success', `Added "${item.foodName}" to your Favorites!`);
    } else {
      Alert.alert('Notice', `"${item.foodName}" is already in your Favorites.`);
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
      {/* Nation Filter Bar */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>Filter by Nation:</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {nations.map((nation) => {
            const isSelected = selectedNation === nation;
            return (
              <TouchableOpacity
                key={nation}
                activeOpacity={0.7}
                onPress={() => setSelectedNation(nation)}
                style={[styles.chip, isSelected && styles.chipActive]}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {nation}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.loadingText}>Loading delicious foods...</Text>
        </View>
      ) : errorMessage ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorTitle}>Error Loading Data</Text>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadData}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredFoods}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#1976d2']} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No food items found for &quot;{selectedNation}&quot;.</Text>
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
  filterSection: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#616161',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  filterScroll: {
    gap: 8,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  chipActive: {
    backgroundColor: '#1976d2',
    borderColor: '#1976d2',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#424242',
  },
  chipTextActive: {
    color: '#ffffff',
    fontWeight: '700',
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
  },
  emptyText: {
    fontSize: 15,
    color: '#757575',
    textAlign: 'center',
  },
});
