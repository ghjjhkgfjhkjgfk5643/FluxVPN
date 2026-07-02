// API для генерации VLESS конфигураций
// Этот файл будет работать как Cloudflare Worker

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

// Конфигурация сервера
const SERVER_CONFIG = {
  server: 'your-server.com', // Замени на IP твоего сервера
  port: 443,
  realityPublicKey: 'WRYZUo5PpOQxUA9gfPRiMG21aqJRzx8RjRdn9pAa9AQ',
  serverName: 'www.microsoft.com'
};

export default function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET' || req.method === 'POST') {
    const uuid = generateUUID();
    const shortId = generateShortId();

    // Генерируем VLESS URL
    const vlessUrl = `vless://${uuid}@${SERVER_CONFIG.server}:${SERVER_CONFIG.port}?encryption=none&security=reality&sni=${SERVER_CONFIG.serverName}&fp=chrome&pbk=${SERVER_CONFIG.realityPublicKey}&sid=${shortId}&type=tcp#${SERVER_CONFIG.serverName}`;

    // JSON конфиг для клиентов
    const clientConfig = {
      log: { loglevel: 'warning' },
      inbounds: [
        { port: 1080, protocol: 'socks', settings: { udp: true } },
        { port: 1081, protocol: 'http' }
      ],
      outbounds: [
        {
          protocol: 'vless',
          settings: {
            vnext: [{
              address: SERVER_CONFIG.server,
              port: SERVER_CONFIG.port,
              users: [{
                id: uuid,
                encryption: 'none',
                flow: 'xtls-rprx-vision'
              }]
            }]
          },
          streamSettings: {
            network: 'tcp',
            security: 'reality',
            realitySettings: {
              serverName: SERVER_CONFIG.serverName,
              fingerprint: 'chrome',
              publicKey: SERVER_CONFIG.realityPublicKey,
              shortId: shortId
            }
          }
        }
      ]
    };

    return res.status(200).json({
      url: vlessUrl,
      config: clientConfig,
      uuid: uuid,
      server: SERVER_CONFIG.server
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
