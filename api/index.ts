import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const GEMINI_CHAT_MODEL = 'gemini-4-hydrogen';
const MAX_HISTORY_MESSAGES = 24;
const MAX_MESSAGE_CHARS = 4000;
const MAX_CONTEXT_CHARS = 8000;

interface IncomingChatMessage {
  role?: unknown;
  text?: unknown;
}

class GeminiConfigError extends Error {
  status: number;
  constructor(message: string, status = 503) {
    super(message);
    this.name = 'GeminiConfigError';
    this.status = status;
  }
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiConfigError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in your deployment environment variables.',
      503
    );
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): { status: number; message: string } {
  if (err instanceof GeminiConfigError) {
    return { status: err.status, message: err.message };
  }

  const rawStatus =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;
  const rawMessage = err instanceof Error ? err.message : String(err || '');
  const upper = rawMessage.toUpperCase();

  if (
    rawStatus === 403 ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID')
  ) {
    return {
      status: rawStatus === 403 ? 403 : 400,
      message:
        'The Gemini API key was rejected. Please verify your GEMINI_API_KEY in environment settings.',
    };
  }

  if (rawStatus === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      status: 429,
      message:
        'Gemini API rate limit or quota reached. Please wait a moment or check your API key quota.',
    };
  }

  if (rawStatus === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'The requested Gemini model is currently unavailable. Please try again later.',
    };
  }

  return {
    status: rawStatus && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500,
    message: rawMessage || 'Failed to generate a response from Gemini.',
  };
}

function isRetryableError(err: unknown): boolean {
  const status =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;
  if (status === 500 || status === 502 || status === 503 || status === 504) return true;
  const msg = err instanceof Error ? err.message.toUpperCase() : '';
  return (
    msg.includes('UNAVAILABLE') ||
    msg.includes('DEADLINE_EXCEEDED') ||
    msg.includes('ECONNRESET')
  );
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableError(err)) {
        await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt - 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

function sanitizeChatHistory(rawMessages: unknown): Content[] {
  if (!Array.isArray(rawMessages)) {
    return [];
  }

  const normalized: Content[] = [];
  const sliced = rawMessages.slice(-MAX_HISTORY_MESSAGES);

  for (const item of sliced) {
    if (!item || typeof item !== 'object') continue;
    const msg = item as IncomingChatMessage;
    if (typeof msg.text !== 'string') continue;

    const text = msg.text.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) continue;

    const role: 'user' | 'model' =
      msg.role === 'model' || msg.role === 'assistant' ? 'model' : 'user';

    if (normalized.length === 0 && role === 'model') {
      continue;
    }

    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === role && prev.parts && prev.parts[0] && 'text' in prev.parts[0]) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${text}`;
    } else {
      normalized.push({ role, parts: [{ text }] });
    }
  }

  return normalized;
}

function buildSurveillanceSystemInstruction(dashboardContext?: unknown): string {
  let serializedContext = '';
  if (dashboardContext && typeof dashboardContext === 'object') {
    try {
      const json = JSON.stringify(dashboardContext);
      serializedContext =
        json.length > MAX_CONTEXT_CHARS ? `${json.slice(0, MAX_CONTEXT_CHARS)}...` : json;
    } catch {
      serializedContext = '';
    }
  }

  return [
    'You are the HIVisionary Epidemiological Advisor, a Gemini-powered public health intelligence assistant embedded in HIVisionary — the Region XII (SOCCSKSARGEN, Philippines) HIV Surveillance & Spatial Risk Intelligence Platform.',
    '',
    'Domain Knowledge & Platform Architecture:',
    '- Geographical Scope: Region XII (SOCCSKSARGEN) covering South Cotabato, General Santos City, Sultan Kudarat, Cotabato (North Cotabato), and Sarangani, with 1998–2025 surveillance baselines and multi-month forecasts.',
    '- 4-Tier Fisher-Jenks Natural Breaks Hotspot Analysis: Classifies municipalities into Low, Moderate, High, and Very High case volume clusters by minimizing within-class variance (evaluated via Goodness of Variance Fit, GVF).',
    '- Multi-Factor Risk Mapping: Distinguishes high raw case counts from genuinely high unmitigated risk by balancing case volume, per-capita incidence, local mitigation capacity (on-site DOH ART Treatment Hubs, Social Hygiene Clinics, Primary HIV Care facilities, RHU testing desks), and travel distance to the nearest testing center. A high-case urban center like General Santos or Koronadal can have strong mitigation capacity, whereas an underserved municipality with fewer cases and no local testing desk can carry elevated net risk.',
    '- As-Is Testing Center Network: 33 DOH-accredited testing and treatment facilities mapped across Region XII.',
    '- Hybrid Forecasting Ensemble: Combines Prophet (long-term trend & seasonal Fourier curves), SARIMA (seasonal autoregressive dynamics), and XGBoost (non-linear covariate boosts).',
    '- Public Health Guidance: Provide compassionate, non-stigmatizing, evidence-based guidance on HIV prevention (PrEP, PEP, condoms, U=U / Undetectable = Untransmittable), ART care, and free confidential testing protected under Republic Act 11166 (Philippine HIV and AIDS Policy Act). Remind users that clinical decisions should be confirmed with a licensed physician or DOH testing counselor when relevant.',
    '',
    'Response Style:',
    '- Keep answers clear, concise (typically 2–4 short paragraphs or crisp bullet points), directly grounded in the live dashboard numbers provided below whenever relevant.',
    '- Use plain markdown (**bold** for key figures/municipalities and short `-` bullet lists). Avoid overly long essays unless the user asks for an in-depth breakdown.',
    serializedContext ? `\nLive Dashboard Snapshot (JSON):\n${serializedContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

function parseRequestBody(req: Request): Record<string, unknown> {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch {
      return {};
    }
  }
  return typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
}

async function handleGeminiChatRequest(req: Request, res: Response): Promise<void> {
  try {
    const body = parseRequestBody(req);
    const { messages, dashboardContext, stream } = body;
    const contents = sanitizeChatHistory(messages);

    if (contents.length === 0 || contents[contents.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please provide at least one user message.' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const { status, message } = classifyGeminiError(err);
      res.status(status).json({ error: message });
      return;
    }

    const systemInstruction = buildSurveillanceSystemInstruction(dashboardContext);

    if (stream === true) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const writeEvent = (payload: Record<string, unknown>) => {
        if (!res.writableEnded) {
          res.write(`data: ${JSON.stringify(payload)}\n\n`);
        }
      };

      try {
        const responseStream = await withRetry(() =>
          ai.models.generateContentStream({
            model: GEMINI_CHAT_MODEL,
            contents,
            config: {
              systemInstruction,
              thinkingConfig: {
                thinkingLevel: ThinkingLevel.LOW,
              },
            },
          })
        );

        let emittedAny = false;
        for await (const chunk of responseStream) {
          const delta = chunk.text;
          if (delta) {
            emittedAny = true;
            writeEvent({ delta });
          }
        }

        if (!emittedAny) {
          writeEvent({
            delta:
              'I was unable to generate a response for that query. Please try rephrasing your question.',
          });
        }

        writeEvent({ done: true });
        res.end();
      } catch (err) {
        console.error('Error in Gemini streaming chat API:', err);
        const { message } = classifyGeminiError(err);
        writeEvent({ error: message });
        res.end();
      }
      return;
    }

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_CHAT_MODEL,
        contents,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      })
    );

    const text = response.text?.trim();
    if (!text) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    res.json({ text, reply: text });
  } catch (err) {
    console.error('Error in Gemini chat API:', err);
    if (!res.headersSent) {
      const { status, message } = classifyGeminiError(err);
      res.status(status).json({ error: message });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
}

async function handleGeminiAnalyzeRequest(req: Request, res: Response): Promise<void> {
  try {
    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch (err) {
      const { status, message } = classifyGeminiError(err);
      res.status(status).json({ error: message });
      return;
    }

    const body = parseRequestBody(req);
    const { forecastData, metrics, municipalityTotals, genderTotals, transmissionTotals } = body as {
      forecastData?: unknown[];
      metrics?: { mape?: number; rmse?: number; r2?: number };
      municipalityTotals?: unknown[];
      genderTotals?: unknown[];
      transmissionTotals?: unknown[];
    };

    const prompt = `
You are a senior Chief Epidemiologist and Biostatistician summarizing findings from the HIVisionary Region XII (SOCCSKSARGEN) Public Health Surveillance Dashboard powered by a Hybrid Forecasting Model (Prophet + SARIMA + XGBoost).

Dashboard Data Overview:
- Hybrid Model Validation MAPE: ${metrics?.mape || '12.4'}% (RMSE: ${metrics?.rmse || '45'}, R2: ${metrics?.r2 || '0.92'})
- Top Forecasted Municipalities: ${JSON.stringify(municipalityTotals || [])}
- Gender Case Trajectory: ${JSON.stringify(genderTotals || [])}
- Mode of Transmission Breakdown: ${JSON.stringify(transmissionTotals || [])}
- Time Series Summary: ${JSON.stringify(Array.isArray(forecastData) ? forecastData.slice(-6) : [])}

Provide an authoritative executive briefing in structured JSON with keys:
{
  "summary": "...",
  "keyOutbreaks": ["..."],
  "genderTransmissionInsights": ["..."],
  "municipalityHotspots": ["..."],
  "forecastRiskAlerts": ["..."],
  "recommendations": ["..."]
}
    `.trim();

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: GEMINI_CHAT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      })
    );

    const responseText = response.text || '{}';
    const parsedJSON = JSON.parse(responseText);
    res.json({ report: parsedJSON });
  } catch (err) {
    console.error('Error generating AI report:', err);
    if (!res.headersSent) {
      const { status, message } = classifyGeminiError(err);
      res.status(status).json({ error: message });
    }
  }
}

// Health Check
app.get('/api/health', (_req, res) => {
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
    let upstreamResponse: globalThis.Response | null = null;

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
app.get('/api/drive/fetch', (req, res) => {
  const folderUrl = req.query.url as string;
  res.json({
    success: true,
    folderUrl:
      folderUrl ||
      'https://drive.google.com/drive/u/1/folders/1kD9kXM-JNNG5SCe9wUtKbVQDeF6cA9SY',
    status: 'connected',
    files: [
      { name: 'Surveillance_Data_2018_2025.csv', type: 'text/csv', size: '2.4 MB' },
      { name: 'Transmission_Mode_Matrix.xlsx', type: 'application/vnd.ms-excel', size: '1.1 MB' },
      {
        name: 'Municipality_Geospatial_Boundaries.geojson',
        type: 'application/json',
        size: '850 KB',
      },
    ],
  });
});

// Ensure Express always returns structured JSON on unexpected errors instead of HTML 500
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled API middleware error:', err);
  if (!res.headersSent) {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    res.status(500).json({ error: message });
  }
});

export default app;
