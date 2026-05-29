// Script de configuration pour créer un utilisateur de test
// Exécutez ce script avec: node setup-test-user.js

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { getFirestore, setDoc, doc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDN0mwd1gvR8AFWLj4ozt14aW-QgdAyd0M",
  authDomain: "banking-project-manager.firebaseapp.com",
  projectId: "banking-project-manager",
  storageBucket: "banking-project-manager.firebasestorage.app",
  messagingSenderId: "285895148220",
  appId: "1:285895148220:web:ee68570183d31a8a0f86b9",
  measurementId: "G-NRKM3804ZK"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

async function createTestUser() {
  try {
    console.log('Création d\'un utilisateur de test...');
    
    // Données de test
    const testEmail = 'admin@banque.fr';
    const testPassword = 'Admin@123456';
    
    // Créer l'utilisateur
    const userCredential = await createUserWithEmailAndPassword(auth, testEmail, testPassword);
    const uid = userCredential.user.uid;
    
    console.log(`✓ Utilisateur créé: ${testEmail}`);
    console.log(`✓ UID: ${uid}`);
    
    // Ajouter les données utilisateur dans Firestore
    const userDoc = {
      uid: uid,
      fullName: 'Admin Test',
      email: testEmail,
      role: 'admin',
      createdAt: new Date().toISOString(),
      createdBy: 'system',
      isActive: true,
      lastLogin: null,
      department: 'Administration',
      phoneNumber: '+33123456789'
    };
    
    await setDoc(doc(db, "users", uid), userDoc);
    console.log('✓ Profil utilisateur créé dans Firestore');
    
    console.log('\n✓ Utilisateur de test créé avec succès!');
    console.log(`\nIdentifiants de connexion:`);
    console.log(`Email: ${testEmail}`);
    console.log(`Mot de passe: ${testPassword}`);
    console.log(`Rôle: Admin`);
    
    process.exit(0);
  } catch (error) {
    console.error('✗ Erreur:', error.message);
    if (error.code === 'auth/email-already-in-use') {
      console.log('\nℹ L\'utilisateur existe déjà. Vous pouvez vous connecter avec:');
      console.log(`Email: admin@banque.fr`);
      console.log(`Mot de passe: Admin@123456`);
    }
    process.exit(1);
  }
}

createTestUser();
