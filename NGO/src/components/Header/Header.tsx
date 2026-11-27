import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from '../Logo/Logo';
import './Header.scss';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="header">
      <div className="container header__content">
        <Link to="/" className="header__logo-link" onClick={closeMenu}>
          <Logo />
        </Link>
        
        <button 
          className={`header__burger ${isMenuOpen ? 'active' : ''}`} 
          onClick={toggleMenu}
          aria-label="Відкрити меню"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`header__nav ${isMenuOpen ? 'active' : ''}`}>
          <ul className="header__nav-list">
            <li>
              <NavLink to="/" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Головна
              </NavLink>
            </li>
            <li>
              <NavLink to="/news" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Новини
              </NavLink>
            </li>
            <li>
              <NavLink to="/guide" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Напрямки роботи
              </NavLink>
            </li>
            <li>
              <NavLink to="/requests" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Запити
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Про нас
              </NavLink>
            </li>
            <li>
              <NavLink to="/contacts" onClick={closeMenu} className={({ isActive }) => (isActive ? 'active-link' : '')}>
                Контакти
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;