# Configuration Firestore Emulator
# Ce fichier contient la configuration pour utiliser Firestore Emulator localement

## Instructions:

### 1. Installer Firebase CLI (une fois)
```
npm install -g firebase-tools
```

### 2. Initialiser Firebase Emulator (une fois)
```
firebase login
firebase init emulator
```

### 3. Démarrer l'Emulator dans un terminal séparé
```
firebase emulators:start --only firestore
```

### 4. Modifier src/services/firebase.js pour utiliser l'Emulator (optionnel)
```javascript
// Ajouter après initializeApp:
if (location.hostname === 'localhost') {
  connectFirestoreEmulator(db, 'localhost', 8080);
}
```

### 5. Relancer l'application
```
npm run dev
```

---

**Notes:**
- L'Emulator Firestore simule completement Firestore localement
- Aucune connexion à Firebase n'est nécessaire pendant le développement
- Les données sont stockées localement et réinitialisées à chaque redémarrage
- Pour utiliser Firebase réel, commentez les lignes d'Emulator
