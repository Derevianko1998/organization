import { useState, useEffect } from 'react';
import ReactCalendar from 'react-calendar';
import axios from 'axios';
import 'react-calendar/dist/Calendar.css';
import './Calendar.scss';

interface AppEvent {
  id: number;
  event_date: string;
  description: string;
  tag?: string; 
}

const Calendar = () => {
  const [date, setDate] = useState<Date>(new Date());
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [activeTag, setActiveTag] = useState<string>('Усі');
  
  const tagsList = ['Усі', 'Заходи', 'Консультації', 'Події'];

  // Завантаження даних з сервера
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/events`);
        setEvents(response.data);
      } catch (error) {
        console.error("Помилка при завантаженні подій:", error);
      }
    };
    fetchEvents();
  }, []);

  // 1. Фільтрація всього масиву за категорією
  const filteredEvents = events.filter(event => {
    if (activeTag === 'Усі') return true;

    const tagMapping: Record<string, string> = {
      'Заходи': 'Захід',
      'Консультації': 'Консультація',
      'Події': 'Подія'
    };

    return event.tag === tagMapping[activeTag];
  });

  // 2. Обчислення подій для обраної дати (БЕЗ useEffect та useState)
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const formattedDate = `${day}.${month}.${year}`;

  const selectedDateEvents = filteredEvents.filter(event => event.event_date === formattedDate);

  // 3. Допоміжна функція для маркерів на календарі
  const getEventsForDate = (checkDate: Date) => {
    const d = String(checkDate.getDate()).padStart(2, '0');
    const m = String(checkDate.getMonth() + 1).padStart(2, '0');
    const y = checkDate.getFullYear();
    const fDate = `${d}.${m}.${y}`;

    return filteredEvents.filter(event => event.event_date === fDate);
  };

  const tileContent = ({ date: checkDate, view }: { date: Date, view: string }) => {
    if (view === 'month') {
      const dayEvents = getEventsForDate(checkDate);
      if (dayEvents.length > 0) {
        return <div className="event-dot"></div>;
      }
    }
    return null;
  };

  // 4. Виправлена типізація для onChange (без any)
  const handleDateChange = (newDate: unknown) => {
    if (newDate instanceof Date) {
      setDate(newDate);
    }
  };

  const formattedSelectedDate = date.toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="calendar-section">
      <div className="tags-filter">
        {tagsList.map(tag => (
          <button
            key={tag}
            className={`tag-btn ${activeTag === tag ? 'active' : ''}`}
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="custom-calendar-wrapper">
        <div className="calendar-container">
          <ReactCalendar 
            onChange={handleDateChange} 
            value={date}
            tileContent={tileContent}
            locale="uk-UA"
          />
        </div>

        <div className="events-panel">
          <h3 className="events-panel__title">Події на {formattedSelectedDate}</h3>
          
          {selectedDateEvents.length > 0 ? (
            <ul className="events-list">
              {selectedDateEvents.map(event => (
                <li key={event.id} className="event-item">
                  <span className="event-item__dot"></span>
                  <div className="event-item__content">
                    {event.tag && <span className="event-tag">{event.tag}</span>}
                    <p className="event-item__text">{event.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-events">За обраними критеріями подій не знайдено.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendar;