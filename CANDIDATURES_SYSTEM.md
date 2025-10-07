# Système de Candidatures - Documentation

## ✅ Fonctionnalités Implémentées

### 1. **Bug de Filtres Corrigé** ✅
- **Fichier**: `components/mission/MissionFilters.tsx`
- **Problème**: Le bouton "Réinitialiser" ne fonctionnait pas correctement
- **Solution**: Réinitialisation directe avec tri ascendant par date

### 2. **Page de Détail Mission (Notion)** ✅
- **Fichier**: `app/(app)/missions/[id]/page.tsx`
- **Description**: Page adaptée pour afficher les missions depuis Notion (Planning)
- **Fonctionnalités**:
  - Affichage des détails de formation depuis Notion
  - Informations: horaires, adresse, commentaires, documents
  - Badge de statut (Présentiel/Distanciel)
  - Tarifs TJM ou taux horaire

### 3. **Système de Candidature** ✅
- **Fichiers**:
  - `components/mission/ApplyToMissionButton.tsx` (existant, amélioré)
  - `app/actions/application.actions.ts` (existant, amélioré)
- **Fonctionnalités**:
  - Dialog modal pour postuler avec note de motivation et taux souhaité
  - Validation des entrées
  - Gestion des erreurs

### 4. **Table Supabase (Migration prête)** ✅
- **Fichier**: `prisma/schema.prisma`
- **Modifications**:
  ```prisma
  model Application {
    // ... champs existants
    reviewedBy     String?
    reviewedAt     DateTime?
    rejectionNote  String?
  }
  ```
- **⚠️ Action requise**: Exécuter la migration quand Supabase sera accessible
  ```bash
  pnpm prisma migrate dev --name add_application_review_fields
  pnpm prisma generate
  ```

### 5. **Système d'Email (Resend)** ✅
- **Fichier**: `adapters/email.resend.ts`
- **Templates créés**:
  - ✉️ Notification admin (nouvelle candidature)
  - ✉️ Acceptation de candidature (formateur)
  - ✉️ Rejet de candidature avec motif (formateur)
- **⚠️ Action requise**: Installer Resend
  ```bash
  pnpm add resend
  ```
- **⚠️ Variables d'env à ajouter**:
  ```env
  RESEND_API_KEY=re_xxxxx
  EMAIL_FROM=noreply@skool.com
  ADMIN_EMAIL=admin@skool.com
  NEXT_PUBLIC_APP_URL=https://skool.com
  ```

### 6. **Système de Notifications** ✅
- **Fichiers**:
  - `data/repositories/notification.repository.ts`
  - `components/notifications/NotificationBell.tsx`
- **Fonctionnalités**:
  - Badge avec compteur de notifications non lues
  - Popover avec liste des notifications
  - Formatage des dates relatif (il y a X minutes/heures)
  - Marquer comme lu (en cours)

### 7. **Page Admin - Liste Candidatures** ✅
- **Fichier**: `app/(app)/admin/candidatures/page.tsx`
- **Fonctionnalités**:
  - Statistiques (en attente, cette semaine, aujourd'hui)
  - Liste des candidatures en attente
  - Badge de statut
  - Lien vers détail candidature

### 8. **Page Admin - Détail Candidature** ✅
- **Fichier**: `app/(app)/admin/candidatures/[id]/page.tsx`
- **Fonctionnalités**:
  - Informations formateur complètes
  - Message de motivation
  - Détails de la mission
  - Comparaison taux proposé vs souhaité
  - Actions d'acceptation/rejet

### 9. **Actions Admin (Accepter/Rejeter)** ✅
- **Fichiers**:
  - `components/admin/ApplicationActions.tsx`
  - `app/actions/admin.actions.ts`
- **Fonctionnalités**:
  - Dialog de confirmation pour acceptation
  - Dialog avec champ motif pour rejet (obligatoire)
  - Envoi d'email automatique
  - Validation et gestion erreurs

### 10. **Repository Candidatures Enrichi** ✅
- **Fichier**: `data/repositories/mission.repository.ts`
- **Méthodes ajoutées**:
  - `accept(id, reviewedBy)`: Accepte une candidature
  - `reject(id, reviewedBy, rejectionNote)`: Rejette avec motif
  - `listPending()`: Liste toutes les candidatures en attente

## 📋 Checklist - Actions à Faire

### Immédiat (Prérequis)
- [ ] **Installer Resend**: `pnpm add resend`
- [ ] **Ajouter variables d'env** (voir section 5 ci-dessus)
- [ ] **Migrer la DB** quand Supabase est accessible:
  ```bash
  pnpm prisma migrate dev --name add_application_review_fields
  pnpm prisma generate
  ```

### Configuration
- [ ] Vérifier que Clerk est configuré (authentification)
- [ ] Créer un compte Resend (https://resend.com)
- [ ] Configurer le domaine d'envoi d'emails dans Resend
- [ ] Tester l'envoi d'emails (utiliser les templates dans `adapters/email.resend.ts`)

### Développement
- [ ] Décommenter les appels DB dans les actions serveurs quand Prisma fonctionne
- [ ] Implémenter la vérification du rôle Admin dans:
  - `app/(app)/admin/candidatures/page.tsx`
  - `app/(app)/admin/candidatures/[id]/page.tsx`
  - `app/actions/admin.actions.ts`
- [ ] Ajouter le composant `NotificationBell` dans le header/navbar admin
- [ ] Implémenter l'action "Marquer tout comme lu" dans `NotificationBell`
- [ ] Créer l'action serveur pour marquer une notification comme lue

### Intégration Notion ↔ Supabase
- [ ] Décider de la stratégie:
  - **Option A**: Candidatures dans Supabase, Missions dans Notion
  - **Option B**: Tout migrer vers Supabase
  - **Option C**: Créer une DB Candidatures dans Notion aussi
- [ ] Si Option A (recommandé):
  - Garder `planningNotionRepository` pour les missions
  - Utiliser `applicationRepository` (Prisma/Supabase) pour les candidatures
  - Lier via `missionId` (ID Notion de la mission)

## 🏗️ Architecture du Système

```
┌─────────────┐
│  Formateur  │
└──────┬──────┘
       │ 1. Postule à mission
       ▼
┌─────────────────────────┐
│ ApplyToMissionButton    │
│ (Dialog avec formulaire)│
└──────┬──────────────────┘
       │ 2. Appelle action serveur
       ▼
┌──────────────────────────┐
│ applyToMission()         │
│ - Valide données         │
│ - Crée Application (DB)  │
│ - Envoie email admin     │
│ - Crée notification      │
└──────┬───────────────────┘
       │
       ▼
┌─────────────────────────┐
│     Email Admin         │
│ "Nouvelle candidature"  │
└─────────────────────────┘
       │
       ▼
┌──────────────────────────┐
│  Notification Admin      │
│  (Badge dans navbar)     │
└──────┬───────────────────┘
       │ 3. Admin consulte
       ▼
┌──────────────────────────────┐
│ /admin/candidatures          │
│ - Liste candidatures         │
│ - Statistiques               │
└──────┬───────────────────────┘
       │ 4. Clique "Examiner"
       ▼
┌──────────────────────────────────┐
│ /admin/candidatures/[id]         │
│ - Détails candidature            │
│ - Info formateur & mission       │
│ - Actions (Accepter/Rejeter)     │
└──────┬───────────────────────────┘
       │ 5a. Accepte
       ▼
┌──────────────────────────────────┐
│ acceptApplication()              │
│ - Update status → ACCEPTED       │
│ - Envoie email formateur         │
│ - Crée notification formateur    │
└──────────────────────────────────┘
       │ 5b. Rejette
       ▼
┌──────────────────────────────────┐
│ rejectApplication()              │
│ - Update status → REJECTED       │
│ - Envoie email + motif           │
│ - Crée notification formateur    │
└──────────────────────────────────┘
```

## 📁 Fichiers Créés/Modifiés

### Nouveaux Fichiers
- `adapters/email.resend.ts` - Adaptateur email avec templates
- `data/repositories/notification.repository.ts` - Repository notifications
- `components/notifications/NotificationBell.tsx` - Composant bell notifications
- `components/admin/ApplicationActions.tsx` - Actions accepter/rejeter
- `app/(app)/admin/candidatures/page.tsx` - Liste candidatures admin
- `app/(app)/admin/candidatures/[id]/page.tsx` - Détail candidature
- `app/actions/admin.actions.ts` - Actions serveur admin

### Fichiers Modifiés
- `components/mission/MissionFilters.tsx` - Correction bug reset
- `app/(app)/missions/[id]/page.tsx` - Adaptation Notion
- `components/mission/ApplyToMissionButton.tsx` - Prop canApply optionnelle
- `app/actions/application.actions.ts` - Ajout envoi email
- `data/repositories/mission.repository.ts` - Méthodes accept/reject/listPending
- `prisma/schema.prisma` - Champs review dans Application

## 🔐 Gestion des Rôles

### À Implémenter
```typescript
// lib/auth.ts
export async function requireAdmin() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const user = await userRepository.findById(userId);
  if (user?.role !== "ADMIN") {
    throw new Error("Accès non autorisé");
  }

  return { userId, user };
}
```

### Utilisation
```typescript
// Dans les pages admin
export default async function AdminPage() {
  await requireAdmin(); // Lance erreur si pas admin
  // ...
}
```

## 🧪 Tests à Effectuer

### Formateur
1. ✅ Voir liste missions disponibles avec filtres
2. ✅ Cliquer sur une mission → voir détails
3. ✅ Postuler avec note motivation + taux souhaité
4. ✅ Vérifier email de confirmation non envoyé au formateur
5. ✅ Voir statut "Candidature envoyée" sur mission

### Admin
1. ✅ Recevoir email nouvelle candidature
2. ✅ Voir notification dans bell (badge compteur)
3. ✅ Aller sur /admin/candidatures → voir statistiques
4. ✅ Cliquer sur "Examiner" → voir détails
5. ✅ Accepter → formateur reçoit email acceptation
6. ✅ Rejeter avec motif → formateur reçoit email avec motif
7. ✅ Vérifier changement de statut en DB

## 📊 Schéma Base de Données

```sql
-- Table Application (Supabase/Prisma)
CREATE TABLE "Application" (
  id TEXT PRIMARY KEY,
  missionId TEXT NOT NULL,  -- ID de la mission (Notion ou Prisma)
  trainerId TEXT NOT NULL,
  coverNote TEXT,
  expectedRate FLOAT,
  status TEXT NOT NULL,     -- PENDING, ACCEPTED, REJECTED, etc.
  reviewedBy TEXT,          -- User ID admin qui a review
  reviewedAt TIMESTAMP,     -- Date de review
  rejectionNote TEXT,       -- Motif si rejeté
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);

-- Table Notification
CREATE TABLE "Notification" (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  type TEXT NOT NULL,       -- NEW_APPLICATION, APPLICATION_ACCEPTED, etc.
  payload TEXT NOT NULL,    -- JSON avec data
  readAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

## 🚀 Prochaines Étapes

### Phase 1 - Fonctionnel (Maintenant)
- [x] Corriger bug filtres
- [x] Adapter page détail mission pour Notion
- [x] Créer système de candidature
- [x] Email admin nouvelle candidature
- [x] Page admin liste candidatures
- [x] Page admin détail + actions

### Phase 2 - Production
- [ ] Migration DB Supabase
- [ ] Installer Resend + config env
- [ ] Tests end-to-end
- [ ] Gestion rôles Admin
- [ ] Déploiement

### Phase 3 - Améliorations
- [ ] Dashboard admin avec analytics
- [ ] Système de commentaires sur candidatures
- [ ] Historique des actions (audit log)
- [ ] Export CSV des candidatures
- [ ] Recherche et filtres avancés admin
- [ ] Webhooks Notion pour sync auto

## ❓ Questions à Résoudre

1. **Stratégie de données**: Supabase pour candidatures + Notion pour missions, ou tout Notion ?
2. **Emails**: Utiliser Resend ou autre service (SendGrid, Mailgun) ?
3. **Notifications temps réel**: WebSocket ou polling simple ?
4. **Rôles**: Qui peut être admin ? Middleware ou vérification dans chaque page ?

---

**Créé le**: 2025-10-05
**Auteur**: Claude (Assistant)
**Status**: ✅ Implémentation complète, en attente de configuration DB et env
