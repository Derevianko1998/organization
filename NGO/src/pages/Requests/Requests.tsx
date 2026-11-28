import { useEffect, useRef } from 'react';
import Layout from '../../components/Layout/Layout';
import { requestCategories } from '../../data/initialRequests';
import { setupRequestsInteractions } from '../../utils/requestsEvents';
import './Requests.scss';

const Requests = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    const cleanup = setupRequestsInteractions(sectionRef.current);
    return cleanup;
  }, []);

  return (
    <Layout>
      <section className="requests-page" ref={sectionRef}>
        <div className="container">
          <div className="requests-page__header">
            <div>
              <h1 className="page-title">Дошка запитів та допомоги</h1>
              <p className="requests-page__subtitle">
                Актуальні потреби ветеранів, родин військовослужбовців та поточні волонтерські ініціативи громади.
              </p>
            </div>
            <button type="button" id="toggle-form-btn" className="btn-toggle-form">
              Сховати форму
            </button>
          </div>

          <div id="request-form-panel" className="request-form-panel">
            <h2 className="request-form-panel__title">Додати запит або ініціативу</h2>
            <form id="request-form" className="request-form">
              <div className="request-form__row">
                <div className="request-form__field">
                  <label htmlFor="req-title">Короткий заголовок *</label>
                  <input
                    type="text"
                    id="req-title"
                    name="title"
                    required
                    minLength={5}
                    maxLength={100}
                    pattern=".{5,}"
                    placeholder="Наприклад: Потрібен супровід до ЦНАП"
                  />
                </div>

                <div className="request-form__field">
                  <label htmlFor="req-category">Напрямок допомоги *</label>
                  <select id="req-category" name="category" required defaultValue={requestCategories[0]}>
                    {requestCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="request-form__row">
                <div className="request-form__field">
                  <label htmlFor="req-volunteers">Потрібно волонтерів / фахівців (1-50) *</label>
                  <input
                    type="number"
                    id="req-volunteers"
                    name="volunteers"
                    required
                    min={1}
                    max={50}
                    defaultValue={1}
                  />
                </div>

                <div className="request-form__field">
                  <label htmlFor="req-phone">Контактний телефон (необов&apos;язково)</label>
                  <input
                    type="tel"
                    id="req-phone"
                    name="phone"
                    placeholder="+380931234567"
                  />
                </div>
              </div>

              <div className="request-form__field">
                <div className="request-form__label-line">
                  <label htmlFor="req-desc">Опис потреби *</label>
                  <span id="desc-counter" className="request-form__counter">
                    Залишилось символів: 250
                  </span>
                </div>
                <textarea
                  id="req-desc"
                  name="description"
                  rows={3}
                  required
                  maxLength={250}
                  placeholder="Опишіть деталі запиту, зручний час або місце в громаді..."
                ></textarea>
              </div>

              <div className="request-form__bottom">
                <label htmlFor="req-urgent" className="request-form__checkbox">
                  <input type="checkbox" id="req-urgent" name="urgent" />
                  <span>Позначити як терміновий запит</span>
                </label>

                <button type="submit" className="request-form__submit">
                  Опублікувати запит
                </button>
              </div>

              <p id="form-feedback" className="request-form__feedback" aria-live="polite"></p>
            </form>
          </div>

          <p id="storage-notice" className="requests-storage-notice" aria-live="polite"></p>

          <div className="requests-analytics">
            <div className="requests-analytics__header">
              <div>
                <h2 className="requests-analytics__title">Статистика обробки запитів</h2>
                <p id="completion-progress-label" className="requests-analytics__progress-text">
                  Виконано запитів: 0 з 0 (0%)
                </p>
              </div>
              <button type="button" id="toggle-chart-anim" className="btn-chart-control">
                Призупинити анімацію
              </button>
            </div>

            <div className="requests-progress" aria-hidden="true">
              <div id="completion-progress-fill" className="requests-progress__fill"></div>
            </div>

            <div className="requests-chart-wrap">
              <canvas id="requests-chart" width={760} height={225}></canvas>
            </div>

            <p id="chart-hover-info" className="requests-analytics__hint">
              Наведіть курсор на стовпчик діаграми, щоб переглянути деталі напрямку.
            </p>
          </div>

          <div className="requests-toolbar">
            <div className="requests-summary" id="requests-summary">
              <p id="requests-count" className="requests-summary__item">
                Показано запитів: 0
              </p>
              <p id="urgent-count" className="requests-summary__urgent">
                Термінових: 0
              </p>
            </div>

            <div className="requests-filters">
              <div className="requests-filters__select">
                <label htmlFor="filter-category">Напрямок:</label>
                <select id="filter-category" defaultValue="all">
                  <option value="all">Усі напрямки</option>
                  {requestCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <label htmlFor="filter-open-only" className="requests-filters__check">
                <input type="checkbox" id="filter-open-only" />
                <span>Тільки активні</span>
              </label>
            </div>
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
