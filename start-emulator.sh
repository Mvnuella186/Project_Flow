#!/bin/bash
# Script pour démarrer Firestore Emulator localement

echo "Installation des outils Firebase CLI..."
npm install -g firebase-tools

echo ""
echo "Initialisation de Firebase Emulator..."
firebase init emulator

echo ""
echo "Démarrage de Firestore Emulator..."
firebase emulators:start --only firestore

echo ""
echo "✓ Firestore Emulator en cours d'exécution sur localhost:8080"
echo "✓ Visitez http://localhost:4000 pour voir le dashboard"
