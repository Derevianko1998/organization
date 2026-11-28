import type { SupportRequest } from '../data/initialRequests';

interface CategoryStat {
  label: string;
  shortLabel: string;
  total: number;
  done: number;
  urgent: number;
  volunteers: number;
}

interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
  stat: CategoryStat;
}

export interface RequestsChartController {
  updateData: (items: SupportRequest[]) => void;
  toggleAnimation: () => boolean;
  destroy: () => void;
}

function shortenCategory(name: string): string {
  const map: Record<string, string> = {
    'Юридична допомога': 'Юридична',
    'Соціальний супровід': 'Супровід',
    'Психологічна допомога': 'Психолог.',
    'Побутова допомога': 'Побутова',
    "Кар'єрні можливості": "Кар'єра",
    'Патронаж реабілітаційного центру': 'Реабіліт.',
    'Соціальні проекти': 'Проекти',
  };
  return map[name] || name.slice(0, 9);
}

// Оновлення CSS прогрес-бару виконаних запитів
export function updateCompletionProgress(items: SupportRequest[], root: ParentNode = document): void {
  const fillEl = root.querySelector<HTMLElement>('#completion-progress-fill');
  const labelEl = root.querySelector<HTMLElement>('#completion-progress-label');

  const total = items.length;
  const doneCount = items.filter((item) => item.status === 'done').length;
  const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  if (fillEl) {
    fillEl.style.width = `${percent}%`;
  }
  if (labelEl) {
    labelEl.textContent = `Виконано запитів: ${doneCount} з ${total} (${percent}%)`;
  }
}

// Ініціалізація Canvas-діаграми з циклом requestAnimationFrame на основі реальних запитів
export function createRequestsChart(
  canvas: HTMLCanvasElement,
  hoverInfoEl: HTMLElement | null
): RequestsChartController {
  const ctx = canvas.getContext('2d');

  let stats: CategoryStat[] = [];
  let currentHeights: number[] = [];
  let targetHeights: number[] = [];
  let barRects: BarRect[] = [];

  let totalRequests = 0;
  let currentDoneRatio = 0;
  let targetDoneRatio = 0;

  let pulseAngle = 0;
  let hoveredIndex = -1;
  let isAnimating = true;
  let rafId: number | null = null;

  const chartLeft = 36;
  const chartTop = 28;
  const chartBottom = canvas.height - 38;
  const chartMaxHeight = chartBottom - chartTop;
  const barsAreaWidth = Math.floor(canvas.width * 0.66);

  const computeTargets = (items: SupportRequest[]) => {
    totalRequests = items.length;
    const doneTotal = items.filter((r) => r.status === 'done').length;
    targetDoneRatio = totalRequests > 0 ? doneTotal / totalRequests : 0;

    const grouped = new Map<string, CategoryStat>();
    items.forEach((item) => {
      const existing = grouped.get(item.category);
      if (existing) {
        existing.total += 1;
        if (item.status === 'done') existing.done += 1;
        if (item.priority === 'urgent' && item.status === 'open') existing.urgent += 1;
        existing.volunteers += item.volunteersNeeded;
      } else {
        grouped.set(item.category, {
          label: item.category,
          shortLabel: shortenCategory(item.category),
          total: 1,
          done: item.status === 'done' ? 1 : 0,
          urgent: item.priority === 'urgent' && item.status === 'open' ? 1 : 0,
          volunteers: item.volunteersNeeded,
        });
      }
    });

    stats = Array.from(grouped.values());
    const maxCount = Math.max(1, ...stats.map((s) => s.total));

    targetHeights = stats.map((s) => Math.round((s.total / maxCount) * (chartMaxHeight - 18)));
    if (currentHeights.length !== targetHeights.length) {
      currentHeights = targetHeights.map((_, i) => currentHeights[i] ?? 0);
    }
  };

  const drawFrame = () => {
    if (!ctx) return;

    // Очищаємо все полотно перед перемальовуванням кадру
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Горизонтальні лінії сітки для стовпчикової діаграми
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i += 1) {
      const y = chartTop + (chartMaxHeight / 3) * i;
      ctx.beginPath();
      ctx.moveTo(chartLeft, y);
      ctx.lineTo(chartLeft + barsAreaWidth, y);
      ctx.stroke();
    }

    barRects = [];

    if (stats.length === 0) {
      ctx.fillStyle = '#64748b';
      ctx.font = '14px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Немає даних для побудови графіка', chartLeft + barsAreaWidth / 2, canvas.height / 2);
    } else {
      const slotWidth = barsAreaWidth / stats.length;
      const barWidth = Math.min(48, Math.max(22, slotWidth * 0.56));

      stats.forEach((stat, index) => {
        // Плавне наближення поточної висоти стовпчика до цільової
        const targetH = targetHeights[index] ?? 0;
        const prevH = currentHeights[index] ?? 0;
        const nextH = prevH + (targetH - prevH) * 0.14;
        currentHeights[index] = Math.abs(targetH - nextH) < 0.4 ? targetH : nextH;

        const barHeight = Math.max(4, currentHeights[index]);
        const x = chartLeft + index * slotWidth + (slotWidth - barWidth) / 2;
        const y = chartBottom - barHeight;

        barRects.push({ x, y, width: barWidth, height: barHeight, stat });

        const isHovered = index === hoveredIndex;
        ctx.fillStyle = isHovered ? '#111e12' : stat.urgent > 0 ? '#b91c1c' : '#6E7B71';
        ctx.fillRect(x, y, barWidth, barHeight);

        // Частка виконаних запитів у межах цього напрямку
        if (stat.done > 0 && stat.total > 0) {
          const donePartHeight = (stat.done / stat.total) * barHeight;
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(x, y, barWidth, donePartHeight);
        }

        // Значення над стовпчиком
        ctx.fillStyle = '#1e293b';
        ctx.font = '600 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(stat.total), x + barWidth / 2, y - 7);

        // Підпис напрямку під віссю
        ctx.fillStyle = '#475569';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText(stat.shortLabel, x + barWidth / 2, chartBottom + 18);
      });
    }

    // Плавна зміна частки виконаних запитів для кільцевого індикатора праворуч
    currentDoneRatio += (targetDoneRatio - currentDoneRatio) * 0.12;
    if (Math.abs(targetDoneRatio - currentDoneRatio) < 0.002) {
      currentDoneRatio = targetDoneRatio;
    }

    const ringCenterX = chartLeft + barsAreaWidth + (canvas.width - (chartLeft + barsAreaWidth)) / 2;
    const ringCenterY = canvas.height / 2 - 4;
    const ringRadius = 56;

    // Фонове кільце
    ctx.beginPath();
    ctx.arc(ringCenterX, ringCenterY, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 12;
    ctx.stroke();

    // Заповнена дуга виконаних запитів
    if (currentDoneRatio > 0) {
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + Math.PI * 2 * currentDoneRatio;
      ctx.beginPath();
      ctx.arc(ringCenterX, ringCenterY, ringRadius, startAngle, endAngle);
      ctx.strokeStyle = '#6E7B71';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineCap = 'butt';
    }

    // Обертовий маркер активного моніторингу з використанням save/translate/rotate/restore
    ctx.save();
    ctx.translate(ringCenterX, ringCenterY);
    ctx.rotate(pulseAngle);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius + 10, 0, Math.PI * 0.28);
    ctx.strokeStyle = 'rgba(110, 123, 113, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Текст у центрі кільця
    ctx.fillStyle = '#111e12';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(currentDoneRatio * 100)}%`, ringCenterX, ringCenterY + 5);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('виконано', ringCenterX, ringCenterY + 22);
    ctx.fillText(`Усього: ${totalRequests}`, ringCenterX, ringCenterY + ringRadius + 28);

    pulseAngle += 0.025;

    if (isAnimating) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  const handleMouseMove = (event: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (event.clientX - rect.left) * scaleX;
    const mouseY = (event.clientY - rect.top) * scaleY;

    let foundIndex = -1;
    barRects.forEach((bar, idx) => {
      if (
        mouseX >= bar.x &&
        mouseX <= bar.x + bar.width &&
        mouseY >= bar.y - 16 &&
        mouseY <= chartBottom + 20
      ) {
        foundIndex = idx;
      }
    });

    if (foundIndex !== hoveredIndex) {
      hoveredIndex = foundIndex;
      if (!isAnimating) {
        drawFrame();
      }
    }

    if (hoverInfoEl) {
      if (foundIndex >= 0 && barRects[foundIndex]) {
        const s = barRects[foundIndex].stat;
        hoverInfoEl.textContent = `${s.label}: запитів ${s.total} (виконано: ${s.done}, термінових: ${s.urgent}), потрібно осіб: ${s.volunteers}`;
      } else {
        hoverInfoEl.textContent = 'Наведіть курсор на стовпчик діаграми, щоб переглянути деталі напрямку.';
      }
    }
  };

  const handleMouseLeave = () => {
    hoveredIndex = -1;
    if (hoverInfoEl) {
      hoverInfoEl.textContent = 'Наведіть курсор на стовпчик діаграми, щоб переглянути деталі напрямку.';
    }
    if (!isAnimating) {
      drawFrame();
    }
  };

  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('mouseleave', handleMouseLeave);

  rafId = requestAnimationFrame(drawFrame);

  return {
    updateData(items: SupportRequest[]) {
      computeTargets(items);
      if (!isAnimating) {
        drawFrame();
      }
    },
    toggleAnimation() {
      isAnimating = !isAnimating;
      if (isAnimating) {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(drawFrame);
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return isAnimating;
    },
    destroy() {
      isAnimating = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    },
  };
}
