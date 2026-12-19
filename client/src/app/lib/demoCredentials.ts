// Public demo accounts created by `cd server && npm run seed`.
// Values can be overridden in client/.env; keep them in sync with server/.env.
export const demoCredentials = {
  user: {
    email: import.meta.env.VITE_DEMO_USER_EMAIL || 'demo@njerka.fit',
    password: import.meta.env.VITE_DEMO_USER_PASSWORD || 'Demo@12345',
  },
  admin: {
    email: import.meta.env.VITE_DEMO_ADMIN_EMAIL || 'admin@njerka.fit',
    password: import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'Admin@12345',
  },
} as const;
