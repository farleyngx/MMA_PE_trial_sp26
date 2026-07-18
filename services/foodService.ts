import { Food } from '../types/food';

export const getFoods = async (): Promise<Food[]> => {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error('EXPO_PUBLIC_API_URL environment variable is missing in .env');
  }

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) {
      throw new Error(`API fetch failed with HTTP status ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error: any) {
    // Strictly throw error directly instead of using fallback data
    throw new Error(`FoodService Error: ${error?.message || 'Failed to fetch food data'}`);
  }
};
