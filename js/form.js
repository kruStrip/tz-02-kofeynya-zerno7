/**
 * ЗЕРНО 7 — форма заявки: UTM, request_id, проверка полей и отправка в Apps Script.
 * События отправляются только через window.Zerno7Analytics (см. js/analytics.js).
 */
(function () {
  'use strict';

  // Адрес веб-приложения Apps Script. Публичный, без ключей и паролей.
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwlUPY2XdxBMvPPqBJLmfBFlJjQKolSY14q4PFlWDlZ8RZcyIbUYlDgOk53R_9BtTwv/exec';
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
      errors.push([consent, 'Без согласия на обработку персональных данных заявку отправить нельзя.']);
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

    var payload = {
      request_id: requestField ? requestField.value : newRequestId(),
      name: form.elements.name.value.trim(),
      phone: checked.phone,
      email: form.elements.email.value.trim(),
      course: courseSelect.value,
      start_month: monthSelect.value,
      utm_source: utm.utm_source || '',
      utm_medium: utm.utm_medium || '',
      utm_campaign: utm.utm_campaign || '',
      utm_content: utm.utm_content || '',
      consent: true
    };

    submit.disabled = true;
    var label = submit.textContent;
    submit.textContent = 'Отправляем…';
    showStatus('Отправляем заявку. Обычно это занимает несколько секунд.', 'success');

    fetch(ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data && data.duplicate === true) {
          /* Приёмник уже записал заявку с этим request_id (раздел 6.2, испытание И-05).
             Вторую строку он не создаёт, поэтому показываем понятный текст без события form_error:
             ошибки отправки нет, заявка уже принята. Номер меняем, чтобы следующий клик
             отправлял уже новую заявку. */
          if (requestField) requestField.value = newRequestId();
          try { sessionStorage.removeItem('zerno7_request_id'); } catch (e) {}
          submit.disabled = false;
          submit.textContent = label;
          showStatus('Эта заявка уже отправлена — мы её получили. Если нужна ещё одна, проверьте данные и нажмите кнопку снова.', 'error');
          return;
        }
        if (!data || data.ok !== true) {
          throw new Error((data && data.error) || 'Сервер не принял заявку.');
        }
        try {
          sessionStorage.setItem('zerno7_request_id', payload.request_id);
          sessionStorage.setItem('zerno7_lead', JSON.stringify({
            request_id: payload.request_id,
            course: payload.course,
            name: payload.name
          }));
        } catch (e) {}
        if (window.Zerno7Analytics) {
          var goToThanks = function () {
            if (goToThanks.done) return;
            goToThanks.done = true;
            window.location.href = 'thanks.html?request_id=' + encodeURIComponent(payload.request_id);
          };
          window.Zerno7Analytics.track('generate_lead', {
            lead_course: payload.course,
            lead_source: payload.utm_source || 'direct'
          }, { event_callback: goToThanks, event_timeout: 2000 });
          window.setTimeout(goToThanks, 1500);
        } else {
          window.location.href = 'thanks.html?request_id=' + encodeURIComponent(payload.request_id);
        }
      })
      .catch(function (error) {
        submit.disabled = false;
        submit.textContent = label;
        showStatus('Не получилось отправить заявку. Проверьте связь и попробуйте ещё раз — данные не потеряны.', 'error');
        if (window.Zerno7Analytics) {
          window.Zerno7Analytics.track('form_error', {
            field_name: 'form',
            error_type: 'server'
          });
        }
        if (window.console && console.warn) console.warn('Lead send failed:', error.message);
      });
  });
})();
