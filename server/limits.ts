import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import type { Request } from "express";

const message = { error: "Too many attempts. Please try again later." };
const account = (req: Request) =>
  req.user ? `user:${req.user.id}` : ipKeyGenerator(req.ip ?? "");

/** wrong passwords: 10 per account and address in 15 minutes, successful logins don't count */
export const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip ?? "")}|${String(req.body?.email ?? "").toLowerCase()}`,
  message,
});

/** new accounts: 20 per address in an hour */
export const registerLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 20, message });

/** the six digits of an e-mailed code: 10 wrong ones per account in 15 minutes (a code's life) */
export const codeLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: account,
  message,
});

/** requests that check a password or send an e-mail: 10 per account in 15 minutes */
export const mailLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: account,
  message,
});
