/**
 * ЗЕРНО 7 — все обращения к gtag('event', …) собраны в этом файле.
 * Разметка описывает кнопки атрибутами data-event и data-* с параметрами,
 * а этот скрипт находит элементы, собирает параметры и отправляет события.
 */
(function () {
  'use strict';

  var MEASUREMENT_ID = 'G-JMRJJ0PF76';
  var DEBUG = /(?:^|[?&])debug_mode=1(?:&|$)/.test(window.location.search);
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  // Метки запоминаем на первой странице входа и храним до заявки:
  // при переходе с courses.html на contacts.html адресная строка чистая,
  // и без этого заявка теряла источник.
  (function rememberUtm() {
    var params = new URLSearchParams(window.location.search);
    var found = {};
    var has = false;
    UTM_KEYS.forEach(function (key) {
      var value = params.get(key);
      if (value) { found[key] = value.slice(0, 100); has = true; }
    });
    try {
      if (has) {
        sessionStorage.setItem('zerno7_utm', JSON.stringify(found));
        sessionStorage.setItem('zerno7_landing', window.location.pathname + window.location.search);
      }
    } catch (e) {}
  }());

  // gtag объявлен в <head> каждой страницы до загрузки этого файла.
  // options — event_callback и event_timeout. В gtag это служебные ключи
  // внутри объекта параметров: gtag сам их вырезает и не отправляет в GA4.
  // Четвёртый аргумент gtag('event', …) эта версия gtag молча игнорирует,
  // поэтому кладём их в clean, а не отдельным объектом.
  function track(name, params, options) {
    if (typeof window.gtag !== 'function') {
      if (options && typeof options.event_callback === 'function') options.event_callback();
      return;
    }
    var clean = {};
    Object.keys(params || {}).forEach(function (key) {
      var value = params[key];
      if (value === undefined || value === null || value === '') return;
      clean[key] = String(value).slice(0, 100);
    });
    if (options && typeof options.event_callback === 'function') {
      clean.event_callback = options.event_callback;
    }
    if (options && options.event_timeout) {
      clean.event_timeout = options.event_timeout;
    }
    if (DEBUG) clean.debug_mode = true;
    window.gtag('event', name, clean);
  }

  function camelToSnake(value) {
    return value.replace(/-/g, '_');
  }

  // Собирает параметры из data-* атрибутов элемента.
  function paramsFrom(el) {
    var params = {};
    Array.prototype.forEach.call(el.attributes, function (attr) {
      if (attr.name.indexOf('data-') !== 0) return;
      var key = camelToSnake(attr.name.slice(5));
      if (key === 'event') return;
      params[key] = attr.value;
    });
    return params;
  }

  // Делегирование кликов: одно событие на любой элемент с data-event.
  // Если событие ведёт на другую страницу сайта, сначала отправляем хит,
  // а переход выполняем из event_callback — иначе gtag не успевает
  // отправить запрос и событие теряется при выгрузке страницы.
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-event]');
    if (!el) return;
    var name = el.getAttribute('data-event');
    if (!name) return;
    var link = el.closest('a[href]');
    var options = null;
    if (
      link && event.button === 0 &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
      (!link.target || link.target === '_self')
    ) {
      var raw = link.getAttribute('href') || '';
      var sameSite = link.host === window.location.host;
      var hashOnly = raw.charAt(0) === '#';
      var special = /^(mailto|tel|javascript):/i.test(raw);
      if (sameSite && !hashOnly && !special) {
        event.preventDefault();
        options = {
          event_callback: function () { window.location.href = link.href; },
          event_timeout: 1500
        };
      }
    }
    track(name, paramsFrom(el), options);
  });

  // Изменение фильтра меню.
  document.addEventListener('change', function (event) {
    var el = event.target.closest('[data-event-change]');
    if (el) track(el.getAttribute('data-event-change'), paramsFrom(el));
  });

  /**
   * Публичный API для form.js: единственное место, где form.js может
   * попросить отправить событие, не вызывая gtag напрямую.
   */
  window.Zerno7Analytics = {
    track: track,
    measurementId: MEASUREMENT_ID
  };
})();
