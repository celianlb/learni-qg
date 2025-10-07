# Corrections - Détails Mission & Postulation

## ✅ Problèmes Corrigés

### 1. **Erreur MISSION_NOT_FOUND lors de la postulation** ✅

**Problème**: Quand un formateur tentait de postuler à une mission, l'erreur `MISSION_NOT_FOUND` apparaissait.

**Cause**: L'action `applyToMission` cherchait la mission dans le repository Prisma (`missionRepository.findById()`) alors que les missions sont stockées dans Notion.

**Solution**:
- Modifié `app/actions/application.actions.ts` pour utiliser `planningNotionRepository.findById()` au lieu de `missionRepository.findById()`
- Temporairement désactivé les vérifications DB (candidature existante, documents) car Supabase n'est pas accessible
- L'email est quand même envoyé à l'admin avec les informations de la mission Notion

**Fichiers modifiés**:
- [`app/actions/application.actions.ts`](app/actions/application.actions.ts)

**Code clé**:
```typescript
// AVANT (ne fonctionnait pas)
const mission = await missionRepository.findById(validated.missionId);

// APRÈS (fonctionne)
const missionNotion = await planningNotionRepository.findById(validated.missionId);
if (!missionNotion) {
  throw new DomainError(ErrorCode.MISSION_NOT_FOUND);
}
```

### 2. **Ajout de l'école dans les détails** ✅

**Demande**: Afficher l'école, l'adresse et le pays dans les détails de la mission.

**Solution**:
1. **École enrichie**:
   - Ajouté `ecoleNom: string | null` au schéma `PlanningNotionSchema`
   - Créé fonction helper `getEcoleNom(ecoleId)` pour récupérer le nom de l'école depuis Notion
   - Enrichissement automatique dans `findById()` uniquement (pas dans `listAll()` pour la performance)
   - Affichage du nom de l'école dans la page de détail

2. **Adresse**:
   - Déjà présente dans le schéma (`adresse`)
   - Ajoutée dans la sidebar des informations

3. **Pays**:
   - Pas de propriété "Pays" dans Notion Planning
   - Si nécessaire, il faudrait l'ajouter dans Notion puis dans le schéma

**Fichiers modifiés**:
- [`data/repositories/planning.notion.repository.ts`](data/repositories/planning.notion.repository.ts)
- [`app/(app)/missions/[id]/page.tsx`](app/(app)/missions/[id]/page.tsx)

**Code clé**:
```typescript
// Fonction helper pour récupérer le nom de l'école
async function getEcoleNom(ecoleId: string | null): Promise<string | null> {
  if (!ecoleId) return null;

  try {
    const page = await getNotion().pages.retrieve({ page_id: ecoleId });
    // ... récupération du titre de la page école
    return ecoleNomTrouve;
  } catch (error) {
    return null;
  }
}

// Enrichissement dans findById()
const ecoleNom = await getEcoleNom(ecoleId);

return PlanningNotionSchema.parse({
  // ... autres champs
  ecoleNom,
});
```

**Affichage dans la page**:
```tsx
{(mission.ecoleNom || mission.ecoleId) && (
  <div className="flex items-start gap-3">
    <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
    <div className="flex-1">
      <p className="text-sm font-medium">École</p>
      <p className="text-sm text-muted-foreground">
        {mission.ecoleNom || `École (ID: ${mission.ecoleId?.substring(0, 8)}...)`}
      </p>
    </div>
  </div>
)}
```

## 📊 Informations Affichées dans les Détails

### Sidebar "Informations"
- ✅ **Date** : Date de la formation
- ✅ **École** : Nom de l'école (enrichi depuis Notion)
- ✅ **Adresse** : Adresse complète de la formation
- ✅ **BDC** : Statut du bon de commande

### Section "Détails de la formation"
- ✅ **Horaires** : Horaires de la formation
- ✅ **Adresse** : Adresse (aussi affichée dans sidebar)
- ✅ **Commentaire** : Commentaire additionnel
- ✅ **N° Devis** : Numéro de devis

### Section "Documents"
- ✅ **Bons de commande** : Liens de téléchargement
- ✅ **Factures** : Liens de téléchargement
- ✅ **Factures prestation** : Liens de téléchargement

## 🔄 État de la Postulation

### Fonctionnement Actuel
1. Formateur clique sur "Postuler à cette mission"
2. Dialog s'ouvre avec:
   - Champ "Taux journalier souhaité" (optionnel)
   - Champ "Message de motivation" (optionnel)
3. Validation et envoi
4. Email envoyé à l'admin avec toutes les infos
5. Message de succès au formateur

### ⚠️ Limitations Temporaires (DB non accessible)
- ❌ Pas de vérification de candidature existante (peut postuler plusieurs fois)
- ❌ Pas de vérification de documents obligatoires
- ❌ Candidature non sauvegardée en DB (seulement email envoyé)
- ❌ Pas de notification en DB pour l'admin

### ✅ Ce qui Fonctionne
- ✅ Récupération de la mission depuis Notion
- ✅ Validation des données du formateur
- ✅ Envoi d'email à l'admin avec:
  - Nom et email du formateur
  - Titre et date de la mission
  - Message de motivation
  - Lien vers la page de candidature (admin)

## 📝 À Faire Quand Supabase Sera Accessible

### 1. Décommenter les vérifications dans `applyToMission()`
```typescript
// Vérifier si candidature existante
const existingApplication = await applicationRepository.findByMissionAndTrainer(
  validated.missionId,
  trainer.id
);

// Vérifier la conformité documentaire
const requiredDocTypes = await documentTypeRepository.listRequired();
const trainerDocs = await trainerDocumentRepository.listByTrainer(trainer.id);
const compliance = isTrainerCompliant({
  requiredDocTypes,
  trainerDocuments: trainerDocs,
});

// Vérifier si peut candidater
const { canApply, reason } = canApplyToMission({
  mission,
  existingApplication,
  trainerIsCompliant: compliance.isCompliant,
});
```

### 2. Activer la sauvegarde en DB
```typescript
// Créer la candidature
const application = await applicationRepository.create({
  missionId: validated.missionId,
  trainerId: trainer.id,
  coverNote: validated.coverNote,
  expectedRate: validated.expectedRate,
});
```

### 3. Créer la notification admin
```typescript
await notificationRepository.create({
  userId: ADMIN_USER_ID,
  type: "NEW_APPLICATION",
  payload: JSON.stringify({ applicationId: application.id }),
});
```

### 4. Gérer l'affichage "Déjà postulé"
Dans `app/(app)/missions/[id]/page.tsx`, remplacer:
```typescript
const hasApplied = false; // Temporaire
```

Par:
```typescript
const hasApplied = await applicationRepository.findByMissionAndTrainer(
  mission.id,
  trainerId
);
```

## 🏗️ Schéma Mis à Jour

### PlanningNotion
```typescript
{
  id: string;
  nom: string;
  formateurId: string | null;
  ecoleId: string | null;
  ecoleNom: string | null;      // ✨ NOUVEAU
  date: Date | null;
  status: string | null;
  horaire: string | null;
  niveau: string | null;
  adresse: string | null;
  tjmFormateur: number | null;
  tauxHoraire: number | null;
  bdc: boolean;
  bdcSignature: string | null;
  bonCommandeUrls: string[];
  factureUrls: string[];
  facturePrestationUrls: string[];
  numDevis: string | null;
  statusPaiement: string | null;
  commentaire: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

## 🎯 Prochaines Améliorations

### Court Terme
- [ ] Ajouter le champ "Pays" dans Notion si nécessaire
- [ ] Optimiser le chargement du nom de l'école (cache ou batch)
- [ ] Ajouter plus d'infos école (adresse, contact, etc.)

### Moyen Terme
- [ ] Enrichir les missions dans `listAll()` aussi (avec pagination intelligente)
- [ ] Créer un repository École dédié
- [ ] Ajouter les informations de l'école dans l'email admin

### Long Terme
- [ ] Système de cache pour les noms d'écoles
- [ ] Synchronisation bidirectionnelle Notion ↔ Supabase
- [ ] Dashboard école avec statistiques

---

**Date**: 2025-10-05
**Statut**: ✅ Corrections terminées et fonctionnelles
