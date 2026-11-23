import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout/Layout';
import NewsCard from '../../components/NewsCard/NewsCard';
import Calendar from '../../components/Calendar/Calendar';
import PhotoCarousel from '../../components/PhotoCarousel/PhotoCarousel';
import Loader from '../../components/Loader/Loader'; // Імпортуємо лоадер
import './Home.scss';

interface NewsItem {
  id: number;
  title: string;
  date: string;
  summary: string;
  image: string | null;
}

const Home = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        // Просимо лише 2 останні новини
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/news?limit=2&page=1`);
        setNews(response.data.items); 
      } catch (error) {
        console.error("Помилка при завантаженні новин:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  return (
    <Layout>
      <section className="hero">
        <div className="container hero__content">
          <h1 className="hero__title">ГО «Асоціація ветеранів»<br></br>«Плече побратима»</h1>
          <p className="hero__subtitle">Об'єднуємо Ветеранів, їхні родини та Боярську громаду. Допомагаємо з поверненням до цивільного життя — від психологічної підтримки до конкретних справ.</p>
        </div>
      </section>

      {/* НОВА СЕКЦІЯ: Карусель фотографій */}
      <section className="carousel-section">
        <div className="container">
          
          <PhotoCarousel />
        </div>
      </section>

      <section style={{ padding: '60px 0', backgroundColor: '#f1f5f9' }}>
        <div className="container">
          <h2 className="section-title">Календар подій та прийому</h2>
          <Calendar />
        </div>
      </section>

      <section className="news-preview">
        <div className="container">
          <div className="news-preview__header">
            <h2 className="section-title">Останні новини</h2>
            <a href="/news" className="btn-link">Дивитися всі</a>
          </div>
          
          {loading ? (
            <Loader /> /* Використовуємо наш новий Лоадер */
          ) : news.length > 0 ? (
            <div className="news-grid">
              {news.map(item => (
                <NewsCard key={item.id} {...item} />
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center' }}>Новин поки немає.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Home;