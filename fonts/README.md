# Шрифты

Здесь лежат локальные копии шрифтов, которые сайт раньше загружал с `fonts.googleapis.com`:

| Файл | Семейство | Начертания | Символы |
|---|---|---|---|
| `inter-latin.woff2`, `inter-latin-ext.woff2` | Inter | 400, 500, 600 | латиница |
| `inter-cyrillic.woff2`, `inter-cyrillic-ext.woff2` | Inter | 400, 500, 600 | кириллица |
| `unbounded-latin.woff2`, `unbounded-latin-ext.woff2` | Unbounded | 500, 600, 700 | латиница |
| `unbounded-cyrillic.woff2`, `unbounded-cyrillic-ext.woff2` | Unbounded | 500, 600, 700 | кириллица |

Подключение описано в `css/fonts.css`: те же `@font-face` и `unicode-range`, что отдавал Google Fonts, только ссылки ведут на файлы из этой папки. Наборы greek, greek-ext и vietnamese удалены — на сайте их нет.

Оба шрифта распространяются по SIL Open Font License 1.1: https://openfontlicense.org
