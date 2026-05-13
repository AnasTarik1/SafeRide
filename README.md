# SafeRide

SafeRide est une application mobile de transport développée avec **React Native** et **Expo**.  
Elle permet à un utilisateur de visualiser sa position sur une carte, choisir une destination, consulter un itinéraire, estimer un prix, afficher les chauffeurs proches et sélectionner un chauffeur pour lancer une course.

## Fonctionnalités principales

- Affichage de la carte avec Google Maps
- Géolocalisation de l’utilisateur
- Recherche et sélection d’une destination
- Calcul d’itinéraire entre la position actuelle et la destination
- Affichage de la distance et de la durée estimée du trajet
- Estimation automatique du prix de la course
- Affichage des chauffeurs proches
- Sélection manuelle d’un chauffeur depuis une liste
- Confirmation de la course
- Suivi du trajet sur la carte
- Interface mobile moderne inspirée des applications de VTC
- Gestion des données avec Firebase

## Technologies utilisées

- React Native
- Expo
- TypeScript
- Google Maps API
- Google Directions API
- Firebase
- Firebase Authentication
- Firebase Firestore
- Expo Location
- React Native Maps

## Structure du projet

```txt
SafeRide/
│
├── assets/
│
├── src/
│   ├── components/
│   ├── screens/
│   ├── services/
│   ├── store/
│   └── utils/
│
├── .env.example
├── .gitignore
├── App.tsx
├── app.json
├── babel.config.js
├── index.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Installation du projet

### 1. Cloner le repository

```bash
git clone https://github.com/AnasTarik1/SafeRide.git
cd SafeRide
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Créer le fichier `.env`

Créer un fichier `.env` à la racine du projet en se basant sur le fichier `.env.example`.

Exemple :

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key

EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

> Important : le fichier `.env` contient des informations sensibles et ne doit jamais être envoyé sur GitHub.

### 4. Lancer l’application

```bash
npx expo start
```

L’application peut ensuite être testée avec :

- Expo Go sur Android ou iOS
- Un émulateur Android
- Un simulateur iOS

## Variables d’environnement

Le projet utilise des variables d’environnement pour protéger les clés API et les informations de configuration.

Le fichier `.env.example` contient uniquement des exemples de variables :

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=

EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

Le vrai fichier `.env` doit rester uniquement sur la machine locale.

## Configuration Google Maps

SafeRide utilise Google Maps pour :

- afficher la carte ;
- afficher la position actuelle de l’utilisateur ;
- calculer les itinéraires ;
- afficher la distance du trajet ;
- estimer la durée du trajet.

Les clés Google Maps doivent être placées dans le fichier `.env` :

```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Dans le code, la clé est appelée avec :

```ts
process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY
```

## Configuration Firebase

Firebase est utilisé pour gérer certaines données de l’application, notamment :

- les utilisateurs ;
- les chauffeurs ;
- les trajets ;
- les informations liées aux courses.

La configuration Firebase doit être placée dans le fichier `.env` :

```env
EXPO_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
EXPO_PUBLIC_FIREBASE_APP_ID=your_firebase_app_id
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

Dans le code, les variables Firebase doivent être appelées avec :

```ts
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};
```

## Sécurité

Pour protéger le projet :

- Le fichier `.env` est ignoré par Git.
- Les clés Google Maps ne sont pas écrites directement dans le code.
- Les informations Firebase sont placées dans des variables d’environnement.
- Le dossier `node_modules` n’est pas envoyé sur GitHub.
- Le dossier `.expo` n’est pas envoyé sur GitHub.
- Le fichier `.env.example` est fourni uniquement comme modèle.
- Les règles Firebase doivent être configurées correctement pour éviter les accès publics non autorisés.

Exemple de règle Firebase minimale pour un projet nécessitant une authentification :

```js
allow read, write: if request.auth != null;
```

## Fichiers ignorés par Git

Le fichier `.gitignore` permet d’éviter l’envoi de fichiers inutiles ou sensibles comme :

```txt
.env
node_modules/
.expo/
dist/
web-build/
android/
ios/
google-services.json
GoogleService-Info.plist
```

## Commandes Git utiles

Pour envoyer le projet sur GitHub :

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/AnasTarik1/SafeRide.git
git push -u origin main
```

Pour envoyer les prochaines modifications :

```bash
git add .
git commit -m "Update project"
git push
```

## Auteur

Projet réalisé par :

**Anas Tarik**

## Statut du projet

Projet en cours de développement.
