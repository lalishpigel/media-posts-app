import jwt from "jsonwebtoken";
import { config } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), username: user.username }, config.jwt.secret, {
    algorithm: "HS256",
    expiresIn: config.jwt.expiresIn,
  });
}

// מאמת Authorization: Bearer <token> ומציב req.user = { id, username }
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new HttpError(401, "Authentication required");
  }
  try {
    const payload = jwt.verify(token, config.jwt.secret, { algorithms: ["HS256"] });
    req.user = { id: Number(payload.sub), username: payload.username };
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
  next();
}
