# 🚀 Guide de déploiement

Checklist complète pour déployer **Skool** en production sur Render.

## ✅ Pré-déploiement

### 1. Vérifications locales

```bash
# ✅ Tests passent
pnpm test

# ✅ Build réussi
pnpm build

# ✅ TypeScript sans erreurs
pnpm exec tsc --noEmit

# ✅ Lint propre
pnpm lint
```

### 2. Variables d'environnement

Prépare tes variables pour la production :

- ✅ `DATABASE_URL` (Supabase production)
- ✅ `DIRECT_URL` (Supabase production)
- ✅ `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Clerk production)
- ✅ `CLERK_SECRET_KEY` (Clerk production)
- ✅ `NEXT_PUBLIC_SUPABASE_URL` (Supabase production)
- ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase production)
- ✅ `SUPABASE_SERVICE_ROLE_KEY` (Supabase production)
- ✅ `SUPABASE_STORAGE_BUCKET` (`skool-documents`)
- ✅ `NODE_ENV=production`

### 3. Configuration Clerk (Production)

1. Créer une application Clerk en mode **Production**
2. Configurer les **Allowed Redirect URLs** :
   - `https://ton-app.onrender.com`
   - `https://ton-app.onrender.com/sign-in`
   - `https://ton-app.onrender.com/sign-up`
3. Configurer **Session Settings** (durée de session, etc.)
4. Activer les **Social Connections** si nécessaire

### 4. Configuration Supabase (Production)

1. Créer un projet Supabase en **Production**
2. Créer le bucket Storage `skool-documents` (**Private**)
3. Configurer les **CORS** si nécessaire :
   ```sql
   -- Dans SQL Editor
   UPDATE storage.buckets
   SET allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
   WHERE name = 'skool-documents';
   ```
4. Configurer les **Row Level Security (RLS)** policies si nécessaire

---

## 🔧 Déploiement sur Render

### Étape 1 : Créer le Web Service

1. Va sur [render.com](https://render.com)
2. **New** → **Web Service**
3. Connecte ton repo GitHub
4. Configuration :
   - **Name** : `skool-app`
   - **Environment** : `Node`
   - **Build Command** : `pnpm install && pnpm db:generate && pnpm build`
   - **Start Command** : `pnpm start`
   - **Plan** : Starter (ou Free pour tester)

### Étape 2 : Ajouter les variables d'environnement

Dans **Environment** → **Environment Variables**, ajoute toutes les variables listées ci-dessus.

### Étape 3 : Déployer

1. Clique sur **Create Web Service**
2. Attends le build (~5 min la première fois)
3. Une fois déployé, note l'URL : `https://skool-app.onrender.com`

### Étape 4 : Migrer la base de données

Une fois le service déployé, ouvre le **Shell** (dans Render) :

```bash
# Pousser le schéma Prisma
pnpm db:push

# Seeder les données de démonstration (optionnel en prod)
pnpm db:seed
```

### Étape 5 : Vérifier le déploiement

1. Visite `https://skool-app.onrender.com`
2. Teste la connexion Clerk
3. Vérifie l'accès à la DB (dashboard)
4. Teste un upload de document (Storage Supabase)

---

## 🔄 Déploiements ultérieurs

### Déploiement automatique (CI/CD)

Render redéploie automatiquement à chaque push sur `main`.

### Déploiement manuel

1. Dans Render, clique sur **Manual Deploy** → **Deploy latest commit**

### Rollback

1. Dans Render, va dans **Events**
2. Clique sur **Rollback** pour revenir à un déploiement précédent

---

## 🐛 Debugging en production

### Logs

```bash
# Dans Render → Logs
# Filtre par niveau : Error, Warning, Info
```

### Variables d'env manquantes

Si l'app crashe au démarrage, vérifie que **toutes** les variables d'env sont définies.

### Problème de connexion DB

```bash
# Dans Shell Render
pnpm prisma studio
# Ouvre Prisma Studio pour inspecter la DB
```

### Problème de build

```bash
# Localement, simule un build production
pnpm build

# Vérifie les logs de build dans Render
```

---

## 📊 Monitoring & Performance

### Metrics à surveiller

- **Response Time** (devrait être < 500ms)
- **Error Rate** (devrait être < 1%)
- **Memory Usage** (Render affiche ça dans le dashboard)

### Outils recommandés

- **Sentry** : monitoring d'erreurs (gratuit jusqu'à 5k events/mois)
- **Vercel Analytics** : si tu migres vers Vercel
- **Supabase Analytics** : stats DB incluses

---

## 🔒 Sécurité

### Checklist post-déploiement

- ✅ Les secrets (`CLERK_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) ne sont **jamais** exposés côté client
- ✅ Le bucket Storage est **Private**
- ✅ Les routes API valident **toujours** l'auth (via `requireAuth()`)
- ✅ HTTPS activé (Render le fait automatiquement)
- ✅ CORS configuré si nécessaire

### Rotation des secrets

Si un secret fuite :

1. Regénère la clé dans Clerk/Supabase
2. Mets à jour la variable d'env dans Render
3. Redéploie

---

## 🚨 Urgences

### L'app est down

1. Vérifie les **Logs** dans Render
2. Vérifie le **Status** de Supabase et Clerk
3. Si besoin, **Rollback** vers le dernier déploiement stable

### La DB est corrompue

1. Restaure depuis un **Backup** Supabase (automatiques)
2. Si nécessaire, réinitialise : `pnpm prisma migrate reset` (⚠️ données perdues)

### Le Storage ne fonctionne plus

1. Vérifie que `SUPABASE_SERVICE_ROLE_KEY` est correct
2. Vérifie que le bucket `skool-documents` existe
3. Vérifie les logs Supabase

---

## ✅ Checklist finale

Avant de considérer le déploiement comme terminé :

- [ ] URL custom configurée (ex: `skool.monentreprise.fr`)
- [ ] Certificat SSL actif (automatique avec Render)
- [ ] Emails de notifications configurés (Clerk)
- [ ] Backup DB planifié (Supabase le fait automatiquement)
- [ ] Monitoring d'erreurs actif (Sentry ou autre)
- [ ] Documentation interne à jour
- [ ] Équipe formée sur l'admin panel

---

**Bon déploiement ! 🎉**

Si tu rencontres un problème, consulte :
- [Render Docs](https://render.com/docs)
- [Clerk Docs](https://clerk.com/docs)
- [Supabase Docs](https://supabase.com/docs)
