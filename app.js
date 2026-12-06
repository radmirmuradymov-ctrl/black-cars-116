(() => {
  'use strict';

  const WASH_PRICES = {
    sedan: { label: 'Седан', price: 'от\u00A01\u00A0800\u00A0₽', draftPrice: 'от 1 800 ₽' },
    crossover: { label: 'Кроссовер', price: 'от\u00A02\u00A0000\u00A0₽', draftPrice: 'от 2 000 ₽' },
    'large-crossover': { label: 'Большой кроссовер', price: 'от\u00A02\u00A0200\u00A0₽', draftPrice: 'от 2 200 ₽' }
  };

  const STUDIO_WA = 'https://wa.me/79393932504';
  const STUDIO_TG = 'https://t.me/BlaCk_Doni';

  // Мобильное меню
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню навигации' : 'Открыть меню навигации');
    mobileMenu.hidden = !open;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Калькулятор и черновик сообщения
  const calcPanel = document.getElementById('calculator');
  const bookingDialog = document.createElement('dialog');
  bookingDialog.id = 'booking-dialog';
  bookingDialog.className = 'booking-dialog';
  bookingDialog.setAttribute('aria-labelledby', 'booking-dialog-title');
  bookingDialog.innerHTML = `
    <div class="booking-dialog-inner">
      <header class="booking-dialog-heading">
        <h2 id="booking-dialog-title" tabindex="-1">Подготовить сообщение</h2>
        <button class="booking-dialog-close" type="button" aria-label="Закрыть форму">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18"/>
          </svg>
        </button>
      </header>
      <div class="booking-form-slot"></div>
    </div>`;
  document.body.append(bookingDialog);

  const bookingTitle = bookingDialog.querySelector('#booking-dialog-title');
  const bookingFormSlot = bookingDialog.querySelector('.booking-form-slot');
  const formTemplate = document.createElement('template');
  formTemplate.innerHTML = `
    <div class="calc-panel">
      <div class="calc-head">
        <h3 id="calc-heading">Калькулятор и черновик сообщения</h3>
        <p>Выберите одну или обе услуги — текст для студии соберётся сразу.</p>
      </div>

      <fieldset class="calc-fieldset">
        <legend class="calc-label">Услуги</legend>
        <div class="service-checks">
          <label class="service-check" for="svc-wash">
            <input type="checkbox" id="svc-wash" name="service" value="wash">
            <span class="check-box" aria-hidden="true"></span>
            <span class="check-text">
              <strong>Комплексная мойка Standard</strong>
              <span>Седан, кроссовер или большой кроссовер</span>
            </span>
          </label>

          <label class="service-check" for="svc-tint">
            <input type="checkbox" id="svc-tint" name="service" value="tint">
            <span class="check-box" aria-hidden="true"></span>
            <span class="check-text">
              <strong>Растонировка и тонировка</strong>
              <span>от 500 ₽ · точную цену уточнит студия</span>
            </span>
          </label>
        </div>
      </fieldset>
      <div class="calc-field" id="body-type-field" hidden>
        <label class="calc-label" for="body-type">Тип кузова</label>
        <select class="calc-select" id="body-type" name="bodyType">
          <option value="">Выберите тип кузова</option>
          <option value="sedan">Седан — от 1 800 ₽</option>
          <option value="crossover">Кроссовер — от 2 000 ₽</option>
          <option value="large-crossover">Большой кроссовер — от 2 200 ₽</option>
        </select>
        <div class="body-quick-choices" role="group" aria-label="Быстрый выбор типа кузова">
          <button type="button" class="body-chip" data-body-btn="sedan" aria-pressed="false">Седан</button>
          <button type="button" class="body-chip" data-body-btn="crossover" aria-pressed="false">Кроссовер</button>
          <button type="button" class="body-chip" data-body-btn="large-crossover" aria-pressed="false">Большой кроссовер</button>
        </div>
      </div>

      <div class="calc-summary" id="calc-summary" aria-live="polite">
        <div class="summary-main" id="calc-price-main">Выберите услугу выше</div>
        <div class="summary-note" id="calc-price-note">Покажем ориентир по прайсу и подготовим текст для отправки в студию.</div>
      </div>

      <div class="calc-extras">
        <div class="calc-field">
          <label class="calc-label" for="car-model">Автомобиль (по желанию)</label>
          <input class="calc-input" type="text" id="car-model" placeholder="Например, Toyota Camry" autocomplete="off" maxlength="100">
        </div>
        <div class="calc-field">
          <label class="calc-label" for="visit-comment">Пожелания (по желанию)</label>
          <input class="calc-input" type="text" id="visit-comment" placeholder="Например, завтра к 15:00" autocomplete="off" maxlength="240">
        </div>
      </div>

      <div class="draft-block">
        <div class="draft-header">
          <span class="draft-title">Предпросмотр черновика</span>
          <span class="draft-status" id="copy-status" aria-live="polite"></span>
        </div>
        <pre class="draft-preview" id="draft-preview"></pre>
        <div class="draft-actions">
          <button class="btn btn-primary" type="button" id="copy-draft-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            Скопировать черновик
          </button>
          <a class="btn btn-outline" id="wa-draft-link" href="https://wa.me/79393932504" target="_blank" rel="noopener noreferrer">Открыть WhatsApp</a>
          <a class="btn btn-outline" id="tg-draft-link" href="https://t.me/BlaCk_Doni" target="_blank" rel="noopener noreferrer">Открыть Telegram</a>
        </div>
        <p class="draft-hint">Посетитель отправляет сообщение самостоятельно: скопируйте текст или перейдите в мессенджер.</p>
      </div>
    </div>
  `;
  const bookingForm = formTemplate.content.firstElementChild;
  (calcPanel || bookingFormSlot).append(bookingForm);

  const bookingHeading = {
    wash: 'Записаться на мойку',
    tint: 'Записаться на тонировку'
  };
  let bookingOpener;
  const washCheckbox = document.getElementById('svc-wash');
  const tintCheckbox = document.getElementById('svc-tint');
  const bodyField = document.getElementById('body-type-field');
  const bodySelect = document.getElementById('body-type');
  const bodyChips = Array.from(document.querySelectorAll('[data-body-btn]'));
  const priceMain = document.getElementById('calc-price-main');
  const priceNote = document.getElementById('calc-price-note');
  const carModelInput = document.getElementById('car-model');
  const commentInput = document.getElementById('visit-comment');
  const draftPreview = document.getElementById('draft-preview');
  const copyBtn = document.getElementById('copy-draft-btn');
  const copyStatus = document.getElementById('copy-status');
  const waLink = document.getElementById('wa-draft-link');
  const tgLink = document.getElementById('tg-draft-link');
  const priceRows = Array.from(document.querySelectorAll('.price-row'));

  let copyTimer = null;

  function clearCopyStatus() {
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = null;
    }
    if (copyStatus) {
      copyStatus.textContent = '';
    }
  }

  function syncBodyChips(selectedBody) {
    bodyChips.forEach((chip) => {
      const isActive = chip.dataset.bodyBtn === selectedBody;
      chip.setAttribute('aria-pressed', String(isActive));
    });
  }

  function syncPriceTableHighlight(hasWash, hasTint, selectedBody) {
    priceRows.forEach((row) => {
      const pick = row.dataset.pricePick;
      const body = row.dataset.body || '';
      const active =
        (pick === 'wash' && hasWash && body === selectedBody) ||
        (pick === 'tint' && hasTint);
      row.classList.toggle('is-selected', active);
    });
  }

  function buildDraft(hasWash, hasTint, selectedBody) {
    const lines = ['Здравствуйте! Хочу записаться в Black Cars 116.'];
    const bodyInfo = WASH_PRICES[selectedBody] || null;

    if (hasWash && hasTint) {
      lines.push('Услуги: Комплексная мойка Standard, Растонировка и тонировка.');
      if (bodyInfo) {
        lines.push(`Тип кузова: ${bodyInfo.label} (мойка ${bodyInfo.draftPrice}).`);
      } else {
        lines.push('Тип кузова: не указан.');
      }
      lines.push('Уточните, пожалуйста, точную стоимость тонировки.');
    } else if (hasWash) {
      lines.push('Услуга: Комплексная мойка Standard.');
      if (bodyInfo) {
        lines.push(`Тип кузова: ${bodyInfo.label} (${bodyInfo.draftPrice}).`);
      } else {
        lines.push('Тип кузова: не указан (подскажите, пожалуйста, точную стоимость).');
      }
    } else if (hasTint) {
      lines.push('Услуга: Растонировка и тонировка (от 500 ₽).');
      lines.push('Уточните, пожалуйста, точную стоимость тонировки для моего автомобиля.');
    } else {
      lines[0] = 'Здравствуйте! Хочу уточнить стоимость услуг и свободное время в Black Cars 116.';
    }

    const carModel = carModelInput ? carModelInput.value.trim() : '';
    const comment = commentInput ? commentInput.value.trim() : '';

    if (carModel) {
      lines.push(`Автомобиль: ${carModel}.`);
    }
    if (comment) {
      lines.push(`Комментарий: ${comment}.`);
    }

    return lines.join('\n');
  }

  function updateCalculator() {
    if (!priceMain || !priceNote) return;
    const hasWash = Boolean(washCheckbox && washCheckbox.checked);
    const hasTint = Boolean(tintCheckbox && tintCheckbox.checked);
    const selectedBody = bodySelect ? bodySelect.value : '';
    const bodyInfo = WASH_PRICES[selectedBody] || null;

    // Для мойки показываем тип кузова, для одной тонировки — скрываем
    if (bodyField) {
      bodyField.hidden = !hasWash;
    }

    syncBodyChips(selectedBody);
    syncPriceTableHighlight(hasWash, hasTint, selectedBody);

    if (hasWash && hasTint) {
      if (bodyInfo) {
        priceMain.textContent = `Мойка (${bodyInfo.label}): ${bodyInfo.price}`;
        priceNote.textContent = 'Стоимость тонировки уточнит студия.';
      } else {
        priceMain.textContent = 'Укажите тип кузова для расчёта мойки';
        priceNote.textContent = 'Стоимость тонировки уточнит студия.';
      }
    } else if (hasWash) {
      if (bodyInfo) {
        priceMain.textContent = bodyInfo.price;
        priceNote.textContent = `Комплексная мойка Standard · ${bodyInfo.label}`;
      } else {
        priceMain.textContent = 'Укажите тип кузова';
        priceNote.textContent = 'Цена мойки зависит от типа кузова.';
      }
    } else if (hasTint) {
      priceMain.textContent = 'от\u00A0500\u00A0₽';
      priceNote.textContent = 'Растонировка и тонировка · точную стоимость уточнит студия.';
    } else {
      priceMain.textContent = 'Выберите услугу выше';
      priceNote.textContent = 'Покажем ориентир по прайсу и подготовим текст для отправки в студию.';
    }

    const draftText = buildDraft(hasWash, hasTint, selectedBody);
    if (draftPreview) {
      draftPreview.textContent = draftText;
    }

    const encoded = encodeURIComponent(draftText);
    if (waLink) {
      waLink.href = `${STUDIO_WA}?text=${encoded}`;
    }
    if (tgLink) {
      tgLink.href = `${STUDIO_TG}?text=${encoded}`;
    }
  }

  if (washCheckbox) {
    washCheckbox.addEventListener('change', () => {
      clearCopyStatus();
      updateCalculator();
    });
  }

  if (tintCheckbox) {
    tintCheckbox.addEventListener('change', () => {
      clearCopyStatus();
      updateCalculator();
    });
  }

  if (bodySelect) {
    bodySelect.addEventListener('change', () => {
      clearCopyStatus();
      updateCalculator();
    });
  }

  bodyChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      if (!bodySelect) return;
      bodySelect.value = chip.dataset.bodyBtn || '';
      clearCopyStatus();
      updateCalculator();
    });
  });

  if (carModelInput) {
    carModelInput.addEventListener('input', () => {
      clearCopyStatus();
      updateCalculator();
    });
  }

  if (commentInput) {
    commentInput.addEventListener('input', () => {
      clearCopyStatus();
      updateCalculator();
    });
  }

  // Клик по строкам компактного прайса
  priceRows.forEach((row) => {
    row.addEventListener('click', () => {
      const pick = row.dataset.pricePick;
      const body = row.dataset.body || '';

      if (pick === 'wash' && washCheckbox) {
        washCheckbox.checked = true;
        if (bodySelect && body) {
          bodySelect.value = body;
        }
      } else if (pick === 'tint' && tintCheckbox) {
        tintCheckbox.checked = true;
      }

      clearCopyStatus();
      updateCalculator();
      if (calcPanel && window.innerWidth <= 1060) {
        calcPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Копирование черновика с резервным способом для локального file:// открытия
  function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  async function copyDraft() {
    const text = draftPreview ? draftPreview.textContent : '';
    if (!text) return;

    let copied = false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (_) {
        copied = fallbackCopyText(text);
      }
    } else {
      copied = fallbackCopyText(text);
    }

    if (copyStatus) {
      copyStatus.textContent = copied
        ? 'Черновик скопирован'
        : 'Выделите и скопируйте текст вручную';
    }

    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      if (copyStatus) copyStatus.textContent = '';
    }, 3500);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', copyDraft);
  }

  document.querySelectorAll('[data-open-booking]').forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', bookingDialog.id);
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();

      const service = link.dataset.openBooking;
      if (service) {
        washCheckbox.checked = service === 'wash';
        tintCheckbox.checked = service === 'tint';
      }
      bookingTitle.textContent = bookingHeading[service] || 'Подготовить сообщение';
      bookingOpener = link;
      if (calcPanel && bookingForm.parentElement === calcPanel) {
        calcPanel.style.minHeight = `${bookingForm.offsetHeight}px`;
        bookingFormSlot.append(bookingForm);
      }

      updateCalculator();
      bookingDialog.showModal();
      bookingDialog.scrollTop = 0;
      bookingTitle.focus({ preventScroll: true });
    });
  });

  bookingDialog.querySelector('.booking-dialog-close').addEventListener('click', () => bookingDialog.close());
  bookingDialog.addEventListener('click', (event) => {
    if (event.target === bookingDialog) bookingDialog.close();
  });
  bookingDialog.addEventListener('close', () => {
    if (calcPanel) {
      calcPanel.append(bookingForm);
      calcPanel.style.minHeight = '';
    }
    const returnTarget = bookingOpener?.getClientRects().length ? bookingOpener : menuToggle;
    returnTarget?.focus({ preventScroll: true });
  });

  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const track = carousel.querySelector('.review-track');
    const cards = Array.from(carousel.querySelectorAll('[data-review-card]'));
    const dots = Array.from(carousel.querySelectorAll('.review-dot'));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeIndex = 0;
    let scrollTimer;

    function selectReview(index) {
      activeIndex = index;
      cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
      dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
    }

    function scrollToReview(index) {
      const next = (index + cards.length) % cards.length;
      const card = cards[next];
      selectReview(next);
      track.scrollTo({
        left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2,
        behavior: motion.matches ? 'instant' : 'smooth'
      });
    }

    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        const center = track.scrollLeft + track.clientWidth / 2;
        const distance = (card) => Math.abs(center - card.offsetLeft - card.offsetWidth / 2);
        const closest = cards.reduce((best, card) => distance(card) < distance(best) ? card : best);
        selectReview(cards.indexOf(closest));
      }, 120);
    }, { passive: true });

    track.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      scrollToReview(activeIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    carousel.querySelector('[data-review-prev]').addEventListener('click', () => scrollToReview(activeIndex - 1));
    carousel.querySelector('[data-review-next]').addEventListener('click', () => scrollToReview(activeIndex + 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => scrollToReview(index)));
    carousel.querySelector('[data-review-controls]').hidden = false;
    carousel.classList.add('is-enhanced');
  }

  const quickContact = document.querySelector('.quick-contact');
  if (quickContact) {
    document.addEventListener('pointerdown', (event) => {
      if (quickContact.open && !quickContact.contains(event.target)) quickContact.open = false;
    });
    quickContact.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !quickContact.open) return;
      quickContact.open = false;
      quickContact.querySelector('summary').focus();
    });
  }

  // Лайтбокс для фотографий работ
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxClose = document.getElementById('lightbox-close');
  const workButtons = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  let currentIndex = 0;

  function renderLightbox(index) {
    if (!workButtons.length || !lightboxImg) return;
    currentIndex = (index + workButtons.length) % workButtons.length;
    const item = workButtons[currentIndex];
    lightboxImg.src = item.dataset.lightboxSrc || '';
    lightboxImg.alt = item.dataset.lightboxAlt || '';
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentIndex + 1} / ${workButtons.length}`;
    }
  }

  if (lightbox && workButtons.length) {
    workButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        renderLightbox(idx);
        document.body.classList.add('lightbox-open');
        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
        } else {
          lightbox.setAttribute('open', '');
        }
      });
    });

    lightbox.addEventListener('close', () => {
      document.body.classList.remove('lightbox-open');
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightbox(currentIndex + 1));
    }
    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });

    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
      if (event.key === 'ArrowRight') renderLightbox(currentIndex + 1);
    });
  }

  // Ссылки со страниц услуг открывают расчёт с нужной услугой.
  const requestedService = new URLSearchParams(location.search).get('service');
  if (requestedService === 'wash' && washCheckbox) washCheckbox.checked = true;
  if (requestedService === 'tint' && tintCheckbox) tintCheckbox.checked = true;
  updateCalculator();
})();
