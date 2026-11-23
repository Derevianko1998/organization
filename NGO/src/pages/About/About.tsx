import Layout from '../../components/Layout/Layout';
import { PartnersGrid } from '../../components/PartnersGrid/PartnersGrid';
import './About.scss';

const About = () => {
  return (
    <Layout>
      <section className="about-page">
        <div className="container">
          <h1 className="page-title">Про Нас</h1>
          
          <div className="about-content">
            <article className="about-content__section">
              <h2>Простір єдності</h2>
              <p>ГО "Асоціація ветеранів "Плече побратима" об'єднує Ветеранів, їхні родини та громаду Боярки. Тут можна отримати підтримку, познайомитися з іншими Ветеранами і разом братися за конкретні справи.
Ми проти розбрату. За те, щоб Ветерани залишались поруч одне з одним.</p>
            </article>

            <article className="about-content__section">
              <h2>Наші цілі</h2>
              <ul>
                <li>Підтримувати Ветеранів та військовослужбовців;</li>
                <li>Допомагати родинам захисників;</li>
                <li>Допомагати Ветеранам повертатися до цивільного життя;</li>
                <li>Об'єднувати громаду через спільні справи.</li>
              </ul>
            </article>
            
            {/* Викликаємо новий компонент плитки */}
            <PartnersGrid />

            {/* НОВИЙ БЛОК З КНОПКАМИ */}
            <div className="about-cta">
              <h2>Приєднуйтесь до нас</h2>
              <p>Якщо ви поділяєте наші цінності та бажаєте зробити свій внесок у розвиток спільноти, ми будемо раді бачити вас разом із нами!</p>
              <div className="about-actions">
                <a href="https://forms.gle/yn7ZvHXErZyRHX7Q7" target="_blank" rel="noopener noreferrer" className="btn-action-dark">
                  Долучитися до організації
                </a>
                <a href="https://forms.gle/p5X8TjL7ZZ3ZhJEa6" target="_blank" rel="noopener noreferrer" className="btn-action-dark">
                  Стати партнером
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;