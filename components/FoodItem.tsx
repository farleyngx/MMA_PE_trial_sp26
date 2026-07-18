import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Food } from '../types/food';

interface FoodItemProps {
  food: Food;
  isFav?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

export const getCaloriesColor = (calories: number): { color: string; label: string; bgColor: string } => {
  if (calories >= 700 && calories <= 900) {
    return { color: '#1b5e20', label: 'Healthy', bgColor: '#e8f5e9' };
  } else if (calories >= 901 && calories <= 1300) {
    return { color: '#e65100', label: 'Mild Warning', bgColor: '#fff3e0' };
  } else if (calories > 1300) {
    return { color: '#c62828', label: 'Strong Warning', bgColor: '#ffebee' };
  } else {
    return { color: '#2e7d32', label: 'Low Calorie', bgColor: '#f1f8e9' };
  }
};

export const renderStars = (rating: number): string => {
  const rounded = Math.round(rating);
  return '★'.repeat(Math.max(1, Math.min(5, rounded)));
};

export const FoodItem: React.FC<FoodItemProps> = ({
  food,
  isFav = false,
  onPress,
  onToggleFavorite,
}) => {
  const caloriesInfo = getCaloriesColor(food.calories);
  const starsString = renderStars(food.rating);

  return (
    <View style={styles.cardContainer}>
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.imageContainer}>
        <Image source={{ uri: food.imageUrl }} style={styles.image} resizeMode="cover" />
        {food.isVegetarian && (
          <View style={styles.vegetarianBadge}>
            <Ionicons name="leaf" size={14} color="#ffffff" />
            <Text style={styles.vegetarianText}>Vegetarian</Text>
          </View>
        )}
        <View style={styles.nationBadge}>
          <Text style={styles.nationText}>{food.nation}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={styles.titleContainer}>
            <Text style={styles.foodName} numberOfLines={1}>
              {food.foodName}
            </Text>
          </TouchableOpacity>

          {onToggleFavorite && (
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={onToggleFavorite}
              style={styles.favoriteButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons
                name={isFav ? 'heart' : 'heart-outline'}
                size={24}
                color={isFav ? '#e53935' : '#757575'}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.ratingRow}>
          <Text style={styles.starsText}>{starsString}</Text>
          <Text style={styles.ratingValue}>({food.rating}/5)</Text>
        </View>

        <View style={styles.footerRow}>
          <View style={[styles.caloriesTag, { backgroundColor: caloriesInfo.bgColor }]}>
            <Ionicons name="flame" size={14} color={caloriesInfo.color} />
            <Text style={[styles.caloriesText, { color: caloriesInfo.color }]}>
              {food.calories} kcal • {caloriesInfo.label}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  imageContainer: {
    width: '100%',
    height: 180,
    position: 'relative',
    backgroundColor: '#e0e0e0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  vegetarianBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#2e7d32',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 3,
  },
  vegetarianText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  nationBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  nationText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  contentContainer: {
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  foodName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
  },
  favoriteButton: {
    padding: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 8,
  },
  starsText: {
    fontSize: 16,
    color: '#ffb300',
    letterSpacing: 2,
  },
  ratingValue: {
    fontSize: 12,
    color: '#757575',
    marginLeft: 6,
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  caloriesTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
  },
  caloriesText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
