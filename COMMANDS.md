# 📝 Commandes utiles

## 🚀 Développement

```bash
# Lancer le serveur de développement
pnpm dev

# Build production
pnpm build

# Lancer en production
pnpm start

# Linter
pnpm lint
```

## 🗄️ Base de données (Prisma)

```bash
# Générer le client Prisma (après modification du schema)
pnpm db:generate

# Pousser le schéma vers la DB (sans migration)
pnpm db:push

# Seeder les données de démonstration
pnpm db:seed

# Ouvrir Prisma Studio (interface graphique DB)
pnpm db:studio

# Créer une migration (production)
pnpm prisma migrate dev --name nom_migration

# Appliquer les migrations (production)
pnpm prisma migrate deploy
```

## 🧪 Tests

```bash
# Lancer tous les tests
pnpm test

# Tests en mode watch
pnpm test --watch

# Tests avec couverture
pnpm test:coverage

# Tests e2e Playwright
pnpm test:e2e

# Tests e2e en mode UI
pnpm playwright test --ui
```

## 🔍 Vérifications

```bash
# TypeScript typecheck
pnpm exec tsc --noEmit

# Lint + typecheck ensemble
pnpm lint && pnpm exec tsc --noEmit

# Vérifier que tout compile (avant commit)
pnpm build
```

## 🐛 Debugging

```bash
# Inspecter la DB avec Prisma Studio
pnpm db:studio

# Voir les logs Prisma
DEBUG=prisma* pnpm dev

# Réinitialiser la DB (⚠️ supprime toutes les données)
pnpm prisma migrate reset
pnpm db:seed
```

## 📦 Dépendances

```bash
# Installer les dépendances
pnpm install

# Ajouter une dépendance
pnpm add nom-package

# Ajouter une dépendance de dev
pnpm add -D nom-package

# Mettre à jour les dépendances
pnpm update

# Vérifier les dépendances obsolètes
pnpm outdated
```

## 🔧 Utilitaires

```bash
# Formater le code (si Prettier configuré)
pnpm prettier --write .

# Nettoyer node_modules et réinstaller
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Nettoyer le cache Next.js
rm -rf .next
```

## 🚢 Déploiement Render

```bash
# Build command (Render)
pnpm install && pnpm db:generate && pnpm build

# Start command (Render)
pnpm start

# Après déploiement : migrer la DB (via Render Shell)
pnpm db:push && pnpm db:seed
```

## 📊 Monitoring

```bash
# Analyser la taille du bundle
pnpm build && pnpm dlx next-bundle-analyzer

# Analyser les performances
pnpm dlx lighthouse http://localhost:3000
```

---

💡 **Astuce** : Ajoute ces commandes à tes alias shell pour aller plus vite !

```bash
# Dans ton ~/.zshrc ou ~/.bashrc
alias sk-dev="pnpm dev"
alias sk-test="pnpm test"
alias sk-db="pnpm db:studio"
```
