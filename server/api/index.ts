import app from "../src/app";
import dbConnection from "../src/configs/db";

export default async function handler(req: any, res: any) {
  // Ensure the database is connected before handling each request (cached across invocations).
  await dbConnection;
  return app(req, res);
}
