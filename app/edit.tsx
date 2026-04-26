import React, { useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Notifications from 'expo-notifications';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { AppItem, Category, loadItems, saveItems } from '../lib/storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const categories: Category[] = [
  'other',
  'todo',
  'note',
  'movie',
  'show',
  'game',
  'music',
  'youtube',
  'event',
];

type ActivePicker =
  | 'eventDate'
  | 'eventTime'
  | 'reminderDate'
  | 'reminderTime'
  | null;

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('other');
  const [recommendedBy, setRecommendedBy] = useState('');
  const [isStarred, setIsStarred] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [eventDate, setEventDate] = useState<Date | null>(null);
  const [reminderDate, setReminderDate] = useState<Date | null>(null);

  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const [loadedItem, setLoadedItem] = useState<AppItem | null>(null);

  useEffect(() => {
    loadItem();
  }, [id]);

  async function loadItem() {
    const items = await loadItems();
    const item = items.find((entry) => entry.id === id);

    if (!item) {
      Alert.alert('Not found', 'Could not find that item.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
      return;
    }

    setLoadedItem(item);
    setTitle(item.title);
    setCategory(item.category);
    setRecommendedBy(item.recommendedBy || '');
    setIsStarred(!!item.isStarred);
    setIsCompleted(!!item.isCompleted);
    setEventDate(item.eventDate ? new Date(item.eventDate) : null);
    setReminderDate(item.reminderDate ? new Date(item.reminderDate) : null);
  }

  async function requestPermission() {
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Notifications off', 'Please allow notifications.');
      return false;
    }
    return true;
  }

  async function saveEditedItem() {
    if (!loadedItem) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    let savedEventDate: string | null = null;
    let savedReminderDate: string | null = null;

    if (category === 'event') {
      if (!eventDate || !reminderDate) {
        Alert.alert('Missing info', 'Please pick event and reminder times.');
        return;
      }

      if (reminderDate.getTime() >= eventDate.getTime()) {
        Alert.alert('Invalid reminder', 'Reminder must be before event.');
        return;
      }

      const reminderIsInFuture = reminderDate.getTime() > Date.now();

      if (reminderIsInFuture) {
        const granted = await requestPermission();
        if (!granted) return;

        const secondsUntilReminder = Math.max(
          1,
          Math.floor((reminderDate.getTime() - Date.now()) / 1000)
        );

        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Upcoming Event',
            body: cleanTitle,
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
            seconds: secondsUntilReminder,
          },
        });
      }

      savedEventDate = eventDate.toISOString();
      savedReminderDate = reminderDate.toISOString();
    }

    const updatedItem: AppItem = {
      ...loadedItem,
      title: cleanTitle,
      category,
      recommendedBy: recommendedBy.trim(),
      isStarred,
      isCompleted,
      eventDate: savedEventDate,
      reminderDate: savedReminderDate,
    };

    const items = await loadItems();
    const updatedItems = items.map((item) =>
      item.id === loadedItem.id ? updatedItem : item
    );

    await saveItems(updatedItems);

    router.replace('/(tabs)/explore');
  }

  function getDateDisplay(date: Date | null) {
    return date ? date.toLocaleDateString() : 'Not selected';
  }

  function getTimeDisplay(date: Date | null) {
    return date
      ? date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      : 'Not selected';
  }

  function openPicker(picker: ActivePicker) {
    setActivePicker(picker);
  }

  function handleConfirm(selectedDate: Date) {
    if (activePicker === 'eventDate') {
      const current = eventDate || new Date();
      const updated = new Date(selectedDate);
      updated.setHours(current.getHours(), current.getMinutes(), 0, 0);
      setEventDate(updated);
    }

    if (activePicker === 'eventTime') {
      const current = eventDate || new Date();
      const updated = new Date(current);
      updated.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
      setEventDate(updated);
    }

    if (activePicker === 'reminderDate') {
      const current = reminderDate || new Date();
      const updated = new Date(selectedDate);
      updated.setHours(current.getHours(), current.getMinutes(), 0, 0);
      setReminderDate(updated);
    }

    if (activePicker === 'reminderTime') {
      const current = reminderDate || new Date();
      const updated = new Date(current);
      updated.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
      setReminderDate(updated);
    }

    setActivePicker(null);
  }

  function getPickerMode() {
    if (activePicker === 'eventDate' || activePicker === 'reminderDate') {
      return 'date';
    }
    if (activePicker === 'eventTime' || activePicker === 'reminderTime') {
      return 'time';
    }
    return 'date';
  }

  function getPickerValue() {
    if (activePicker === 'eventDate' || activePicker === 'eventTime') {
      return eventDate || new Date();
    }
    if (activePicker === 'reminderDate' || activePicker === 'reminderTime') {
      return reminderDate || new Date();
    }
    return new Date();
  }

  if (!loadedItem) {
    return (
      <ImageBackground
        source={require('../assets/bg.jpg')}
        style={{ flex: 1 }}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <SafeAreaView style={styles.container}>
            <View style={styles.loadingWrap}>
              <Text style={styles.header}>Loading…</Text>
            </View>
          </SafeAreaView>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require('../assets/bg.jpg')}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.hero}>
              <Text style={styles.header}>Edit Item</Text>
              <Text style={styles.subheader}>Update details and save changes</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Details</Text>

              <TextInput
                style={styles.input}
                placeholder="What do you want to remember?"
                placeholderTextColor="#8b7aa8"
                value={title}
                onChangeText={setTitle}
              />

              <TextInput
                style={styles.input}
                placeholder="Recommended by (optional)"
                placeholderTextColor="#8b7aa8"
                value={recommendedBy}
                onChangeText={setRecommendedBy}
              />

              <Pressable
                style={[styles.starToggle, isStarred && styles.starActive]}
                onPress={() => setIsStarred((s) => !s)}
              >
                <Text style={styles.starText}>
                  {isStarred ? '⭐ Starred' : '☆ Mark as important'}
                </Text>
              </Pressable>

              {category === 'todo' && (
                <Pressable
                  style={[styles.starToggle, isCompleted && styles.completeActive]}
                  onPress={() => setIsCompleted((s) => !s)}
                >
                  <Text style={styles.starText}>
                    {isCompleted ? '✓ Completed' : '○ Mark complete'}
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Category</Text>

              <View style={styles.categoryRow}>
                {categories.map((option) => {
                  const selected = option === category;
                  return (
                    <Pressable
                      key={option}
                      style={[styles.categoryBtn, selected && styles.categorySelected]}
                      onPress={() => setCategory(option)}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          selected && styles.categoryTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {category === 'event' && (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Event</Text>

                <Pressable style={styles.button} onPress={() => openPicker('eventDate')}>
                  <Text style={styles.buttonText}>Pick Event Date</Text>
                </Pressable>
                <Text style={styles.dateText}>Event date: {getDateDisplay(eventDate)}</Text>

                <Pressable style={styles.button} onPress={() => openPicker('eventTime')}>
                  <Text style={styles.buttonText}>Pick Event Time</Text>
                </Pressable>
                <Text style={styles.dateText}>Event time: {getTimeDisplay(eventDate)}</Text>

                <Pressable style={styles.button} onPress={() => openPicker('reminderDate')}>
                  <Text style={styles.buttonText}>Pick Reminder Date</Text>
                </Pressable>
                <Text style={styles.dateText}>
                  Reminder date: {getDateDisplay(reminderDate)}
                </Text>

                <Pressable style={styles.button} onPress={() => openPicker('reminderTime')}>
                  <Text style={styles.buttonText}>Pick Reminder Time</Text>
                </Pressable>
                <Text style={styles.dateText}>
                  Reminder time: {getTimeDisplay(reminderDate)}
                </Text>
              </View>
            )}

            <Pressable style={styles.addButton} onPress={saveEditedItem}>
              <Text style={styles.addText}>Save Changes</Text>
            </Pressable>
          </ScrollView>

          <DateTimePickerModal
            isVisible={activePicker !== null}
            mode={getPickerMode()}
            date={getPickerValue()}
            onConfirm={handleConfirm}
            onCancel={() => setActivePicker(null)}
          />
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
    paddingBottom: 50,
  },
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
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
  card: {
    backgroundColor: 'rgba(20, 7, 31, 0.88)',
    padding: 16,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#5b216f',
    shadowColor: '#a855f7',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  sectionTitle: {
    color: '#f472ff',
    fontWeight: '700',
    marginBottom: 12,
    fontSize: 16,
    letterSpacing: 0.2,
  },
  input: {
    backgroundColor: 'rgba(27, 13, 40, 0.92)',
    color: '#fff7ff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#44205d',
  },
  starToggle: {
    backgroundColor: 'rgba(30, 18, 48, 0.92)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#44205d',
    marginBottom: 10,
  },
  starActive: {
    backgroundColor: '#7a215f',
    borderColor: '#ff89df',
  },
  completeActive: {
    backgroundColor: '#14532d',
    borderColor: '#86efac',
  },
  starText: {
    color: '#fff7ff',
    fontWeight: '600',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryBtn: {
    backgroundColor: 'rgba(30, 18, 48, 0.92)',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#44205d',
  },
  categorySelected: {
    backgroundColor: '#ff4fd8',
    borderColor: '#ff9be8',
  },
  categoryText: {
    color: '#d8c6ff',
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  categoryTextSelected: {
    color: '#140312',
  },
  button: {
    backgroundColor: 'rgba(42, 19, 64, 0.95)',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6c2f8e',
  },
  buttonText: {
    color: '#ffd5fb',
    fontWeight: '700',
  },
  dateText: {
    color: '#cbb4ff',
    marginBottom: 10,
    fontSize: 13.5,
  },
  addButton: {
    backgroundColor: '#ff4fd8',
    padding: 16,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 8,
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
    fontSize: 16,
    letterSpacing: 0.3,
  },
});