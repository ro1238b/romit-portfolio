import "server-only";
import { cookies } from "next/headers";
import crypto from "node:crypto";

function expectedToken() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return "";
  return crypto.createHash("sha256").update(password).digest("hex");
}

export async function isAdmin() {
  const token = (await cookies()).get("portfolio_admin")?.value;
  const expected = expectedToken();
  return Boolean(token && expected && crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected)));
}

export function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}
