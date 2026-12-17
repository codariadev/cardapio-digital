"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticate,
  createDemoSession,
  createSession,
  destroySession,
  getDemoEstablishment,
  getSession,
} from "@/lib/auth";
import { onlyDigits, parseBRLToCents } from "@/lib/format";
import { newId, updateDb } from "@/lib/store";

async function requireOwnerEstablishmentId(): Promise<string> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "demo") redirect("/painel?demo=leitura");
  return session.establishmentId;
}

const demoAttempts = new Map<string, { count: number; windowStart: number }>();
const DEMO_WINDOW_MS = 60 * 60 * 1000;
const DEMO_MAX_ATTEMPTS = 30;

async function demoRateLimitExceeded(): Promise<boolean> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = forwarded || headerStore.get("x-real-ip") || "local";
  const now = Date.now();
  const entry = demoAttempts.get(key);
  if (!entry || now - entry.windowStart >= DEMO_WINDOW_MS) {
    demoAttempts.set(key, { count: 1, windowStart: now });
    return false;
  }
  entry.count += 1;
  return entry.count > DEMO_MAX_ATTEMPTS;
}

function revalidateAll(slug?: string) {
  revalidatePath("/painel");
  revalidatePath("/");
  if (slug) revalidatePath(`/${slug}`);
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const establishment = await authenticate(email, password);
  if (!establishment) redirect("/login?erro=1");
  await createSession(establishment.id);
  redirect("/painel");
}

export async function demoLoginAction() {
  if (await demoRateLimitExceeded()) redirect("/login?demo=limite");
  const establishment = await getDemoEstablishment();
  if (!establishment) redirect("/login?demo=indisponivel");
  await createDemoSession(establishment.id);
  redirect("/painel?demo=1");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function updateEstablishmentAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-");
  await updateDb((db) => {
    const establishment = db.establishments.find((e) => e.id === establishmentId);
    if (!establishment) return;
    const slugTaken = db.establishments.some((e) => e.id !== establishmentId && e.slug === slug);
    if (slug && !slugTaken) establishment.slug = slug;
    establishment.name = String(formData.get("name") ?? establishment.name).trim();
    establishment.description = String(formData.get("description") ?? "").trim();
    establishment.whatsapp = onlyDigits(String(formData.get("whatsapp") ?? ""));
    establishment.address = String(formData.get("address") ?? "").trim();
    establishment.hours = String(formData.get("hours") ?? "").trim();
    establishment.coverUrl = String(formData.get("coverUrl") ?? "").trim();
    establishment.deliveryFeeCents = parseBRLToCents(String(formData.get("deliveryFee") ?? "0"));
    establishment.minOrderCents = parseBRLToCents(String(formData.get("minOrder") ?? "0"));
  });
  revalidateAll(slug);
  redirect("/painel?salvo=1");
}

export async function createCategoryAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/painel");
  await updateDb((db) => {
    const maxOrder = db.categories
      .filter((c) => c.establishmentId === establishmentId)
      .reduce((max, c) => Math.max(max, c.sortOrder), 0);
    db.categories.push({ id: newId(), establishmentId, name, sortOrder: maxOrder + 1 });
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}

export async function updateCategoryAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  await updateDb((db) => {
    const category = db.categories.find((c) => c.id === id && c.establishmentId === establishmentId);
    if (category && name) category.name = name;
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const id = String(formData.get("id") ?? "");
  await updateDb((db) => {
    const hasProducts = db.products.some(
      (p) => p.categoryId === id && p.establishmentId === establishmentId,
    );
    if (hasProducts) return;
    db.categories = db.categories.filter(
      (c) => !(c.id === id && c.establishmentId === establishmentId),
    );
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}

export async function createProductAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const name = String(formData.get("name") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  if (!name || !categoryId) redirect("/painel");
  await updateDb((db) => {
    const categoryOk = db.categories.some(
      (c) => c.id === categoryId && c.establishmentId === establishmentId,
    );
    if (!categoryOk) return;
    const maxOrder = db.products
      .filter((p) => p.establishmentId === establishmentId && p.categoryId === categoryId)
      .reduce((max, p) => Math.max(max, p.sortOrder), 0);
    db.products.push({
      id: newId(),
      establishmentId,
      categoryId,
      name,
      description: String(formData.get("description") ?? "").trim(),
      priceCents: parseBRLToCents(String(formData.get("price") ?? "0")),
      imageUrl: String(formData.get("imageUrl") ?? "").trim(),
      available: formData.get("available") === "on",
      featured: formData.get("featured") === "on",
      sortOrder: maxOrder + 1,
    });
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}

export async function updateProductAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const id = String(formData.get("id") ?? "");
  await updateDb((db) => {
    const product = db.products.find((p) => p.id === id && p.establishmentId === establishmentId);
    if (!product) return;
    const categoryId = String(formData.get("categoryId") ?? product.categoryId);
    const categoryOk = db.categories.some(
      (c) => c.id === categoryId && c.establishmentId === establishmentId,
    );
    if (categoryOk) product.categoryId = categoryId;
    product.name = String(formData.get("name") ?? product.name).trim();
    product.description = String(formData.get("description") ?? "").trim();
    product.priceCents = parseBRLToCents(String(formData.get("price") ?? "0"));
    product.imageUrl = String(formData.get("imageUrl") ?? "").trim();
    product.available = formData.get("available") === "on";
    product.featured = formData.get("featured") === "on";
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}

export async function toggleProductAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const id = String(formData.get("id") ?? "");
  await updateDb((db) => {
    const product = db.products.find((p) => p.id === id && p.establishmentId === establishmentId);
    if (product) product.available = !product.available;
  });
  revalidateAll();
  redirect("/painel");
}

export async function deleteProductAction(formData: FormData) {
  const establishmentId = await requireOwnerEstablishmentId();
  const id = String(formData.get("id") ?? "");
  await updateDb((db) => {
    db.products = db.products.filter(
      (p) => !(p.id === id && p.establishmentId === establishmentId),
    );
  });
  revalidateAll();
  redirect("/painel?salvo=1");
}
