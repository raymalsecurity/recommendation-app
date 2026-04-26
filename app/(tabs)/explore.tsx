import React, { useCallback, useMemo, useState } from 'react';
import {
  ImageBackground,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { AppItem, formatDate, loadItems, saveItems } from '../../lib/storage';

export default function LibraryScreen() {
  const [items, setItems] = useState<AppItem[]>([]);
  const [search, setSearch] = useState('');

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

  async function toggleComplete(id: string) {
    const updated = items.map((item) =>
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    );
    setItems(updated);
    await saveItems(updated);
  }

  async function deleteItem(id: string) {
    const updated = items.filter((item) => item.id !== id);
    setItems(updated);
    await saveItems(updated);
  }

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;

    return items.filter((item) => {
      const haystack = [item.title, item.category, item.recommendedBy]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [items, search]);

  const watchlistItems = filteredItems.filter(
    (item) => item.category === 'movie' || item.category === 'show'
  );
  const gameItems = filteredItems.filter((item) => item.category === 'game');
  const musicItems = filteredItems.filter((item) => item.category === 'music');
  const youtubeItems = filteredItems.filter((item) => item.category === 'youtube');
  const noteTodoItems = filteredItems.filter(
    (item) => item.category === 'note' || item.category === 'todo'
  );
  const otherItems = filteredItems.filter((item) => item.category === 'other');

  function renderItemCard(item: AppItem) {
    const isTodo = item.category === 'todo';

    return (
      <View
        key={item.id}
        style={[styles.card, item.isCompleted && styles.completedCard]}
      >
        <View style={styles.row}>
          <Text style={[styles.title, item.isCompleted && styles.completedTitle]}>
            {item.isStarred ? '⭐ ' : ''}
            {item.title}
          </Text>

          <Pressable onPress={() => toggleStar(item.id)}>
            <Text style={styles.star}>{item.isStarred ? 'Unstar' : 'Star'}</Text>
          </Pressable>
        </View>

        <Text style={styles.meta}>Category: {item.category}</Text>

        {!!item.recommendedBy && (
          <Text style={styles.meta}>Recommended by {item.recommendedBy}</Text>
        )}

        {item.eventDate && (
          <Text style={styles.meta}>📅 {formatDate(item.eventDate)}</Text>
        )}

        {item.reminderDate && (
          <Text style={styles.meta}>⏰ {formatDate(item.reminderDate)}</Text>
        )}

        <View style={styles.actionRow}>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/edit', params: { id: item.id } })
            }
          >
            <Text style={styles.edit}>Edit</Text>
          </Pressable>

          {isTodo && (
            <Pressable onPress={() => toggleComplete(item.id)}>
              <Text style={styles.complete}>
                {item.isCompleted ? 'Mark Active' : 'Mark Complete'}
              </Text>
            </Pressable>
          )}

          <Pressable onPress={() => deleteItem(item.id)}>
            <Text style={styles.delete}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  function renderSection(title: string, data: AppItem[], emptyText: string) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {data.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.empty}>{emptyText}</Text>
          </View>
        ) : (
          data.map(renderItemCard)
        )}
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
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.hero}>
              <Text style={styles.header}>Library</Text>
              <Text style={styles.subheader}>Browse everything by type</Text>
            </View>

            <TextInput
              style={styles.search}
              placeholder="Search titles, categories, or names"
              placeholderTextColor="#8b7aa8"
              value={search}
              onChangeText={setSearch}
            />

            {renderSection('🎬 Watchlist', watchlistItems, 'No movies or shows yet')}
            {renderSection('🎮 Games', gameItems, 'No games yet')}
            {renderSection('🎵 Music', musicItems, 'No songs or albums yet')}
            {renderSection('📺 YouTube', youtubeItems, 'No YouTube items yet')}
            {renderSection('📝 Notes & Todos', noteTodoItems, 'No notes or todos yet')}
            {renderSection('📦 Other', otherItems, 'No other items yet')}
          </ScrollView>
        </SafeAreaView>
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
  search: {
    backgroundColor: 'rgba(27, 13, 40, 0.92)',
    color: '#fff7ff',
    padding: 12,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#44205d',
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
    backgroundColor: 'rgba(20, 7, 31, 0.88)',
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
  completedCard: {
    opacity: 0.72,
    borderColor: '#6b7280',
  },
  emptyCard: {
    backgroundColor: 'rgba(16, 6, 23, 0.88)',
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
  completedTitle: {
    textDecorationLine: 'line-through',
    color: '#cbb4ff',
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
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 12,
  },
  edit: {
    color: '#67e8f9',
    fontWeight: '600',
  },
  complete: {
    color: '#86efac',
    fontWeight: '600',
  },
  delete: {
    color: '#fb7185',
    fontWeight: '600',
  },
  empty: {
    color: '#9f8ac2',
    fontSize: 14,
  },
});