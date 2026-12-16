/**
 * ЗЕРНО 7 — интерактив страниц: меню, тест, галерея, фильтры, потоки.
 * События здесь не отправляются напрямую: используется window.Zerno7Analytics.
 */
(function () {
  'use strict';

  /* ---------- Мобильное меню ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var header = document.querySelector('.site-header');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });
    document.querySelectorAll('.nav a').forEach(function (link) {
      link.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- Подсветка текущего пункта меню ---------- */
  var page = document.body.getAttribute('data-page');
  if (page) {
    document.querySelectorAll('.nav a').forEach(function (link) {
      if (link.getAttribute('data-nav') === page) link.setAttribute('aria-current', 'page');
    });
  }

  /* ---------- Тест «Какой курс вам подходит» ---------- */
  var quiz = document.querySelector('[data-quiz]');
  if (quiz) {
    var steps = quiz.querySelectorAll('.quiz-step');
    var result = quiz.querySelector('.quiz-result');
    var progress = quiz.querySelector('.quiz-progress i');
    var resultTitle = quiz.querySelector('[data-result-title]');
    var resultText = quiz.querySelector('[data-result-text]');
    var resultLink = quiz.querySelector('[data-result-link]');
    var current = 0;
    var scores = { barista_basic: 0, latte_art: 0, alternative: 0, corporate: 0 };
    var names = {
      barista_basic: 'Бариста с нуля',
      latte_art: 'Латте-арт',
      alternative: 'Альтернативное заваривание',
      corporate: 'Корпоративный мастер-класс'
    };
    var descriptions = {
      barista_basic: 'Пять занятий по три часа: эспрессо, молоко, питчер и стойка. Для тех, кто хочет работать в кофейне или уверенно начать с нуля.',
      latte_art: 'Три занятия для тех, кто уже умеет готовить капучино и хочет научиться рисовать молоком сердце, розетту и тюльпан.',
      alternative: 'Два занятия: воронка, аэропресс и кемекс. Для дома и для тех, кто хочет чувствовать вкус зерна без молока.',
      corporate: 'Мастер-класс для команды до 12 человек: настройка эспрессо и молока под ваше оборудование, без отрыва от смены.'
    };
    var prices = { barista_basic: '14 900 ₽', latte_art: '8 900 ₽', alternative: '5 900 ₽', corporate: '24 000 ₽' };
    var order = ['barista_basic', 'latte_art', 'alternative', 'corporate'];

    function showStep(index) {
      steps.forEach(function (step, i) {
        step.classList.toggle('is-active', i === index);
      });
      progress.style.width = ((index) / steps.length * 100) + '%';
    }

    function finish() {
      var best = order[0];
      order.forEach(function (key) {
        if (scores[key] > scores[best]) best = key;
      });
      resultTitle.textContent = names[best];
      resultText.textContent = descriptions[best] + ' Стоимость — ' + prices[best] + '.';
      resultLink.setAttribute('href', 'contacts.html?course=' + best);
      resultLink.setAttribute('data-course-name', best);
      steps.forEach(function (step) { step.classList.remove('is-active'); });
      result.classList.add('is-active');
      progress.style.width = '100%';
      if (window.Zerno7Analytics) {
        window.Zerno7Analytics.track('quiz_complete', { quiz_result: best });
      }
    }

    quiz.addEventListener('click', function (event) {
      var option = event.target.closest('.quiz-option');
      if (option) {
        scores[option.getAttribute('data-course')] += 1;
        current += 1;
        if (current >= steps.length) finish();
        else showStep(current);
        return;
      }
      var restart = event.target.closest('.quiz-restart');
      if (restart) {
        current = 0;
        scores = { barista_basic: 0, latte_art: 0, alternative: 0, corporate: 0 };
        result.classList.remove('is-active');
        showStep(0);
      }
    });

    showStep(0);
  }

  /* ---------- Галерея класса ---------- */
  var lightbox = document.querySelector('.lightbox');
  var gallery = document.querySelector('[data-gallery]');
  if (lightbox && gallery) {
    var lightboxImg = lightbox.querySelector('img');
    var caption = lightbox.querySelector('.lightbox-caption');
    var lastFocus = null;
    gallery.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-full]');
      if (!button) return;
      lastFocus = button;
      lightboxImg.src = button.getAttribute('data-full');
      lightboxImg.alt = button.querySelector('img').alt;
      caption.textContent = button.getAttribute('data-caption') || '';
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lightbox.querySelector('.lightbox-close').focus();
      if (window.Zerno7Analytics) {
        var buttons = gallery.querySelectorAll('button[data-full]');
        var index = Array.prototype.indexOf.call(buttons, button) + 1;
        window.Zerno7Analytics.track('gallery_view', { photo_index: index });
      }
    });
    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || event.target.closest('.lightbox-close')) closeLightbox();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }

  /* ---------- Фильтр меню ---------- */
  var menu = document.querySelector('[data-menu]');
  if (menu) {
    var filterButtons = menu.querySelectorAll('.filter-btn');
    var groups = menu.querySelectorAll('.menu-group');
    function applyFilter(value) {
      filterButtons.forEach(function (button) {
        var active = button.getAttribute('data-filter') === value;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      groups.forEach(function (group) {
        var items = group.querySelectorAll('.menu-item');
        var visible = 0;
        items.forEach(function (item) {
          var ok = value === 'all' || item.getAttribute('data-cat').indexOf(value) !== -1;
          item.classList.toggle('is-hidden', !ok);
          if (ok) visible += 1;
        });
        group.classList.toggle('is-visible', visible > 0);
      });
    }
    filterButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        applyFilter(button.getAttribute('data-filter'));
        if (window.Zerno7Analytics) {
          window.Zerno7Analytics.track('menu_filter', { filter_value: button.getAttribute('data-filter') });
        }
      });
    });
    applyFilter('all');
  }

  /* ---------- Промокод ---------- */
  var copyButton = document.querySelector('[data-copy]');
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var code = copyButton.getAttribute('data-copy');
      function done() {
        copyButton.textContent = 'Скопировано';
        copyButton.classList.add('is-copied');
        setTimeout(function () {
          copyButton.textContent = 'Скопировать';
          copyButton.classList.remove('is-copied');
        }, 2000);
        if (window.Zerno7Analytics) {
          window.Zerno7Analytics.track('promo_copy', { promo_code: code });
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(done);
      } else {
        var field = document.createElement('textarea');
        field.value = code;
        document.body.appendChild(field);
        field.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(field);
        done();
      }
    });
  }

  /* ---------- Потоки курсов и свободные места ---------- */
  var streamsBox = document.querySelector('[data-streams]');
  if (streamsBox) {
    var STREAMS = [
      { course: 'barista_basic', name: 'Бариста с нуля', date: '2026-12-02', label: '2 декабря 2026', month: 'dec_2026', seats: 3 },
      { course: 'barista_basic', name: 'Бариста с нуля', date: '2026-12-16', label: '16 декабря 2026', month: 'dec_2026', seats: 0 },
      { course: 'barista_basic', name: 'Бариста с нуля', date: '2027-01-13', label: '13 января 2027', month: 'jan_2027', seats: 4 },
      { course: 'latte_art', name: 'Латте-арт', date: '2026-12-07', label: '7 декабря 2026', month: 'dec_2026', seats: 2 },
      { course: 'latte_art', name: 'Латте-арт', date: '2027-01-20', label: '20 января 2027', month: 'jan_2027', seats: 5 },
      { course: 'alternative', name: 'Альтернатива', date: 'saturday', label: 'Каждая суббота', month: 'dec_2026', seats: 6 }
    ];
    STREAMS.forEach(function (stream) {
      var card = document.createElement('article');
      card.className = 'stream-card' + (stream.seats === 0 ? ' is-full' : '');
      card.innerHTML =
        '<span class="stream-course">' + stream.name + '</span>' +
        '<h4>' + stream.label + '</h4>' +
        '<span class="stream-seats">' + (stream.seats === 0 ? 'Мест нет — поток закрыт' : 'Свободно мест: ' + stream.seats) + '</span>' +
        '<button class="btn btn--sm btn--wide" type="button"' + (stream.seats === 0 ? ' disabled aria-disabled="true"' : '') +
        ' data-course-name="' + stream.course + '" data-start-date="' + stream.date + '"' +
        ' data-month="' + stream.month + '">' + (stream.seats === 0 ? 'Запись закрыта' : 'Выбрать поток') + '</button>';
      if (stream.seats === 0) {
        card.querySelector('button').textContent = 'Запись закрыта';
      } else {
        card.querySelector('button').addEventListener('click', function () {
          try {
            sessionStorage.setItem('zerno7_stream', JSON.stringify({ course: stream.course, month: stream.month, date: stream.date }));
          } catch (e) {}
          function goToForm() {
            window.location.href = 'contacts.html?course=' + stream.course + '&month=' + stream.month;
          }
          if (window.Zerno7Analytics) {
            window.Zerno7Analytics.track('select_course_date', {
              course_name: stream.course,
              start_date: stream.date,
              month: stream.month
            }, { event_callback: goToForm, event_timeout: 1500 });
          } else {
            goToForm();
          }
        });
      }
      streamsBox.appendChild(card);
    });
  }

  /* ---------- Номер заявки на странице «Спасибо» ---------- */
  var requestChip = document.querySelector('[data-request-id]');
  if (requestChip) {
    var params = new URLSearchParams(window.location.search);
    var requestId = params.get('request_id');
    if (requestId && requestId.indexOf('REQ-') === 0) {
      requestChip.textContent = requestId;
    } else {
      requestChip.textContent = 'Демонстрационный номер заявки';
    }
  }

  /* ---------- Раскрытие карточки сорта ---------- */
  document.querySelectorAll('[data-bean-details]').forEach(function (button) {
    button.addEventListener('click', function () {
      var extra = button.querySelector('.bean-extra');
      if (!extra) return;
      var open = extra.hidden;
      extra.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    });
  });
})();
