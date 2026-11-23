import './Footer.scss';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer__content">
        <div className="footer__main">
          <div className="footer__section">
            <h4 className="footer__title">ГО «Асоціація ветеранів»<br></br>«Плече побратима»</h4>
            <p className="footer__text">Працюємо в Боярській громаді з Ветеранами та їхніми родинами: супроводжуємо, підтримуємо, допомагаємо повертатися до цивільного життя.</p>
          </div>
          
          <div className="footer__section">
            <h4 className="footer__title">Контакти</h4>
            <ul className="footer__contacts">
              <li>📍 вул. Білогородська, 23Б, Боярка, Київська обл., 08151</li>
              <li>📞 <a href="tel:+380937425074">+380 93 742 50 74</a></li>
              <li>✉️ <a href="mailto:pobratymapleche@gmail.com">pobratymapleche@gmail.com</a></li>
              
              <li className="footer__feedback-item">
                <a href="https://docs.google.com/forms/d/e/1FAIpQLSc2AsAbzwhgw5xouynRbl-W1_sPHloaAJi8E9w7Ib8vK506Yw/viewform?usp=dialog" target="_blank" rel="noopener noreferrer" className="btn-feedback">
                  💬 Залишити відгук
                </a>
              </li>
            </ul>
          </div>

          <div className="footer__section">
            <h4 className="footer__title">Соціальні мережі</h4>
            <div className="footer__socials">
              <a href="https://www.facebook.com/pleche.pobratyma/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
              <a href="https://instagram.com/pleche_pobratyma" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="https://t.me/+GuF2OAVgE3NiNDBi" target="_blank" rel="noopener noreferrer" aria-label="Telegram">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </a>
            </div>
          </div>
        </div>
        
        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} ГО «Асоціація ветеранів»«Плече побратима». Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;