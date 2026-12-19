import { env } from "./configs/env";

let cached: { app: any; connectDb: () => Promise<any> } | null = null;
let initError: Error | null = null;

async function getRuntime() {
  if (cached) return cached;
  if (initError) throw initError;

  try {
    const [{ default: app }, dbMod] = await Promise.all([
      import("./app"),
      import("./configs/db"),
    ]);
    const connectDb = dbMod.getDbConnection ?? (() => dbMod.default);
    cached = { app, connectDb };
    return cached;
  } catch (err: any) {
    initError = err instanceof Error ? err : new Error(String(err));
    throw initError;
  }
}

async function startServer() {
  const { app, connectDb } = await getRuntime();
  await connectDb();

  try {
    const { seedAdmins } = await import("./seeders/seedAdmin");
    await seedAdmins();
  } catch (err) {
    console.error("Admin seeding failed:", err);
  }

  app.listen(env.PORT, "0.0.0.0", () => {
    console.log(
      `Server is running on ${env.NODE_ENV === "production" ? "https://api.njerka.xyz" : `http://localhost:${env.PORT}`} in ${env.NODE_ENV} mode`,
    );
  });
}

// Run as a traditional long-lived server only outside Vercel.
if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

// Export a serverless handler for Vercel (entry: src/index.ts -> dist/index.js).
export default async function handler(req: any, res: any) {
  try {
    const { app, connectDb } = await getRuntime();
    await connectDb();
    return app(req, res);
  } catch (err: any) {
    console.error("Serverless handler error:", err);
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify({
        error: "Server initialization failed",
        message: err?.message || String(err),
        hint: "Check Vercel Environment Variables (MONGODB_URI, JWT_SECRET, JWT_REFRESH_SECRET, JWT_ADMIN_SECRET, CLIENT_URL, API_URL), then redeploy.",
      }),
    );
  }
}
