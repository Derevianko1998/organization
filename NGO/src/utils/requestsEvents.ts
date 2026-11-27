import { initialRequests, type SupportRequest } from '../data/initialRequests';
import { removePlaceholder, renderRequests } from './requestsDom';

const MAX_DESC_LENGTH = 250;
const PHONE_REGEX = /^(\+?380|0)\d{9}$/;

// Ініціалізація форми, валідації, фільтрів та делегування подій для дошки запитів
export function setupRequestsInteractions(root: HTMLElement): () => void {
  const requestsData: SupportRequest[] = initialRequests.map((item) => ({ ...item }));

  const toggleFormBtn = root.querySelector<HTMLButtonElement>('#toggle-form-btn');
  const formPanel = root.querySelector<HTMLElement>('#request-form-panel');
  const form = root.querySelector<HTMLFormElement>('#request-form');

  const titleInput = root.querySelector<HTMLInputElement>('#req-title');
  const categorySelect = root.querySelector<HTMLSelectElement>('#req-category');
  const volunteersInput = root.querySelector<HTMLInputElement>('#req-volunteers');
  const phoneInput = root.querySelector<HTMLInputElement>('#req-phone');
  const urgentCheckbox = root.querySelector<HTMLInputElement>('#req-urgent');
  const descTextarea = root.querySelector<HTMLTextAreaElement>('#req-desc');
  const descCounter = root.querySelector<HTMLElement>('#desc-counter');
  const formFeedback = root.querySelector<HTMLElement>('#form-feedback');

  const filterCategory = root.querySelector<HTMLSelectElement>('#filter-category');
  const filterOpenOnly = root.querySelector<HTMLInputElement>('#filter-open-only');
  const listContainer = root.querySelector<HTMLElement>('#requests-list');

  removePlaceholder(root);

  const getFilteredRequests = (): SupportRequest[] => {
    const selectedCategory = filterCategory?.value || 'all';
    const onlyOpen = filterOpenOnly?.checked ?? false;

    return requestsData.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesStatus = !onlyOpen || item.status === 'open';
      return matchesCategory && matchesStatus;
    });
  };

  const refreshView = () => {
    renderRequests(getFilteredRequests(), root);
  };

  const updateCharCounter = () => {
    if (!descTextarea || !descCounter) return;
    const remaining = MAX_DESC_LENGTH - descTextarea.value.length;
    descCounter.textContent = `Залишилось символів: ${remaining}`;
    descCounter.classList.toggle('near-limit', remaining <= 30);
  };

  // Валідація заголовка (не менше 5 змістовних символів, не лише цифри)
  const validateTitle = () => {
    if (!titleInput) return;
    const val = titleInput.value.trim();
    if (val.length > 0 && val.length < 5) {
      titleInput.setCustomValidity('Заголовок має містити щонайменше 5 символів');
    } else if (val.length >= 5 && /^\d+$/.test(val)) {
      titleInput.setCustomValidity('Заголовок не може складатися лише з цифр');
    } else {
      titleInput.setCustomValidity('');
    }
  };

  // Валідація чисельного поля кількості волонтерів (діапазон 1..50)
  const validateVolunteers = () => {
    if (!volunteersInput) return;
    const raw = volunteersInput.value;
    const num = Number(raw);
    if (raw !== '' && (!Number.isInteger(num) || num < 1 || num > 50)) {
      volunteersInput.setCustomValidity('Вкажіть ціле число від 1 до 50');
    } else {
      volunteersInput.setCustomValidity('');
    }
  };

  // Валідація формату українського номера телефону (якщо поле заповнене)
  const validatePhone = () => {
    if (!phoneInput) return;
    const val = phoneInput.value.trim();
    if (val !== '' && !PHONE_REGEX.test(val)) {
      phoneInput.setCustomValidity('Введіть номер у форматі +380XXXXXXXXX або 0XXXXXXXXX');
    } else {
      phoneInput.setCustomValidity('');
    }
  };

  const handleDescInput = () => {
    if (descTextarea) {
      const trimmed = descTextarea.value.trim();
      if (descTextarea.value.length > 0 && trimmed.length < 10) {
        descTextarea.setCustomValidity('Опишіть запит детальніше (мінімум 10 символів)');
      } else {
        descTextarea.setCustomValidity('');
      }
    }
    updateCharCounter();
  };

  const handleToggleForm = () => {
    if (!formPanel || !toggleFormBtn) return;
    const isHidden = formPanel.classList.toggle('is-collapsed');
    toggleFormBtn.textContent = isHidden ? '+ Додати новий запит' : 'Сховати форму';
  };

  // Обробка сабміту форми без перезавантаження сторінки
  const handleFormSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!form || !titleInput || !categorySelect || !volunteersInput || !descTextarea) return;

    validateTitle();
    validateVolunteers();
    validatePhone();
    handleDescInput();

    if (!form.checkValidity()) {
      form.reportValidity();
      if (formFeedback) {
        formFeedback.textContent = 'Перевірте правильність заповнення полів форми.';
        formFeedback.className = 'request-form__feedback is-error';
      }
      return;
    }

    const newRequest: SupportRequest = {
      id: Date.now(),
      title: titleInput.value.trim(),
      category: categorySelect.value,
      description: descTextarea.value.trim(),
      volunteersNeeded: Number(volunteersInput.value),
      contactPhone: phoneInput?.value.trim() || undefined,
      priority: urgentCheckbox?.checked ? 'urgent' : 'normal',
      status: 'open',
      date: new Date().toLocaleDateString('uk-UA'),
    };

    requestsData.unshift(newRequest);
    refreshView();

    form.reset();
    if (volunteersInput) volunteersInput.value = '1';
    updateCharCounter();

    if (formFeedback) {
      formFeedback.textContent = 'Запит додано до списку.';
      formFeedback.className = 'request-form__feedback is-success';
    }
  };

  // Делегування кліків на спільний контейнер карток
  const handleListClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const actionBtn = target?.closest<HTMLButtonElement>('[data-action="toggle-status"]');
    if (!actionBtn) return;

    const card = actionBtn.closest<HTMLElement>('.request-card');
    const id = Number(card?.dataset.id);
    if (!id) return;

    const targetItem = requestsData.find((item) => item.id === id);
    if (targetItem) {
      targetItem.status = targetItem.status === 'open' ? 'done' : 'open';
      refreshView();
    }
  };

  toggleFormBtn?.addEventListener('click', handleToggleForm);
  titleInput?.addEventListener('input', validateTitle);
  volunteersInput?.addEventListener('input', validateVolunteers);
  phoneInput?.addEventListener('input', validatePhone);
  descTextarea?.addEventListener('input', handleDescInput);
  form?.addEventListener('submit', handleFormSubmit);
  filterCategory?.addEventListener('change', refreshView);
  filterOpenOnly?.addEventListener('change', refreshView);
  listContainer?.addEventListener('click', handleListClick);

  updateCharCounter();
  refreshView();

  // Знімаємо обробники при розмонтуванні сторінки
  return () => {
    toggleFormBtn?.removeEventListener('click', handleToggleForm);
    titleInput?.removeEventListener('input', validateTitle);
    volunteersInput?.removeEventListener('input', validateVolunteers);
    phoneInput?.removeEventListener('input', validatePhone);
    descTextarea?.removeEventListener('input', handleDescInput);
    form?.removeEventListener('submit', handleFormSubmit);
    filterCategory?.removeEventListener('change', refreshView);
    filterOpenOnly?.removeEventListener('change', refreshView);
    listContainer?.removeEventListener('click', handleListClick);
  };
}
