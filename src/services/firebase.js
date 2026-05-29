import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';

// ============================================
// CONFIGURATION FIREBASE
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyDN0mwd1gvR8AFWLj4ozt14aW-QgdAyd0M",
  authDomain: "banking-project-manager.firebaseapp.com",
  projectId: "banking-project-manager",
  storageBucket: "banking-project-manager.firebasestorage.app",
  messagingSenderId: "285895148220",
  appId: "1:285895148220:web:ee68570183d31a8a0f86b9",
  measurementId: "G-NRKM3804ZK"
};

// ============================================
// INITIALISATION
// ============================================
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// ============================================
// SERVICES D'AUTHENTIFICATION
// ============================================
export const authService = {
  // Connexion utilisateur
  login: async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Mettre à jour la date de dernière connexion
      try {
        await updateDoc(doc(db, "users", userCredential.user.uid), {
          lastLogin: new Date().toISOString()
        });
      } catch (updateError) {
        // Si le document n'existe pas, le créer automatiquement
        if (updateError.code === 'not-found') {
          try {
            const userDoc = {
              uid: userCredential.user.uid,
              email: userCredential.user.email,
              fullName: userCredential.user.displayName || email.split('@')[0],
              nom: userCredential.user.displayName || email.split('@')[0],
              role: 'employee', // Rôle par défaut
              createdAt: new Date().toISOString(),
              dateCreation: new Date().toISOString(),
              isActive: true,
              statut: 'actif',
              lastLogin: new Date().toISOString(),
              department: 'Général',
              phoneNumber: '',
              photoProfil: `https://api.dicebear.com/7.x/initials/svg?seed=${email.split('@')[0]}`
            };
            await setDoc(doc(db, "users", userCredential.user.uid), userDoc);
            console.log("Document utilisateur créé automatiquement");
          } catch (createError) {
            console.warn("Impossible de créer le document utilisateur:", createError);
          }
        } else {
          console.warn("Impossible de mettre à jour lastLogin:", updateError);
        }
      }
      
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Inscription simple (gardée pour compatibilité)
  register: async (email, password) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Inscription avec rôle (NOUVEAU - Pour la page admin)
  registerWithRole: async (userData) => {
    try {
      // Étape 1: Créer l'utilisateur dans Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        userData.email,
        userData.password
      );

      // Étape 2: Sauvegarder les informations utilisateur dans Firestore
      const userDoc = {
        uid: userCredential.user.uid,
        fullName: userData.fullName || '',
        nom: userData.fullName || '', // Clé en français
        email: userData.email,
        role: userData.role || 'employee', // employee, project_manager, admin
        createdAt: new Date().toISOString(),
        dateCreation: new Date().toISOString(), // Clé en français
        createdBy: auth.currentUser?.uid || 'system',
        isActive: true,
        statut: 'actif', // Clé en français ('actif' / 'inactif')
        lastLogin: null,
        department: userData.department || 'Général',
        phoneNumber: userData.phoneNumber || '',
        photoProfil: userData.photoProfil || `https://api.dicebear.com/7.x/initials/svg?seed=${userData.fullName || 'User'}`
      };

      await setDoc(doc(db, "users", userCredential.user.uid), userDoc);

      return {
        success: true,
        user: userCredential.user,
        userData: userDoc,
        message: 'Compte créé avec succès'
      };
    } catch (error) {
      // Gestion des erreurs Firebase
      let errorMessage = "Erreur lors de la création du compte";

      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = "Cet email est déjà utilisé par un autre compte";
          break;
        case 'auth/invalid-email':
          errorMessage = "Le format de l'email est invalide";
          break;
        case 'auth/operation-not-allowed':
          errorMessage = "L'authentification par email/mot de passe n'est pas activée";
          break;
        case 'auth/weak-password':
          errorMessage = "Le mot de passe doit contenir au moins 6 caractères";
          break;
        default:
          errorMessage = error.message;
      }

      return { success: false, error: errorMessage };
    }
  },

  // Déconnexion
  logout: async () => {
    try {
      await signOut(auth);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Observer les changements d'état d'authentification
  onAuthStateChange: (callback) => {
    return onAuthStateChanged(auth, callback);
  }
};

// ============================================
// SERVICE DE GESTION DES UTILISATEURS (NOUVEAU)
// ============================================
export const userService = {
  // Créer un utilisateur sans déconnecter l'admin actuel (via une instance secondaire en mémoire)
  adminCreateUser: async (userData) => {
    const secondaryApp = initializeApp(firebaseConfig, "secondary");
    const secondaryAuth = getAuth(secondaryApp);
    
    try {
      const userCredential = await createUserWithEmailAndPassword(
        secondaryAuth,
        userData.email,
        userData.password
      );
      const newUid = userCredential.user.uid;
      
      await signOut(secondaryAuth);
      
      const userDoc = {
        uid: newUid,
        fullName: userData.fullName || '',
        nom: userData.fullName || '',
        email: userData.email,
        role: userData.role || 'employee',
        createdAt: new Date().toISOString(),
        dateCreation: new Date().toISOString(),
        createdBy: auth.currentUser?.uid || 'admin',
        isActive: true,
        statut: 'actif',
        lastLogin: null,
        department: userData.department || 'Général',
        phoneNumber: userData.phoneNumber || '',
        photoProfil: userData.photoProfil || `https://api.dicebear.com/7.x/initials/svg?seed=${userData.fullName || 'User'}`
      };

      await setDoc(doc(db, "users", newUid), userDoc);
      return { success: true, user: userDoc };
    } catch (error) {
      console.error("Erreur de création de compte par l'admin:", error);
      let errorMessage = error.message;
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = "Cet email est déjà utilisé par un autre compte";
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = "Format de l'email invalide";
      } else if (error.code === 'auth/weak-password') {
        errorMessage = "Le mot de passe doit contenir au moins 6 caractères";
      }
      return { success: false, error: errorMessage };
    } finally {
      await secondaryApp.delete();
    }
  },
  // Récupérer un utilisateur par son UID
  getUserById: async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      if (userDoc.exists()) {
        return { success: true, user: { id: userDoc.id, ...userDoc.data() } };
      }
      return { success: false, error: "Utilisateur non trouvé" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupérer tous les utilisateurs (pour l'admin)
  getAllUsers: async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, users };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupérer les utilisateurs par rôle
  getUsersByRole: async (role) => {
    try {
      const q = query(collection(db, "users"), where("role", "==", role));
      const querySnapshot = await getDocs(q);
      const users = [];
      querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, users };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Mettre à jour le rôle d'un utilisateur
  updateUserRole: async (uid, newRole) => {
    try {
      await updateDoc(doc(db, "users", uid), {
        role: newRole,
        updatedAt: new Date().toISOString(),
        updatedBy: auth.currentUser?.uid
      });
      return { success: true, message: "Rôle mis à jour avec succès" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Mettre à jour les informations d'un utilisateur
  updateUser: async (uid, userData) => {
    try {
      const updates = { ...userData };
      if (userData.fullName !== undefined) {
        updates.nom = userData.fullName;
      } else if (userData.nom !== undefined) {
        updates.fullName = userData.nom;
      }
      if (userData.isActive !== undefined) {
        updates.statut = userData.isActive ? 'actif' : 'inactif';
      } else if (userData.statut !== undefined) {
        updates.isActive = userData.statut === 'actif';
      }

      await updateDoc(doc(db, "users", uid), {
        ...updates,
        updatedAt: new Date().toISOString()
      });
      return { success: true, message: "Utilisateur mis à jour" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Désactiver/Activer un utilisateur
  toggleUserStatus: async (uid, isActive) => {
    try {
      await updateDoc(doc(db, "users", uid), {
        isActive: isActive,
        statut: isActive ? 'actif' : 'inactif',
        updatedAt: new Date().toISOString(),
        ...(isActive ? {} : { deactivatedAt: new Date().toISOString() })
      });
      return { 
        success: true, 
        message: isActive ? "Utilisateur activé" : "Utilisateur désactivé" 
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Supprimer un utilisateur de Firestore (ne supprime pas de Firebase Auth)
  deleteUserFromFirestore: async (uid) => {
    try {
      await deleteDoc(doc(db, "users", uid));
      return { success: true, message: "Utilisateur supprimé de la base de données" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Vérifier si un utilisateur existe
  userExists: async (uid) => {
    try {
      const userDoc = await getDoc(doc(db, "users", uid));
      return { success: true, exists: userDoc.exists() };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Obtenir le nombre d'utilisateurs par rôle
  getUserStats: async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const stats = {
        total: 0,
        employees: 0,
        projectManagers: 0,
        admins: 0,
        active: 0,
        inactive: 0
      };
      
      querySnapshot.forEach((doc) => {
        const user = doc.data();
        stats.total++;
        
        if (user.isActive) {
          stats.active++;
        } else {
          stats.inactive++;
        }
        
        switch (user.role) {
          case 'employee':
            stats.employees++;
            break;
          case 'project_manager':
            stats.projectManagers++;
            break;
          case 'admin':
            stats.admins++;
            break;
        }
      });
      
      return { success: true, stats };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

// ============================================
// SERVICES CRUD POUR LES PROJETS
// ============================================
export const projectService = {
  // Récupérer tous les projets
  getAll: async () => {
    const querySnapshot = await getDocs(collection(db, "projects"));
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
  },

  // Récupérer les projets par statut
  getByStatus: async (status) => {
    const q = query(collection(db, "projects"), where("status", "==", status));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
  },

  // Récupérer les projets d'un manager
  getByManager: async (managerUid) => {
    const q = query(collection(db, "projects"), where("managerUid", "==", managerUid));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
  },

  // Créer un projet
  create: async (projectData) => {
    const docRef = await addDoc(collection(db, "projects"), {
      ...projectData,
      createdAt: new Date().toISOString(),
      status: 'En cours',
      progress: 0
    });
    return docRef.id;
  },

  // Mettre à jour un projet
  update: async (id, data) => {
    const projectRef = doc(db, "projects", id);
    await updateDoc(projectRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  },

  // Supprimer un projet
  delete: async (id) => {
    await deleteDoc(doc(db, "projects", id));
  },

  // Mettre à jour la progression d'un projet
  updateProgress: async (id, progress) => {
    const projectRef = doc(db, "projects", id);
    await updateDoc(projectRef, {
      progress: progress,
      updatedAt: new Date().toISOString()
    });
  }
};

// ============================================
// SERVICES POUR LES TÂCHES
// ============================================
export const taskService = {
  // Récupérer les tâches d'un projet
  getByProject: async (projectId) => {
    const q = query(collection(db, "tasks"), where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
  },

  // Récupérer les tâches assignées à un utilisateur
  getByUser: async (userId) => {
    const q = query(collection(db, "tasks"), where("assignedTo", "==", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    }));
  },

  // Créer une tâche
  create: async (taskData) => {
    const docRef = await addDoc(collection(db, "tasks"), {
      ...taskData,
      createdAt: new Date().toISOString(),
      status: 'À faire'
    });
    return docRef.id;
  },

  // Mettre à jour une tâche
  update: async (id, data) => {
    const taskRef = doc(db, "tasks", id);
    await updateDoc(taskRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  },

  // Supprimer une tâche
  delete: async (id) => {
    await deleteDoc(doc(db, "tasks", id));
  },

  // Changer le statut d'une tâche
  updateStatus: async (id, status) => {
    const taskRef = doc(db, "tasks", id);
    await updateDoc(taskRef, {
      status: status,
      updatedAt: new Date().toISOString(),
      ...(status === 'Terminé' ? { completedAt: new Date().toISOString() } : {})
    });
  }
};

// ============================================
// SERVICE DE NOTIFICATIONS (OPTIONNEL)
// ============================================
export const notificationService = {
  // Créer une notification
  create: async (notificationData) => {
    try {
      const docRef = await addDoc(collection(db, "notifications"), {
        ...notificationData,
        createdAt: new Date().toISOString(),
        read: false
      });
      return { success: true, id: docRef.id };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Récupérer les notifications d'un utilisateur
  getByUser: async (userId) => {
    try {
      const q = query(
        collection(db, "notifications"), 
        where("userId", "==", userId),
        where("read", "==", false)
      );
      const querySnapshot = await getDocs(q);
      const notifications = [];
      querySnapshot.forEach((doc) => {
        notifications.push({ id: doc.id, ...doc.data() });
      });
      return { success: true, notifications };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Marquer une notification comme lue
  markAsRead: async (id) => {
    try {
      await updateDoc(doc(db, "notifications", id), {
        read: true,
        readAt: new Date().toISOString()
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};