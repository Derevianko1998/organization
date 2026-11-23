import TelegramBot from 'node-telegram-bot-api';
import fs from 'fs';
import path from 'path';

const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(process.cwd(), 'uploads');

// Тимчасові сховища для кнопок
const pendingEvents: Record<number, { date: string, description: string }> = {};
const pendingGuideItems: Record<number, { title: string, description: string, photo: string | null, date: string }> = {};

// Напрямки роботи організації — мають повністю збігатися з назвами
// категорій (label) на фронтенді (NGO/src/pages/Guide/Guide.tsx)
const guideCategories: { key: string, label: string }[] = [
  { key: 'social', label: 'Соціальний супровід' },
  { key: 'legal', label: 'Юридична допомога' },
  { key: 'psychological', label: 'Психологічна допомога' },
  { key: 'career', label: 'Кар\'єрні можливості' },
  { key: 'household', label: 'Побутова допомога' },
  { key: 'missing', label: 'Пошук зниклих безвісти' },
  { key: 'rehab', label: 'Патронаж реабілітаційного центру' },
  { key: 'projects', label: 'Соціальні проекти' },
  { key: 'patriotic', label: 'Патріотичне виховання молоді' },
];

// Обрізає текст до заданої довжини, щоб список у Telegram не впирався
// в ліміт довжини повідомлення (4096 символів), коли адміни вставляють
// довгі описи (особливо актуально для "Напрямків роботи").
function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

// Кількість записів на одну сторінку — для "Напрямків роботи" рядок
// короткий (лише назва), тож на сторінку влазить більше записів.
const PAGE_LIMITS: Record<string, number> = {
  news: 8,
  events: 8,
  guide: 12,
};

// Універсальна функція для виводу списків з пагінацією
async function sendPaginatedList(bot: TelegramBot, db: any, chatId: number, type: string, page: number, messageId: number | null = null) {
  const limit = PAGE_LIMITS[type] || 5;
  const offset = page * limit;

  let table = '';
  let titleText = '';
  let items = [];

  // Визначаємо, що саме ми шукаємо
  if (type === 'news') {
    table = 'news';
    titleText = '📰 *Останні новини*';
    items = await db.all(`SELECT id, title FROM ${table} ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]);
  } else if (type === 'events') {
    table = 'events';
    titleText = '📅 *Заплановані події*';
    items = await db.all(`SELECT id, event_date, description, tag FROM ${table} ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]);
  } else if (type === 'guide') {
    table = 'guide_items';
    titleText = '🗂 *Записи у розділі "Напрямки роботи"*';
    items = await db.all(`SELECT id, category, title, description, photo, date FROM ${table} ORDER BY id DESC LIMIT ? OFFSET ?`, [limit, offset]);
  }

  // Рахуємо загальну кількість для визначення кількості сторінок
  const totalRes = await db.get(`SELECT COUNT(*) as count FROM ${table}`);
  const totalPages = Math.ceil(totalRes.count / limit);

  // Якщо база порожня
  if (items.length === 0 && page === 0) {
    const emptyMsg = `📭 Немає записів у цьому розділі.`;
    if (messageId) bot.editMessageText(emptyMsg, { chat_id: chatId, message_id: messageId });
    else bot.sendMessage(chatId, emptyMsg);
    return;
  }

  // Формуємо текст повідомлення
  let textMsg = `${titleText} (Стор. ${page + 1} з ${totalPages})\n\n`;

  items.forEach((item: any) => {
    if (type === 'news') {
      textMsg += `🆔 \`${item.id}\` | ${item.title}\n`;
    } else if (type === 'events') {
      textMsg += `🆔 \`${item.id}\` | 📅 ${item.event_date} | 🏷 ${item.tag} | ${truncate(item.description, 80)}\n`;
    } else if (type === 'guide') {
      // Показуємо лише назву (без повного опису) — інакше довгі описи
      // партнерів швидко впираються в ліміт довжини повідомлення Telegram.
      const label = item.title ? item.title : truncate(item.description, 60);
      textMsg += `🆔 \`${item.id}\` | 📂 ${item.category} | ${label}${item.photo ? ' 🖼' : ''}\n`;
    }
  });

  // Додаємо інструкцію з видалення
  textMsg += `\n_Для видалення використовуйте команду (наприклад):_ \n\`/delete ID\` _або_ \`/guidedel ID\` _або_ \`/delevent ID\``;

  // Формуємо кнопки Вперед/Назад
  const keyboard = [];
  const navButtons = [];
  
  if (page > 0) {
    navButtons.push({ text: '⬅️ Назад', callback_data: `page_${type}_${page - 1}` });
  }
  if (page < totalPages - 1) {
    navButtons.push({ text: 'Вперед ➡️', callback_data: `page_${type}_${page + 1}` });
  }
  
  if (navButtons.length > 0) {
    keyboard.push(navButtons);
  }

  const options: TelegramBot.SendMessageOptions = { 
    parse_mode: 'Markdown', 
    reply_markup: keyboard.length > 0 ? { inline_keyboard: keyboard } : undefined 
  };

  // Оновлюємо старе повідомлення або надсилаємо нове
  if (messageId) {
    bot.editMessageText(textMsg, { chat_id: chatId, message_id: messageId, ...options } as TelegramBot.EditMessageTextOptions);
  } else {
    bot.sendMessage(chatId, textMsg, options);
  }
}

export function setupBot(db: any) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const adminId = process.env.ADMIN_CHAT_ID;

  if (!token || !adminId) {
    console.error('❌ Помилка: Не вказані ключі в .env');
    return;
  }

  const bot = new TelegramBot(token, { polling: true });

  bot.setMyCommands([
    { command: '/help', description: 'Довідка по командам' },
    { command: '/list', description: 'Список новин' },
    { command: '/listevents', description: 'Список подій' },
    { command: '/guidelist', description: 'Список записів у "Напрямках роботи"' }
  ]);

  bot.on('polling_error', (error: any) => {
    if (error.code !== 'EFATAL') {
      console.log(`ℹ️ [Bot Polling] ${error.message}`);
    }
  });

  bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const adminIds = process.env.ADMIN_CHAT_ID?.split(',') || [];

    if (!adminIds.includes(chatId.toString())) {
      bot.sendMessage(chatId, '⛔ Доступ заборонено.');
      return;
    }

    const text = msg.text || msg.caption;
    if (!text) return;

    try {
      // 1. СТАРТ ТА ДОПОМОГА
      if (text === '/start' || text === '/help') {
        const helpMessage = 
          `📋 *Керування сайтом ГО:*\n\n` +
          `📰 *НОВИНИ:*\n` +
          `• Надішліть текст/фото — створити новину.\n` +
          `• /list — список новин.\n` +
          `• /delete [ID] — видалити новину.\n\n` +
          `📅 *КАЛЕНДАР ПОДІЙ:*\n` +
          `• /event ДД.ММ.РРРР Опис — додати подію.\n` +
          `• /listevents — список подій.\n` +
          `• /delevent [ID] — видалити подію.\n\n` +
          `🗂 *НАПРЯМКИ РОБОТИ (партнери та послуги):*\n` +
          `• Надішліть текст (можна з фото) у форматі:\n` +
          `  \`/guideadd Назва організації | Опис послуг\`\n` +
          `  _(Приклад: /guideadd Sport Life | Безкоштовні тренування для ветеранів)_\n` +
          `  Фото додайте як підпис (caption) до зображення з цим же текстом.\n` +
          `  Після цього оберіть напрямок роботи кнопкою — дата додасться автоматично.\n` +
          `• /guidelist — список записів.\n` +
          `• /guidedel [ID] — видалити запис.`;
        bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
        return;
      }

      /* ================= ПАМ'ЯТКА (GUIDE) ================= */
      
      if (text.startsWith('/guideadd ')) {
        const itemText = text.substring(10).trim();

        if (!itemText) {
          bot.sendMessage(chatId, 'ℹ️ Правильний формат:\n`/guideadd Назва організації | Опис послуг`', { parse_mode: 'Markdown' });
          return;
        }

        // Розбираємо "Назва організації | Опис послуг". Якщо роздільника
        // немає — весь текст іде в опис, а назва лишається порожньою.
        let title = '';
        let description = itemText;
        if (itemText.includes('|')) {
          const [titlePart, ...rest] = itemText.split('|');
          title = titlePart.trim();
          description = rest.join('|').trim();
        }

        // Якщо до команди прикріплено фото — завантажуємо його на сервер
        let photoUrl: string | null = null;
        if (msg.photo && msg.photo.length > 0) {
          const fileId = msg.photo[msg.photo.length - 1].file_id;
          const uploadDir = UPLOADS_DIR;
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          const downloadedPath = await bot.downloadFile(fileId, uploadDir);
          const fileName = path.basename(downloadedPath);
          photoUrl = `/uploads/${fileName}`;
        }

        const date = new Date().toLocaleDateString('uk-UA');
        pendingGuideItems[chatId] = { title, description, photo: photoUrl, date };

        bot.sendMessage(chatId, 'Оберіть напрямок роботи для цього запису:', {
          reply_markup: {
            inline_keyboard: guideCategories.map(cat => ([{ text: cat.label, callback_data: `guidecat_${cat.key}` }]))
          }
        });
        return;
      }

      if (text === '/guidelist') {
        await sendPaginatedList(bot, db, chatId, 'guide', 0);
        return;
      }

      if (text.startsWith('/guidedel')) {
        const idToDelete = text.split(' ')[1];
        if (!idToDelete || isNaN(Number(idToDelete))) {
          bot.sendMessage(chatId, 'ℹ️ Формат: `/guidedel 5`', { parse_mode: 'Markdown' });
          return;
        }
        const result = await db.run('DELETE FROM guide_items WHERE id = ?', [idToDelete]);
        if (result.changes > 0) {
          bot.sendMessage(chatId, `✅ Запис з ID ${idToDelete} видалено з Пам'ятки.`);
        } else {
          bot.sendMessage(chatId, `❌ Запис з ID ${idToDelete} не знайдено.`);
        }
        return;
      }

      /* ================= КАЛЕНДАР ================= */
      if (text.startsWith('/event ')) {
        const match = text.match(/^\/event\s+(\d{2}\.\d{2}\.\d{4})\s+(.+)$/);
        if (!match) {
          bot.sendMessage(chatId, 'ℹ️ Правильний формат:\n`/event 25.04.2026 Прийом психолога`', { parse_mode: 'Markdown' });
          return;
        }
        pendingEvents[chatId] = { date: match[1], description: match[2] };
        bot.sendMessage(chatId, 'Оберіть категорію події:', {
          reply_markup: {
            inline_keyboard: [
              [{ text: 'Захід', callback_data: 'tag_Захід' }],
              [{ text: 'Консультація', callback_data: 'tag_Консультація' }],
              [{ text: 'Подія', callback_data: 'tag_Подія' }]
            ]
          }
        });
        return;
      }

      if (text === '/listevents') {
        await sendPaginatedList(bot, db, chatId, 'events', 0);
        return;
      }

      if (text.startsWith('/delevent')) {
        const idToDelete = text.split(' ')[1];
        if (!idToDelete || isNaN(Number(idToDelete))) {
          bot.sendMessage(chatId, 'ℹ️ Формат: `/delevent 5`', { parse_mode: 'Markdown' });
          return;
        }
        const result = await db.run('DELETE FROM events WHERE id = ?', [idToDelete]);
        if (result.changes > 0) bot.sendMessage(chatId, `✅ Подію з ID ${idToDelete} видалено.`);
        return;
      }

      /* ================= НОВИНИ ================= */
      if (text === '/list') {
        await sendPaginatedList(bot, db, chatId, 'news', 0);
        return;
      }

      if (text.startsWith('/delete')) {
        const idToDelete = text.split(' ')[1];
        if (!idToDelete || isNaN(Number(idToDelete))) return;
        const result = await db.run('DELETE FROM news WHERE id = ?', [idToDelete]);
        if (result.changes > 0) bot.sendMessage(chatId, `✅ Новину з ID ${idToDelete} видалено.`);
        return;
      }

      // Додавання новини з локальним збереженням фото
      const date = new Date().toLocaleDateString('uk-UA'); 
      const lines = text.split('\n');
      const title = lines[0]; 
      const summary = text.length > 100 ? text.substring(0, 100) + '...' : text;
      let imageUrl = null;
      
      if (msg.photo && msg.photo.length > 0) {
        const fileId = msg.photo[msg.photo.length - 1].file_id;
        
        // 1. Створюємо папку uploads, якщо її немає
        const uploadDir = UPLOADS_DIR;
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        
        // 2. Скачуємо файл фізично на сервер
        const downloadedPath = await bot.downloadFile(fileId, uploadDir);
        const fileName = path.basename(downloadedPath);
        
        // 3. Зберігаємо в базу локальний шлях
        imageUrl = `/uploads/${fileName}`; 
      }
      
      await db.run('INSERT INTO news (title, date, summary, image, full_text) VALUES (?, ?, ?, ?, ?)', [title, date, summary, imageUrl, text]);
      bot.sendMessage(chatId, '✅ Новину успішно додано на сайт!');

    } catch (error) {
      console.error(error);
      bot.sendMessage(chatId, '❌ Помилка при виконанні команди.');
    }
  });

  // Обробка натискань на Inline-кнопки
  bot.on('callback_query', async (query) => {
    const chatId = query.message?.chat.id;
    if (!chatId) return;

    try {
      // Обробка кнопок пагінації (Вперед/Назад)
      if (query.data?.startsWith('page_')) {
        const parts = query.data.split('_'); 
        const type = parts[1];
        const page = parseInt(parts[2]);
        
        await sendPaginatedList(bot, db, chatId, type, page, query.message?.message_id);
        bot.answerCallbackQuery(query.id);
        return;
      }

      // Кнопки для календаря
      if (query.data?.startsWith('tag_')) {
        const tag = query.data.replace('tag_', '');
        const eventData = pendingEvents[chatId];
        if (!eventData) {
          bot.answerCallbackQuery(query.id, { text: '❌ Дані застаріли. Почніть знову.' });
          return;
        }
        await db.run(`INSERT INTO events (event_date, description, tag) VALUES (?, ?, ?)`, [eventData.date, eventData.description, tag]);
        bot.sendMessage(chatId, `✅ Подію додано!\n\n📅 Дата: ${eventData.date}\n🏷 Категорія: ${tag}\n📝 Опис: ${eventData.description}`);
        if (query.message) bot.deleteMessage(chatId, query.message.message_id);
        delete pendingEvents[chatId];
      }

      // Кнопки для розділу "Напрямки роботи"
      if (query.data?.startsWith('guidecat_')) {
        const catKey = query.data.replace('guidecat_', '');
        const category = guideCategories.find(c => c.key === catKey)?.label;
        const itemData = pendingGuideItems[chatId];

        if (!category || !itemData) {
          bot.answerCallbackQuery(query.id, { text: '❌ Дані застаріли. Почніть знову.' });
          return;
        }
        await db.run(
          `INSERT INTO guide_items (category, title, description, photo, date) VALUES (?, ?, ?, ?, ?)`,
          [category, itemData.title, itemData.description, itemData.photo, itemData.date]
        );
        bot.sendMessage(
          chatId,
          `✅ Запис додано у "Напрямки роботи"!\n\n📂 Напрямок: ${category}\n${itemData.title ? `🏢 Назва: ${itemData.title}\n` : ''}📅 Дата: ${itemData.date}\n${itemData.photo ? '🖼 Фото додано\n' : ''}📝 Опис: ${itemData.description}`
        );
        if (query.message) bot.deleteMessage(chatId, query.message.message_id);
        delete pendingGuideItems[chatId];
      }
    } catch (err) {
      console.error(err);
      bot.sendMessage(chatId, '❌ Помилка обробки.');
    } finally {
      bot.answerCallbackQuery(query.id);
    }
  });

  console.log('🤖 Telegram-бот активований (Новини + Календар + Пам\'ятка + Пагінація).');
}