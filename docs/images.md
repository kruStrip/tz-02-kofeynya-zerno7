# Источники изображений

Все фотографии взяты с **Unsplash** и распространяются по [Unsplash License](https://unsplash.com/license): бесплатно, в том числе для коммерческого использования, без обязательной атрибуции. Атрибуция ниже приведена по правилам фотостока и для прозрачности.

Каждое изображение сохранено в WebP, длинная сторона — 1400 px, вес — не больше 300 КБ. Оригиналы в JPEG после конвертации удалены, в репозитории остались только WebP. Адрес вида `https://images.unsplash.com/photo-<id>` без параметров размера открывает исходник.

## Фотографии сайта

| Файл | Что на фото | Где используется | Размер | Вес | Источник |
|---|---|---|---|---|---|
| `img/hero.webp` | Три человека поднимают стаканы с латте-артом | `index.html` — первый экран; `img/og/index.jpg` | 1400 × 934 | 48 КБ | [photo-1495474472287-4d71bcdd2085](https://images.unsplash.com/photo-1495474472287-4d71bcdd2085) |
| `img/cafe.webp` | Светлый зал кофейни с растениями и столиками | `index.html` — галерея; `files/program-barista.pdf` | 1400 × 960 | 148 КБ | [photo-1554118811-1e0d58224f24](https://images.unsplash.com/photo-1554118811-1e0d58224f24) |
| `img/hall.webp` | Просторный зал с длинными столами | `index.html` — галерея; `img/og/privacy.jpg` | 1400 × 934 | 152 КБ | [photo-1521017432531-fbd92d768814](https://images.unsplash.com/photo-1521017432531-fbd92d768814) |
| `img/equipment.webp` | Портфильтры с молотым кофе и темпер | `index.html` — галерея; `latte-guide.html` — шаг 2 | 933 × 1400 | 68 КБ | [photo-1511920170033-f8396924c348](https://images.unsplash.com/photo-1511920170033-f8396924c348) |
| `img/latte-art.webp` | Капучино с рисунком розетта, вид сверху | `index.html` — галерея; `latte-guide.html` — гид; `img/og/courses.jpg` | 1400 × 1280 | 112 КБ | [photo-1572442388796-11668a67e53d](https://images.unsplash.com/photo-1572442388796-11668a67e53d) |
| `img/black-coffee.webp` | Чашка чёрного кофе на деревянном столе | `index.html` — галерея | 933 × 1400 | 72 КБ | [photo-1509042239860-f550ce710b93](https://images.unsplash.com/photo-1509042239860-f550ce710b93) |
| `img/cafe-sign.webp` | Светящаяся вывеска CAFE в зале | `index.html` — галерея; `img/og/contacts.jpg` | 1400 × 925 | 56 КБ | [photo-1501339847302-ac426a4a7cbb](https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb) |
| `img/lattes.webp` | Две чашки капучино с латте-артом | `index.html` — галерея; `latte-guide.html` — шаг 3; `img/og/menu.jpg` | 933 × 1400 | 84 КБ | [photo-1442512595331-e89e73853f31](https://images.unsplash.com/photo-1442512595331-e89e73853f31) |
| `img/beans.webp` | Обжаренные кофейные зёрна крупным планом | `beans.html` — фотобаннер; `img/og/beans.jpg` | 1400 × 1068 | 176 КБ | [photo-1447933601403-0c6688de566e](https://images.unsplash.com/photo-1447933601403-0c6688de566e) |
| `img/bag.webp` | Пачка кофе с клапаном | `beans.html` — блок «Как сохранить вкус» | 1400 × 934 | 20 КБ | [photo-1559056199-641a0ac8b55e](https://images.unsplash.com/photo-1559056199-641a0ac8b55e) |
| `img/pour.webp` | Молоко из питчера вливается в чашку | `latte-guide.html` — шаг 4 и обложка; `img/og/latte-guide.jpg` | 1400 × 783 | 36 КБ | [photo-1541167760496-1628856ab772](https://images.unsplash.com/photo-1541167760496-1628856ab772) |
| `img/glass-latte.webp` | Капучино с рисунком в стеклянном стакане | `latte-guide.html` — шаг 1; `img/og/thanks.jpg` | 1400 × 1867 | 180 КБ | [photo-1570968915860-54d5c301fa9f](https://images.unsplash.com/photo-1570968915860-54d5c301fa9f) |

## Служебная графика

| Файл | Назначение | Как сделано |
|---|---|---|
| `img/og/*.jpg` (9 файлов) | Превью ссылок 1200 × 630 для каждой страницы | Собраны в Chromium из HTML-шаблона с фирменными цветами, заголовком страницы и фотографией; сохранены в JPEG, 68–125 КБ |
| `favicon.svg` | Значок сайта в шапке вкладки | Векторный знак «7» на кофейном фоне |
| `img/apple-touch-icon.png` | Иконка для iOS, 180 × 180 | Растр из `favicon.svg` через `rsvg-convert` |
| `img/favicon-32.png` | Растровая иконка 32 × 32 для старых браузеров | Растр из `favicon.svg` |

## Как проверялось

- Все 12 WebP-файлов меньше 300 КБ; проверка — `du -h img/*.webp`.
- На страницах у каждого `<img>` заполнен `alt`, указаны `width` и `height`, чтобы не было сдвига макета.
- Изображения ниже первого экрана загружаются с `loading="lazy"`.
- Битой графики нет: на 375, 768 и 1280 px у всех картинок `naturalWidth > 0`, запросов с ответом 404 нет.
- В `docs/prompts.md` зафиксировано, что исходные JPEG были заменены на WebP после первой версии сайта.
