export interface SupportRequest {
  id: number;
  title: string;
  category: string;
  description: string;
  volunteersNeeded: number;
  contactPhone?: string;
  priority: 'normal' | 'urgent';
  status: 'open' | 'done';
  date: string;
}

export const requestCategories = [
  'Юридична допомога',
  'Соціальний супровід',
  'Психологічна допомога',
  'Побутова допомога',
  "Кар'єрні можливості",
  'Патронаж реабілітаційного центру',
  'Соціальні проекти',
];

export const initialRequests: SupportRequest[] = [
  {
    id: 1,
    title: 'Консультація щодо оформлення пільг УБД на комунальні послуги',
    category: 'Юридична допомога',
    description: 'Потрібна допомога юриста з перевіркою пакету документів для подачі через ЦНАП у Боярці.',
    volunteersNeeded: 1,
    priority: 'normal',
    status: 'open',
    date: '18.11.2026',
  },
  {
    id: 2,
    title: 'Транспорт для супроводу ветерана до реабілітаційного центру',
    category: 'Соціальний супровід',
    description: 'Шукаємо волонтера з авто на вівторок зранку для поїздки з Боярки до Києва і назад.',
    volunteersNeeded: 1,
    priority: 'urgent',
    status: 'open',
    date: '20.11.2026',
  },
  {
    id: 3,
    title: 'Набір у вечірню групу взаємопідтримки для родин військових',
    category: 'Психологічна допомога',
    description: 'Зустрічі проходять щочетверга у просторі ГО за попередньою реєстрацією.',
    volunteersNeeded: 2,
    priority: 'normal',
    status: 'open',
    date: '21.11.2026',
  },
  {
    id: 4,
    title: 'Допомога з монтажем поручнів та пандуса у приватному будинку',
    category: 'Побутова допомога',
    description: 'Потрібні майстри зі своїм інструментом на вихідні, матеріали вже закуплені.',
    volunteersNeeded: 2,
    priority: 'urgent',
    status: 'open',
    date: '24.11.2026',
  },
  {
    id: 5,
    title: 'Передача теплих речей та хімічних грілок для підшефного підрозділу',
    category: 'Соціальні проекти',
    description: 'Партію зібрано спільно з мешканцями громади та відправлено на Донецький напрямок.',
    volunteersNeeded: 4,
    priority: 'normal',
    status: 'done',
    date: '15.11.2026',
  },
];
