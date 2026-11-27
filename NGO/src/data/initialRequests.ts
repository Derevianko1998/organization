export interface SupportRequest {
  id: number;
  title: string;
  category: string;
  description: string;
  priority: 'normal' | 'urgent';
  status: 'open' | 'done';
  date: string;
}

export const initialRequests: SupportRequest[] = [
  {
    id: 1,
    title: 'Консультація щодо оформлення пільг УБД на комунальні послуги',
    category: 'Юридична допомога',
    description: 'Потрібна допомога юриста з перевіркою пакету документів для подачі через ЦНАП у Боярці.',
    priority: 'normal',
    status: 'open',
    date: '18.11.2026',
  },
  {
    id: 2,
    title: 'Транспорт для супроводу ветерана до реабілітаційного центру',
    category: 'Соціальний супровід',
    description: 'Шукаємо волонтера з авто на вівторок зранку для поїздки з Боярки до Києва і назад.',
    priority: 'urgent',
    status: 'open',
    date: '20.11.2026',
  },
  {
    id: 3,
    title: 'Набір у вечірню групу взаємопідтримки для родин військових',
    category: 'Психологічна допомога',
    description: 'Зустрічі проходять щочетверга у просторі ГО за попередньою реєстрацією.',
    priority: 'normal',
    status: 'open',
    date: '21.11.2026',
  },
  {
    id: 4,
    title: 'Допомога з монтажем поручнів та пандуса у приватному будинку',
    category: 'Побутова допомога',
    description: 'Потрібні двоє майстрів зі своїм інструментом на вихідні, матеріали вже закуплені.',
    priority: 'urgent',
    status: 'open',
    date: '24.11.2026',
  },
  {
    id: 5,
    title: 'Передача теплих речей та хімічних грілок для підшефного підрозділу',
    category: 'Соціальні проекти',
    description: 'Партію зібрано спільно з мешканцями громади та відправлено на Донецький напрямок.',
    priority: 'normal',
    status: 'done',
    date: '15.11.2026',
  },
];
