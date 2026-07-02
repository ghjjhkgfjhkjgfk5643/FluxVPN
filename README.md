# FluxVPN

Бесплатный VPN сервис на Cloudflare WARP + WireGuard.

## Возможности

- 🔐 **VLESS Reality** - современный протокол с защитой от DPI
- 🆓 **MTProto прокси** - для быстрого доступа к Telegram
- 📡 **Автообновление** - каждый час новая подписка
- 🚫 **No Logs** - никаких логов, никаких данных

## Поддерживаемые приложения

| Платформа | Приложения |
|-----------|------------|
| **Android** | Happ, Hiddify, Sing-Box, V2RayTun |
| **iOS** | Happ, Hiddify, Sing-Box, V2RayTun |
| **Windows** | Nekobox, v2rayN, Hiddify Desktop |
| **macOS** | Hiddify, Sing-Box |

## Структура проекта

```
VPN/
├── workers/
│   ├── vless-reality-worker.js  # VLESS Reality Worker
│   ├── mtproto-worker.js        # MTProto Proxy Worker
│   └── wrangler.toml            # Конфигурация Worker
├── frontend/
│   ├── package.json
│   └── src/
│       └── pages/
│           ├── index.js         # Главная страница
│           └── api/
│               └── generate.js  # API генерации ключей
└── README.md
```

## Установка

### 1. Установите Node.js и npm

Скачайте с https://nodejs.org/

### 2. Установите Wrangler CLI

```bash
npm install -g wrangler
```

### 3. Войдите в Cloudflare

```bash
wrangler login
```

### 4. Настройте конфигурацию

Отредактируйте файл `workers/vless-reality-worker.js`:

```javascript
// Замените на ваши данные
const SERVER_CONFIG = {
  server: 'ваш-сервер.com',
  port: 443,
  realityPublicKey: 'ВАШ_PUBLIC_KEY',
  serverName: 'www.microsoft.com'
};
```

### 5. Деплой Worker

```bash
cd workers
wrangler deploy
```

### 6. Установите фронтенд

```bash
cd frontend
npm install
npm run dev
```

## Генерация ключей Reality

Для работы VLESS Reality нужна пара ключей X25519.

### Способ 1: Используйте готовый генератор

```bash
# Установите xray-core
# Скачайте с https://github.com/XTLS/Xray-core/releases

# Сгенерируйте ключи
xray x25519
```

### Способ 2: Онлайн генератор

Используйте https://xtls.github.io/en/development/tools/x25519.html

## Деплой на Vercel

1. Fork репозиторий
2. Подключите к Vercel
3. Деплой автоматический

## API

### GET /api/generate

Генерирует новую VLESS конфигурацию.

**Ответ:**
```json
{
  "url": "vless://uuid@server:443?...",
  "config": { ... },
  "uuid": "xxxx-xxxx-xxxx",
  "server": "server.com"
}
```

## Лицензия

MIT
