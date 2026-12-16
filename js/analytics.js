/**
 * ЗЕРНО 7 — все обращения к gtag('event', …) собраны в этом файле.
 * Разметка описывает кнопки атрибутами data-event и data-* с параметрами,
 * а этот скрипт находит элементы, собирает параметры и отправляет события.
 */
(function () {
  'use strict';

  var MEASUREMENT_ID = 'G-JMRJJ0PF76';

  // gtag объявлен в <head> каждой страницы до загрузки этого файла.
  // options — необязательные параметры gtag: event_callback, event_timeout.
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
    if (options) {
      Object.keys(options).forEach(function (key) { clean[key] = options[key]; });
    }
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
  document.addEventListener('click', function (event) {
    var el = event.target.closest('[data-event]');
    if (!el) return;
    var name = el.getAttribute('data-event');
    if (!name) return;
    track(name, paramsFrom(el));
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
