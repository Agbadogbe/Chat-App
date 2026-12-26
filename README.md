# Chat-App

[![CI](https://github.com/Agbadogbe/Chat-App/actions/workflows/ci.yml/badge.svg)](https://github.com/Agbadogbe/Chat-App/actions/workflows/ci.yml)

Messagerie en temps réel par salons : création de compte, connexion, salons communs, historique des messages.

- **Interface** : React 18, React Router, Socket.IO client, compilée avec Vite.
- **API et temps réel** : Node.js, Express 5, Socket.IO, MongoDB (Mongoose), JWT, bcrypt.

## Lancer en local

Avec Docker :

```bash
cp server/.env.example server/.env    # renseigner JWT_SECRET : openssl rand -hex 32
docker compose up --build
```

L'interface répond sur http://localhost:8081, l'API sur http://localhost:8080.

Sans Docker, avec Node.js 22.22 ou plus récent et un MongoDB local :

```bash
cd server && npm ci && npm start      # après avoir rempli server/.env
cd client && npm ci && npm start      # dans un second terminal, http://localhost:3000
```

Si l'API n'est pas sur `http://localhost:8080`, indiquer son adresse dans `VITE_API_URL` avant de compiler l'interface.

## Tests

```bash
cd server && npm test
cd client && npm test
```

Les tests de l'API couvrent l'inscription, la connexion, l'accès aux messages, l'envoi dans un salon et la création d'un salon. Ils utilisent un MongoDB en mémoire, téléchargé au premier lancement.

## Sécurité

- Les messages et le temps réel demandent un jeton valide.
- Le nom affiché vient du jeton : personne ne peut écrire au nom d'un autre.
- Le mot de passe est haché avec bcrypt et ne ressort jamais de l'API.
- Le serveur refuse de démarrer sans `JWT_SECRET` d'au moins 32 caractères.
- Les tentatives de connexion et d'inscription sont limitées par adresse.

## Limites

- Les salons sont ouverts à tous les comptes : il n'y a ni salon privé ni message direct.
- Un salon créé mais resté vide disparaît au redémarrage du serveur.
