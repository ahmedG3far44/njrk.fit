let cachedApp: ((req: any, res: any) => void | Promise<void>) | null = null;
let initError: Error | null = null;
let dbReady: Promise<any> | null = null;

async function getApp() {
  if (cachedApp) return cachedApp;
  if (initError) throw initError;

  try {
    const [{ default: app }, { default: dbConnection }] = await Promise.all([
      import("../src/app"),
      import("../src/configs/db"),
    ]);

    // Kick off DB connection (cached). Don't block non-DB routes like /health.
    dbReady = dbConnection;
    cachedApp = (req: any, res: any) => app(req, res);
    return cachedApp;
  } catch (err: any) {
    initError = err instanceof Error ? err : new Error(String(err));
    throw initError;
  }
}

export default async function handler(req: any, res: any) {
  try {
    const app = await getApp();

    // For non-health routes, ensure DB is reachable before proceeding.
    const url = req?.url || "";
    const isHealth = url === "/" || url === "/health" || url === "/api/health";
    if (!isHealth && dbReady) {
      await dbReady;
    } else if (isHealth && dbReady) {
      // Don't block health checks; surface DB status in logs only.
      dbReady.catch(() => {});
    }

    return app(req, res);
  } catch (err: any) {
    console.error("Serverless function error:", err);
    const message = err?.message || String(err);
    return res.status(500).json({
      error: "Server initialization failed",
      message,
      hint: "Set required Vercel Environment Variables (MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET, JWT_ADMIN_SECRET, CLIENT_URL, API_URL) then redeploy.",
    });
  }
}
