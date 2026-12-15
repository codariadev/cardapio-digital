export interface Establishment {
  id: string;
  slug: string;
  name: string;
  description: string;
  whatsapp: string;
  address: string;
  hours: string;
  coverUrl: string;
  deliveryFeeCents: number;
  minOrderCents: number;
  ownerEmail: string;
  ownerPasswordHash: string;
  active: boolean;
}

export interface Category {
  id: string;
  establishmentId: string;
  name: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  establishmentId: string;
  categoryId: string;
  name: string;
  description: string;
  priceCents: number;
  imageUrl: string;
  available: boolean;
  featured: boolean;
  sortOrder: number;
}

export interface Database {
  establishments: Establishment[];
  categories: Category[];
  products: Product[];
}

export interface MenuData {
  establishment: Establishment;
  categories: Category[];
  products: Product[];
}
