# Онлайн-турагентство «Куда поедем?»

Веб-приложение для подбора и онлайн-бронирования туров по России. Клиент выбирает
направление по бюджету, длительности и категории, добавляет туры в избранное и
бронирует поездку. Пользователи могут зарегистрироваться и войти в личный кабинет.

**Стек:** React 18, Vite, Express, PostgreSQL.

## Быстрый запуск через Docker (ПР №13)

На другой машине понадобятся только [Docker Desktop](https://www.docker.com/products/docker-desktop/)
(Docker Engine с плагином Compose V2) и Git. Node.js и PostgreSQL устанавливать не нужно:
клиентская часть собирается внутри Docker-образа, а база данных поднимается отдельным
контейнером.

```bash
git clone https://github.com/Paashka/kuda-poedem.git
cd kuda-poedem
docker compose up --build -d
```

После запуска приложение доступно по адресу **http://localhost:3001**.

Одной командой `docker compose up --build -d` собирается образ приложения, запускаются
контейнеры приложения и PostgreSQL, а сервер сам создаёт таблицы и заполняет каталог
27 турами при первом старте. Ручной запуск SQL-скриптов не требуется.

Полезные команды:

```bash
docker compose logs -f app    # логи приложения
docker compose ps             # состояние контейнеров
docker compose down           # остановить и удалить контейнеры (данные БД сохранятся)
docker compose down -v        # остановить и удалить также том с данными PostgreSQL
```

Данные PostgreSQL хранятся в именованном томе `postgres_data` и не теряются при
перезапуске контейнеров. Healthcheck приложения проверяет доступность API и,
следовательно, соединение с базой данных.

### Настройки

Параметры можно изменить через переменные окружения или файл `.env` (за основу взят
`.env.example`):

| Переменная | Назначение | Значение по умолчанию |
| --- | --- | --- |
| `POSTGRES_DB` | Имя базы данных | `kuda_poedem` |
| `POSTGRES_USER` | Пользователь PostgreSQL | `postgres` |
| `POSTGRES_PASSWORD` | Пароль PostgreSQL | `12344321` |
| `APP_PORT` | Порт приложения на хосте | `3001` |

Значения по умолчанию предназначены для локального запуска и проверки работы. Для
публичного развёртывания задайте собственный пароль в `.env`.

Пример с другим паролем и портом:

```bash
POSTGRES_PASSWORD=my-secret-password APP_PORT=8080 docker compose up --build -d
```

После этого приложение будет доступно по адресу `http://localhost:8080`.

### Проверка работоспособности

```bash
curl http://localhost:3001/api/tours
```

Команда должна вернуть JSON-массив с турами. Также можно открыть
`http://localhost:3001` в браузере и убедиться, что каталог загружается.

## Локальный запуск без Docker

1. Установите Node.js 20+ и PostgreSQL.
2. Создайте базу данных, например `kuda_poedem`.
3. Установите зависимости и соберите клиентскую часть:

   ```bash
   npm ci
   npm run build
   ```

4. Передайте параметры подключения через переменные окружения и запустите сервер:

   ```bash
   # Linux/macOS
   PGHOST=127.0.0.1 PGPORT=5432 PGDATABASE=kuda_poedem \
   PGUSER=postgres PGPASSWORD=12344321 npm run server
   ```

   В PowerShell:

   ```powershell
   $env:PGHOST="127.0.0.1"
   $env:PGPORT="5432"
   $env:PGDATABASE="kuda_poedem"
   $env:PGUSER="postgres"
   $env:PGPASSWORD="12344321"
   npm run server
   ```

5. Откройте `http://localhost:3001`.

Для разработки клиентской части удобно использовать `npm run dev` (Vite) и
`npm run server` в двух терминалах: Vite проксирует запросы `/api` на порт `3001`.

## Тесты

```bash
# Unit-тесты сервера и клиента (без БД и браузера)
npm test

# Интеграционные тесты REST API и PostgreSQL
TEST_DATABASE_URL="postgres://postgres:12344321@127.0.0.1:5432/kuda_poedem_test" \
npm run test:integration
```

Интеграционные тесты требуют отдельную базу, имя которой оканчивается на `_test`:
её схема будет пересоздана при запуске. Все тесты можно запустить командой
`npm run test:all`.

## Структура проекта

```text
.
├── Dockerfile             # многоэтапная сборка образа приложения
├── docker-compose.yml     # приложение + PostgreSQL, запуск одной командой
├── .dockerignore
├── .env.example
├── server/                # Express REST API, подключение к PostgreSQL, валидация
├── src/                   # React-клиент, компоненты и клиентские утилиты
├── public/                # статические файлы (favicon, robots.txt, sitemap.xml)
├── tests/                 # unit- и интеграционные тесты
└── index.html
```
