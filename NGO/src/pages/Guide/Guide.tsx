import { useState, useEffect } from 'react';
import { useParams, NavLink, Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout/Layout';
import { guideRoutes } from '../../data/guideRoutes';
import './Guide.scss';

interface GuideItem {
  id: number;
  category: string;
  title: string;       // Назва організації / партнера
  description: string; // Опис послуг, які можна отримати
  photo?: string | null;  // Посилання на фото / логотип
  date?: string | null;   // Дата додавання запису
}

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Формує коректне посилання на фото: якщо посилання відносне (наприклад
// "/uploads/photo.jpg"), додаємо адресу бекенду; якщо це вже повна URL —
// використовуємо як є.
const resolvePhotoUrl = (photo?: string | null) => {
  if (!photo) return null;
  if (/^https?:\/\//i.test(photo)) return photo;
  const base = apiUrl.replace(/\/api\/?$/, '');
  return `${base}${photo.startsWith('/') ? '' : '/'}${photo}`;
};

const Guide = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const currentCategory = guideRoutes.find(route => route.id === categoryId) || guideRoutes[0];

  const [guideItems, setGuideItems] = useState<GuideItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const limit = 6; // Кількість карток на одну сторінку

  // Завантаження даних при зміні напрямку роботи або сторінки
  useEffect(() => {
    const fetchItems = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${apiUrl}/guide`, {
          params: {
            category: currentCategory.label,
            limit: limit,
            page: page
          }
        });

        setGuideItems(response.data.items);
        // Обчислюємо загальну кількість сторінок
        const calcTotalPages = Math.ceil(response.data.total / limit);
        setTotalPages(calcTotalPages > 0 ? calcTotalPages : 1);

      } catch (err) {
        console.error('Помилка завантаження:', err);
        setError('Не вдалося завантажити дані. Спробуйте пізніше.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchItems();
  }, [currentCategory.id, currentCategory.label, page]);

  // Скидання на 1-шу сторінку при зміні вкладки (напрямку роботи)
  useEffect(() => {
    setPage(1);
  }, [currentCategory.id]);

  // Обробник кліку по номеру сторінки
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      // Плавний скрол нагору після перемикання сторінки
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Генерація масиву номерів сторінок для рендеру кнопок
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <Layout>
      <div className="guide-page container">
        <h1 className="page-title">Напрямки роботи</h1>

        <div className="guide-layout">
          {/* Сайдбар з напрямками роботи */}
          <aside className="guide-sidebar">
            <ul className="guide-tabs">
              {guideRoutes.map(route => (
                <li key={route.id}>
                  <NavLink
                    to={`/guide/${route.id}`}
                    className={() => route.id === currentCategory.id ? "active" : ""}
                  >
                    {route.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </aside>

          {/* Основний контент */}
          <main className="guide-content">
            <h2>{currentCategory.label}</h2>

            {isLoading ? (
              <p>Завантаження...</p>
            ) : error ? (
              <p className="error-message">{error}</p>
            ) : guideItems.length === 0 ? (
              <p>У цьому напрямку поки немає записів.</p>
            ) : (
              <>
                <div className="guide-items-grid">
                  {guideItems.map(item => {
                    const photoUrl = resolvePhotoUrl(item.photo);
                    return (
                      <div key={item.id} className="guide-card">
                        <div className="guide-card__photo">
                          {photoUrl ? (
                            <img src={photoUrl} alt={item.title || currentCategory.label} loading="lazy" />
                          ) : (
                            <div className="guide-card__photo-placeholder" aria-hidden="true" />
                          )}
                        </div>
                        <div className="guide-card__body">
                          {item.title ? <h3>{item.title}</h3> : null}
                          {item.date ? <span className="guide-card__date">{item.date}</span> : null}
                          <p>{item.description}</p>
                          <Link to={`/guide/item/${item.id}`} className="guide-card__link">Читати далі...</Link>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Класична пагінація */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      className="pagination-btn nav-btn"
                    >
                      &laquo;
                    </button>

                    {pageNumbers.map(num => (
                      <button
                        key={num}
                        onClick={() => handlePageChange(num)}
                        className={`pagination-btn ${page === num ? 'active' : ''}`}
                      >
                        {num}
                      </button>
                    ))}

                    <button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === totalPages}
                      className="pagination-btn nav-btn"
                    >
                      &raquo;
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </Layout>
  );
};

export default Guide;
