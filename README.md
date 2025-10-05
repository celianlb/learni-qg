# Skool – Plateforme de délégation de formateurs

Plateforme B2B pour la gestion de missions, candidatures, conformité documentaire et facturation des formateurs freelances.

## 🎯 Stack technique

- **Framework** : Next.js 15 (App Router) + TypeScript strict
- **Auth** : Clerk (routes privées par défaut)
- **Base de données** : PostgreSQL (Supabase) via Prisma
- **Validation** : Zod (entrées & sorties)
- **UI** : Tailwind CSS 4 + shadcn/ui
- **Realtime** : Supabase Realtime
- **Storage** : Supabase Storage (bucket privé)
- **Tests** : Vitest (unit/integration) + Playwright (e2e)
- **Déploiement** : Render

## 🏗️ Architecture (SOLID)

```
domain/          # Entités, schémas Zod, use-cases purs (pas d'I/O)
data/            # Repositories Prisma (transactions, DTO validés Zod)
app/             # Route Handlers, Server Actions, pages (BFF)
  ├─ (auth)/     # Routes publiques (/, /sign-in, /sign-up)
  └─ (app)/      # Routes privées (dashboard, missions, etc.)
adapters/        # Intégrations (Clerk, Supabase, Storage)
components/      # UI réutilisable (shadcn + composants métier)
lib/             # Utilitaires (env.ts, auth.ts, prisma.ts)
tests/           # Tests (unit, integration, e2e)
```

## 📦 Installation

### 1. Pré-requis

- Node.js >= 20
- pnpm >= 10
- PostgreSQL (ou compte Supabase)
- Compte Clerk
- Compte Supabase (pour Storage & Realtime)

### 2. Cloner le repo et installer les dépendances

```bash
git clone <repo-url>
cd skool
pnpm install
```

### 3. Configurer les variables d'environnement

Copie `.env.example` vers `.env.local` et remplis les valeurs :

```bash
cp .env.example .env.local
```

**Variables requises** :

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# Supabase DB
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."

# Supabase Realtime & Storage
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJhbG..."
SUPABASE_SERVICE_ROLE_KEY="eyJhbG..."

# Storage
SUPABASE_STORAGE_BUCKET="skool-documents"
```

### 4. Initialiser la base de données

```bash
# Générer le client Prisma
pnpm db:generate

# Pousser le schéma vers la DB
pnpm db:push

# Seeder les données de démonstration
pnpm db:seed
```

### 5. Lancer en développement

```bash
pnpm dev
```

Ouvre [http://localhost:3000](http://localhost:3000)

## 🧪 Tests

```bash
# Tests unitaires
pnpm test

# Tests avec couverture (>=80%)
pnpm test:coverage

# Tests e2e (Playwright)
pnpm test:e2e
```

## 📁 Schéma de base de données

Voir `prisma/schema.prisma` pour le schéma complet.

**Entités principales** :

- `User` (Clerk ID) → `Trainer`
- `Mission` → `MissionSession`, `MissionSkill`, `Application`, `Assignment`
- `DocumentType` → `TrainerDocument` (conformité)
- `Invoice` → `InvoiceAttachment`, `Payout`
- `Notification`

## 🔐 Authentification & RBAC

- **Middleware Clerk** : toutes les routes privées par défaut (sauf `(auth)`)
- **Rôles** : `ADMIN`, `TRAINER`, `STAFF`
- **Helpers** : `requireAuth()`, `requireAdmin()`, `requireTrainer()`, `requireStaff()`

Exemple d'utilisation dans une Server Action :

```ts
import { requireTrainerProfile } from "@/lib/auth";

export async function myAction() {
  const { user, trainer } = await requireTrainerProfile();
  // ...
}
```

## 📋 Domaines métier

### Missions

- Catalogue des missions disponibles (`PUBLISHED`)
- Candidature (vérifie conformité documentaire + pas de doublon)
- Attribution (`Assignment`)
- Gestion des sessions (dates, horaires, lieu/URL)

### Documents (Conformité)

- **Types requis** : CNI, B3, INSEE, VIGILANCE, RIB, CV, DIPLOME, RCPRO, NDA
- **Durées de validité** : CNI 10 ans, B3 3 mois, VIGILANCE 6 mois, RCPRO 1 an, etc.
- **Workflow** : upload → `PENDING` → review admin → `APPROVED`/`REJECTED`
- **Expiration automatique** : les documents approuvés expirent selon `validityDays`

### Facturation

- Création facture (DRAFT) → ajout pièces jointes → soumission (`SUBMITTED`)
- **Pièces obligatoires** : SUPPORT (support de cours) + EMARGEMENT (feuilles d'émargement)
- Review admin → `APPROVED`/`REJECTED`
- Paiement → `PAID` (avec `Payout`)

## 🎨 Charte graphique

Couleurs principales :
- Primaire 1 : `#9FB1FC`
- Primaire 2 : `#4A6CF6`

(Modifiable dans `tailwind.config.ts`)

## 🚀 Déploiement (Render)

1. Créer un nouveau **Web Service** sur Render
2. Connecter le repo GitHub
3. Build command : `pnpm install && pnpm db:generate && pnpm build`
4. Start command : `pnpm start`
5. Ajouter les variables d'environnement
6. Après le premier déploiement, lancer `pnpm db:push && pnpm db:seed` en SSH

## 📖 API Routes & Server Actions

### Routes API (BFF)

- `GET /api/missions` : liste missions (avec filtres)
- `POST /api/missions` : créer mission (Admin)
- `GET /api/missions/:id` : détails mission
- `POST /api/applications` : candidater
- `POST /api/documents` : uploader document
- `POST /api/invoices` : créer facture
- `POST /api/invoices/:id/review` : review facture (Admin)

### Server Actions

- `applyToMission(input)` : candidater à une mission (avec vérifications)
- `withdrawApplication(id)` : retirer candidature

## 📚 Ressources utiles

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Clerk Docs](https://clerk.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [shadcn/ui](https://ui.shadcn.com)

## 🤝 Contribution

1. Respecte l'architecture **domain/data/app**
2. **Valide toujours** input & output via Zod
3. Utilise des **codes d'erreur métier stables** (`ErrorCode`)
4. Écris des **tests** (couverture >=80%)
5. Vérifie lint/typecheck avant de commit : `pnpm lint && pnpm build`

## 📄 Licence

MIT

---

**Questions ?** Ouvre une issue sur GitHub ou contacte l'équipe.

🎓 **Skool** – Délégation de formateurs simplifiée.
