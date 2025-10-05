# 🏗️ Architecture détaillée

Ce document explique l'architecture de **Skool** et les principes de conception appliqués.

## 📐 Principes SOLID appliqués

### 1. **Single Responsibility Principle (SRP)**

Chaque module a **une seule raison de changer** :

- **Domain** : logique métier pure (pas d'I/O)
- **Data** : accès aux données (Prisma)
- **App** : orchestration (BFF)
- **Adapters** : intégrations tierces

### 2. **Dependency Inversion Principle (DIP)**

Les **use-cases** (domain) ne dépendent **jamais** de l'infrastructure :

```
domain/mission/use-cases.ts  ← Pure, testable sans DB
       ↑
data/repositories/mission.repository.ts  ← Implémentation Prisma
       ↑
app/actions/application.actions.ts  ← Orchestration
```

---

## 📂 Structure des dossiers

```
skool/
├── domain/              # 🧠 Logique métier (use-cases purs)
│   ├── mission/
│   │   ├── schema.ts         # Schémas Zod + types inférés
│   │   └── use-cases.ts      # canApplyToMission(), calculateMatch()
│   ├── documents/
│   │   ├── schema.ts
│   │   └── use-cases.ts      # isTrainerCompliant(), isDocumentExpired()
│   ├── billing/
│   │   ├── schema.ts
│   │   └── use-cases.ts      # canSubmitInvoice(), calculateTTC()
│   └── shared/
│       └── errors.ts         # DomainError + ErrorCode (stables)
│
├── data/                # 💾 Repositories (accès DB via Prisma)
│   └── repositories/
│       ├── mission.repository.ts      # MissionRepository + ApplicationRepository
│       ├── document.repository.ts     # DocumentTypeRepository + TrainerDocumentRepository
│       └── invoice.repository.ts      # InvoiceRepository (transactions)
│
├── adapters/            # 🔌 Intégrations tierces
│   ├── storage.supabase.ts     # uploadFile(), getSignedUrl(), deleteFile()
│   └── realtime.supabase.ts    # broadcastEvent(), signChannel()
│
├── app/                 # 🌐 BFF (Backend For Frontend)
│   ├── (auth)/               # Routes publiques
│   │   ├── page.tsx          # Landing page
│   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   └── sign-up/[[...sign-up]]/page.tsx
│   ├── (app)/                # Routes privées (protégées par middleware)
│   │   ├── layout.tsx        # Layout avec vérification userId
│   │   ├── dashboard/page.tsx
│   │   ├── missions/page.tsx
│   │   ├── documents/page.tsx
│   │   ├── invoices/page.tsx
│   │   └── admin/...
│   ├── api/                  # Route Handlers
│   │   ├── missions/route.ts           # GET (liste) + POST (créer)
│   │   ├── missions/[id]/route.ts      # GET (détails)
│   │   └── ...
│   └── actions/              # Server Actions
│       └── application.actions.ts      # applyToMission(), withdrawApplication()
│
├── components/          # 🎨 Composants UI réutilisables
│   ├── ui/              # shadcn/ui (Button, Card, Dialog, etc.)
│   ├── layout/
│   │   └── AppShell.tsx      # Sidebar + navigation
│   └── mission/
│       └── MissionCard.tsx   # Carte mission
│
├── lib/                 # 🛠️ Utilitaires
│   ├── env.ts           # Validation Zod des variables d'env (server-only)
│   ├── auth.ts          # requireAuth(), requireAdmin(), requireTrainer()
│   ├── prisma.ts        # Client Prisma singleton
│   └── utils.ts         # cn() (classnames)
│
├── tests/               # 🧪 Tests
│   ├── unit/            # Tests use-cases (domain)
│   ├── integration/     # Tests repositories (data avec DB test)
│   └── e2e/             # Tests Playwright (parcours complets)
│
├── prisma/
│   ├── schema.prisma    # Schéma DB (source de vérité)
│   └── seed.ts          # Données de démonstration
│
└── middleware.ts        # Clerk middleware (routes privées par défaut)
```

---

## 🔄 Flow d'une requête

### Exemple : Candidater à une mission

```
1. User clique sur "Candidater" (composant client)
        ↓
2. Client appelle la Server Action : applyToMission(input)
   📍 app/actions/application.actions.ts
        ↓
3. Server Action :
   a. Authentification : requireTrainerProfile()
      📍 lib/auth.ts
   b. Validation input : ApplyToMissionInputSchema.parse()
      📍 domain/mission/schema.ts
   c. Récupération mission : missionRepository.findById()
      📍 data/repositories/mission.repository.ts
   d. Vérification conformité : isTrainerCompliant()
      📍 domain/documents/use-cases.ts
   e. Use-case métier : canApplyToMission()
      📍 domain/mission/use-cases.ts
   f. Création candidature : applicationRepository.create()
      📍 data/repositories/mission.repository.ts
   g. Invalidation cache : revalidateTag("applications")
        ↓
4. Retour au client : { success: true, data: { applicationId } }
```

### Séparation des responsabilités

- **Domain** : "Est-ce que le formateur **peut** candidater ?" (règles métier)
- **Data** : "Comment **sauvegarder** la candidature ?" (Prisma)
- **App** : "Orchestrer le tout + gérer l'auth + invalider le cache"

---

## 🧩 Patterns utilisés

### 1. **Repository Pattern**

Abstraction de l'accès aux données :

```ts
// ❌ Mauvais : Prisma partout dans l'app
await prisma.mission.findMany({ ... })

// ✅ Bon : Via repository
const missions = await missionRepository.list(filters)
```

**Avantages** :
- Testable (mock le repository)
- Changeable (remplacer Prisma par autre chose)
- DTO validés (sortie toujours typée via Zod)

### 2. **Use-Case Pattern**

Logique métier extraite dans des fonctions pures :

```ts
// domain/mission/use-cases.ts
export function canApplyToMission(params: {
  mission: Mission;
  existingApplication?: Application | null;
  trainerIsCompliant: boolean;
}): { canApply: boolean; reason?: string } {
  // Logique pure, testable sans DB
}
```

**Avantages** :
- Testable unitairement (sans I/O)
- Réutilisable (peut être appelé depuis API/Action/CLI)
- Documenté (code = documentation)

### 3. **DTO (Data Transfer Object)**

Validation Zod sur **input ET output** :

```ts
// Input (validation utilisateur)
const input = CreateMissionInputSchema.parse(body)

// Output (validation réponse DB)
return MissionSchema.parse(dbResult)
```

**Avantages** :
- Type-safe de bout en bout
- Garantit qu'on ne renvoie jamais de données corrompues
- Documentation vivante (schémas Zod = contrat API)

### 4. **Error Handling avec codes métier**

Codes d'erreur **stables** (pas de messages en dur) :

```ts
// domain/shared/errors.ts
export const ErrorCode = {
  DOCS_MISSING: "DOCS_MISSING",
  ALREADY_APPLIED: "ALREADY_APPLIED",
  // ...
} as const

// Lever une erreur
throw new DomainError(ErrorCode.DOCS_MISSING)

// Mapper en HTTP (app layer)
if (error instanceof DomainError) {
  return NextResponse.json({ error: error.code }, { status: 400 })
}
```

**Avantages** :
- Codes stables (i18n côté client)
- Erreurs typées
- Logs exploitables

---

## 🔐 Sécurité par défaut

### 1. **Middleware Clerk**

Toutes les routes sont **privées par défaut** :

```ts
// middleware.ts
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
])

export default clerkMiddleware((auth, req) => {
  if (!isPublicRoute(req)) {
    auth.protect() // Redirige vers /sign-in si non authentifié
  }
})
```

### 2. **RBAC (Role-Based Access Control)**

Helpers d'autorisation :

```ts
// lib/auth.ts
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireAuth()
  if (user.role !== "ADMIN") {
    throw new Error("FORBIDDEN")
  }
  return user
}
```

Utilisation dans une route :

```ts
// app/api/missions/route.ts
export async function POST(req: NextRequest) {
  await requireAdmin() // ✅ Bloque si pas admin
  // ...
}
```

### 3. **Storage privé + URLs signées**

Les documents sont **jamais** publics :

```ts
// adapters/storage.supabase.ts
export async function getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
  // Génère une URL valide 1h
  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn)

  return data.signedUrl
}
```

### 4. **Validation Zod partout**

Aucune donnée non validée n'entre dans le système :

```ts
// ❌ Dangereux
const mission = await prisma.mission.create({ data: body })

// ✅ Sûr
const validated = CreateMissionInputSchema.parse(body)
const mission = await missionRepository.create(validated)
```

---

## 🧪 Tests : stratégie pyramide

```
       /\
      /  \
     / E2E \        ← Quelques tests (parcours critiques)
    /______\
   /        \
  / INTEG.  \      ← Tests repositories (avec DB test)
 /__________\
/            \
/ UNIT TESTS \    ← Beaucoup de tests (use-cases)
/______________\
```

### Tests unitaires (rapides, nombreux)

Testent la **logique métier** sans I/O :

```ts
// tests/unit/mission.use-cases.test.ts
it("should reject application when trainer is not compliant", () => {
  const result = canApplyToMission({
    mission: mockMission,
    existingApplication: null,
    trainerIsCompliant: false, // ← Simulé
  })

  expect(result.canApply).toBe(false)
})
```

### Tests d'intégration (moyens, moins nombreux)

Testent les **repositories** avec une vraie DB :

```ts
// tests/integration/mission.repository.test.ts
it("should create mission with skills", async () => {
  const mission = await missionRepository.create(input, userId)

  expect(mission.skills).toHaveLength(3)
  // Vérifie en DB
  const dbMission = await prisma.mission.findUnique({ where: { id: mission.id } })
  expect(dbMission).toBeDefined()
})
```

### Tests e2e (lents, peu nombreux)

Testent les **parcours utilisateur** complets :

```ts
// tests/e2e/apply-to-mission.spec.ts
test("trainer can apply to mission", async ({ page }) => {
  await page.goto("/missions")
  await page.click('text=Candidater')
  await page.fill('textarea[name="coverNote"]', "Je suis intéressé")
  await page.click('button:text("Envoyer")')

  await expect(page.locator('text=Candidature envoyée')).toBeVisible()
})
```

---

## 📦 Dépendances clés

### Runtime

- **Next.js 15** : Framework React (App Router)
- **TypeScript** : Type-safety
- **Prisma** : ORM (type-safe DB access)
- **Zod** : Validation runtime
- **Clerk** : Auth & user management
- **Supabase** : DB (PostgreSQL) + Storage + Realtime
- **date-fns** : Manipulation dates
- **Tailwind CSS 4** : Styling
- **shadcn/ui** : Composants UI accessibles

### Dev

- **Vitest** : Tests unitaires/intégration
- **Playwright** : Tests e2e
- **ESLint** : Linter
- **TypeScript Compiler** : Type-checking

---

## 🚀 Performance

### Stratégies de cache

1. **ISR (Incremental Static Regeneration)** :
   ```ts
   // app/(app)/missions/page.tsx
   export const revalidate = 3600 // 1h
   ```

2. **Tag-based revalidation** :
   ```ts
   // Après mutation
   revalidateTag("missions")
   ```

3. **Server Components par défaut** :
   - Pas de JS envoyé au client
   - Data fetching côté serveur
   - SEO-friendly

### Bundle size

- Utilisation de **tree-shaking** (imports nommés)
- **Code splitting** automatique (Next.js)
- **Dynamic imports** pour les composants lourds

---

## 📝 Bonnes pratiques du projet

1. ✅ **Jamais de `any`** : utilise `unknown` + validation Zod
2. ✅ **Server Components par défaut** : `"use client"` uniquement si nécessaire
3. ✅ **Validation input & output** : Zod partout
4. ✅ **Erreurs métier stables** : codes dans `ErrorCode`
5. ✅ **Tests ≥80%** : use-cases couverts
6. ✅ **Transactions Prisma** : pour les mutations complexes
7. ✅ **URLs signées** : Storage toujours privé
8. ✅ **RBAC** : vérifier le rôle dans chaque route/action
9. ✅ **Logs structurés** : `console.error("context:", error)` pour debugger
10. ✅ **Documentation vivante** : README, ARCHITECTURE, DEPLOYMENT

---

**Questions ?** Consulte le [README.md](./README.md) ou ouvre une issue !
