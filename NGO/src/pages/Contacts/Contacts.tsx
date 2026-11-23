import React from 'react';
import Layout from '../../components/Layout/Layout'; // Додаємо імпорт
import './Contacts.scss';

export const Contacts: React.FC = () => {
  return (
    <Layout> {/* Обгортаємо сторінку */}
      <div className="contacts-page container">
        <h1 className="page-title">Контакти</h1>
        
        <div className="contacts-content">
          <div className="contact-details">
            <h2>Зв'яжіться з нами</h2>
            <ul className="info-list">
              <li>
                <strong>Адреса:</strong> м.Боярка, вул. Білогородська, 23Б, Боярка, Київська обл., 08151
              </li>
              <li>
                <strong>Телефон:</strong> <a href="tel:+380937425074">+38 (093) 742-50-74</a>
              </li>
              <li>
                <strong>Email:</strong> <a href="mailto:pobratymapleche@gmail.com">pobratymapleche@gmail.com</a>
              </li>
            </ul>
          </div>

          <div className="map-wrapper">
            <iframe
              title="Google Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2450.9468947091573!2d30.28745947654999!3d50.32687267156885!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4b50039c499c3%3A0x8a036282f5a07882!2z0JPQniDCqyDQkNGB0L7RhtGW0LDRhtGW0Y8g0LLQtdGC0LXRgNCw0L3RltCyIMKrINCf0LvQtdGH0LUg0L_QvtCx0YDQsNGC0LjQvNCwwrs!5e1!3m2!1suk!2sua!4v1777549909246!5m2!1suk!2sua"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </div>
    </Layout>
  );
};
