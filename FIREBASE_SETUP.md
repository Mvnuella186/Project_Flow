# 🔧 Diagnostic - Problème de Connexion Firebase

## ✓ Problème Identifié

**L'API Firestore n'est pas activée dans le projet Firebase**

## 📋 Symptômes
- Les utilisateurs reçoivent l'erreur "Identifiants incorrects"
- L'authentification fonctionne mais Firestore est inaccessible
- Erreur Firestore: `PERMISSION_DENIED: Cloud Firestore API has not been used in project`

## ✓ Ce qui a été fait
- ✅ Script de création d'utilisateur exécuté
- ✅ Compte de test créé avec succès: `admin@banque.fr` (UID: xaHEZbKFI5gbxZWqCRO4ecsO1Vy1)
- ✅ Mot de passe: `Admin@123456`
- ⚠️ **Firestore API doit être activée**

## 🔧 Solution

### Étape 1: Aller à Firebase Console
https://console.firebase.google.com

### Étape 2: Sélectionner le projet
- Sélectionnez: `banking-project-manager`

### Étape 3: Activer Firestore
1. Cliquez sur **Firestore Database** dans le menu de gauche (sous "Build")
2. Cliquez sur **Créer une base de données**
3. Choisissez:
   - **Localisation**: Europe (ou votre région)
   - **Mode de sécurité**: **Mode test** (pour le développement)
4. Cliquez sur **Créer**

### Étape 4: Configurer les règles de sécurité
1. Allez dans l'onglet **Règles** dans Firestore
2. Remplacez le contenu par:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permettre aux utilisateurs authentifiés de lire/écrire leurs propres données
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    // Permettre aux admins de lire tous les utilisateurs
    match /users/{document=**} {
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow write: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Permettre la lecture des projets
    match /projects/{document=**} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

3. Cliquez sur **Publier**

### Étape 5: Attendre la synchronisation
- Attendez 2-3 minutes que les modifications se propagent

### Étape 6: Tester la connexion
1. Accédez à http://localhost:5174/login
2. Connectez-vous avec:
   - **Email**: `admin@banque.fr`
   - **Mot de passe**: `Admin@123456`

## 📝 Notes
- Une fois Firestore activé, tous les utilisateurs créés via le formulaire d'inscription admin fonctionneront
- Le compte test `admin@banque.fr` aura accès complet au système

## 🚀 Après activation
Pour relancer le serveur et vérifier:
```bash
npm run dev
```

---

**Créé:** 2026-05-26  
**Projet:** banking-project-manager
