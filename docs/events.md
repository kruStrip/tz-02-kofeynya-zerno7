# Таблица событий GA4

Ресурс: **«ЗЕРНО 7 — сайт»**, поток `https://zerno7.vercel.app`, идентификатор **G-JMRJJ0PF76**. Часовой пояс GMT+03:00, валюта — рубль.

Все программируемые события — 14 штук — проходят через один файл `js/analytics.js`. Прямых вызовов `gtag('event', …)` в других файлах нет: `form.js` и `site.js` обращаются к `window.Zerno7Analytics.track`, а разметка описывает кнопки атрибутами `data-event` и `data-*`. Шесть событий собирает расширенная статистика GA4 без кода.

## Как устроена отправка

1. В `<head>` каждой страницы стоит тег `gtag.js` с `G-JMRJJ0PF76`.
2. `js/analytics.js` вешает делегированный обработчик клика на `document` (`строка 40`). Он ищет ближайший элемент с `[data-event]`, берёт имя события из `data-event`, а остальные `data-*` превращает в параметры: `data-button-name` → `button_name`, `data-page-section` → `page_section`.
3. Значения обрезаются до 100 символов, пустые не отправляются (`строки 12–21`).
4. Для событий, которые нельзя повесить на клик (тест, галерея, фильтр, копирование, ответ сервера), `site.js` и `form.js` вызывают `Zerno7Analytics.track` в нужный момент.

## События

| № | Событие | Где отправляется (файл: строка) | Когда | Параметры и примеры значений |
|---|---|---|---|---|
| 1 | `page_view` | Без кода: расширенная статистика GA4 | Открытие любой из 9 страниц, включая `404.html` | `page_location` = `https://zerno7.vercel.app/courses.html`; `page_title` = `Курсы бариста и даты потоков — «Зерно 7»` |
| 2 | `scroll` | Без кода: расширенная статистика | Прокрутка до 90 % страницы | `percent_scrolled` = `90` |
| 3 | `click` | Без кода: расширенная статистика | Переход по внешней ссылке (Яндекс Карты, соцсети) | `link_url` = `https://yandex.ru/maps/?text=…`; `outbound` = `true` |
| 4 | `file_download` | Без кода: расширенная статистика | Скачивание PDF с `courses.html` или `latte-guide.html` | `file_name` = `program-barista.pdf`; `file_extension` = `pdf` |
| 5 | `form_start` | Без кода: расширенная статистика (form interactions) | Первое взаимодействие с формой на `contacts.html` | `form_id` = `lead-form` |
| 6 | `form_submit` | Без кода: расширенная статистика (form interactions) | Нажатие «Отправить заявку» | `form_id` = `lead-form` |
| 7 | `generate_lead` | `js/form.js:219` | Только после ответа приёмника `{"ok": true}` | `lead_course` = `barista_basic`; `lead_source` = `instagram` (при пустых метках — `direct`) |
| 8 | `cta_click` | `js/analytics.js:45` (делегирование); разметка, например `index.html:68` | Клик по любой кнопке записи | `button_name` = `hero_signup`; `page_section` = `hero` |
| 9 | `view_course` | `js/analytics.js:45`; разметка `index.html:110` | Клик по карточке курса на главной | `course_name` = `latte_art` |
| 10 | `select_course_date` | `js/site.js:231` (атрибуты кнопки), отправка — `js/analytics.js:45` | Кнопка «Выбрать поток» на `courses.html` | `course_name` = `barista_basic`; `start_date` = `2027-01-13`; `month` = `jan_2027` |
| 11 | `quiz_complete` | `js/site.js:86` | После ответа на 4-й вопрос теста | `quiz_result` = `latte_art` |
| 12 | `menu_filter` | `js/site.js:175` | Переключение фильтра меню | `filter_value` = `desserts` |
| 13 | `bean_view` | `js/analytics.js:45`; разметка `beans.html:95` | Клик по карточке сорта | `bean_name` = `Эфиопия Гуджи`; `roast_level` = `light` |
| 14 | `promo_copy` | `js/site.js:195` | Копирование промокода `LATTE10` | `promo_code` = `LATTE10` |
| 15 | `contact_click` | `js/analytics.js:45`; разметка `contacts.html:54` | Клик по телефону или e-mail в шапке, контактах, подвале | `contact_type` = `phone`; `page_section` = `header` |
| 16 | `messenger_click` | `js/analytics.js:45`; разметка `contacts.html:169` | Клик по кнопке Telegram или WhatsApp | `messenger` = `telegram`; `page_section` = `contacts` |
| 17 | `social_click` | `js/analytics.js:45`; разметка `index.html:313` | Клик по иконке соцсети в подвале или на `thanks.html` | `network` = `vk`; `page_section` = `footer` |
| 18 | `form_error` | `js/form.js:171` (валидация) и `js/form.js:231` (сервер) | Форма не отправлена из-за ошибки поля или ответа приёмника | `field_name` = `phone` / `form`; `error_type` = `validation` / `server` |
| 19 | `map_open` | `js/analytics.js:45`; разметка `menu.html:220` | Клик по ссылке на карту | `map_service` = `yandex` |
| 20 | `gallery_view` | `js/site.js:132` | Открытие фотографии в галерее на главной | `photo_index` = `3` |

События 19 и 20 — «по выбору», остальные 18 обязательны.

## Пользовательские параметры (Event scope)

| Параметр | Событие | Пример значения |
|---|---|---|
| `button_name` | `cta_click` | `quiz_result` |
| `page_section` | `cta_click`, `social_click`, `contact_click`, `messenger_click` | `beans_cta` |
| `course_name` | `view_course`, `select_course_date` | `alternative` |
| `quiz_result` | `quiz_complete` | `corporate` |
| `lead_course` | `generate_lead` | `barista_basic` |
| `bean_name` | `bean_view` | `Суматра Манделинг` |
| `messenger` | `messenger_click` | `whatsapp` |

Дополнительно зарегистрированы `contact_type`, `map_service`, `network`, `filter_value`, `promo_code`, `photo_index`, `start_date`, `lead_source` — они помогают читать отчёты, но обязательными не являются.

## Ключевые события

`generate_lead`, `contact_click`, `messenger_click`. Других Key events в ресурсе нет.

## Ограничения, которые соблюдаются

- Имена и параметры — латиница в нижнем регистре, `snake_case`, имя не длиннее 40 символов.
- Значения параметров обрезаются до 100 символов.
- В GA4 не уходят имя, телефон и e-mail — ни в параметрах, ни в адресе страницы. В адресе может быть только `request_id` вида `REQ-UUID`.
- `generate_lead` не отправляется, пока приёмник не ответил `ok: true`. При ошибке сервера уходит `form_error` с `error_type=server`.
- Отладочный режим `debug_mode` включается только на время проверки и перед сдачей выключается.

## Как проверялось

Каждое событие открыто в GA4 DebugView: снимок с именем события и раскрытыми параметрами лежит в `screens/ga4/<имя>.png`. Для событий с делегированием проверялись разные страницы и кнопки, чтобы параметры не подменялись. Снимки `form_start`, `form_submit`, `file_download`, `scroll`, `click`, `page_view` сделаны из отчёта Realtime, потому что это автоматические события.
