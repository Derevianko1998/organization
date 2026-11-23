import './Logo.scss';
import logoImg from '../../assets/logo.svg';

const Logo = () => {
  return (
    <div className="logo">
      <img src={logoImg} alt="ГО Плече Побратима Логотип" className="logo__image" />
      <span className="logo__text">Асоціація ветеранів<br />«Плече побратима»</span>
    </div>
  );
};

export default Logo;