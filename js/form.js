/**
 * ЗЕРНО 7 — учебная форма-макет: UTM, request_id и проверка полей.
 * Данные никуда не отправляются и не сохраняются — это демонстрация интерфейса.
 * События отправляются только через window.Zerno7Analytics (см. js/analytics.js).
 */
(function () {
  'use strict';

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  /* ---------- UTM: читаем из адреса и храним в sessionStorage ---------- */
  function readUtmFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var found = {};
    var has = false;
    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) { found[key] = value.slice(0, 100); has = true; }
    });
    if (has) {
      try {
        sessionStorage.setItem('zerno7_utm', JSON.stringify(found));
        sessionStorage.setItem('zerno7_landing', window.location.pathname + window.location.search);
      } catch (e) {}
      return found;
    }
    try {
      return JSON.parse(sessionStorage.getItem('zerno7_utm') || '{}');
    } catch (e) {
      return {};
    }
  }

  var utm = readUtmFromUrl();

  /* ---------- request_id ---------- */
  function newRequestId() {
    var uuid;
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      uuid = window.crypto.randomUUID();
    } else {
      uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0;
        var v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
      });
    }
    return 'REQ-' + uuid;
  }

  var form = document.querySelector('[data-lead-form]');
  if (!form) return;

  var requestField = form.querySelector('[name="request_id"]');
  if (requestField) {
    var saved = null;
    try { saved = sessionStorage.getItem('zerno7_request_id'); } catch (e) {}
    requestField.value = saved || newRequestId();
  }

  function fillHiddenUtm() {
    UTM_KEYS.forEach(function (key) {
      var input = form.querySelector('[name="' + key + '"]');
      if (input) input.value = utm[key] || '';
    });
  }
  fillHiddenUtm();

  /* ---------- Предзаполнение курса и месяца из адреса/потока ---------- */
  var params = new URLSearchParams(window.location.search);
  var courseSelect = form.querySelector('[name="course"]');
  var monthSelect = form.querySelector('[name="start_month"]');
  var stream = null;
  try { stream = JSON.parse(sessionStorage.getItem('zerno7_stream') || 'null'); } catch (e) {}
  var wantedCourse = params.get('course') || (stream && stream.course);
  var wantedMonth = params.get('month') || (stream && stream.month);
  if (wantedCourse && courseSelect) courseSelect.value = wantedCourse;
  if (wantedMonth && monthSelect) monthSelect.value = wantedMonth;

  /* ---------- Проверка полей ---------- */
  function setError(field, message) {
    var box = form.querySelector('[data-error-for="' + field.name + '"]');
    field.setAttribute('aria-invalid', 'true');
    if (box) {
      box.textContent = message;
      box.classList.add('is-visible');
    }
  }

  function clearError(field) {
    var box = form.querySelector('[data-error-for="' + field.name + '"]');
    field.removeAttribute('aria-invalid');
    if (box) {
      box.textContent = '';
      box.classList.remove('is-visible');
    }
  }

  function normalizePhone(value) {
    var digits = value.replace(/[^\d]/g, '');
    if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) {
      return '+7' + digits.slice(1);
    }
    if (digits.length === 10) return '+7' + digits;
    return '';
  }

  function validate() {
    var errors = [];
    var name = form.elements.name;
    var phone = form.elements.phone;
    var email = form.elements.email;
    var course = form.elements.course;
    var month = form.elements.start_month;
    var consent = form.elements.consent;
    var phoneValue = normalizePhone(phone.value);

    if (name.value.trim().length < 2 || name.value.trim().length > 60) {
      errors.push([name, 'Введите имя — от 2 до 60 символов.']);
    }
    if (!phoneValue) {
      errors.push([phone, 'Введите телефон в формате +7 900 000-00-00.']);
    }
    if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) {
      errors.push([email, 'Проверьте адрес почты: он должен содержать @ и точку.']);
    }
    if (!course.value) {
      errors.push([course, 'Выберите курс.']);
    }
    if (!month.value) {
      errors.push([month, 'Выберите месяц старта.']);
    }
    if (!consent.checked) {
      errors.push([consent, 'Без согласия с политикой конфиденциальности заявку отправить нельзя.']);
    }
    return { errors: errors, phone: phoneValue };
  }

  form.querySelectorAll('input, select').forEach(function (field) {
    field.addEventListener('input', function () { clearError(field); });
    field.addEventListener('change', function () { clearError(field); });
  });

  /* ---------- Отправка ---------- */
  var submit = form.querySelector('[type="submit"]');
  var status = form.querySelector('[data-form-status]');

  function showStatus(text, type) {
    if (!status) return;
    status.textContent = text;
    status.className = 'form-status is-visible ' + (type === 'success' ? 'is-success' : 'is-error');
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (submit.disabled) return;
    form.querySelectorAll('.field-error').forEach(function (box) {
      box.classList.remove('is-visible');
    });

    var checked = validate();
    if (checked.errors.length) {
      checked.errors.forEach(function (pair) {
        setError(pair[0], pair[1]);
      });
      showStatus('Проверьте выделенные поля — заявка пока не отправлена.', 'error');
      var first = checked.errors[0][0];
      if (first && first.focus) first.focus();
      if (window.Zerno7Analytics) {
        window.Zerno7Analytics.track('form_error', {
          field_name: checked.errors[0][0].name,
          error_type: 'validation'
        });
      }
      return;
    }

    // Для демонстрации нужен только номер заявки.
    // Имя, телефон, почту, курс и источник никуда не передаём и не сохраняем.
    var demoId = requestField ? requestField.value : newRequestId();

    submit.disabled = true;
    var label = submit.textContent;
    submit.textContent = 'Проверяем…';
    showStatus('Учебная форма: проверяем поля. Данные никуда не отправляются.', 'success');

    window.setTimeout(function () {
      submit.disabled = false;
      submit.textContent = label;
      showStatus('Это учебная форма-макет: данные никуда не отправлены и не сохранены. Номер демонстрационной заявки: ' + demoId + '.', 'success');
      if (requestField) requestField.value = newRequestId();
    }, 700);
  });
})();
