import type { SupportRequest } from '../data/initialRequests';

// Прибираємо статичну картку-заглушку з контейнера при ініціалізації
export function removePlaceholder(root: ParentNode = document): void {
  const placeholder = root.querySelector('.request-placeholder');
  if (placeholder) {
    placeholder.remove();
  }
}

// Рендер списку запитів та оновлення підсумкових лічильників через DOM API
export function renderRequests(
  requests: SupportRequest[],
  root: ParentNode = document
): void {
  const listContainer = root.querySelector<HTMLElement>('#requests-list');
  const totalSummaryEl = root.querySelector<HTMLElement>('#requests-count');
  const urgentSummaryEl = root.querySelector<HTMLElement>('#urgent-count');

  if (!listContainer) return;

  listContainer.innerHTML = '';

  if (requests.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'requests-empty';
    emptyMsg.textContent = 'Запитів за обраними параметрами немає.';
    listContainer.append(emptyMsg);
  } else {
    requests.forEach((item) => {
      const card = document.createElement('article');
      card.classList.add('request-card');
      card.classList.toggle('priority-urgent', item.priority === 'urgent');
      card.classList.toggle('is-done', item.status === 'done');

      card.dataset.id = String(item.id);
      card.dataset.category = item.category;
      card.dataset.priority = item.priority;

      const topRow = document.createElement('div');
      topRow.classList.add('request-card__top');

      const categoryBadge = document.createElement('span');
      categoryBadge.classList.add('request-card__category');
      categoryBadge.textContent = item.category;

      const statusBadge = document.createElement('span');
      statusBadge.classList.add('request-card__badge');
      if (item.status === 'done') {
        statusBadge.classList.add('badge-done');
        statusBadge.textContent = 'Виконано';
      } else if (item.priority === 'urgent') {
        statusBadge.classList.add('badge-urgent');
        statusBadge.textContent = 'Терміново';
      } else {
        statusBadge.classList.add('badge-open');
        statusBadge.textContent = 'Актуально';
      }
      statusBadge.setAttribute('aria-label', `Статус запиту: ${statusBadge.textContent}`);

      topRow.append(categoryBadge, statusBadge);

      const title = document.createElement('h3');
      title.classList.add('request-card__title');
      title.textContent = item.title;

      const desc = document.createElement('p');
      desc.classList.add('request-card__desc');
      desc.textContent = item.description;

      const meta = document.createElement('p');
      meta.classList.add('request-card__meta');
      const phonePart = item.contactPhone ? ` • Тел: ${item.contactPhone}` : '';
      meta.textContent = `Потрібно залучити осіб: ${item.volunteersNeeded}${phonePart}`;

      const footer = document.createElement('div');
      footer.classList.add('request-card__footer');

      const dateEl = document.createElement('span');
      dateEl.classList.add('request-card__date');
      dateEl.textContent = `Додано: ${item.date}`;

      const actionsGroup = document.createElement('div');
      actionsGroup.classList.add('request-card__actions');

      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.classList.add('request-card__status-btn');
      toggleBtn.dataset.action = 'toggle-status';
      toggleBtn.textContent = item.status === 'done' ? 'Повернути в роботу' : 'Виконано';

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.classList.add('request-card__delete-btn');
      deleteBtn.dataset.action = 'delete-request';
      deleteBtn.setAttribute('aria-label', 'Видалити запит');
      deleteBtn.textContent = 'Видалити';

      actionsGroup.append(toggleBtn, deleteBtn);
      footer.append(dateEl, actionsGroup);
      card.append(topRow, title, desc, meta, footer);
      listContainer.append(card);
    });
  }

  // Підрахунок відрендерених карток і оновлення блоку статистики над списком
  const renderedCards = listContainer.querySelectorAll('.request-card');
  const activeCount = requests.filter((r) => r.status === 'open').length;
  const urgentCount = requests.filter((r) => r.status === 'open' && r.priority === 'urgent').length;

  if (totalSummaryEl) {
    totalSummaryEl.textContent = `Показано запитів: ${renderedCards.length} (активних: ${activeCount})`;
  }
  if (urgentSummaryEl) {
    urgentSummaryEl.textContent = `Термінових: ${urgentCount}`;
  }
}
