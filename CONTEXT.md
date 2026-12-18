# Контекст: промолендинг «Хоттабыч»

## Заказчик / бренд
- **Фильм:** «Хоттабыч» (премьера 01.01.2027, **6+**)
- **Площадка:** КАРО
- **CTA билетов:** `https://karofilm.ru/film/16727?utm_source=promo&utm_medium=hottabych&utm_campaign=helper`
- **Дистрибьютор / футер:** `6+ · НМГ Кинопрокат`
- **Производство:** Art Pictures Studio / Лунапарк (реж. Никита Власов; в образе джинна — Фёдор Бондарчук)
- **Бюджет сметы:** 52 000 ₽ → `docs/Смета — Хоттабыч.pdf`

## Концепция
«Стань помощником Хоттабыча».

Воронка экранов:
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
  server/       Express :8788 — events, /stats, OG /r/:id, static dist
  docs/         смета, magic-anim (кадры + промпт для GPT)
  CONTEXT.md
  README.md
```

- Паттерн как у **Ёлки 13 / Голодные игры**: свой `/stats`, не Я.Метрика заказчика
- Локально: `cd web && npm run dev` → лендинг `:5173`, API `:8788`
- `/stats` пароль по умолчанию: `hottabadmin` (`STATS_PASSWORD`)
- Excel-экспорт метрик; шеринг через `/r/:predictionId` + OG
- DEV deep-link: `?step=hairs|magic|result` (только `import.meta.env.DEV`)

## Материалы
- Исходники заказчика: `Desktop/Проекты КАРО/Хоттабыч/hottabych-promo`
- Папка анимации/лого: `Desktop/Проекты КАРО/Хоттабыч/анимация_хоттабыч/`
  - `magic-activate.{mp4,webm}` — анимация магии (2.4с, 1080×1620)
  - `Hottabych.png` — актуальный логотип фильма (широкий wordmark 1207×290, alpha)
- В проекте: `web/public/assets/` (character, items, hairs, magic, bg, ui), `web/public/og/`
- Оригиналы до обработки: `web/public/assets/_originals/`
- **Лого фильма:** `web/public/assets/ui/logo-film.png?v=6` (из `Hottabych.png`)
- **Лого КАРО:** `web/public/assets/ui/logo-karo.svg?v=5` — официальный SVG с `karofilm.ru/assets/svg/logo.svg`, fill `#E91A3B`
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

### Финал (`ResultScreen`)
- Карточка шире на десктопе (`560px`), кнопки: primary на всю ширину + 3 secondary в ряд (`nowrap`)
- **Мобайл:** BrandBar **скрыт** (`display: none`); логотипы фильма + КАРО только в карточке
- **Десктоп:** логотипы в BrandBar; внутри видимой карточки `.share-card-top` скрыт
- **Скачивание PNG:** отдельная offscreen-карточка `.share-card-export` (фикс. 720px, всегда с логотипами) → `html-to-image` `toPng` с явными `width`/`height` (иначе обрезка из-за flex/% и `overflow: hidden`)
- Пути: `MAGIC_ACTIVATE` в `game-data.ts`

## Аналитика (свои события → `server/data/store.json`)
`landing_view` · `game_start` · `choice_screen_view` · `item_selected` · `hair_hunt_view` · `hair_catch` · `hair_miss` · `hairs_collected` · `magic_screen_view` · `magic_activate` · `result_view` · `share_click` · `card_download` · `replay_click` · `ticket_cta_click`

## Эксперимент: cinematic landing
Ветка `experiment/cinematic-landing` — витрина фильма + игра:
- Хедер КАРО + навигация Главная / Мир / Персонажи / Билеты
- Hero: фон Москва↔Сахара, лого фильма, «Смотреть трейлер» + «Начать приключение»
- Мир / персонажи из публичных источников + вырезы с постера (`web/public/assets/landing/`)
- Билеты → `karofilm.ru/film/16727`

## Открыто / TODO
- [ ] Домен и деплой на `*.karofilm.ru` (позже)
- [x] Подставить готовую анимацию магии (`magic-activate.{webm,mp4}`)
- [x] Стабилизировать размеры кадров hairs/magic (без прыжка при старте видео)
- [x] Финал: логотипы mobile/desktop + фикс скачивания карточки
- [x] Лого КАРО с сайта + новый лого фильма
- [ ] Догенерить OG `love/money/twist/legend` 1200×630
- [ ] Звуки (когда будут файлы)
- [ ] Сменить `STATS_PASSWORD` на проде
- [ ] Возможные правки текстов предсказаний от заказчика

## Визуальный канон
- Палитра: золото `#E8C56A`, бирюза `#3EC6C0`, индиго `#1A2340`, песок `#C4A574`, КАРО `#E91A3B`
- Шрифты: Cormorant Garamond (display) + Manrope (UI)
- Атмосфера: ночная пустыня + новогодняя магия, семейное fantasy 6+
