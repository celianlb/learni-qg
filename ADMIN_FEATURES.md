# Fonctionnalités Admin - Documentation

Ce document récapitule toutes les fonctionnalités admin mises en place.

## 🔐 Sécurité

### Protection des routes
- **Middleware Clerk** configuré pour protéger `/admin/*`
- Vérification du rôle via `sessionClaims.metadata.role`
- Redirection automatique vers `/dashboard` si non-admin
- Support des rôles `ADMIN` et `STAFF`

**Fichier**: `middleware.ts`

### Helpers d'authentification
- `requireStaff()` : Vérifie que l'utilisateur est admin/staff
- Utilisé dans toutes les pages admin

**Fichier**: `lib/auth.ts`

## 📊 Dashboard Admin

### Page principale (`/admin`)

**Statistiques affichées** :
- Nombre de formateurs
- Candidatures en attente
- Documents à valider
- Missions à venir (30 prochains jours)

**Sections** :
- Graphiques détaillés des candidatures (pending, accepted, rejected)
- Vue des missions (total, à venir)
- Indicateurs d'activité
- Candidatures récentes (5 dernières)
- Actions rapides (liens vers les sections)

**Fichier**: `app/(app)/admin/page.tsx`

## 📄 Gestion des Documents

### Liste des documents (`/admin/documents`)

**Fonctionnalités** :
- 3 onglets : En attente, Validés, Rejetés
- Statistiques par statut
- Affichage des informations du formateur
- Lien vers le fichier (téléchargement/visualisation)
- Date d'envoi et d'expiration
- Motif de rejet si applicable

**Fichier**: `app/(app)/admin/documents/page.tsx`

### Détail d'un document (`/admin/documents/[id]`)

**Fonctionnalités** :
- Aperçu du document (images et PDF)
- Informations complètes du document
- Informations du formateur
- Actions : Valider ou Rejeter
- Dialog pour le rejet avec motif obligatoire

**Fichiers** :
- `app/(app)/admin/documents/[id]/page.tsx`
- `components/admin/DocumentActions.tsx`
- `app/actions/document.actions.ts`

**Actions disponibles** :
- ✅ `approveDocument()` : Valide le document
- ❌ `rejectDocument()` : Rejette avec un motif

## 👥 Gestion des Candidatures

### Liste des candidatures (`/admin/applications`)

**Fonctionnalités** :
- 3 onglets : En attente, Présélectionnées, Acceptées
- Statistiques par statut
- Enrichissement avec données Notion
- Filtrage intelligent
- Affichage du formateur et de la mission

**Fichier**: `app/(app)/admin/applications/page.tsx`

### Détail d'une candidature (`/admin/candidatures/[id]`)

**Fonctionnalités** :
- Informations complètes du formateur
- Message de motivation
- Détails de la mission (depuis Notion)
- Comparaison des taux (proposé vs demandé)
- Actions : Accepter ou Rejeter
- Dialog pour le rejet avec motif obligatoire

**Fichiers** :
- `app/(app)/admin/candidatures/[id]/page.tsx`
- `components/admin/ApplicationActions.tsx`
- `app/actions/admin.actions.ts`

**Actions disponibles** :
- ✅ `acceptApplication()` : Accepte la candidature + email au formateur
- ❌ `rejectApplication()` : Rejette avec motif + email au formateur

## 🛠️ Script d'administration

### Création d'un compte admin

**Commande** :
```bash
pnpm admin:create email@example.com
```

**Fonctionnalités** :
- Vérifie si l'utilisateur existe
- Met à jour le rôle en `ADMIN` dans Prisma
- Fournit les instructions Clerk complètes

**Fichier**: `scripts/create-admin.ts`

## 📁 Structure des fichiers

```
app/(app)/admin/
├── page.tsx                          # Dashboard principal
├── applications/page.tsx             # Liste des candidatures
├── candidatures/[id]/page.tsx        # Détail candidature
├── documents/
│   ├── page.tsx                      # Liste des documents
│   └── [id]/page.tsx                 # Détail document

components/admin/
├── ApplicationActions.tsx            # Actions candidatures
├── ApplicationReviewCard.tsx         # Card candidature
└── DocumentActions.tsx               # Actions documents

app/actions/
├── admin.actions.ts                  # Actions admin candidatures
└── document.actions.ts               # Actions admin documents

scripts/
└── create-admin.ts                   # Script création admin

middleware.ts                         # Protection routes
lib/auth.ts                          # Helpers auth
```

## 🎨 UX/UI

### Principes appliqués
- Navigation intuitive avec boutons retour
- Statistiques visuelles (cartes colorées)
- Badges de statut cohérents
- Actions claires et confirmées
- Informations complètes et structurées
- Responsive design

### Composants utilisés
- shadcn/ui (Card, Badge, Button, Dialog, Tabs)
- Icones Lucide React
- Format de dates en français (date-fns)

## 🔄 Workflow

### Candidatures
1. Formateur postule → Statut `PENDING`
2. Admin examine → Accepte ou Rejette
3. Email automatique au formateur
4. Notification créée (si activée)

### Documents
1. Formateur upload → Statut `PENDING`
2. Admin examine le document
3. Admin valide → Statut `APPROVED`
4. Ou admin rejette avec motif → Statut `REJECTED`

## 📧 Emails (Resend)

### Templates disponibles
- Candidature acceptée
- Candidature rejetée (avec motif)
- Nouvelle candidature (admin)

**Fichier**: `adapters/email.resend.ts`

**Note** : Les emails sont simulés pour l'instant. Pour activer :
1. Installer Resend : `pnpm add resend`
2. Ajouter `RESEND_API_KEY` dans `.env`
3. Décommenter le code dans `adapters/email.resend.ts`

## 🚀 Pour commencer

1. **Créer un compte admin** :
   ```bash
   # S'inscrire via l'interface
   # Puis exécuter
   pnpm admin:create votre-email@example.com
   ```

2. **Configurer Clerk** (voir `ADMIN_SETUP.md`)

3. **Accéder au dashboard** :
   ```
   http://localhost:3000/admin
   ```

## ✅ Fonctionnalités complètes

- ✅ Protection middleware
- ✅ Dashboard avec statistiques
- ✅ Gestion des documents (liste, détail, valider/rejeter)
- ✅ Gestion des candidatures (liste, détail, accepter/rejeter)
- ✅ Script de création admin
- ✅ Enrichissement données Notion
- ✅ Actions server-side sécurisées
- ✅ UX cohérente et intuitive
- ✅ Documentation complète

## 🔜 À venir (suggestions)

- CRUD complet des missions Notion
- Gestion des formateurs (liste, détail, activation/désactivation)
- Statistiques avancées avec graphiques
- Exports CSV/Excel
- Système de notifications en temps réel
- Historique des actions admin (audit log)
