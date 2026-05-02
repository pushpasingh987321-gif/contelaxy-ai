import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    base: '/',
    resolve: {
      alias: {
        '/src': path.resolve(__dirname, 'src'),
        '@': path.resolve(__dirname, 'src')
      }
    },
    plugins: [
      react(),
      {
        name: 'vercel-api-middleware',
        configureServer(server) {
          // Use premiddleware hook to ensure it runs BEFORE standard Vite handlers
          server.middlewares.use(async (req, res, next) => {
            const url = req.url.split('?')[0];
            if (url.startsWith('/api/gemini')) {
              console.log(`[Vite Proxy] Intercepted ${req.method} request to ${url}`);
              
              if (req.method === 'POST') {
                let body = '';
                req.on('data', chunk => { body += chunk.toString(); });
                req.on('end', async () => {
                  try {
                    req.body = body ? JSON.parse(body) : {};
                    res.status = (code) => { res.statusCode = code; return res; };
                    res.json = (data) => {
                      res.setHeader('Content-Type', 'application/json');
                      res.end(JSON.stringify(data));
                    };
                    const { default: handler } = await import('./api/gemini.js');
                    await handler(req, res);
                  } catch (err) {
                    console.error("[Vite Proxy] Critical Error:", err);
                    res.statusCode = 500;
                    res.end(JSON.stringify({ error: err.message }));
                  }
                });
                return;
              }
            }
            next();
          });
        }
      }
    ],
  }
})
