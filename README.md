# Cardápio Digital

Cardápio digital multi-tenant para restaurantes, hamburguerias, pizzarias e afins. Cada estabelecimento tem um link próprio (pronto para QR code), o cliente monta o pedido no celular e finaliza pelo WhatsApp do estabelecimento, com a mensagem já formatada com itens, observações e total. O dono edita tudo num painel com login: categorias, produtos, preços, disponibilidade e dados do estabelecimento.

Stack: Next.js (App Router), React, TypeScript e Tailwind CSS. Sem custo de banco para começar.

## Como rodar

Requer Node.js 20 ou mais novo.

```bash
cd cardapio-digital
npm install
cp .env.example .env.local
npm run dev
```

Abra http://localhost:3000

- Cardápio de demonstração: http://localhost:3000/brasa-burger
- Painel do dono: http://localhost:3000/login
- Demonstração do painel: botão **Entrar como demonstração** na página inicial e em `/login`. Entra com um clique, sem senha, na loja de demonstração em modo somente leitura (sessão de 2 horas, campos desabilitados e escrita bloqueada no servidor). Não há credencial de demonstração para compartilhar: a loja demo não tem senha utilizável.
- Login do dono de verdade usa o e-mail e o hash cadastrados em `data/db.json` (cadastro manual, ver "Como vender e implantar"). Sem `data/db.json`, o sistema sobe com a loja de demonstração embutida (`src/lib/demo-seed.ts`) só para leitura e vitrine.

Para produção local:

```bash
npm run build
npm start
```

Troque o `SESSION_SECRET` no `.env.local` por uma string longa e aleatória antes de colocar no ar.

## O que já funciona

- Página inicial listando os estabelecimentos ativos.
- Cardápio público em `/[slug]` com capa, descrição, horários, endereço, taxa de entrega e pedido mínimo.
- Busca no cardápio e navegação por categorias.
- Produtos com foto (URL), descrição, preço, selo de destaque e estado indisponível.
- Carrinho persistido no navegador do cliente, com quantidade e observação por item.
- Checkout com nome, entrega ou retirada, endereço, forma de pagamento (Pix, cartão na entrega ou dinheiro) e observação do pedido.
- Pedido mínimo validado antes de finalizar.
- Finalização via `wa.me`: abre o WhatsApp do estabelecimento com o pedido formatado.
- Login do dono com senha com hash (scrypt) e sessão em cookie assinado (HMAC), válido por 7 dias.
- Botão **Entrar como demonstração** (página inicial e `/login`): sessão demo assinada de 2 horas, restrita à loja de demonstração (`DEMO_ESTABLISHMENT_SLUG`, padrão `brasa-burger`), somente leitura — todas as Server Actions de escrita recusam sessão demo antes de tocar no banco, então não precisa de reset: nada muda. Limite de 30 entradas demo por hora por IP e desligamento rápido com `DEMO_LOGIN_ENABLED=false` (some o botão e a action recusa).
- Painel com CRUD completo de categorias e produtos, pausar/ativar produto com um clique e edição dos dados do estabelecimento (nome, slug, WhatsApp, horários, endereço, capa, taxa de entrega e pedido mínimo).
- Isolamento por estabelecimento: o dono só enxerga e edita os dados do próprio estabelecimento.

## Estrutura

```
cardapio-digital/
  data/db.json            banco de dados (JSON) com o seed da Brasa Burger
  src/
    app/
      page.tsx            página inicial
      [slug]/page.tsx     cardápio público do estabelecimento
      login/page.tsx      login do dono + botão de demonstração
      painel/page.tsx     painel do dono (CRUD)
      actions.ts          Server Actions (login, CRUD, configurações)
      layout.tsx
      globals.css
    components/
      MenuClient.tsx      cardápio interativo, carrinho e checkout
    lib/
      types.ts            tipos do domínio
      store.ts            camada de dados (leitura/escrita do JSON)
      auth.ts             senha com hash, sessão assinada (dono/demo)
      demo-seed.ts        loja de demonstração embutida (fallback sem data/db.json)
      format.ts           formatação de moeda e telefone
```

## Banco de dados: por que JSON, e como migrar

A escolha foi um arquivo JSON bem estruturado (`data/db.json`) com escrita atômica (grava em arquivo temporário e renomeia) e fila de escrita para não corromper em acessos simultâneos. Motivos:

- Roda local e em qualquer VPS sem instalar nem pagar banco.
- O volume de um cardápio é pequeno (dezenas de produtos por estabelecimento) e a leitura é muito mais frequente que a escrita.
- Facilita a demonstração e a venda: um cliente novo é só um objeto a mais no JSON.

Limites honestos dessa escolha:

- Não funciona em hospedagem serverless com filesystem somente leitura ou efêmero (ex.: Vercel), porque as edições do painel precisam persistir em disco. Para rodar na Vercel, migre para Neon/Postgres (abaixo) ou hospede numa VPS/Hostinger com disco persistente.
- Não escala para muitos estabelecimentos escrevendo ao mesmo tempo. Para dezenas de clientes, migre.

### Caminho de migração para Neon/Postgres (igual ao codaria-saas)

Toda a leitura e escrita passa por `src/lib/store.ts`, então a troca fica isolada num arquivo só:

1. Instale `drizzle-orm`, `@neondatabase/serverless` e `drizzle-kit` como dev.
2. Crie o schema Drizzle com três tabelas espelhando `src/lib/types.ts`: `establishments`, `categories` e `products`, com `establishment_id` como chave estrangeira e índice único em `establishments.slug`.
3. Rode a migration no Neon e importe o conteúdo de `data/db.json` com um script de seed (os IDs já são strings, então entram como estão).
4. Reescreva as funções de `store.ts` (`readDb`/`updateDb` viram queries Drizzle; `getMenuBySlug`, `getAdminData` e `listEstablishments` mantêm a mesma assinatura) e ajuste `actions.ts` para usar insert/update/delete em vez de mutar o objeto.
5. `auth.ts` continua igual, só trocando a busca do estabelecimento por e-mail para uma query.

As telas e o carrinho não mudam.

## Como vender e implantar para um cliente

1. Suba o projeto numa VPS simples ou Hostinger com Node (ou Vercel depois da migração para Neon).
2. Defina `SESSION_SECRET` forte no ambiente.
3. Cadastre o estabelecimento em `data/db.json`: copie o objeto da Brasa Burger, troque `id`, `slug`, nome, WhatsApp real (com DDI 55 + DDD), horários, endereço, taxa e pedido mínimo. Gere o hash da senha do dono com o comando abaixo e cole em `ownerPasswordHash`.
4. Apague as categorias/produtos de exemplo daquele estabelecimento ou edite pelo painel junto com o cliente.
5. Gere um QR code apontando para `https://seudominio.com.br/slug-do-cliente` e entregue para mesa, balcão e Instagram.
6. Combine a mensalidade: hospedagem + suporte + alterações. O link é do cliente enquanto ele mantiver o plano.

Gerar hash de senha para um cliente novo:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('SENHA-DO-CLIENTE',s,64).toString('hex'))"
```

## O que ficou de fora (próximas versões)

- Cadastro self-service de estabelecimento e cobrança da mensalidade (hoje o cadastro é manual no JSON).
- Upload de foto de produto (hoje é por URL; dá para plugar Vercel Blob, S3 ou Cloudinary).
- Adicionais/complementos por produto (ex.: bacon extra, ponto da carne) e combos.
- Cupom de desconto e promoções por horário.
- Registro de pedidos no sistema (hoje o pedido vive na conversa do WhatsApp) e painel de pedidos com status.
- Pagamento online no checkout (Pix via Mercado Pago, reaproveitando o que já existe no codaria-saas).
- Horário de funcionamento automático (aberto/fechado) e taxa de entrega por bairro/distância.
- Recuperação de senha por e-mail e troca de senha pelo painel.
