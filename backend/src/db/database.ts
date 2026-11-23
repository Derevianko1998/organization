import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export async function setupDatabase() {
  const db = await open({
    filename: process.env.DB_PATH || './database.sqlite',
    driver: sqlite3.Database
  });

  // Таблиця для новин
  await db.exec(`
    CREATE TABLE IF NOT EXISTS news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      summary TEXT NOT NULL,
      image TEXT,
      full_text TEXT NOT NULL
    )
  `);

  // Таблиця для подій (Календар)
  await db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_date TEXT NOT NULL,
      description TEXT NOT NULL,
      tag TEXT NOT NULL
    )
  `);

  // ТАБЛИЦЯ: Напрямки роботи (Guide). "title" зберігає назву організації/партнера,
  // "photo" — посилання на фото/логотип, "date" — дату додавання запису.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS guide_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      photo TEXT,
      date TEXT
    )
  `);

  // Міграція для баз, створених до появи полів photo/date
  const guideColumns = await db.all(`PRAGMA table_info(guide_items)`);
  const guideColumnNames = guideColumns.map((col: any) => col.name);
  if (!guideColumnNames.includes('photo')) {
    await db.exec(`ALTER TABLE guide_items ADD COLUMN photo TEXT`);
  }
  if (!guideColumnNames.includes('date')) {
    await db.exec(`ALTER TABLE guide_items ADD COLUMN date TEXT`);
  }

  console.log('✅ База даних SQLite успішно ініціалізована (Новини + Календар + Напрямки роботи).');
  return db;
}