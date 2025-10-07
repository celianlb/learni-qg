# Mapping Notion → TypeScript

Ce document décrit comment les bases de données Notion sont mappées vers notre modèle de données TypeScript.

## Bases de données Notion

### 1. **Formateur** (`1cd973a97e804c36b39d173248e8734b`)

**Propriétés principales** :
- `Nom` (title) → `string` - Nom complet du formateur
- `Actif` (select) → `boolean` - Statut actif/inactif
- `E-mail` (rollup) → `string | null` - Email depuis Document Freelance
- `Téléphone` (rollup) → `string | null` - Téléphone depuis Document Freelance
- `Spécialité` (multi_select) → `string[]` - Compétences/spécialités
- `Formateur Référent` (relation) → `string | null` - ID du formateur référent
- `Personne` (people) → `string[]` - Utilisateurs Notion assignés
- `Document → ...` (relation) → Lien vers Document Freelance

**Documents (rollups depuis Document Freelance)** :
- `CNI`, `RIB`, `CVs`, `Diplome`, `B3`
- `Attestation INSEE`, `Attestation Vigilance`, `Attestation Sécu`
- `Cvs Anonymisés` (files directement sur Formateur)

**Relations** :
- `Airbnb`, `Incident`, `Objectif`, `Paiement`, `Remboursement`, `Satisfaction`, `Todos`, `Commission`, `Gestion TJM`

---

### 2. **Document Freelance** (`0f83c46541b849798f57e5b249bcfe85`)

**Propriétés** :
- `ID` (title) → `string` - Identifiant unique (ex: "NzVVY0")
- `Nom Complet` (rich_text) → `string` - Nom complet
- `E-mail` (email) → `string` - Email
- `Téléphone` (phone_number) → `string` - Numéro de téléphone
- `Personne` (people) → `string[]` - Utilisateurs Notion
- `Date de création` (created_time) → `Date` - Date de création
- `Date` (date) → `Date | null` - Date spécifique
- `Niveau de traitement` (select) → `string` - Statut ("A faire", etc.)
- `Texte` (rich_text) → `string | null` - Notes
- `Formateur` (relation) → `string | null` - Lien vers Formateur

**Documents (files)** :
- `CNI`, `RIB`, `CVs`, `Diplome`, `B3`, `NDA`, `RC PRO`
- `Attestation INSEE`, `Attestation Vigilance`, `Attestation Sécu`

---

### 3. **Ecole** (`d6036e428b004ec084f342d0f0660d4a`)

**Propriétés** :
- `Nom` (title) → `string` - Nom de l'école/centre
- `Planning` (relation) → `string[]` - Lien vers Planning (missions)
- `Téléphone` (phone_number) → `string | null`
- `E-mail Service Pédagogique` (email) → `string | null`
- `E-mail Facturation` (email) → `string | null`
- `Adresse` (rich_text) → `string | null`
- `CP` (rich_text) → `string | null` - Code postal
- `Ville` (rich_text) → `string | null`
- `Pays` (rich_text) → `string | null`
- `Finance`, `Bon de commande`, `Client` (relations)
- `Incident`, `Satisfaction` (relations)

---

### 4. **Planning** (`c22c0e908b144f4996777ff014d3df64`)

**Propriétés** :
- `Nom` (title) → `string` - Nom de la mission (ex: "CDA", "DWWM")
- `Formateur` (relation) → `string | null` - Lien vers Formateur
- `Ecole` (relation) → `string | null` - Lien vers Ecole
- `Date` (date) → `Date` - Date de la session
- `Status` (select) → `string` - "Présentiel", "Distanciel", etc.
- `horaire` (rich_text) → `string | null` - Horaires (ex: "8h30 - 16h30")
- `Niveau` (select) → `string | null` - Niveau (ex: "Bac+3")
- `Adresse` (rich_text) → `string | null` - Adresse du lieu
- `TJM Formateur` (number) → `number | null` - Taux journalier
- `TAUX HORAIRE` (number) → `number | null` - Taux horaire
- `BDC` (checkbox) → `boolean` - Bon de commande reçu
- `BDC en signature ?` (select) → `string | null`
- `Bon de commande` (files) → `string[]` - Fichiers BDC
- `Facture` (files) → `string[]`
- `Facture prestation` (files) → `string[]`
- `N° Devis` (rich_text) → `string | null`
- `Paiement` (relation) → Relations vers paiements
- `Status paiement` (select) → `string | null`
- `Personne` (people) → `string[]` - Assignés
- `commentaire` (rich_text) → `string | null`

---

## Mapping vers Prisma

### Trainer (Formateur)
```typescript
Notion "Formateur" → Prisma Trainer
- Nom → firstName + lastName (split)
- E-mail (rollup) → email (via User)
- Téléphone (rollup) → phone
- Spécialité → TrainerSkill (many-to-many avec Skill)
- Actif → isVerified (approximation)
```

### TrainerDocument (Document Freelance)
```typescript
Notion "Document Freelance" → Prisma TrainerDocument
- ID → custom ID field
- CNI/RIB/etc. (files) → fileUrl
- Date de création → createdAt
- Niveau de traitement → status mapping
```

### Mission (Planning)
```typescript
Notion "Planning" → Prisma Mission
- Nom → title
- Ecole (relation) → client (nom de l'école)
- Date → MissionSession.date
- TJM Formateur → rate
- Status → locationType / status
```

### Client (Ecole)
```typescript
Notion "Ecole" → Prisma Client (si créé)
- Nom → name
- E-mail Facturation → billingEmail
- Adresse + CP + Ville → address composite
```

---

## Notes d'implémentation

1. **IDs Notion vs Prisma** : Les IDs Notion sont des UUIDs, différents des CUIDs Prisma
2. **Relations** : Utiliser les IDs Notion pour les relations entre bases
3. **Rollups** : Les propriétés rollup doivent être extraites depuis les relations
4. **Files** : URLs Notion expirées après 1h → besoin de re-fetch ou Supabase Storage
5. **People** : Mapping vers Clerk users via email
6. **Dates** : Format ISO-8601 depuis Notion
7. **Multi-select** : Array de strings pour Spécialité

---

## Stratégie de migration

### Option A: Double écriture (recommandé pour transition)
- Garder Prisma comme source de vérité
- Synchroniser vers Notion via webhooks
- Lire depuis Notion pour compatibilité RH

### Option B: Notion comme source unique
- Retirer Prisma complètement
- Tous les repositories utilisent Notion API
- Migrations de données Prisma → Notion

### Option C: Hybride
- Formateurs & Documents dans Notion (RH gère)
- Missions & Applications dans Prisma (App gère)
- Sync bidirectionnel pour certaines données
