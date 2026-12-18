# Хоттабыч — промолендинг

Концепция: «Стань помощником Хоттабыча».

## Запуск

```bash
cd web
npm install
npm run dev
```

- Лендинг: http://localhost:5173/
- Статистика: http://localhost:5173/stats
- API: http://localhost:8788/

Пароль `/stats` по умолчанию: `hottabadmin`  
(переопределяется через `STATS_PASSWORD`).

## Стек

- Vite + React + TypeScript + Tailwind
- Express (API + раздача `web/dist` на проде) + JSON-хранилище событий
- Excel-экспорт метрик на `/stats`
- OG-шеринг через `/r/:predictionId`

## Продакшен

```bash
cd web && npm ci && npm run build
cd ../server && npm ci
PUBLIC_URL=https://ВАШ_ДОМЕН STATS_PASSWORD='...' PORT=3021 pm2 start index.js --name hottabych
```

Nginx проксирует весь трафик на Node (как у `elki-13` / `golodnyeigry`).

| Переменная | Значение |
|---|---|
| `PORT` | свободный порт |
| `PUBLIC_URL` | публичный URL лендинга |
| `STATS_PASSWORD` | пароль админки |

## Материалы

Исходники: `Desktop/Проекты КАРО/Хоттабыч/hottabych-promo`  
В проекте: `web/public/assets`, `web/public/og`

Звуки пока только текстовые ТЗ в исходной папке `H-sound-prompts` — в билд не входят.
# hottab
