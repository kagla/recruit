import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { UserType } from "@/generated/prisma/client";

export interface SessionPayload {
  userId: number;
  userType: UserType;
  sessionId: string;
  expiresAt: Date;
}

const secretKey = new TextEncoder().encode(
  process.env.SESSION_SECRET || "recruit-default-secret-change-me"
);

const COOKIE_NAME = "session";
const EXPIRY_DAYS = 7;

export async function encrypt(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload, expiresAt: payload.expiresAt.toISOString() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${EXPIRY_DAYS}d`)
    .sign(secretKey);
}

export async function decrypt(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    return {
      userId: payload.userId as number,
      userType: payload.userType as UserType,
      sessionId: payload.sessionId as string,
      expiresAt: new Date(payload.expiresAt as string),
    };
  } catch {
    return null;
  }
}

export async function createSession(
  userId: number,
  userType: UserType,
  sessionId: string
): Promise<void> {
  const expiresAt = new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000);
  const token = await encrypt({ userId, userType, sessionId, expiresAt });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return decrypt(token);
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
