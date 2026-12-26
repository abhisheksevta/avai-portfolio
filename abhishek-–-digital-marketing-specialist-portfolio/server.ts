import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import {
  clearImportedRecords,
  getAnalyticsSummary,
  getCampaignById,
  getCampaignsByIds,
  getPaginatedCampaigns,
  getPortfolioPerformanceConfig,
  importCampaignRecords,
  resetPortfolioPerformanceConfig,
  savePortfolioPerformanceConfig,
  warmAnalyticsDatabase,
  type CsvImportRowInput,
} from './server/metaAdsDb.ts';
import type { PortfolioPerformanceConfig } from './src/data/portfolioPerformanceConfig.ts';

// ============================================================================
// EXPRESS FULL-STACK SERVER (DEV: VITE MIDDLEWARE | PROD: STATIC DIST)
// Serves /api/meta-ads/* indexed analytics routes + SPA on port 3000.
// ============================================================================

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = 'abhisheksevta12@gmail.com';
const MAX_IMPORT_ROWS_PER_REQUEST = 20_000;

function readFirebaseApiKey(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { apiKey?: string };
    return typeof raw.apiKey === 'string' && raw.apiKey.length > 10 ? raw.apiKey : null;
  } catch {
    return null;
  }
}

async function verifyAdminBearerToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required for admin data operations.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 5000) {
    res.status(401).json({ error: 'Invalid authentication token.' });
    return;
  }

  const apiKey = readFirebaseApiKey();
  if (!apiKey) {
    res.status(503).json({ error: 'Authentication verification is unavailable.' });
    return;
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );

    if (!lookupRes.ok) {
      res.status(401).json({ error: 'Session expired or unauthorized. Please sign in again.' });
      return;
    }

    const data = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (
      !user?.email ||
      user.email.toLowerCase() !== ADMIN_EMAIL ||
      user.emailVerified !== true
    ) {
      res.status(403).json({ error: 'Admin privileges required.' });
      return;
    }

    next();
  } catch {
    res.status(502).json({ error: 'Failed to verify admin session.' });
  }
}

function readQueryString(val: unknown): string {
  return typeof val === 'string' ? val : '';
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '15mb' }));

  // Warm indexed SQLite database on startup
  const seededCount = warmAnalyticsDatabase();
  const perfCfg = getPortfolioPerformanceConfig();
  console.log(
    `[Portfolio Analytics Engine] Ready with ${seededCount} stored historical records (${perfCfg.campaignExperience.toLocaleString('en-IN')}+ stated campaign experience).`
  );

  // --------------------------------------------------------------------------
  // CENTRALIZED PORTFOLIO PERFORMANCE CONFIG ROUTES
  // --------------------------------------------------------------------------
  app.get('/api/performance-config', (_req: Request, res: Response) => {
    try {
      const config = getPortfolioPerformanceConfig();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ config });
    } catch (err) {
      console.error('[Performance Config] Read error:', err);
      res.status(500).json({ error: 'Unable to load portfolio performance configuration.' });
    }
  });

  app.put(
    '/api/performance-config',
    verifyAdminBearerToken,
    (req: Request, res: Response) => {
      try {
        const body = req.body as { config?: Partial<PortfolioPerformanceConfig> };
        if (!body?.config || typeof body.config !== 'object') {
          res.status(400).json({ error: 'Provide a valid performance configuration payload.' });
          return;
        }
        const result = savePortfolioPerformanceConfig(body.config);
        if (!result.ok) {
          res.status(400).json({
            error: result.errors[0] || 'Invalid performance configuration values.',
            errors: result.errors,
          });
          return;
        }
        res.json({ ok: true, config: result.config });
      } catch (err) {
        console.error('[Performance Config] Save error:', err);
        res.status(500).json({ error: 'Unable to save portfolio performance configuration.' });
      }
    }
  );

  app.delete(
    '/api/performance-config',
    verifyAdminBearerToken,
    (_req: Request, res: Response) => {
      try {
        const config = resetPortfolioPerformanceConfig();
        res.json({ ok: true, config });
      } catch (err) {
        console.error('[Performance Config] Reset error:', err);
        res.status(500).json({ error: 'Unable to reset portfolio performance configuration.' });
      }
    }
  );

  // --------------------------------------------------------------------------
  // READ-ONLY ANALYTICS API ROUTES
  // --------------------------------------------------------------------------
  app.get('/api/meta-ads/summary', (req: Request, res: Response) => {
    try {
      const summary = getAnalyticsSummary({
        category: readQueryString(req.query.category),
        objective: readQueryString(req.query.objective),
        preset: readQueryString(req.query.preset),
        status: readQueryString(req.query.status),
        dateFrom: readQueryString(req.query.dateFrom),
        dateTo: readQueryString(req.query.dateTo),
        search: readQueryString(req.query.search),
      });
      res.setHeader('Cache-Control', 'no-store');
      res.json(summary);
    } catch (err) {
      console.error('[Meta Ads Engine] Summary error:', err);
      res.status(500).json({ error: 'Unable to compute campaign analytics summary.' });
    }
  });

  app.get('/api/meta-ads/campaigns', (req: Request, res: Response) => {
    try {
      const result = getPaginatedCampaigns(
        {
          category: readQueryString(req.query.category),
          objective: readQueryString(req.query.objective),
          preset: readQueryString(req.query.preset),
          status: readQueryString(req.query.status),
          dateFrom: readQueryString(req.query.dateFrom),
          dateTo: readQueryString(req.query.dateTo),
          search: readQueryString(req.query.search),
        },
        {
          page: Number(req.query.page) || 1,
          pageSize: Number(req.query.pageSize) || 15,
          sortBy: readQueryString(req.query.sortBy) || 'amountSpent',
          sortDir: readQueryString(req.query.sortDir) === 'asc' ? 'asc' : 'desc',
        }
      );
      res.setHeader('Cache-Control', 'no-store');
      res.json(result);
    } catch (err) {
      console.error('[Meta Ads Engine] Pagination error:', err);
      res.status(500).json({ error: 'Unable to fetch paginated campaign records.' });
    }
  });

  app.get('/api/meta-ads/compare', (req: Request, res: Response) => {
    try {
      const rawIds = readQueryString(req.query.ids);
      const ids = rawIds
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);
      const items = getCampaignsByIds(ids);
      res.setHeader('Cache-Control', 'no-store');
      res.json({ items });
    } catch (err) {
      console.error('[Meta Ads Engine] Compare error:', err);
      res.status(500).json({ error: 'Unable to compare selected campaigns.' });
    }
  });

  app.get('/api/meta-ads/campaigns/:id', (req: Request, res: Response) => {
    try {
      const item = getCampaignById(String(req.params.id || ''));
      if (!item) {
        res.status(404).json({ error: 'Campaign record not found.' });
        return;
      }
      res.json({ item });
    } catch (err) {
      console.error('[Meta Ads Engine] Single campaign error:', err);
      res.status(500).json({ error: 'Unable to load campaign report.' });
    }
  });

  // --------------------------------------------------------------------------
  // ADMIN-ONLY BULK CSV/JSON IMPORT & RESET ROUTES
  // --------------------------------------------------------------------------
  app.post(
    '/api/meta-ads/import',
    verifyAdminBearerToken,
    (req: Request, res: Response) => {
      try {
        const body = req.body as { rows?: unknown };
        if (!Array.isArray(body?.rows) || body.rows.length === 0) {
          res.status(400).json({ error: 'Provide a non-empty array of campaign rows to import.' });
          return;
        }
        if (body.rows.length > MAX_IMPORT_ROWS_PER_REQUEST) {
          res.status(413).json({
            error: `Batch exceeds maximum of ${MAX_IMPORT_ROWS_PER_REQUEST.toLocaleString()} rows per request. Split into smaller chunks.`,
          });
          return;
        }

        const stats = importCampaignRecords(body.rows as CsvImportRowInput[]);
        res.json({ ok: true, ...stats });
      } catch (err) {
        console.error('[Meta Ads Engine] Import error:', err);
        res.status(500).json({ error: 'Failed to import campaign records.' });
      }
    }
  );

  app.delete(
    '/api/meta-ads/imported',
    verifyAdminBearerToken,
    (_req: Request, res: Response) => {
      try {
        const stats = clearImportedRecords();
        res.json({ ok: true, ...stats });
      } catch (err) {
        console.error('[Meta Ads Engine] Reset imported error:', err);
        res.status(500).json({ error: 'Failed to clear imported records.' });
      }
    }
  );

  // --------------------------------------------------------------------------
  // FRONTEND SERVING (VITE MIDDLEWARE IN DEV, DIST STATIC IN PROD)
  // --------------------------------------------------------------------------
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const publicDir = path.resolve(process.cwd(), 'public');
    app.use(express.static(distDir, { index: false, maxAge: '30d' }));
    app.use(express.static(publicDir, { index: false, maxAge: '7d' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
