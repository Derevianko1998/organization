import type { SupportRequest } from '../data/initialRequests';
import { createRequestsChart, updateCompletionProgress } from './requestsChart';
import { removePlaceholder, renderRequests } from './requestsDom';
import {
  addItem,
  deleteItem,
  getAllItems,
  initRequestsStorage,
  loadFiltersFromLocalStorage,
  saveFiltersToLocalStorage,
  saveToLocalStorage,
  updateItem,
} from './requestsStorage';

const MAX_DESC_LENGTH = 250;
const PHONE_REGEX = /^(\+?380|0)\d{9}$/;

// Ініціалізація форми, локального сховища (localStorage + IndexedDB), валідації та подій
export function setupRequestsInteractions(root: HTMLElement): () => void {
  let requestsData: SupportRequest[] = [];
  let useLocalStorageFallback = false;
  let isDisposed = false;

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
  const storageNotice = root.querySelector<HTMLElement>('#storage-notice');

  const filterCategory = root.querySelector<HTMLSelectElement>('#filter-category');
  const filterOpenOnly = root.querySelector<HTMLInputElement>('#filter-open-only');
  const listContainer = root.querySelector<HTMLElement>('#requests-list');

  const chartCanvas = root.querySelector<HTMLCanvasElement>('#requests-chart');
  const chartHoverInfo = root.querySelector<HTMLElement>('#chart-hover-info');
  const toggleChartAnimBtn = root.querySelector<HTMLButtonElement>('#toggle-chart-anim');

  const chartController = chartCanvas ? createRequestsChart(chartCanvas, chartHoverInfo) : null;

  // Відновлюємо збережені фільтри з localStorage
  const savedFilters = loadFiltersFromLocalStorage();
  if (filterCategory) filterCategory.value = savedFilters.category;
  if (filterOpenOnly) filterOpenOnly.checked = savedFilters.onlyOpen;

  const setStorageMessage = (message: string, isWarning = false) => {
    if (!storageNotice) return;
    storageNotice.textContent = message;
    storageNotice.classList.toggle('is-warning', isWarning);
  };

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
    if (isDisposed) return;
    renderRequests(getFilteredRequests(), root);
    updateCompletionProgress(requestsData, root);
    chartController?.updateData(requestsData);
  };

  const handleToggleChartAnim = () => {
    if (!chartController || !toggleChartAnimBtn) return;
    const active = chartController.toggleAnimation();
    toggleChartAnimBtn.textContent = active ? 'Призупинити анімацію' : 'Відновити анімацію';
    root.classList.toggle('animations-paused', !active);
  };

  const handleFilterChange = () => {
    saveFiltersToLocalStorage({
      category: filterCategory?.value || 'all',
      onlyOpen: filterOpenOnly?.checked ?? false,
    });
    refreshView();
  };

  const updateCharCounter = () => {
    if (!descTextarea || !descCounter) return;
    const remaining = MAX_DESC_LENGTH - descTextarea.value.length;
    descCounter.textContent = `Залишилось символів: ${remaining}`;
    descCounter.classList.toggle('near-limit', remaining <= 30);
  };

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

  // Сабміт форми зі збереженням запису в IndexedDB (та синхронізацією резервної копії в localStorage)
  const handleFormSubmit = async (event: SubmitEvent) => {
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

    try {
      if (useLocalStorageFallback) {
        requestsData.unshift(newRequest);
        saveToLocalStorage(requestsData);
      } else {
        await addItem(newRequest);
        requestsData = await getAllItems();
        saveToLocalStorage(requestsData);
      }

      refreshView();
      form.reset();
      if (volunteersInput) volunteersInput.value = '1';
      updateCharCounter();

      if (formFeedback) {
        formFeedback.textContent = 'Запит збережено.';
        formFeedback.className = 'request-form__feedback is-success';
      }
    } catch (error) {
      console.error('Помилка збереження запиту:', error);
      if (formFeedback) {
        formFeedback.textContent = 'Не вдалося зберегти запит у локальній базі браузера.';
        formFeedback.className = 'request-form__feedback is-error';
      }
    }
  };

  // Делегування кліків на картках (оновлення статусу через put або видалення через delete)
  const handleListClick = async (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const actionBtn = target?.closest<HTMLButtonElement>('[data-action]');
    if (!actionBtn) return;

    const card = actionBtn.closest<HTMLElement>('.request-card');
    const id = Number(card?.dataset.id);
    if (!id) return;

    const action = actionBtn.dataset.action;

    try {
      if (action === 'toggle-status') {
        const targetItem = requestsData.find((item) => item.id === id);
        if (!targetItem) return;

        const updated: SupportRequest = {
          ...targetItem,
          status: targetItem.status === 'open' ? 'done' : 'open',
        };

        if (useLocalStorageFallback) {
          requestsData = requestsData.map((item) => (item.id === id ? updated : item));
          saveToLocalStorage(requestsData);
        } else {
          await updateItem(updated);
          requestsData = await getAllItems();
          saveToLocalStorage(requestsData);
        }
        refreshView();
      } else if (action === 'delete-request') {
        if (useLocalStorageFallback) {
          requestsData = requestsData.filter((item) => item.id !== id);
          saveToLocalStorage(requestsData);
        } else {
          await deleteItem(id);
          requestsData = await getAllItems();
          saveToLocalStorage(requestsData);
        }
        refreshView();
      }
    } catch (error) {
      console.error('Помилка оновлення запису в сховищі:', error);
      setStorageMessage('Не вдалося оновити дані в IndexedDB.', true);
    }
  };

  toggleFormBtn?.addEventListener('click', handleToggleForm);
  toggleChartAnimBtn?.addEventListener('click', handleToggleChartAnim);
  titleInput?.addEventListener('input', validateTitle);
  volunteersInput?.addEventListener('input', validateVolunteers);
  phoneInput?.addEventListener('input', validatePhone);
  descTextarea?.addEventListener('input', handleDescInput);
  form?.addEventListener('submit', handleFormSubmit);
  filterCategory?.addEventListener('change', handleFilterChange);
  filterOpenOnly?.addEventListener('change', handleFilterChange);
  listContainer?.addEventListener('click', handleListClick);

  updateCharCounter();

  // Асинхронне завантаження даних із IndexedDB при відкритті сторінки
  void (async () => {
    const result = await initRequestsStorage();
    if (isDisposed) return;

    requestsData = result.items;
    useLocalStorageFallback = result.usingFallback;
    removePlaceholder(root);

    if (result.usingFallback) {
      setStorageMessage(
        'IndexedDB недоступна у цьому режимі перегляду - дані зберігаються у localStorage.',
        true
      );
    } else if (result.migratedCount > 0) {
      setStorageMessage(
        `Дані перенесено з localStorage у IndexedDB (записів: ${result.migratedCount}).`
      );
    } else {
      setStorageMessage('');
    }

    refreshView();
  })();

  return () => {
    isDisposed = true;
    chartController?.destroy();
    toggleFormBtn?.removeEventListener('click', handleToggleForm);
    toggleChartAnimBtn?.removeEventListener('click', handleToggleChartAnim);
    titleInput?.removeEventListener('input', validateTitle);
    volunteersInput?.removeEventListener('input', validateVolunteers);
    phoneInput?.removeEventListener('input', validatePhone);
    descTextarea?.removeEventListener('input', handleDescInput);
    form?.removeEventListener('submit', handleFormSubmit);
    filterCategory?.removeEventListener('change', handleFilterChange);
    filterOpenOnly?.removeEventListener('change', handleFilterChange);
    listContainer?.removeEventListener('click', handleListClick);
  };
}
