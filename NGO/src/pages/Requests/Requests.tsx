import { useEffect, useRef } from 'react';
import Layout from '../../components/Layout/Layout';
import { initialRequests } from '../../data/initialRequests';
import { removePlaceholder, renderRequests } from '../../utils/requestsDom';
import './Requests.scss';

const Requests = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const scope = sectionRef.current ?? document;
    removePlaceholder(scope);
    renderRequests(initialRequests, scope);
  }, []);

  return (
    <Layout>
      <section className="requests-page" ref={sectionRef}>
        <div className="container">
          <h1 className="page-title">Дошка запитів та допомоги</h1>
          <p className="requests-page__subtitle">
            Актуальні потреби ветеранів, родин військовослужбовців та поточні волонтерські ініціативи громади.
          </p>

          <div className="requests-summary" id="requests-summary">
            <p id="requests-count" className="requests-summary__item">
              Усього запитів у списку: 0
            </p>
            <p id="urgent-count" className="requests-summary__urgent">
              Термінових: 0
            </p>
          </div>

          <div id="requests-list" className="requests-grid">
            <article className="request-card request-placeholder">
              <h3 className="request-card__title">Завантаження запитів...</h3>
              <p className="request-card__desc">Підготовка списку актуальних звернень громади.</p>
            </article>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Requests;
