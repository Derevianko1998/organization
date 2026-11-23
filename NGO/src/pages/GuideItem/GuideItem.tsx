import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../../components/Layout/Layout';
import { guideRoutes } from '../../data/guideRoutes';
import './GuideItem.scss';

interface GuideItemData {
  id: number;
  category: string;
  title: string;
  description: string;
  photo?: string | null;
  date?: string | null;
}

const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const resolvePhotoUrl = (photo?: string | null) => {
  if (!photo) return null;
  if (/^https?:\/\//i.test(photo)) return photo;
  const base = apiUrl.replace(/\/api\/?$/, '');
  return `${base}${photo.startsWith('/') ? '' : '/'}${photo}`;
};

const GuideItem = () => {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<GuideItemData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchItem = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await axios.get(`${apiUrl}/guide/${id}`);
        setItem(response.data);
      } catch (err) {
        console.error('Помилка завантаження запису:', err);
        setError('Не вдалося завантажити запис. Можливо, його було видалено.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  const categoryRoute = guideRoutes.find(route => route.label === item?.category);
  const backLink = categoryRoute ? `/guide/${categoryRoute.id}` : '/guide';
  const photoUrl = resolvePhotoUrl(item?.photo);

  return (
    <Layout>
      <section className="guide-item container">
        <Link to={backLink} className="back-link">← Повернутися до напрямку роботи</Link>

        <div className="guide-item__content">
          {isLoading ? (
            <p>Завантаження...</p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : item ? (
            <>
              <span className="guide-item__category">{item.category}</span>
              {item.title ? <h1>{item.title}</h1> : null}
              {item.date ? <p className="guide-item__date">{item.date}</p> : null}

              {photoUrl && (
                <img src={photoUrl} alt={item.title || item.category} className="guide-item__photo" />
              )}

              <div className="guide-item__text">{item.description}</div>
            </>
          ) : (
            <p>Запис не знайдено.</p>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default GuideItem;
