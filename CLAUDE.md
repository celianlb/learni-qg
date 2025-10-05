# CLAUDE.md — Règles projet

## Contexte & Stack

- Front/BFF : Next.js (App Router) + TypeScript strict.
- Auth : Clerk — **toutes les routes privées** (middleware Clerk), pages `/` (auth), `/sign-in`, `/sign-up` publiques.
- DB : PostgreSQL (Supabase) via Prisma.
- Validation : Zod (entrées **et** sorties).
- UI : Tailwind **sans préfixe** + shadcn/ui (sidebar, sheet, etc.).
- Realtime : Supabase Realtime (DM + groupes + quiz live).
- Paiements : Stripe Billing (essai 30 jours).
- Déploiement : Render.

## Architecture (SOLID)

- `domain/*` : entités, schémas Zod, **use-cases purs** (pas d’I/O), erreurs métier stables (`EMAIL_TAKEN`, …).
- `data/*` : repositories Prisma (transactions via `prisma.$transaction`), retour **DTO validés Zod**.
- `app/*` : Route Handlers & Server Actions (BFF) + group layouts `(auth)` et `(app)`.
- `adapters/*` : `auth.clerk.ts`, `realtime.supabase.ts`, `billing.stripe.ts`, `video.mux.ts|cf.ts`.
- `components/*` : UI réutilisable (shadcn), accessibilité soignée.

## Règles Next.js

1. **Server Components par défaut** ; `"use client"` uniquement si nécessaire (state/effects/refs).
2. **Mutations** : Server Actions **ou** Route Handlers, **toujours** valider input **et** output via Zod.
3. **Cache** : pour les listes, `fetch(..., { next: { tags, revalidate } })` + `revalidateTag()` après mutation.
4. **Edge** : seulement si utile et compatible (pas d’accès Prisma Node en Edge).
5. **Erreurs** : lever des codes métier stables ; mapper → HTTP dans les routes.
6. **SEO/A11y** : `metadata`, `next/image` (`alt`, `sizes`), labels, focus visible.

## TypeScript & Zod

- TS strict, aucun `any`. Préférer `unknown` + schéma Zod.
- **Inférer** les types depuis Zod (`z.infer`).
- `.env` validé côté serveur (`lib/env.ts`) avec `import "server-only"`.

## Auth (Clerk)

- Middleware : tout privé par défaut ; `(auth)` public pour `/`, `/sign-in`, `/sign-up`.
- Dans `(app)/layout.tsx`, si `!userId` → `redirect("/")` (ceinture & bretelles).
- UI : `<SignedIn><UserButton/></SignedIn><SignedOut><Link href="/sign-in"/></SignedOut>`.

## Realtime (Supabase)

- DM/groupes : channels privés (presence) signés côté serveur.
- Quiz live : un channel par `quiz_session`, broadcast des questions + scoreboard server-side.

## Qualité & Tests

- **Coverage min 80%** (Vitest) — lines, branches, functions, statements.
- Tests : unit (use-cases), intégration (repos Prisma DB test), e2e (Playwright) sur parcours critiques.
- Avant de proposer un changement : **indiquer le chemin du fichier + la raison** en 1–2 phrases, puis proposer les tests associés.

## Done Definition (DoD)

- Types sûrs, validation Zod passée, tests verts (≥80%), lint/typecheck OK, aucune fuite de secret client, UI accessible.
