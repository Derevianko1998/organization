import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { setupDatabase } from './db/database';
import { setupBot } from './bot/telegram';

const app = express();
const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'https://plechepobratyma.com.ua';
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads');

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

// РОЗДАЧА ЗОБРАЖЕНЬ: Дозволяє фронтенду отримувати файли з папки uploads
app.use('/uploads', express.static(UPLOADS_DIR));

async function startServer() {
  const db = await setupDatabase();
  setupBot(db); 

// Маршрут: Всі новини (з підтримкою пагінації)
  app.get('/api/news', async (req, res) => {
    try {
      // Отримуємо параметри з URL (за замовчуванням сторінка 1, ліміт 100)
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = (page - 1) * limit;

      // Отримуємо частину новин
      const news = await db.all('SELECT * FROM news ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
      
      // Рахуємо загальну кількість новин в базі
      const totalRes = await db.get('SELECT COUNT(*) as count FROM news');

      // Відправляємо об'єкт з новинами та їх загальною кількістю
      res.json({
        items: news,
        total: totalRes.count
      });
    } catch (error) {
      res.status(500).json({ error: 'Помилка при отриманні новин' });
    }
  });

  // Маршрут: Одна новина
  app.get('/api/news/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const newsItem = await db.get('SELECT * FROM news WHERE id = ?', [id]);
      
      if (!newsItem) {
        res.status(404).json({ error: 'Новину не знайдено' });
        return;
      }
      res.json(newsItem);
    } catch (error) {
      res.status(500).json({ error: 'Помилка при отриманні новини' });
    }
  });

  // МАРШРУТ: Всі події для календаря
  app.get('/api/events', async (req, res) => {
    try {
      const events = await db.all('SELECT * FROM events ORDER BY event_date ASC');
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: 'Помилка при отриманні подій' });
    }
  });

  // Отримання записів для сторінки "Напрямки роботи" (з фільтрацією та пагінацією)
  app.get('/api/guide', async (req, res) => {
    try {
      const category = req.query.category as string;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = (page - 1) * limit;

      let items;
      let totalRes;

      if (category) {
        items = await db.all('SELECT * FROM guide_items WHERE category = ? ORDER BY id DESC LIMIT ? OFFSET ?', [category, limit, offset]);
        totalRes = await db.get('SELECT COUNT(*) as count FROM guide_items WHERE category = ?', [category]);
      } else {
        items = await db.all('SELECT * FROM guide_items ORDER BY id DESC LIMIT ? OFFSET ?', [limit, offset]);
        totalRes = await db.get('SELECT COUNT(*) as count FROM guide_items');
      }

      res.json({
        items: items,
        total: totalRes.count
      });
    } catch (error) {
      console.error('Помилка отримання пам\'ятки:', error);
      res.status(500).json({ error: 'Помилка сервера' });
    }
  });

  // Маршрут: Один запис з "Напрямків роботи"
  app.get('/api/guide/:id', async (req, res) => {
    try {
      const id = req.params.id;
      const guideItem = await db.get('SELECT * FROM guide_items WHERE id = ?', [id]);

      if (!guideItem) {
        res.status(404).json({ error: 'Запис не знайдено' });
        return;
      }
      res.json(guideItem);
    } catch (error) {
      res.status(500).json({ error: 'Помилка при отриманні запису' });
    }
  });

  app.listen(PORT, () => {
    console.log(`🚀 Сервер запущено на http://localhost:${PORT}`);
  });
}

startServer();