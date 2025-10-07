# Configuration d'un compte administrateur

Ce guide explique comment créer un compte administrateur pour accéder au dashboard admin.

## Étapes

### 1. Créer un compte utilisateur via Clerk

1. Lancez l'application : `pnpm dev`
2. Allez sur http://localhost:3000/sign-up
3. Créez un compte avec votre email (ex: `admin@example.com`)
4. Validez votre email si nécessaire

### 2. Promouvoir le compte en administrateur

Une fois inscrit, utilisez le script de création d'admin :

```bash
pnpm admin:create votre-email@example.com
```

Le script mettra à jour le rôle dans la base de données.

### 3. Configurer Clerk pour les rôles

Pour que le middleware fonctionne, vous devez configurer Clerk :

1. Allez sur [Clerk Dashboard](https://dashboard.clerk.com)
2. Sélectionnez votre application
3. Allez dans **Configure** → **Sessions** → **Customize session token**
4. Ajoutez ce JSON dans les claims :

```json
{
  "metadata": {
    "role": "{{user.public_metadata.role}}"
  }
}
```

5. Cliquez sur **Save**

### 4. Mettre à jour les metadata publiques de l'utilisateur

1. Dans le Clerk Dashboard, allez dans **Users**
2. Cliquez sur votre utilisateur
3. Allez dans l'onglet **Metadata**
4. Sous **Public metadata**, ajoutez :

```json
{
  "role": "ADMIN"
}
```

5. Cliquez sur **Save**

### 5. Se reconnecter

1. Déconnectez-vous de l'application
2. Reconnectez-vous avec votre compte
3. Vous devriez maintenant avoir accès à `/admin`

## Vérification

Pour vérifier que tout fonctionne :

1. Connectez-vous à l'application
2. Essayez d'accéder à http://localhost:3000/admin
3. Si vous voyez le dashboard admin, tout est OK !
4. Si vous êtes redirigé vers `/dashboard`, vérifiez les étapes précédentes

## Rôles disponibles

- `ADMIN` : Accès complet au dashboard admin
- `STAFF` : Accès au dashboard admin (peut être utilisé pour des modérateurs)
- `TRAINER` : Utilisateur formateur standard (pas d'accès admin)

## Troubleshooting

### Je suis redirigé vers `/dashboard`

- Vérifiez que les metadata publiques sont bien configurées dans Clerk
- Vérifiez que les session claims sont configurés
- Déconnectez-vous et reconnectez-vous pour rafraîchir la session
- Attendez 1-2 minutes après avoir configuré les claims

### Le script dit que l'utilisateur n'existe pas

- Assurez-vous d'avoir créé un compte via `/sign-up` d'abord
- Vérifiez que l'email correspond exactement à celui utilisé lors de l'inscription
- L'utilisateur doit se connecter au moins une fois pour être créé dans la base de données

### Erreur de base de données

```bash
# Vérifiez que Prisma est à jour
pnpm prisma generate
pnpm prisma db push
```

## Commandes utiles

```bash
# Créer un admin
pnpm admin:create email@example.com

# Voir les utilisateurs dans la DB
pnpm db:studio

# Push le schéma vers la DB
pnpm db:push
```
