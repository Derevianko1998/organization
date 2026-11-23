import { Link } from 'react-router-dom';
import './NewsCard.scss';

interface NewsCardProps {
  id: number;
  title: string;
  date: string;
  summary: string;
  image: string | null;
}

const NewsCard = ({ id, title, date, summary, image }: NewsCardProps) => {
  // Визначаємо базовий URL бекенду для підключення до папки uploads
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
  const baseUrl = apiUrl.replace(/\/api$/, '');

  // Функція для правильного формування посилання на картинку
  const getImageUrl = (imagePath: string | null) => {
    if (!imagePath) return ''; // Якщо картинки немає взагалі
    if (imagePath.startsWith('http')) {
      return imagePath; // Якщо це старе посилання з Telegram
    }
    return `${baseUrl}${imagePath}`; // Якщо це нове локальне збережене фото
  };

  return (
    <div className="news-card">
      <div className="news-card__image-wrapper">
        {image ? (
          <img 
            src={getImageUrl(image)} 
            alt={title} 
            className="news-card__image" 
          />
        ) : (
          <div className="news-card__placeholder">
            <span>ГО «Плече побратима»</span>
          </div>
        )}
      </div>
      <div className="news-card__content">
        <p className="news-card__date">{date}</p>
        <h3 className="news-card__title">{title}</h3>
        <p className="news-card__summary">{summary}</p>
        <Link to={`/news/${id}`} className="news-card__link">Читати далі...</Link>
      </div>
    </div>
  );
};

export default NewsCard;