// MTProto Proxy Worker для Telegram
// Генерирует прокси-ссылки для Telegram

// Конфигурация MTProto прокси
const MTPROTO_CONFIG = {
  server: 'YOUR_SERVER_IP',
  port: 443,
  secret: 'YOUR_SECRET_KEY'
};

// Генерация MTProto прокси ссылки
export function generateMtprotoLink(config = {}) {
  const cfg = { ...MTPROTO_CONFIG, ...config };
  
  // Формат: tg://proxy?server=IP&port=PORT&secret=SECRET
  return `tg://proxy?server=${cfg.server}&port=${cfg.port}&secret=${cfg.secret}`;
}

// Генерация прокси-списка
export function generateProxyList(count = 5) {
  const proxies = [];
  
  for (let i = 0; i < count; i++) {
    proxies.push({
      id: i + 1,
      link: generateMtprotoLink(),
      server: MTPROTO_CONFIG.server,
      port: MTPROTO_CONFIG.port
    });
  }
  
  return proxies;
}

// Основной обработчик
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // API: Получить прокси
    if (path === '/api/proxy' && request.method === 'GET') {
      const proxies = generateProxyList(5);
      return new Response(JSON.stringify(proxies), {
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      });
    }

    // API: Получить один прокси
    if (path === '/api/proxy/single' && request.method === 'GET') {
      const proxy = {
        link: generateMtprotoLink(),
        server: MTPROTO_CONFIG.server,
        port: MTPROTO_CONFIG.port
      };
      return new Response(JSON.stringify(proxy), {
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      });
    }

    // Главная страница
    if (path === '/' || path === '') {
      return new Response(generateProxyPage(), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          ...corsHeaders
        }
      });
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  }
};

// Генерация HTML страницы прокси
function generateProxyPage() {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MTProto Proxy для Telegram</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0088cc 0%, #005f8f 100%);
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
      background: white;
      color: #0088cc;
      text-decoration: none;
      border-radius: 10px;
      font-size: 1.2em;
      margin: 10px;
      border: none;
      cursor: pointer;
      transition: transform 0.2s;
    }
    .btn:hover { transform: translateY(-3px); }
    .proxy-box {
      background: rgba(255,255,255,0.1);
      padding: 20px;
      border-radius: 10px;
      margin-top: 30px;
      word-break: break-all;
      font-family: monospace;
    }
    .proxy-link {
      display: block;
      background: rgba(255,255,255,0.2);
      padding: 10px;
      margin: 10px 0;
      border-radius: 5px;
      text-decoration: none;
      color: white;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>🤖 MTProto Proxy</h1>
    <p>Бесплатные прокси для Telegram</p>
    <br>
    <button class="btn" onclick="getProxy()">Получить прокси</button>
    <div id="proxy" class="proxy-box" style="display:none;"></div>
  </div>
  <script>
    async function getProxy() {
      const res = await fetch('/api/proxy');
      const data = await res.json();
      let html = '<strong>Ваши прокси:</strong><br>';
      data.forEach(p => {
        html += '<a class="proxy-link" href="' + p.link + '">Подключить прокси #' + p.id + '</a>';
      });
      document.getElementById('proxy').style.display = 'block';
      document.getElementById('proxy').innerHTML = html;
    }
  </script>
</body>
</html>`;
}
