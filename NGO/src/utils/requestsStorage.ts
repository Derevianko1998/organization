import { initialRequests, type SupportRequest } from '../data/initialRequests';

const LS_ITEMS_KEY = 'ngo_support_requests';
const LS_MIGRATED_KEY = 'ngo_support_requests_migrated';
const LS_FILTERS_KEY = 'ngo_support_filters';

const DB_NAME = 'NgoSupportDB';
const DB_VERSION = 1;
const STORE_NAME = 'requests';

export interface SavedFilters {
  category: string;
  onlyOpen: boolean;
}

// Синхронне збереження списку запитів у localStorage
export function saveToLocalStorage(items: SupportRequest[]): void {
  try {
    localStorage.setItem(LS_ITEMS_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Не вдалося зберегти дані в localStorage:', error);
  }
}

// Зчитування списку з localStorage з перевіркою на пошкоджений JSON
export function loadFromLocalStorage(): SupportRequest[] {
  try {
    const raw = localStorage.getItem(LS_ITEMS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SupportRequest[]) : [];
  } catch (error) {
    console.error('Пошкоджені дані в localStorage:', error);
    return [];
  }
}

export function saveFiltersToLocalStorage(filters: SavedFilters): void {
  try {
    localStorage.setItem(LS_FILTERS_KEY, JSON.stringify(filters));
  } catch (error) {
    console.error('Помилка збереження фільтрів у localStorage:', error);
  }
}

export function loadFiltersFromLocalStorage(): SavedFilters {
  try {
    const raw = localStorage.getItem(LS_FILTERS_KEY);
    if (!raw) return { category: 'all', onlyOpen: false };
    const parsed = JSON.parse(raw) as Partial<SavedFilters>;
    return {
      category: typeof parsed.category === 'string' ? parsed.category : 'all',
      onlyOpen: Boolean(parsed.onlyOpen),
    };
  } catch {
    return { category: 'all', onlyOpen: false };
  }
}

// Відкриття бази IndexedDB та створення сховища об'єктів при першому запуску
export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB не підтримується у цьому браузері'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Не вдалося відкрити IndexedDB'));
  });
}

// Додавання нового запису в IndexedDB через транзакцію readwrite
export async function addItem(item: SupportRequest): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

// Оновлення наявного запису за тим самим keyPath (id)
export async function updateItem(item: SupportRequest): Promise<void> {
  return addItem(item);
}

// Отримання всіх збережених записів з IndexedDB
export async function getAllItems(): Promise<SupportRequest[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      const items = (request.result as SupportRequest[]).sort((a, b) => b.id - a.id);
      db.close();
      resolve(items);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

// Видалення запису за id з IndexedDB
export async function deleteItem(id: number): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

// Ініціалізація сховища та одноразова міграція даних з localStorage в IndexedDB
export async function initRequestsStorage(): Promise<{
  items: SupportRequest[];
  usingFallback: boolean;
  migratedCount: number;
}> {
  try {
    const existingInDb = await getAllItems();
    const alreadyMigrated = localStorage.getItem(LS_MIGRATED_KEY) === 'true';

    if (existingInDb.length === 0 && !alreadyMigrated) {
      let sourceItems = loadFromLocalStorage();

      // Якщо в localStorage ще не було записів, записуємо стартовий набір перед міграцією
      if (sourceItems.length === 0) {
        sourceItems = initialRequests.map((item) => ({ ...item }));
        saveToLocalStorage(sourceItems);
      }

      for (const item of sourceItems) {
        await addItem(item);
      }

      localStorage.setItem(LS_MIGRATED_KEY, 'true');
      const migratedItems = await getAllItems();
      return { items: migratedItems, usingFallback: false, migratedCount: sourceItems.length };
    }

    return { items: existingInDb, usingFallback: false, migratedCount: 0 };
  } catch (error) {
    console.error('Помилка доступу до IndexedDB, перехід на localStorage:', error);
    let fallbackItems = loadFromLocalStorage();
    if (fallbackItems.length === 0) {
      fallbackItems = initialRequests.map((item) => ({ ...item }));
      saveToLocalStorage(fallbackItems);
    }
    return { items: fallbackItems, usingFallback: true, migratedCount: 0 };
  }
}
