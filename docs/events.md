# Таблица событий GA4

> **Исторический документ.** 18.12.2026 счётчик GA4 отключён: тег `gtag.js`, файл `js/analytics.js` и атрибуты `data-event` удалены со всех страниц. Таблица ниже описывает настройку 16–17.12.2026 и больше не соответствует коду сайта.

Ресурс: **«ЗЕРНО 7 — сайт»**, поток `https://zerno7.vercel.app`, идентификатор **G-JMRJJ0PF76**. Часовой пояс GMT+03:00, валюта — рубль.

Все программируемые события проходят через один файл `js/analytics.js`. Прямых вызовов `gtag('event', …)` в других файлах нет: `form.js` и `site.js` обращаются к `window.Zerno7Analytics.track`, а разметка описывает кнопки атрибутами `data-event` и `data-*`. Шесть событий собирает расширенная статистика GA4 без кода.

## Как устроена отправка

1. В `<head>` каждой страницы стоит тег `gtag.js` с `G-JMRJJ0PF76`.
2. `js/analytics.js` вешает делегированный обработчик клика на `document` (`строка 78`). Он ищет ближайший элемент с `[data-event]`, берёт имя события из `data-event`, а остальные `data-*` превращает в параметры: `data-button-name` → `button_name`, `data-page-section` → `page_section`.
3. Значения обрезаются до 100 символов, пустые не отправляются (`строки 42–54`).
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
| 7 | `generate_lead` | `js/form.js:224` | Только после ответа приёмника `{"ok": true}` | `lead_course` = `barista_basic`; `lead_source` = `instagram` (при пустых метках — `direct`) |
| 8 | `cta_click` | `js/analytics.js:78` (делегирование); разметка, например `index.html:68` | Клик по любой кнопке записи | `button_name` = `hero_signup`; `page_section` = `hero` |
| 9 | `view_course` | `js/analytics.js:78`; разметка `index.html:110` | Клик по карточке курса на главной | `course_name` = `latte_art` |
| 10 | `select_course_date` | `js/site.js:244` (отправка), разметка собирается в `js/site.js:231–232` | Кнопка «Выбрать поток» на `courses.html` | `course_name` = `barista_basic`; `start_date` = `2027-01-13`; `month` = `jan_2027` |
| 11 | `quiz_complete` | `js/site.js:86` | После ответа на 4-й вопрос теста | `quiz_result` = `latte_art` |
| 12 | `menu_filter` | `js/site.js:175` | Переключение фильтра меню | `filter_value` = `desserts` |
| 13 | `bean_view` | `js/analytics.js:78`; разметка `beans.html:104` | Клик по карточке сорта | `bean_name` = `Эфиопия Гуджи`; `roast_level` = `light` |
| 14 | `promo_copy` | `js/site.js:195` | Копирование промокода `LATTE10` | `promo_code` = `LATTE10` |
| 15 | `contact_click` | `js/analytics.js:78`; разметка `contacts.html:53` | Клик по телефону или e-mail в шапке, контактах, подвале | `contact_type` = `phone`; `page_section` = `header` |
| 16 | `messenger_click` | `js/analytics.js:78`; разметка `contacts.html:169` | Клик по кнопке Telegram или WhatsApp | `messenger` = `telegram`; `page_section` = `contacts` |
| 17 | `social_click` | `js/analytics.js:78`; разметка `index.html:313`, `thanks.html:78` | Клик по иконке соцсети в подвале или на `thanks.html` | `network` = `vk`; `page_section` = `footer` |
| 18 | `form_error` | `js/form.js:171` (валидация) и `js/form.js:238` (сервер) | Форма не отправлена из-за ошибки поля или ответа приёмника | `field_name` = `phone` / `form`; `error_type` = `validation` / `server` |
| 19 | `map_open` | `js/analytics.js:78`; разметка `menu.html:220` | Клик по ссылке на карту | `map_service` = `yandex` |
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

По разделу 4.5 ТЗ ключевых событий три: `generate_lead`, `contact_click`, `messenger_click`. 16.12.2026 я отметила все три звёздочкой в GA4 → «Администратор» → «События» → «Ключевые события»; у каждого в столбце «Потоки, активные за последние 28 дней» стоит «ЗЕРНО 7 — сайт», то есть отметка легла на реальные события с сайта. Снимок списка — `screens/ga4/key-events.png`; он же снимок 8 в отчёте третьей пары.

## Ограничения, которые соблюдаются

- Имена и параметры — латиница в нижнем регистре, `snake_case`, имя не длиннее 40 символов.
- Значения параметров обрезаются до 100 символов.
- В GA4 не уходят имя, телефон и e-mail — ни в параметрах, ни в адресе страницы. В адресе может быть только `request_id` вида `REQ-UUID`.
- `generate_lead` не отправляется, пока приёмник не ответил `ok: true`. При ошибке сервера уходит `form_error` с `error_type=server`.
- Параметр `debug_mode` боевой тег не передаёт: `analytics.js` добавляет его к своим событиям только при `?debug_mode=1`, поэтому отладочная пометка не остаётся в обычном трафике. Автоматические события расширенной статистики такой пометки не получают и в DebugView не показываются.

## Как проверялось

Проверка шла на боевом адресе `https://zerno7.vercel.app` в обычном Chrome с включённым `?debug_mode=1`. Все четырнадцать программируемых событий пойманы в GA4 DebugView и сохранены со снимками имени события и раскрытых параметров:

| Событие | Что раскрыто на снимке | Файл |
|---|---|---|
| `generate_lead` | `lead_course = barista_basic` | `screens/ga4/generate_lead-course.png` |
| `generate_lead` (заявка с VK) | `lead_source = vk` | `screens/ga4/generate_lead-source.png` |
| `form_error` (проверка полей) | `field_name = phone`, `error_type = validation` | `screens/ga4/form_error.png` |
| `form_error` (отказ приёмника) | `field_name = form`, `error_type = server` | `screens/ga4/form_error-server.png` |
| `messenger_click` | `messenger = telegram`, `page_section = contacts` | `screens/ga4/messenger_click.png` |
| `select_course_date` | `course_name = barista_basic`, `start_date`, `month` | `screens/ga4/select_course_date.png` |
| `bean_view` | `bean_name = Колумбия Уила`, `roast_level = medium` | `screens/ga4/bean_view.png` |
| `social_click` | `network = instagram`, `page_section = footer` | `screens/ga4/social_click.png` |
| `view_course` | `course_name = barista_basic` | `screens/ga4/view_course.png` |
| `quiz_complete` | `quiz_result = barista_basic` | `screens/ga4/quiz_complete.png` |
| `map_open` | `map_service = yandex` | `screens/ga4/map_open.png` |
| `menu_filter` | `filter_value = coffee` | `screens/ga4/menu_filter.png` |
| `cta_click` | `button_name = hero_signup` | `screens/ga4/cta_click.png` |
| `contact_click` | `contact_type = phone` (два нажатия: 13:51:34 и 13:51:59) | `screens/ga4/contact_click.png` |
| `promo_copy` | `promo_code = LATTE10` | `screens/ga4/promo_copy.png` |
| `gallery_view` | `photo_index = 1` | `screens/ga4/gallery_view.png` |

В DebugView за проверки прошли все четырнадцать программируемых событий, включая повторные `contact_click`, `bean_view` и `form_error`. Список пользовательских параметров в Admin — `screens/ga4/custom-definitions.png` (7 из 7).

Отказ приёмника проверен специально: в скрытое поле `request_id` подставлено значение `REQ-0000`, которое не проходит проверку формата на стороне Apps Script. Приёмник ответил `{"ok":false,...}`, вторая строка в таблице не появилась, а форма показала ошибку и отправила `form_error` с `error_type = server` — тем самым ветка «сервер не принял заявку» проверена не на словах, а событием (`screens/leads/server-error.png`, `screens/ga4/form_error-server.png`).

Автоматические события (`page_view`, `scroll`, `click`, `file_download`, `form_start`, `form_submit`) включены в потоке: на снимке `screens/ga4/enhanced-measurement.png` видно «Отслеживание: Просмотры страниц, Прокрутка, Исходящие клики, Ещё 4». Но в DebugView они не появляются, и это не отключённая статистика. Боевой тег инициализируется как `gtag('config','G-JMRJJ0PF76')` без параметра `debug_mode`; `js/analytics.js` добавляет `debug_mode` только к параметрам своих событий при `?debug_mode=1`. Автоматические хиты расширенной статистики такой пометки не получают, уходят без `_dbg`, и DebugView их не показывает. Что сбор работает, видно в отчёте «Обзор в режиме реального времени»: там есть `page_view` — 6, `session_start` — 2, `first_visit` — 1 и `user_engagement` — 3 (`screens/ga4/realtime.png`), а запрос `collect` с `tid=G-JMRJJ0PF76` вернул 204. События `scroll`, `click`, `file_download`, `form_start` и `form_submit` в Realtime не перечислены, поэтому их подтверждает только настройка потока, а отчёты по ним появятся после обработки данных. Проверочные визиты в Realtime — мои собственные, а не аудитория публикаций.
