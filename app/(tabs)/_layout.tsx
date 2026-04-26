import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0d0615',
          borderTopColor: '#4b1d63',
          borderTopWidth: 1,
          height: 88,
          paddingTop: 10,
          paddingBottom: 18,
        },
        tabBarActiveTintColor: '#ff5fd2',
        tabBarInactiveTintColor: '#9f8ac2',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Library',
        }}
      />
    </Tabs>
  );
}