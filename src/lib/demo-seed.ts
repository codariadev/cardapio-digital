import type { Database } from "./types";

export const DEMO_SEED: Database = {
  "establishments": [
    {
      "active": true,
      "address": "Av. Central, 123 - Centro, Palhoça/SC",
      "coverUrl": "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=1600&q=80",
      "deliveryFeeCents": 700,
      "description": "Hambúrgueres artesanais na brasa, batata rústica e milkshake. Peça pelo cardápio e finalize no WhatsApp.",
      "hours": "Ter a dom, das 18h às 23h",
      "id": "est-brasa-burger",
      "minOrderCents": 2500,
      "name": "Brasa Burger",
      "ownerEmail": "demonstracao@cardapio.invalid",
      "ownerPasswordHash": "1885e1d251764f9b273635250e1a8b4c:6e62397630e9b806d92bff8a2d5ebd86b7d4d1ae6867e98897330c87af4b7d09913852376fbb6a5fcb36d6e3bef9ffeb72093cfec6615c9948bdf334762f6bf2",
      "slug": "brasa-burger",
      "whatsapp": "5548999999999"
    }
  ],
  "categories": [
    {
      "establishmentId": "est-brasa-burger",
      "id": "cat-burgers",
      "name": "Burgers",
      "sortOrder": 1
    },
    {
      "establishmentId": "est-brasa-burger",
      "id": "cat-acompanhamentos",
      "name": "Acompanhamentos",
      "sortOrder": 2
    },
    {
      "establishmentId": "est-brasa-burger",
      "id": "cat-bebidas",
      "name": "Bebidas",
      "sortOrder": 3
    },
    {
      "establishmentId": "est-brasa-burger",
      "id": "cat-sobremesas",
      "name": "Sobremesas",
      "sortOrder": 4
    }
  ],
  "products": [
    {
      "available": true,
      "categoryId": "cat-burgers",
      "description": "Dois smash de 90g, queijo cheddar, picles, cebola roxa e molho da casa no pão brioche.",
      "establishmentId": "est-brasa-burger",
      "featured": true,
      "id": "prod-smash",
      "imageUrl": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
      "name": "Smash Brasa",
      "priceCents": 3290,
      "sortOrder": 1
    },
    {
      "available": true,
      "categoryId": "cat-burgers",
      "description": "Burger 160g, bacon crocante, queijo prato, alface, tomate e maionese defumada.",
      "establishmentId": "est-brasa-burger",
      "featured": true,
      "id": "prod-bacon",
      "imageUrl": "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=800&q=80",
      "name": "Bacon Crocante",
      "priceCents": 3890,
      "sortOrder": 2
    },
    {
      "available": true,
      "categoryId": "cat-burgers",
      "description": "Burger de grão-de-bico, queijo, rúcula, tomate e molho de ervas.",
      "establishmentId": "est-brasa-burger",
      "featured": false,
      "id": "prod-veggie",
      "imageUrl": "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=800&q=80",
      "name": "Veggie da Casa",
      "priceCents": 2990,
      "sortOrder": 3
    },
    {
      "available": true,
      "categoryId": "cat-acompanhamentos",
      "description": "Batata rústica com páprica defumada e maionese da casa.",
      "establishmentId": "est-brasa-burger",
      "featured": false,
      "id": "prod-batata",
      "imageUrl": "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=800&q=80",
      "name": "Batata Rústica",
      "priceCents": 1890,
      "sortOrder": 1
    },
    {
      "available": false,
      "categoryId": "cat-acompanhamentos",
      "description": "Anéis de cebola empanados, crocantes, com molho barbecue.",
      "establishmentId": "est-brasa-burger",
      "featured": false,
      "id": "prod-onion",
      "imageUrl": "https://images.unsplash.com/photo-1639024471283-03518883512d?w=800&q=80",
      "name": "Onion Rings",
      "priceCents": 1690,
      "sortOrder": 2
    },
    {
      "available": true,
      "categoryId": "cat-bebidas",
      "description": "Coca-Cola, Guaraná ou Sprite, 350ml gelado.",
      "establishmentId": "est-brasa-burger",
      "featured": false,
      "id": "prod-refri",
      "imageUrl": "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=800&q=80",
      "name": "Refrigerante Lata",
      "priceCents": 700,
      "sortOrder": 1
    },
    {
      "available": true,
      "categoryId": "cat-bebidas",
      "description": "Laranja ou maracujá, feito na hora, 400ml.",
      "establishmentId": "est-brasa-burger",
      "featured": false,
      "id": "prod-suco",
      "imageUrl": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=800&q=80",
      "name": "Suco Natural",
      "priceCents": 1200,
      "sortOrder": 2
    },
    {
      "available": true,
      "categoryId": "cat-sobremesas",
      "description": "Sorvete artesanal, calda de chocolate e chantilly, 400ml.",
      "establishmentId": "est-brasa-burger",
      "featured": true,
      "id": "prod-milkshake",
      "imageUrl": "https://images.unsplash.com/photo-1577805947697-89e18249d767?w=800&q=80",
      "name": "Milkshake de Chocolate",
      "priceCents": 1990,
      "sortOrder": 1
    }
  ]
};
