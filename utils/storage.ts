import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Food } from '../types/food';

const FAVORITES_KEY = '@food_favorites_list';

// Memory fallback store for edge cases where native module is null
const memoryStore = new Map<string, string>();

const getItemSafe = async (key: string): Promise<string | null> => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(key);
  }
  try {
    return await AsyncStorage.getItem(key);
  } catch (e) {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return memoryStore.get(key) || null;
  }
};

const setItemSafe = async (key: string, value: string): Promise<void> => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(key, value);
    return;
  }
  try {
    await AsyncStorage.setItem(key, value);
  } catch (e) {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    } else {
      memoryStore.set(key, value);
    }
  }
};

const removeItemSafe = async (key: string): Promise<void> => {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(key);
    return;
  }
  try {
    await AsyncStorage.removeItem(key);
  } catch (e) {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    } else {
      memoryStore.delete(key);
    }
  }
};

export const getFavorites = async (): Promise<Food[]> => {
  try {
    const jsonValue = await getItemSafe(FAVORITES_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error reading favorites from storage:', e);
    return [];
  }
};

export const saveFavorites = async (favorites: Food[]): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(favorites);
    await setItemSafe(FAVORITES_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving favorites to storage:', e);
  }
};

export const addFavorite = async (food: Food): Promise<boolean> => {
  const favorites = await getFavorites();
  const exists = favorites.some((item) => item.id === food.id);
  if (!exists) {
    const updated = [...favorites, food];
    await saveFavorites(updated);
    return true;
  }
  return false;
};

export const removeFavorite = async (foodId: string): Promise<void> => {
  const favorites = await getFavorites();
  const updated = favorites.filter((item) => item.id !== foodId);
  await saveFavorites(updated);
};

export const clearFavorites = async (): Promise<void> => {
  try {
    await removeItemSafe(FAVORITES_KEY);
  } catch (e) {
    console.error('Error clearing favorites from storage:', e);
  }
};

export const isFavorite = async (foodId: string): Promise<boolean> => {
  const favorites = await getFavorites();
  return favorites.some((item) => item.id === foodId);
};
