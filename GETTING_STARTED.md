# 🚀 Guide de démarrage rapide

Ce guide te permet de lancer l'application **Skool** en local en quelques minutes.

## ✅ Pré-requis installés

- [x] Node.js >= 20
- [x] pnpm >= 10
- [ ] Compte **Clerk** (gratuit)
- [ ] Compte **Supabase** (gratuit)

## 📝 Étapes

### 1. Variables d'environnement

Copie le fichier `.env.example` vers `.env.local` :

```bash
cp .env.example .env.local
```

### 2. Configurer Clerk

1. Va sur [clerk.com](https://clerk.com) et crée une application
2. Copie tes clés :
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
3. Colle-les dans `.env.local`

### 3. Configurer Supabase

1. Va sur [supabase.com](https://supabase.com) et crée un projet
2. Récupère :
   - **Database URL** : Settings → Database → Connection String (Transaction pooler)
   - **Direct URL** : Settings → Database → Connection String (Session mode)
   - **Supabase URL** : Settings → API → Project URL
   - **Anon Key** : Settings → API → `anon` public
   - **Service Role Key** : Settings → API → `service_role` secret
3. Colle-les dans `.env.local`

### 4. Créer le bucket Storage

Dans Supabase :
1. Storage → New bucket
2. Nom : `skool-documents`
3. **Private** (important)

### 5. Initialiser la base de données

```bash
# Installer les dépendances
pnpm install

# Générer le client Prisma
pnpm db:generate

# Pousser le schéma
pnpm db:push

# Seeder les données de démonstration
pnpm db:seed
```

### 6. Lancer l'application

```bash
pnpm dev
```

Ouvre [http://localhost:3000](http://localhost:3000)

## 🎭 Comptes de test (après seed)

- **Admin** : `admin@skool.fr`
- **Formateur 1** : `marie.dupont@example.fr`
- **Formateur 2** : `jean.martin@example.fr`

> ⚠️ Ces utilisateurs sont créés **dans la DB** mais **pas dans Clerk**.
> Pour te connecter, crée un compte via Clerk puis associe-le manuellement dans la table `User`.

## 📚 Prochaines étapes

- Consulte le [README.md](./README.md) pour l'architecture complète
- Parcours `prisma/schema.prisma` pour comprendre le modèle de données
- Lance les tests : `pnpm test`
- Explore les composants dans `components/`
- Lis les use-cases dans `domain/*/use-cases.ts`

## 🐛 Problèmes courants

### Erreur de connexion DB

**Erreur** : `Can't reach database server at ...`

**Solution** : Vérifie que `DATABASE_URL` et `DIRECT_URL` sont corrects dans `.env.local`

### Erreur Clerk

**Erreur** : `Clerk: Missing publishable key`

**Solution** : Vérifie que `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` est bien défini

### Erreur Prisma

**Erreur** : `@prisma/client did not initialize yet`

**Solution** : Relance `pnpm db:generate`

---

Besoin d'aide ? Ouvre une issue sur GitHub !
