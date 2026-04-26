import { ImageBackground } from 'react-native';
import React, { useCallback, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { AppItem, formatDate, loadItems, saveItems } from '../../lib/storage';

export default function HomeScreen() {
  const [items, setItems] = useState<AppItem[]>([]);

  async function refreshItems() {
    const loaded = await loadItems();
    setItems(loaded);
  }

  useFocusEffect(
    useCallback(() => {
      refreshItems();
    }, [])
  );

  async function toggleStar(id: string) {
    const updated = items.map((item) =>
      item.id === id ? { ...item, isStarred: !item.isStarred } : item
    );
    setItems(updated);
    await saveItems(updated);
  }

  async function deleteItem(id: string) {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    await saveItems(updated);
  }

  const starredItems = items.filter((item) => item.isStarred);

  const now = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(now.getDate() + 7);

  const happeningThisWeek = items.filter((item) => {
    if (item.category !== 'event' || !item.eventDate) return false;
    const event = new Date(item.eventDate);
    return event >= now && event <= nextWeek;
  });

  function renderItem(item: AppItem) {
    return (
      <View key={item.id} style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.title}>
            {item.isStarred ? '⭐ ' : ''}
            {item.title}
          </Text>

          <Pressable onPress={() => toggleStar(item.id)}>
            <Text style={styles.star}>{item.isStarred ? 'Unstar' : 'Star'}</Text>
          </Pressable>
        </View>

        {!!item.recommendedBy && (
          <Text style={styles.meta}>Recommended by {item.recommendedBy}</Text>
        )}

        {item.eventDate && (
          <Text style={styles.meta}>📅 {formatDate(item.eventDate)}</Text>
        )}

        <Pressable onPress={() => deleteItem(item.id)}>
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
    );
  }

 return (
  <ImageBackground
    source={require('../../assets/bg.jpg')}
    style={{ flex: 1 }}
    resizeMode="cover"
  >
    <View style={styles.overlay}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <Text style={styles.header}>Dashboard</Text>
          <Text style={styles.subheader}>Stay on top of everything</Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push('/add')}
        >
          <Text style={styles.addText}>+ Add Item</Text>
        </Pressable>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⭐ Starred</Text>
          {starredItems.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.empty}>No starred items yet</Text>
            </View>
          ) : (
            starredItems.map(renderItem)
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 This Week</Text>
          {happeningThisWeek.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.empty}>Nothing coming up</Text>
            </View>
          ) : (
            happeningThisWeek.map(renderItem)
          )}
        </View>
      </ScrollView>
        </View>
  </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: {
  flex: 1,
  backgroundColor: 'rgba(7, 3, 13, 0.85)',
},
  container: {
    flex: 1,
    backgroundColor: '#07030d',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  hero: {
    marginTop: 10,
    marginBottom: 22,
  },

  header: {
    fontSize: 34,
    fontWeight: '800',
    color: '#ff5fd2',
    letterSpacing: 0.3,
  },

  subheader: {
    color: '#c4a7ff',
    marginTop: 6,
    fontSize: 15,
  },

  addButton: {
    backgroundColor: '#ff4fd8',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 18,
    alignItems: 'center',
    marginBottom: 26,
    borderWidth: 1,
    borderColor: '#ff9be8',
    shadowColor: '#ff4fd8',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  addText: {
    color: '#140312',
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  section: {
    marginBottom: 28,
  },

  sectionTitle: {
    color: '#f472ff',
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.2,
  },

  card: {
    backgroundColor: '#14071f',
    padding: 15,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#5b216f',
    shadowColor: '#a855f7',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },

  emptyCard: {
    backgroundColor: '#100617',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#372046',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  title: {
    color: '#fff7ff',
    fontWeight: '700',
    fontSize: 16,
    flex: 1,
  },

  star: {
    color: '#ff79e5',
    fontWeight: '700',
  },

  meta: {
    color: '#cbb4ff',
    marginTop: 6,
    fontSize: 13.5,
    lineHeight: 18,
  },

  delete: {
    color: '#fb7185',
    marginTop: 10,
    fontWeight: '600',
  },

  empty: {
    color: '#9f8ac2',
    fontSize: 14,
  },
});