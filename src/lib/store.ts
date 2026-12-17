import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { DEMO_SEED } from "./demo-seed";
import type { Category, Database, Establishment, MenuData, Product } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

export async function readDb(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw) as Database;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return structuredClone(DEMO_SEED);
    }
    throw error;
  }
}

export async function updateDb<T>(mutate: (db: Database) => T): Promise<T> {
  const run = async (): Promise<T> => {
    const db = await readDb();
    const result = mutate(db);
    const tmp = `${DB_PATH}.tmp`;
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf-8");
    await fs.rename(tmp, DB_PATH);
    return result;
  };
  const queued = writeQueue.then(run, run);
  writeQueue = queued.catch(() => undefined);
  return queued;
}

export function newId(): string {
  return randomUUID();
}

export async function listEstablishments(): Promise<Establishment[]> {
  const db = await readDb();
  return db.establishments.filter((e) => e.active);
}

export async function getMenuBySlug(slug: string): Promise<MenuData | null> {
  const db = await readDb();
  const establishment = db.establishments.find((e) => e.slug === slug && e.active);
  if (!establishment) return null;
  const categories = db.categories
    .filter((c) => c.establishmentId === establishment.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const products = db.products
    .filter((p) => p.establishmentId === establishment.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return { establishment, categories, products };
}

export async function getEstablishmentById(id: string): Promise<Establishment | null> {
  const db = await readDb();
  return db.establishments.find((e) => e.id === id) ?? null;
}

export async function getAdminData(establishmentId: string): Promise<MenuData | null> {
  const db = await readDb();
  const establishment = db.establishments.find((e) => e.id === establishmentId);
  if (!establishment) return null;
  const categories = db.categories
    .filter((c) => c.establishmentId === establishmentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const products = db.products
    .filter((p) => p.establishmentId === establishmentId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  return { establishment, categories, products };
}

export type { Category, Establishment, Product };
