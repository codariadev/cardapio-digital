import { cookies } from "next/headers";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { readDb } from "./store";
import type { Establishment } from "./types";

const COOKIE_NAME = "cardapio_session";
const OWNER_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const DEMO_MAX_AGE_SECONDS = 60 * 60 * 2;

export type SessionRole = "owner" | "demo";

export interface Session {
  establishmentId: string;
  role: SessionRole;
}

function secret(): string {
  return process.env.SESSION_SECRET ?? "dev-secret-troque-em-producao";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

export async function authenticate(email: string, password: string): Promise<Establishment | null> {
  const db = await readDb();
  const establishment = db.establishments.find(
    (e) => e.ownerEmail.toLowerCase() === email.trim().toLowerCase(),
  );
  if (!establishment) return null;
  if (!verifyPassword(password, establishment.ownerPasswordHash)) return null;
  return establishment;
}

export function isDemoLoginEnabled(): boolean {
  return process.env.DEMO_LOGIN_ENABLED !== "false";
}

export async function getDemoEstablishment(): Promise<Establishment | null> {
  if (!isDemoLoginEnabled()) return null;
  const slug = process.env.DEMO_ESTABLISHMENT_SLUG?.trim() || "brasa-burger";
  const db = await readDb();
  return db.establishments.find((e) => e.slug === slug && e.active) ?? null;
}

async function createSessionWithRole(
  establishmentId: string,
  role: SessionRole,
  maxAgeSeconds: number,
): Promise<void> {
  const expires = Date.now() + maxAgeSeconds * 1000;
  const payload = `${establishmentId}.${expires}.${role}`;
  const value = `${payload}.${sign(payload)}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function createSession(establishmentId: string): Promise<void> {
  await createSessionWithRole(establishmentId, "owner", OWNER_MAX_AGE_SECONDS);
}

export async function createDemoSession(establishmentId: string): Promise<void> {
  await createSessionWithRole(establishmentId, "demo", DEMO_MAX_AGE_SECONDS);
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;
  if (!value) return null;
  const parts = value.split(".");
  if (parts.length !== 4) return null;
  const [establishmentId, expiresRaw, role, signature] = parts;
  if (role !== "owner" && role !== "demo") return null;
  const payload = `${establishmentId}.${expiresRaw}.${role}`;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (!Number.isFinite(Number(expiresRaw)) || Number(expiresRaw) < Date.now()) return null;
  return { establishmentId, role };
}

export async function getSessionEstablishmentId(): Promise<string | null> {
  const session = await getSession();
  return session?.establishmentId ?? null;
}
