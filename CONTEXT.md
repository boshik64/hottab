# Контекст: промолендинг «Хоттабыч»

## Заказчик / бренд
- **Фильм:** «Хоттабыч» (премьера 01.01.2027, **6+**)
- **Площадка:** КАРО
- **CTA билетов:** `https://karofilm.ru/film/16727?utm_source=promo&utm_medium=hottabych&utm_campaign=helper`
- **Трейлер:** VK-ролик `https://vk.ru/video-23482289_456246519`, в модалке embed `https://vk.ru/video_ext.php?oid=-23482289&id=456246519&hash=a315c3b5f124f1e7&hd=4`
- **Дистрибьютор / футер:** `6+ · НМГ Кинопрокат`
- **Производство:** Art Pictures Studio / Лунапарк (реж. Никита Власов; в образе джинна — Фёдор Бондарчук)
- **Бюджет сметы:** 52 000 ₽ → `docs/Смета — Хоттабыч.pdf`

## Концепция
«Стань помощником Хоттабыча».

Сейчас это витрина фильма + игра. Ветка: `experiment/cinematic-landing` (в `main` только ранняя заготовка). Актуальный коммит кода: `d8ea14e`.

Витрина:
1. **Главная** — hero, лого фильма, «Смотреть трейлер» + «Начать приключение»
2. **Мир** — синопсис, факты, карусель кадров
3. **Персонажи** — Бондарчук / Григорьев / Попович / Денисова / Синий
4. **Билеты** — CTA на `karofilm.ru/film/16727`

Воронка игры:
1. **Старт** — hero + CTA «Начать приключение»
2. **Выбор предмета** — багги / кувшин / головной убор
3. **Ловля волос** — 3 успешных клика по пульсирующим зонам на бороде
4. **Магия** — видео `magic-activate` (постер = success) → по `ended` результат
5. **Предсказание** — 5 равновероятных (`lucky|love|money|twist|legend`) + билет / шаринг / скачать / replay

Тексты предсказаний — из ТЗ; правки возможны позже.

## Стек и структура
```
hottab/
  web/          Vite + React + TS + Tailwind
  server/       Express — events, /stats, OG /r/:id, static dist
  docs/         смета, magic-anim (кадры + промпт для GPT)
  CONTEXT.md
  PRODUCT.md
  README.md
```

- Паттерн как у **Ёлки 13 / Голодные игры**: свой `/stats`, не Я.Метрика заказчика
- Локально: `cd web && npm run dev` → лендинг `:5173`, API `:8788`
- `/stats` пароль по умолчанию: `hottabadmin` (`STATS_PASSWORD`). На проде задан свой пароль, в этот файл его не писать
- Excel-экспорт метрик; шеринг через `/r/:predictionId` + OG
- DEV deep-link: `?step=hairs|magic|result` (только `import.meta.env.DEV`)
- Репозиторий: `https://github.com/boshik64/hottab.git`

## Материалы
- Исходники заказчика: `Desktop/Проекты КАРО/Хоттабыч/hottabych-promo`
- Папка анимации/лого: `Desktop/Проекты КАРО/Хоттабыч/анимация_хоттабыч/`
  - `magic-activate.{mp4,webm}` — анимация магии (2.4с, 1080×1620)
  - `Hottabych.png` — актуальный логотип фильма (широкий wordmark 1207×290, alpha)
- В проекте: `web/public/assets/` (character, items, hairs, magic, bg, ui, landing), `web/public/og/`
- Оригиналы до обработки: `web/public/assets/_originals/`
- **Лого фильма:** `web/public/assets/ui/logo-film.png?v=6` (из `Hottabych.png`)
- **Лого КАРО:** `web/public/assets/ui/logo-karo.svg?v=5` — официальный SVG с `karofilm.ru/assets/svg/logo.svg`, fill `#E91A3B`
- **Кадры фильма:** `web/public/assets/landing/frames/frame-01.webp` … `frame-09.webp` + `-sm.webp` превью. Исходники 1024×428: `web/public/assets/_originals/landing/frames/`
- **Звуки:** только текстовые ТЗ в `H-sound-prompts` — в билд не входят
- **OG:** есть `default` + `lucky`; love/money/twist/legend пока = default
- Анимация магии: `web/public/assets/magic/magic-activate.{webm,mp4}`
- Промпт/кадры: `docs/magic-anim/`

### Правила по фонам персонажа (важно)
| Экран | Ассет | Фон |
|-------|--------|-----|
| Старт | `hottab-idle` | **вырезан** (PNG alpha) |
| Выбор | `hottab-invite` | **вырезан** |
| Борода | `hottab-beard-focus` | **цельный**, не вырезать |
| Магия | `hottab-react-success`, `hottab-magic` | **цельные**, не вырезать |
| Финал | `hottab-result-wink` (+ happy) | **вырезан** |

Кэш-бастер в `CHAR`: сейчас `?v=8`.

## UX / UI решения
- Единый каркас `ScreenShell` + `screen-beard` (100svh, без скролла на бороде/магии)
- На `screen-beard` всегда резервируется слот футера + стабильный `screen-head`, чтобы кадр не прыгал между hairs/magic и при старте видео
- Борода и магия: один бокс `.beard-stage` / `.magic-stage` (`width: min(100%, 460px)`, object-fit contain)
- Выбор предметов: без полки `items-shelf`, три карточки
- Волосы: **не линии**, а CSS-пульсация зон (`HAIR_SPOTS`); клик → burst
- Магия: видео по кнопке; кнопка скрывается через `visibility` (слот остаётся); постер = success
- BrandBar: лого КАРО + под ним `6+ · НМГ Кинопрокат` цветом `#E91A3B`
- Лого фильма — широкий wordmark (`max-height` / `max-width`, не фиксированная высота как у старого с лампой)

### Витрина (`MarketingSite`)
- Общий контейнер: `--site-max: 72rem`, `--site-gutter`. Лого КАРО в хедере, лого фильма и кнопки на баннере, контент секций — одна колонка
- Хедер `fixed`. На главной — `is-over-hero`: фон баннера и затемнение под постером. После ухода с hero — `is-solid`
- **Мир:** актуальный синопсис в `web/src/lib/film-data.ts` (`FILM.synopsis`). Плитки кадров убраны
- **Карусель кадров** стоит в «Мире» (`FilmCarousel`): 9 горизонтальных WebP, порядок Fisher–Yates на каждую загрузку, автоплей 4200 мс, бесконечные клоны, drag мышью и пальцем. Клик открывает `StillLightbox`, если жест не был драгом
- Лайтбокс: prev/next, Escape, стрелки, предзагрузка соседей. Пока открыт, автоплей на паузе

### Финал (`ResultScreen`)
- Карточка шире на десктопе (`560px`), кнопки: primary на всю ширину + 3 secondary в ряд (`nowrap`)
- Экран результата скроллится (`overflow-y: auto`); `.share-card` не сжимается ниже контента (`flex: 0 1 auto`), иначе при зуме текст наезжает на кнопки
- **Мобайл:** BrandBar **скрыт** (`display: none`); логотипы фильма + КАРО только в карточке
- **Десктоп:** логотипы в BrandBar; внутри видимой карточки `.share-card-top` скрыт
- **Скачивание PNG:** отдельная offscreen-карточка `.share-card-export` (фикс. 720px, всегда с логотипами) → `html-to-image` `toPng` с явными `width`/`height` (иначе обрезка из-за flex/% и `overflow: hidden`)
- Пути: `MAGIC_ACTIVATE` в `game-data.ts`

## Аналитика (свои события → `server/data/store.json`)
`landing_view` · `game_start` · `choice_screen_view` · `item_selected` · `hair_hunt_view` · `hair_catch` · `hair_miss` · `hairs_collected` · `magic_screen_view` · `magic_activate` · `result_view` · `share_click` · `card_download` · `replay_click` · `ticket_cta_click`

`server/data/store.json` в git не лежит. При обновлении прода файл не удалять и не затирать.

## Прод
- **URL:** https://hottabych.karofilm.ru/
- **Сервер:** landserv. Вход: `ssh smersh@82.142.150.146 -p 22234`, затем `sudo su`
- **Каталог:** `/var/www/hottab`, ветка `experiment/cinematic-landing`
- **Процесс:** pm2 `hottabych`, `PORT=3021`, `PUBLIC_URL=https://hottabych.karofilm.ru`
- **Nginx:** только свой файл `/etc/nginx/sites-available/hottabych.karofilm.ru`, прокси на `127.0.0.1:3021`. Чужие vhost не править. Reload после `nginx -t`, без `restart`
- **SSL:** Let’s Encrypt на этот домен, истекает 19.03.2027. Certbot только с `-d hottabych.karofilm.ru`
- Первый выклад: 19.12.2026, коммит `0fb20d6`. Обновление витрины (`d8ea14e`) на проде: 21.12.2026. Живые бандлы на момент записи: `index-Dr8W_2Ke.js`, `index-DquRPAYK.css`; кадр `/assets/landing/frames/frame-01.webp` отдаётся как `image/webp`
- Соседей не рестартить: `elki-13`, `hunger-games`, `ludka`, `luxe-maxima`. Занятые порты не брать: 3017, 3020, 4173, 3000, 5432, 5433

Обновление прода:

```bash
cd /var/www/hottab
git pull origin experiment/cinematic-landing
cd web && npm ci && npm run build && cd ..
cd server && npm ci && cd ..
pm2 restart hottabych
```

Только процесс `hottabych`. Nginx и сертификат при обычном обновлении кода не трогать.

## Открыто / TODO
- [x] Домен и деплой на `hottabych.karofilm.ru`
- [x] Подставить готовую анимацию магии (`magic-activate.{webm,mp4}`)
- [x] Стабилизировать размеры кадров hairs/magic (без прыжка при старте видео)
- [x] Финал: логотипы mobile/desktop + фикс скачивания карточки
- [x] Лого КАРО с сайта + новый лого фильма
- [x] Витрина: синопсис «Мира», карусель кадров, хедер на hero, общая колонка, финал при зуме
- [ ] Догенерить OG `love/money/twist/legend` 1200×630
- [ ] Звуки (когда будут файлы)
- [x] На проде задан свой `STATS_PASSWORD` (не дефолт; значение сюда не записывать)
- [ ] Возможные правки текстов предсказаний от заказчика

## Визуальный канон
- Палитра: золото `#E8C56A`, бирюза `#3EC6C0`, индиго `#1A2340`, песок `#C4A574`, КАРО `#E91A3B`
- Шрифты: Cormorant Garamond (display) + Manrope (UI)
- Атмосфера: ночная пустыня + новогодняя магия, семейное fantasy 6+
