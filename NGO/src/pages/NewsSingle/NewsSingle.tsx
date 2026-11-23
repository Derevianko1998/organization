import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout/Layout';
import './NewsSingle.scss';

interface NewsSingleItem {
  id: number;
  title: string;
  date: string;
  image: string | null;
  full_text: string;
}

const NewsSingle = () => {
  const { id } = useParams<{ id: string }>();
  const [newsItem, setNewsItem] = useState<NewsSingleItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Визначаємо базовий URL для API та для статичних файлів (картинок)
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  // Видаляємо /api з кінця, щоб отримати чистий домен для картинок (http://localhost:3000)
  const baseUrl = apiUrl.replace(/\/api$/, ''); 

  useEffect(() => {
    const fetchSingleNews = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${apiUrl}/news/${id}`);
        setNewsItem(response.data);
      } catch (err) {
        console.error("Помилка при завантаженні новини:", err);
        setError("Не вдалося завантажити новину. Можливо, вона була видалена.");
      } finally {
        setLoading(false);
      }
    };

    fetchSingleNews();
  }, [id, apiUrl]);

  // Функція для правильного формування посилання на картинку
  const getImageUrl = (imagePath: string) => {
    if (imagePath.startsWith('http')) {
      return imagePath; // Якщо це старе посилання з Telegram
    }
    return `${baseUrl}${imagePath}`; // Якщо це нове локальне збережене фото
  };

  return (
    <Layout>
      <section className="news-single">
        <div className="container">
          <Link to="/news" className="back-link">← Повернутися до новин</Link>
          
          <div className="news-single__content">
            {loading ? (
              <p>Завантаження...</p>
            ) : error ? (
              <p className="error-message">{error}</p>
            ) : newsItem ? (
              <>
                <h1>{newsItem.title}</h1>
                <p className="date">{newsItem.date}</p>
                
                {/* ОНОВЛЕНО: Виклик функції getImageUrl для фото */}
                {newsItem.image && (
                  <img 
                    src={getImageUrl(newsItem.image)} 
                    alt={newsItem.title} 
                    className="news-single__image" 
                  />
                )}
                
                <div className="text-body">
                  {newsItem.full_text.split('\n').map((paragraph, index) => (
                    <p key={index} style={{ marginBottom: '10px' }}>
                      {paragraph}
                    </p>
                  ))}
                </div>
              </>
            ) : (
              <p>Новину не знайдено.</p>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NewsSingle;