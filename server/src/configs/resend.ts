import { Resend } from "resend";

import { env } from "./env";

// Resend throws at construction without a key. Use an inert placeholder so
// the API can still run locally; sendEmail skips delivery when no key is set.
export const resend = new Resend(env.RESEND_API_KEY || "re_local_dev_placeholder");
