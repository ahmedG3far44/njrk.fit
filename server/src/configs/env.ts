import { z } from "zod";

import dotenv from "dotenv";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(8080),
  NODE_ENV: z.string().default("development"),

  CLIENT_URL: z
    .string()
    .default(process.env.CLIENT_URL || "http://localhost:5173"),
  // Optional comma-separated additional allowed origins/reflect targets.
  CLIENT_URLS: z.string().optional(),
  API_URL: z
    .string()
    .default(process.env.API_URL || "http://localhost:8080/api"),

  MONGODB_URI: z
    .string()
    .default(process.env.MONGODB_URI || "mongodb://localhost:27017/njerka"),

  GOOGLE_CLIENT_ID: z.string().default(process.env.GOOGLE_CLIENT_ID || ""),
  GOOGLE_CLIENT_SECRET: z
    .string()
    .default(process.env.GOOGLE_CLIENT_SECRET || ""),

  STRIPE_SECRET_KEY: z.string().default(process.env.STRIPE_SECRET_KEY || ""),
  STRIPE_WEBHOOK_SECRET: z
    .string()
    .default(process.env.STRIPE_WEBHOOK_SECRET || ""),
  STRIPE_PRO_PRICE_ID: z
    .string()
    .default(process.env.STRIPE_PRO_PRICE_ID || ""),
  STRIPE_FAMILY_PRICE_ID: z
    .string()
    .default(process.env.STRIPE_FAMILY_PRICE_ID || ""),

  JWT_SECRET: z
    .string()
    .min(32, "JWT_SECRET must be at least 32 characters")
    .default("CHANGE_ME_jwt_secret_min_32_chars_000000"),
  JWT_EXPIRATION: z.string().default("1h"),

  JWT_REFRESH_SECRET: z
    .string()
    .min(32, "JWT_REFRESH_SECRET must be at least 32 characters")
    .default("CHANGE_ME_jwt_refresh_secret_min_32_chars"),
  JWT_REFRESH_EXPIRATION: z.string().default("7d"),

  JWT_ADMIN_SECRET: z
    .string()
    .min(32, "JWT_ADMIN_SECRET must be at least 32 characters")
    .default("CHANGE_ME_jwt_admin_secret_min_32_chars0"),
  JWT_ADMIN_EXPIRATION: z.string().default("24h"),

  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),

  // Demo accounts created by `npm run seed` (mirrored in client/.env)
  DEMO_USER_EMAIL: z
    .string()
    .default(process.env.DEMO_USER_EMAIL || "demo@njerka.fit"),
  DEMO_USER_PASSWORD: z
    .string()
    .default(process.env.DEMO_USER_PASSWORD || "Demo@12345"),
  DEMO_FAMILY_EMAIL: z
    .string()
    .default(process.env.DEMO_FAMILY_EMAIL || "family@njerka.fit"),
  DEMO_FAMILY_PASSWORD: z
    .string()
    .default(process.env.DEMO_FAMILY_PASSWORD || "Family@12345"),

  CLOUDINARY_NAME: z.string().default(process.env.CLOUDINARY_NAME || ""),
  CLOUDINARY_API_KEY: z.string().default(process.env.CLOUDINARY_API_KEY || ""),
  CLOUDINARY_API_SECRET: z
    .string()
    .default(process.env.CLOUDINARY_API_SECRET || ""),

  RAPIDAPI_KEY: z.string().default(process.env.RAPIDAPI_KEY || ""),
  EMAIL_FROM: z.string().default(process.env.EMAIL_FROM || ""),
  RESEND_API_KEY: z.string().default(process.env.RESEND_API_KEY || ""),

  OPEN_ROUTER_API_KEY: z
    .string()
    .default(process.env.OPEN_ROUTER_API_KEY || ""),
  OPEN_ROUTER_MODEL: z
    .string()
    .default(process.env.OPEN_ROUTER_MODEL || "openrouter/free"),
});

const raw = { ...process.env } as Record<string, any>;
const parsedEnv = envSchema.safeParse(raw);

export const env = parsedEnv.success
  ? { ...parsedEnv.data }
  : (() => {
      console.error(
        "Environment validation failed, applying safe defaults for missing/invalid fields:",
        parsedEnv.error.flatten().fieldErrors,
      );
      // Ensure required secrets meet minimum length so the app can boot (set real values in Vercel).
      if (!raw.JWT_SECRET || String(raw.JWT_SECRET).length < 32)
        raw.JWT_SECRET = "CHANGE_ME_jwt_secret_min_32_chars_000000";
      if (!raw.JWT_REFRESH_SECRET || String(raw.JWT_REFRESH_SECRET).length < 32)
        raw.JWT_REFRESH_SECRET = "CHANGE_ME_jwt_refresh_secret_min_32_chars";
      if (!raw.JWT_ADMIN_SECRET || String(raw.JWT_ADMIN_SECRET).length < 32)
        raw.JWT_ADMIN_SECRET = "CHANGE_ME_jwt_admin_secret_min_32_chars0";

      const fallback = envSchema.safeParse(raw);
      if (fallback.success) return { ...fallback.data };

      // Last resort: do not crash module load in serverless.
      console.error("Fallback env parse also failed:", fallback.error.flatten().fieldErrors);
      return { ...raw, PORT: Number(raw.PORT || 8080) } as any;
    })();

// console.log("Loaded environment variables:", env);

const normalizeOrigin = (value: string) => value.trim().replace(/\/+$/, "");

export const primaryClientUrl =
  normalizeOrigin(env.CLIENT_URL) || "http://localhost:5173";

export const allowedClientOrigins = Array.from(
  new Set(
    [env.CLIENT_URL, ...String(env.CLIENT_URLS || "").split(",")]
      .map((value) => normalizeOrigin(value || ""))
      .filter(Boolean),
  ),
);

export const corsOptions = {
  origin: (
    origin: string | undefined,
    callback: (error: Error | null, allow?: boolean) => void,
  ) => {
    // Same-origin requests,health checks and OAuth callbacks have no Origin.
    if (!origin) return callback(null, true);

    const requestOrigin = normalizeOrigin(origin);

    if (
      allowedClientOrigins.length === 0 ||
      allowedClientOrigins.includes("*") ||
      allowedClientOrigins.includes(requestOrigin)
    ) {
      return callback(null, true);
    }

    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};
