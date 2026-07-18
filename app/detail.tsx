import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Food } from '../types/food';
import { isFavorite, addFavorite, removeFavorite } from '../utils/storage';
import { getCaloriesColor, renderStars } from '../components/FoodItem';

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ food?: string }>();

  const [food, setFood] = useState<Food | null>(null);
  const [isFav, setIsFav] = useState<boolean>(false);

  useEffect(() => {
    if (params.food) {
      try {
        const parsedFood: Food = JSON.parse(params.food);
        setFood(parsedFood);
        checkFavStatus(parsedFood.id);
      } catch (e) {
        console.error('Failed to parse food params in DetailScreen:', e);
      }
    }
  }, [params.food]);

  const checkFavStatus = async (id: string) => {
    const status = await isFavorite(id);
    setIsFav(status);
  };

  const handleToggleFavorite = async () => {
    if (!food) return;

    if (isFav) {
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
              setIsFav(false);
            },
          },
        ]
      );
    } else {
      await addFavorite(food);
      setIsFav(true);
      Alert.alert('Success', `Added "${food.foodName}" to your Favorites!`);
    }
  };

  if (!food) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={60} color="#d32f2f" />
        <Text style={styles.errorText}>Food details could not be loaded.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const caloriesInfo = getCaloriesColor(food.calories);
  const starsString = renderStars(food.rating);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      {/* Image Banner */}
      <View style={styles.imageContainer}>
        <Image source={{ uri: food.imageUrl }} style={styles.image} resizeMode="cover" />
        
        {/* Vegetarian Badge */}
        {food.isVegetarian && (
          <View style={styles.vegetarianBadge}>
            <Ionicons name="leaf" size={16} color="#ffffff" />
            <Text style={styles.vegetarianText}>Vegetarian Dish</Text>
          </View>
        )}

        {/* Favorite Floating Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleToggleFavorite}
          style={styles.floatingFavBtn}
        >
          <Ionicons
            name={isFav ? 'heart' : 'heart-outline'}
            size={28}
            color={isFav ? '#e53935' : '#424242'}
          />
        </TouchableOpacity>
      </View>

      {/* Food Main Info */}
      <View style={styles.detailsCard}>
        <Text style={styles.foodName}>{food.foodName}</Text>

        {/* Rating and Nation */}
        <View style={styles.metaRow}>
          <View style={styles.ratingBadge}>
            <Text style={styles.starsText}>{starsString}</Text>
            <Text style={styles.ratingNumber}>({food.rating} / 5 stars)</Text>
          </View>
          <View style={styles.nationBadge}>
            <Ionicons name="location-outline" size={14} color="#616161" />
            <Text style={styles.nationText}>{food.nation}</Text>
          </View>
        </View>

        {/* Calories Range Indicator */}
        <View style={[styles.caloriesBox, { backgroundColor: caloriesInfo.bgColor }]}>
          <Ionicons name="flame" size={24} color={caloriesInfo.color} />
          <View style={styles.caloriesInfoText}>
            <Text style={[styles.caloriesVal, { color: caloriesInfo.color }]}>
              {food.calories} Calories
            </Text>
            <Text style={[styles.caloriesLabel, { color: caloriesInfo.color }]}>
              Status: {caloriesInfo.label} Range
            </Text>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.descriptionText}>
            {food.foodDescription || 'No detailed description available for this food dish.'}
          </Text>
        </View>

        {/* Favorite Toggle Action Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleToggleFavorite}
          style={[styles.actionBtn, isFav ? styles.actionBtnRemove : styles.actionBtnAdd]}
        >
          <Ionicons name={isFav ? 'heart-dislike' : 'heart'} size={20} color="#ffffff" />
          <Text style={styles.actionBtnText}>
            {isFav ? 'Remove from Favorites' : 'Add to Favorites'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
    backgroundColor: '#e0e0e0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  vegetarianBadge: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: '#2e7d32',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  vegetarianText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  floatingFavBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  detailsCard: {
    backgroundColor: '#ffffff',
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  foodName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#212121',
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsText: {
    fontSize: 18,
    color: '#ffb300',
    letterSpacing: 2,
  },
  ratingNumber: {
    fontSize: 13,
    color: '#616161',
    marginLeft: 6,
    fontWeight: '600',
  },
  nationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  nationText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#424242',
  },
  caloriesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 20,
    gap: 12,
  },
  caloriesInfoText: {
    flex: 1,
  },
  caloriesVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  caloriesLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 15,
    color: '#424242',
    lineHeight: 24,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    elevation: 2,
  },
  actionBtnAdd: {
    backgroundColor: '#1976d2',
  },
  actionBtnRemove: {
    backgroundColor: '#d32f2f',
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    marginTop: 12,
    marginBottom: 16,
  },
  backButton: {
    backgroundColor: '#1976d2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});
