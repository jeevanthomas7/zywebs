import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "zywebs_admin_session";

export interface AdminSessionPayload {
  username: string;
  role: "admin";
}

function getEncodedSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not configured in environment variables.");
  }
  return new TextEncoder().encode(secret);
}

/**
 * Signs a stateless JWT for the authenticated admin user.
 */
export async function createSessionToken(username: string): Promise<string> {
  return new SignJWT({ username, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getEncodedSecret());
}

/**
 * Verifies a JWT from the session cookie and returns its payload or null.
 */
export async function verifySessionToken(
  token: string | undefined
): Promise<AdminSessionPayload | null> {
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getEncodedSecret(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.username === "string" &&
      payload.role === "admin"
    ) {
      return {
        username: payload.username,
        role: "admin",
      };
    }
    return null;
  } catch {
    return null;
  }
}
