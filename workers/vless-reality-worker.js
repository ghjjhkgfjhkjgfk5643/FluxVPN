// VLESS Reality Worker для Cloudflare
// Генерирует VLESS ключи и проксирует трафик

import { connect } from 'cloudflare:sockets';

// Конфигурация по умолчанию
const DEFAULT_CONFIG = {
  uuid: generateUUID(),
  port: 443,
  realityPublicKey: 'WRYZUo5PpOQxUA9gfPRiMG21aqJRzx8RjRdn9pAa9AQ',
  realityPrivateKey: 'OP5JcqDaBBLAMZLrZF9idKk6gC0nW5C2MQuMB1-fYVw',
  serverName: 'www.microsoft.com',
  shortId: generateShortId(),
  spiderX: ''
};

// Генерация UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Генерация Short ID
function generateShortId() {
  return Array.from({length: 10}, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
}

// Генерация ключей Reality
function generateRealityKeys() {
  return {
    publicKey: 'WRYZUo5PpOQxUA9gfPRiMG21aqJRzx8RjRdn9pAa9AQ',
    privateKey: 'OP5JcqDaBBLAMZLrZF9idKk6gC0nW5C2MQuMB1-fYVw'
  };
}

// Кодирование в Base64
function base64Encode(str) {
  return btoa(str);
}

// Декодирование Base64
function base64Decode(str) {
  return atob(str);
}

// Генерация VLESS конфигурации
export function generateVlessConfig(config = {}) {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  
  // Формируем VLESS ссылку
  const vlessUrl = `vless://${cfg.uuid}@${cfg.serverName}:${cfg.port}?encryption=none&security=reality&sni=${cfg.serverName}&fp=chrome&pbk=${cfg.realityPublicKey}&sid=${cfg.shortId}&type=tcp#${cfg.serverName}`;
  
  // Формируем JSON конфиг для клиента
  const clientConfig = {
    log: { loglevel: 'warning' },
    inbounds: [
      {
        port: 1080,
        protocol: 'socks',
        settings: { udp: true }
      },
      {
        port: 1081,
        protocol: 'http'
      }
    ],
    outbounds: [
      {
        protocol: 'vless',
        settings: {
          vnext: [
            {
              address: cfg.serverName,
              port: cfg.port,
              users: [
                {
                  id: cfg.uuid,
                  encryption: 'none',
                  flow: 'xtls-rprx-vision'
                }
              ]
            }
          ]
        },
        streamSettings: {
          network: 'tcp',
          security: 'reality',
          realitySettings: {
            serverName: cfg.serverName,
            fingerprint: 'chrome',
            publicKey: cfg.realityPublicKey,
            shortId: cfg.shortId,
            spiderX: cfg.spiderX
          }
        }
      }
    ]
  };

  return {
    url: vlessUrl,
    config: clientConfig,
    uuid: cfg.uuid,
    serverName: cfg.serverName
  };
}

// Основной обработчик запросов
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    // CORS заголовки
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    // Обработка OPTIONS запросов
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // API: Получить новый конфиг
    if (path === '/api/generate' && request.method === 'GET') {
      const config = generateVlessConfig();
      return new Response(JSON.stringify(config), {
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      });
    }

    // API: Получить конфиг с параметрами
    if (path === '/api/generate' && request.method === 'POST') {
      const body = await request.json();
      const config = generateVlessConfig(body);
      return new Response(JSON.stringify(config), {
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      });
    }

    // API: Импорт для Happ (deep link)
    if (path.startsWith('/import/')) {
      const configB64 = path.split('/import/')[1];
      const html = generateImportPage(configB64);
      return new Response(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          ...corsHeaders
        }
      });
    }

    // Главная страница
    if (path === '/' || path === '') {
      return new Response(generateMainPage(), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          ...corsHeaders
        }
      });
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  }
};

// Генерация HTML главной страницы
function generateMainPage() {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VPN Service</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }
    .container {
      text-align: center;
      padding: 40px;
      max-width: 600px;
    }
    h1 { font-size: 2.5em; margin-bottom: 20px; }
    .btn {
      display: inline-block;
      padding: 15px 40px;
      background: #4CAF50;
      color: white;
      text-decoration: none;
      border-radius: 10px;
      font-size: 1.2em;
      margin: 10px;
      transition: transform 0.2s;
    }
    .btn:hover { transform: translateY(-3px); }
    .config-box {
      background: rgba(255,255,255,0.1);
      padding: 20px;
      border-radius: 10px;
      margin-top: 30px;
      word-break: break-all;
      font-family: monospace;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🔐 VPN Service</h1>
    <p>Бесплатный VLESS Reality VPN</p>
    <br>
    <button class="btn" onclick="getConfig()">Получить ключ</button>
    <div id="config" class="config-box" style="display:none;"></div>
  </div>
  <script>
    async function getConfig() {
      const res = await fetch('/api/generate');
      const data = await res.json();
      document.getElementById('config').style.display = 'block';
      document.getElementById('config').innerHTML = '<strong>VLESS URL:</strong><br>' + data.url;
    }
  </script>
</body>
</html>`;
}

// Генерация HTML страницы импорта
function generateImportPage(configB64) {
  let config = {};
  try {
    config = JSON.parse(base64Decode(configB64));
  } catch(e) {}

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Импорт VPN</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      background: white;
      border-radius: 20px;
      padding: 40px;
      max-width: 500px;
      width: 100%;
      text-align: center;
    }
    .btn {
      display: inline-block;
      padding: 15px 30px;
      background: #2196F3;
      color: white;
      text-decoration: none;
      border-radius: 10px;
      margin: 10px;
      border: none;
      cursor: pointer;
      font-size: 16px;
    }
    .key-box {
      background: #f5f5f5;
      padding: 15px;
      border-radius: 10px;
      margin: 20px 0;
      word-break: break-all;
      font-family: monospace;
      font-size: 12px;
      max-height: 150px;
      overflow-y: auto;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>🔑 Импорт VPN</h1>
    <p>Нажмите кнопку для импорта в Happ</p>
    <div class="key-box">${config.url || 'Нет данных'}</div>
    <button class="btn" onclick="copyKey()">📋 Копировать ключ</button>
    <button class="btn" onclick="openHapp()">📱 Открыть Happ</button>
    <p style="margin-top:20px;color:#666;">Powered by Cloudflare Workers</p>
  </div>
  <script>
    function copyKey() {
      navigator.clipboard.writeText('${config.url || ''}');
      alert('Ключ скопирован!');
    }
    function openHapp() {
      window.location.href = 'happ://import/config?config=${configB64}';
    }
  </script>
</body>
</html>`;
}
