import Storage from 'expo-sqlite/kv-store';

export type Category =
  | 'todo'
  | 'note'
  | 'movie'
  | 'show'
  | 'game'
  | 'music'
  | 'youtube'
  | 'event'
  | 'other';

export type AppItem = {
  id: string;
  title: string;
  category: Category;
  recommendedBy: string;
  isStarred: boolean;
  isCompleted?: boolean;
  eventDate: string | null;
  reminderDate: string | null;
};

const STORAGE_KEY = 'organizer_items_v4';

export async function loadItems(): Promise<AppItem[]> {
  const saved = await Storage.getItem(STORAGE_KEY);
  if (!saved) return [];
  return JSON.parse(saved);
}

export async function saveItems(items: AppItem[]) {
  await Storage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function formatDate(value: string | null) {
  if (!value) return 'Not set';
  return new Date(value).toLocaleString();
}