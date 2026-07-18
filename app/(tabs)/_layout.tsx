import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#1976d2',
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: 120,
          paddingBottom: 8,
          paddingTop: 6,
        },
        headerStyle: {
          backgroundColor: '#1976d2',
        },
        headerTintColor: '#ffffff',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'Food Menu',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="restaurant" size={size || 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorite"
        options={{
          title: 'Favorite',
          headerTitle: 'Favorite Foods',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart" size={size || 24} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="gourmet"
        options={{
          title: 'Gourmet',
          headerTitle: 'Gourmet Dishes',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="ribbon" size={size || 24} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
