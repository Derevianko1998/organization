import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../../components/Layout/Layout';
import NewsCard from '../../components/NewsCard/NewsCard';
import './News.scss';

interface NewsItem {
  id: number;
  title: string;
  date: string;
  summary: string;
  image: string | null;
}

const News = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  
  const limit = 6; // Кількість новин за одне завантаження

  const fetchNews = async (pageNumber: number) => {
    try {
      if (pageNumber === 1) setLoading(true);
      else setLoadingMore(true);

      const response = await axios.get(`${import.meta.env.VITE_API_URL}/news?limit=${limit}&page=${pageNumber}`);
      
      const newItems = response.data.items;
      const totalItems = response.data.total;

      if (pageNumber === 1) {
        setNews(newItems);
      } else {
        setNews(prevNews => [...prevNews, ...newItems]); // Додаємо нові до існуючих
      }

      // Перевіряємо, чи є ще новини в базі
      const totalFetched = (pageNumber - 1) * limit + newItems.length;
      setHasMore(totalFetched < totalItems);

    } catch (error) {
      console.error("Помилка при завантаженні новин:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchNews(1);
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNews(nextPage);
  };

  return (
    <Layout>
      <section className="news-page">
        <div className="container">
          <h1 className="page-title">Новини та події ГО</h1>
          <p className="page-description">Тут ви знайдете актуальну інформацію про діяльність нашої громадської організації, заходи та важливі оголошення.</p>
          
          {loading ? (
             <p style={{ textAlign: 'center' }}>Завантаження новин...</p>
          ) : news.length > 0 ? (
            <>
              <div className="news-full-grid">
                {news.map(item => (
                  <NewsCard key={item.id} {...item} />
                ))}
              </div>
              
              {/* Кнопка "Показати ще" */}
              {hasMore && (
                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                  <button 
                    onClick={handleLoadMore} 
                    disabled={loadingMore}
                    className="btn-link"
                    style={{ border: 'none', cursor: 'pointer', opacity: loadingMore ? 0.7 : 1 }}
                  >
                    {loadingMore ? 'Завантаження...' : 'Показати ще'}
                  </button>
                </div>
              )}
            </>
          ) : (
             <p style={{ textAlign: 'center' }}>Новин поки немає.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default News;