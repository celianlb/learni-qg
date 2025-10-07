# Fix - Contrainte Foreign Key Application

## ❌ Erreur Rencontrée

```
Foreign key constraint violated on the constraint: `Application_missionId_fkey`
```

### Détails de l'erreur
```typescript
const application = await prisma.application.create({
  data: {
    missionId: data.missionId, // ID Notion
    trainerId: data.trainerId,
    // ...
  }
});
```

**Code d'erreur**: `P2003`

## 🔍 Analyse du Problème

### Cause Racine
Le schéma Prisma définissait une **relation de clé étrangère** entre `Application.missionId` et `Mission.id` :

```prisma
model Application {
  missionId      String
  mission        Mission @relation(fields: [missionId], references: [id], onDelete: Cascade)
  // ...
}
```

### Le Conflit
1. **Missions stockées dans Notion** → IDs format Notion (ex: `262b67cb-5224-8097-abf0-cb5dc890d77d`)
2. **Table Mission dans Prisma** → IDs format cuid (ex: `clxxxxxx`)
3. **Contrainte FK** → Force `Application.missionId` à référencer un ID existant dans `Mission`
4. **Résultat** → ❌ Échec car l'ID Notion n'existe pas dans la table `Mission`

### Architecture Mixte
```
┌──────────────────┐
│  Missions Notion │  ← Source de vérité pour les missions
│  (ID Notion)     │
└────────┬─────────┘
         │
         │ ID stocké comme string
         │ (SANS contrainte FK)
         ▼
┌──────────────────────┐
│  Application Table   │
│  (Supabase/Prisma)   │
│  missionId: String   │  ← Juste un string, pas de FK
└──────────────────────┘
```

## ✅ Solution Appliquée

### 1. Suppression de la Relation FK

**Avant** (❌ avec contrainte):
```prisma
model Application {
  id             String            @id @default(cuid())
  missionId      String
  mission        Mission           @relation(fields: [missionId], references: [id], onDelete: Cascade)
  trainerId      String
  trainer        Trainer           @relation(fields: [trainerId], references: [id], onDelete: Cascade)
  // ...
}
```

**Après** (✅ sans contrainte):
```prisma
model Application {
  id             String            @id @default(cuid())
  missionId      String            // ID Notion de la mission (pas de relation FK)
  trainerId      String
  trainer        Trainer           @relation(fields: [trainerId], references: [id], onDelete: Cascade)
  // ...
}
```

### 2. Suppression de la Relation Inverse

**Dans le modèle Mission**:
```prisma
model Mission {
  // ...
  skills       MissionSkill[]
  sessions     MissionSession[]
  // applications Application[] // ❌ Supprimé
  assignments  Assignment[]
  // ...
}
```

### 3. Mise à Jour de la Base

```bash
pnpm prisma db push
```

**Résultat**:
- ✅ Contrainte FK supprimée
- ✅ `missionId` maintenant un simple string
- ✅ Client Prisma régénéré

## 🎯 Impact des Changements

### Ce qui Change
- `Application.missionId` est maintenant un **champ string libre**
- Peut contenir n'importe quel ID (Notion, UUID, etc.)
- Pas de validation FK au niveau DB

### Ce qui Reste Pareil
- Index sur `missionId` pour performance
- Contrainte UNIQUE sur `(missionId, trainerId)`
- Relation `trainer` via FK (trainerId → Trainer.id)

### Validation Applicative
Puisqu'il n'y a plus de FK, la validation doit être faite dans le code :

```typescript
// Dans app/actions/application.actions.ts
const missionNotion = await planningNotionRepository.findById(validated.missionId);
if (!missionNotion) {
  throw new DomainError(ErrorCode.MISSION_NOT_FOUND);
}
// ✅ Mission validée avant création candidature
```

## 📊 Schéma Base de Données Final

### Table Application
```sql
CREATE TABLE "Application" (
  id TEXT PRIMARY KEY,
  missionId TEXT NOT NULL,           -- Simple string (ID Notion)
  trainerId TEXT NOT NULL,           -- FK vers Trainer
  coverNote TEXT,
  expectedRate FLOAT,
  status TEXT NOT NULL,
  reviewedBy TEXT,
  reviewedAt TIMESTAMP,
  rejectionNote TEXT,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW(),

  -- Indexes
  UNIQUE(missionId, trainerId),      -- Pas de doublon
  INDEX(missionId),                  -- Performance requêtes
  INDEX(trainerId),
  INDEX(status),

  -- FK uniquement vers Trainer (pas vers Mission)
  FOREIGN KEY (trainerId) REFERENCES "Trainer"(id) ON DELETE CASCADE
);
```

## ✅ Avantages de cette Approche

### Flexibilité
- ✅ Support missions Notion (IDs Notion)
- ✅ Support missions Prisma (IDs cuid) si migration future
- ✅ Peut même mixer les deux

### Performance
- ✅ Pas de JOIN nécessaire avec Mission
- ✅ Index sur missionId maintenu
- ✅ Queries plus rapides

### Simplicité
- ✅ Pas de sync complexe Notion ↔ Prisma pour missions
- ✅ Missions restent dans Notion (flexibilité business)
- ✅ Candidatures dans Prisma (workflow structuré)

## ⚠️ Considérations

### Validation Manuelle Requise
Sans FK, il faut **toujours valider** que la mission existe avant de créer une candidature :

```typescript
// ❌ MAUVAIS - Pas de validation
await applicationRepository.create({
  missionId: "n-importe-quoi",
  trainerId: trainer.id,
});

// ✅ BON - Validation d'abord
const mission = await planningNotionRepository.findById(missionId);
if (!mission) {
  throw new Error("Mission not found");
}
await applicationRepository.create({
  missionId: mission.id,
  trainerId: trainer.id,
});
```

### Orphelins Potentiels
Si une mission est supprimée de Notion, les candidatures associées restent en DB.

**Solutions possibles**:
1. **Soft delete** dans Notion (ne jamais vraiment supprimer)
2. **Job de nettoyage** périodique
3. **Accepter** les orphelins (historique)

### Pas de CASCADE
Contrairement à une FK, la suppression d'une mission Notion ne supprime PAS automatiquement les candidatures.

**Impact**:
- ℹ️ Les candidatures restent en DB même si mission supprimée
- ✅ Bon pour l'historique/audit
- ⚠️ Nécessite gestion manuelle si nettoyage souhaité

## 🧪 Tests de Vérification

### Test 1: Créer Candidature avec ID Notion
```typescript
const application = await applicationRepository.create({
  missionId: "262b67cb-5224-8097-abf0-cb5dc890d77d", // ID Notion
  trainerId: "clxxxxxx",
  coverNote: "Test",
});
// ✅ Devrait fonctionner
```

### Test 2: Créer Candidature avec ID Invalide
```typescript
const application = await applicationRepository.create({
  missionId: "id-bidon-qui-existe-pas",
  trainerId: "clxxxxxx",
});
// ✅ Créé en DB (pas de FK)
// ⚠️ Validation applicative doit empêcher cela
```

### Test 3: Supprimer Trainer
```typescript
await prisma.trainer.delete({ where: { id: trainerId } });
// ✅ Cascade DELETE: applications du trainer aussi supprimées
```

## 📝 Checklist Migration

- [x] Supprimer relation `mission` dans `Application`
- [x] Supprimer relation inverse dans `Mission`
- [x] Ajouter commentaire expliquant pourquoi pas de FK
- [x] Push vers Supabase (`prisma db push`)
- [x] Régénérer client Prisma
- [x] Vérifier validation applicative en place
- [x] Tester création candidature
- [x] Documenter changement

## 🎓 Leçons Apprises

### Quand Utiliser des FK
- ✅ Relations entre tables Prisma/Supabase
- ✅ Intégrité référentielle cruciale
- ✅ Cascade deletes souhaités

### Quand NE PAS Utiliser des FK
- ❌ Références vers systèmes externes (Notion, APIs)
- ❌ IDs de formats différents
- ❌ Besoin de flexibilité source de données
- ❌ Performance (éviter JOINs)

### Alternative: Validation Applicative
Remplacer FK par:
1. Validation dans le code avant insertion
2. Index pour performance
3. Contraintes UNIQUE pour intégrité métier
4. Documentation claire du lien

---

**Date**: 2025-10-05
**Statut**: ✅ Problème résolu
**Impact**: Les candidatures fonctionnent maintenant avec missions Notion
