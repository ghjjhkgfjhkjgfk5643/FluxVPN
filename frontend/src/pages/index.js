import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate');
      const data = await res.json();
      setConfig(data);
    } catch (error) {
      console.error('Ошибка:', error);
    }
    setLoading(false);
  };

  const copyToClipboard = () => {
    if (config?.url) {
      navigator.clipboard.writeText(config.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const openHapp = () => {
    if (config) {
      const configB64 = btoa(JSON.stringify(config));
      window.location.href = `happ://import/config?config=${configB64}`;
    }
  };

  return (
    <>
      <Head>
        <title>FluxVPN - Бесплатный VPN</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      
      <div className="container">
        <div className="card">
          <div className="logo">🔐</div>
          <h1>FluxVPN</h1>
          <p className="subtitle">Бесплатный VPN на Cloudflare WARP</p>
          
          <div className="features">
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <span>Быстрый</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Безопасный</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🚫</span>
              <span>No Logs</span>
            </div>
          </div>

          <button 
            className="btn-primary"
            onClick={fetchConfig}
            disabled={loading}
          >
            {loading ? '⏳ Генерация...' : '🔑 Получить ключ'}
          </button>

          {config && (
            <div className="config-section">
              <div className="config-box">
                <label>VLESS URL:</label>
                <textarea 
                  readOnly 
                  value={config.url}
                  onClick={(e) => e.target.select()}
                />
              </div>
              
              <div className="buttons">
                <button 
                  className="btn-secondary"
                  onClick={copyToClipboard}
                >
                  {copied ? '✅ Скопировано!' : '📋 Копировать ключ'}
                </button>
                
                <button 
                  className="btn-happ"
                  onClick={openHapp}
                >
                  📱 Импорт в Happ
                </button>
              </div>

              <div className="download-links">
                <h4>Скачать приложение:</h4>
                <div className="platforms">
                  <a 
                    href="https://play.google.com/store/apps/details?id=com.happproxy&hl=ru" 
                    target="_blank"
                    className="platform-btn"
                  >
                    🤖 Android
                  </a>
                  <a 
                    href="https://apps.apple.com/us/app/happ-proxy-utility/id6504287215" 
                    target="_blank"
                    className="platform-btn"
                  >
                     iOS
                  </a>
                  <a 
                    href="https://github.com/hiddify/hiddify-app/releases" 
                    target="_blank"
                    className="platform-btn"
                  >
                    🖥️ Windows
                  </a>
                  <a 
                    href="https://github.com/hiddify/hiddify-app/releases" 
                    target="_blank"
                    className="platform-btn"
                  >
                    🍎 macOS
                  </a>
                </div>
              </div>
            </div>
          )}

          <div className="footer">
            <p>Powered by Cloudflare Workers</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        
        .container {
          width: 100%;
          max-width: 500px;
        }
        
        .card {
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          padding: 40px;
          text-align: center;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        }
        
        .logo {
          font-size: 64px;
          margin-bottom: 20px;
        }
        
        h1 {
          font-size: 2em;
          color: #333;
          margin-bottom: 10px;
        }
        
        .subtitle {
          color: #666;
          margin-bottom: 30px;
        }
        
        .features {
          display: flex;
          justify-content: center;
          gap: 20px;
          margin-bottom: 30px;
        }
        
        .feature {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #4CAF50;
          font-weight: 600;
        }
        
        .feature-icon {
          font-size: 1.2em;
        }
        
        .btn-primary {
          background: linear-gradient(135deg, #4CAF50, #45a049);
          color: white;
          border: none;
          padding: 15px 40px;
          border-radius: 10px;
          font-size: 1.1em;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          width: 100%;
        }
        
        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 20px rgba(76, 175, 80, 0.3);
        }
        
        .btn-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        
        .config-section {
          margin-top: 30px;
          text-align: left;
        }
        
        .config-box {
          background: #f5f5f5;
          border-radius: 10px;
          padding: 15px;
          margin-bottom: 20px;
        }
        
        .config-box label {
          display: block;
          margin-bottom: 10px;
          font-weight: 600;
          color: #333;
        }
        
        .config-box textarea {
          width: 100%;
          height: 100px;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 10px;
          font-family: monospace;
          font-size: 12px;
          resize: none;
        }
        
        .buttons {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }
        
        .btn-secondary, .btn-happ {
          flex: 1;
          padding: 12px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
        }
        
        .btn-secondary {
          background: #2196F3;
          color: white;
        }
        
        .btn-happ {
          background: #9C27B0;
          color: white;
        }
        
        .btn-secondary:hover, .btn-happ:hover {
          transform: translateY(-2px);
        }
        
        .download-links {
          background: #f9f9f9;
          border-radius: 10px;
          padding: 20px;
        }
        
        .download-links h4 {
          margin-bottom: 15px;
          color: #333;
        }
        
        .platforms {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        
        .platform-btn {
          background: white;
          padding: 10px;
          border-radius: 8px;
          text-decoration: none;
          color: #333;
          font-weight: 600;
          text-align: center;
          transition: background 0.2s;
        }
        
        .platform-btn:hover {
          background: #f0f0f0;
        }
        
        .footer {
          margin-top: 30px;
          color: #999;
          font-size: 14px;
        }
      `}</style>
    </>
  );
}
