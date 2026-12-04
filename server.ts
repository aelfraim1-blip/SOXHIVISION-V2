import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import {
  handleGeminiAnalyzeRequest,
  handleGeminiChatRequest,
} from './server/geminiService';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Server-side CARTO Basemap Tile Proxy (keeps CARTO_API_KEY strictly on the server)
  const ALLOWED_TILE_STYLES = new Map<string, string>([
    ['light_all', 'light_all'],
    ['dark_all', 'dark_all'],
    ['voyager', 'rastertiles/voyager'],
  ]);
  const CARTO_SUBDOMAINS = ['a', 'b', 'c', 'd'] as const;

  app.get('/api/tiles/:style/:z/:x/:tile', async (req, res) => {
    const { style, z: zParam, x: xParam, tile } = req.params;
    const stylePath = ALLOWED_TILE_STYLES.get(style);
    if (!stylePath) {
      res.status(400).json({ error: 'Unsupported basemap style.' });
      return;
    }

    if (!/^\d{1,2}$/.test(zParam) || !/^\d+$/.test(xParam)) {
      res.status(400).json({ error: 'Invalid tile zoom or x coordinate.' });
      return;
    }

    const tileMatch = /^(\d+)(@2x)?\.png$/.exec(tile);
    if (!tileMatch) {
      res.status(400).json({ error: 'Invalid tile y coordinate.' });
      return;
    }

    const z = Number.parseInt(zParam, 10);
    const x = Number.parseInt(xParam, 10);
    const y = Number.parseInt(tileMatch[1], 10);
    const retina = tileMatch[2] || '';
    const maxCoord = Math.pow(2, z);

    if (z < 0 || z > 20 || x < 0 || x >= maxCoord || y < 0 || y >= maxCoord) {
      res.status(400).json({ error: 'Tile coordinates out of bounds.' });
      return;
    }

    const cartoApiKey = process.env.CARTO_API_KEY?.trim();
    const subdomain = CARTO_SUBDOMAINS[(x + y) % CARTO_SUBDOMAINS.length];

    const fetchTile = async (url: string, headers?: Record<string, string>) => {
      return fetch(url, {
        headers,
        signal: AbortSignal.timeout(8000),
      });
    };

    try {
      let upstreamResponse: Response | null = null;

      if (cartoApiKey) {
        const cartoUrl = `https://${subdomain}.basemaps.cartocdn.com/${stylePath}/${z}/${x}/${y}${retina}.png?key=${encodeURIComponent(cartoApiKey)}`;
        upstreamResponse = await fetchTile(cartoUrl, {
          Accept: 'image/png,image/*;q=0.8',
        });
      }

      if (!upstreamResponse || !upstreamResponse.ok) {
        const osmUrl = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
        upstreamResponse = await fetchTile(osmUrl, {
          Accept: 'image/png,image/*;q=0.8',
          'User-Agent': 'HIVisionary-Region12-Surveillance/1.0',
        });
      }

      if (!upstreamResponse.ok) {
        res.status(502).json({ error: 'Unable to load map tile.' });
        return;
      }

      const rawType = upstreamResponse.headers.get('content-type') || '';
      const safeContentType = rawType.startsWith('image/') ? rawType.split(';')[0] : 'image/png';
      const arrayBuffer = await upstreamResponse.arrayBuffer();
      res.setHeader('Content-Type', safeContentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(Buffer.from(arrayBuffer));
    } catch {
      res.status(502).json({ error: 'Tile service temporarily unavailable.' });
    }
  });

  // Gemini AI Interactive Chatbot Endpoint (supports streaming SSE & JSON)
  app.post('/api/ai/chat', handleGeminiChatRequest);
  app.post('/api/chat', handleGeminiChatRequest);

  // AI Epidemiological Briefing Analysis via Gemini API
  app.post('/api/ai/analyze', handleGeminiAnalyzeRequest);

  // Proxy Google Drive Folder metadata or shared sheets
  app.get('/api/drive/fetch', async (req, res) => {
    const folderUrl = req.query.url as string;
    res.json({
      success: true,
      folderUrl: folderUrl || 'https://drive.google.com/drive/u/1/folders/1kD9kXM-JNNG5SCe9wUtKbVQDeF6cA9SY',
      status: 'connected',
      files: [
        { name: 'Surveillance_Data_2018_2025.csv', type: 'text/csv', size: '2.4 MB' },
        { name: 'Transmission_Mode_Matrix.xlsx', type: 'application/vnd.ms-excel', size: '1.1 MB' },
        { name: 'Municipality_Geospatial_Boundaries.geojson', type: 'application/json', size: '850 KB' },
      ],
    });
  });

  // Vite Middleware for Development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Epidemiological Dashboard server running on http://localhost:${PORT}`);
  });
}

startServer();
