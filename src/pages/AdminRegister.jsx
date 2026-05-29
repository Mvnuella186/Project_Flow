import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authService } from '../services/firebase';
import RegisterForm from '../components/auth/RegisterForm';
import { 
  ShieldCheckIcon, 
  ArrowLeftIcon,
  UserPlusIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

// ============================================
// PAGE D'INSCRIPTION ADMINISTRATEUR
// ============================================

export default function AdminRegister() {
  // États
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [createdUser, setCreatedUser] = useState(null);
  
  const navigate = useNavigate();

  // ============================================
  // GESTION DE LA SOUMISSION
  // ============================================
  
  const handleRegister = async (formData) => {
    setLoading(true);
    setError('');
    
    try {
      // Appel au service d'authentification pour créer l'utilisateur
      const result = await authService.registerWithRole({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      if (result.success) {
        setCreatedUser({
          name: formData.fullName,
          email: formData.email,
          role: formData.role
        });
        setSuccess(true);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError("Une erreur inattendue s'est produite");
      console.error('Erreur d\'inscription:', err);
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // RÉINITIALISER LE FORMULAIRE
  // ============================================
  
  const handleReset = () => {
    setSuccess(false);
    setCreatedUser(null);
    setError('');
  };

  // ============================================
  // RENDU PRINCIPAL
  // ============================================
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50">
      {/* Header avec navigation */}
      <nav className="bg-white shadow-sm border-b border-yellow-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            {/* Logo et titre */}
            <div className="flex items-center">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="flex-shrink-0"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-lg flex items-center justify-center shadow-lg">
                  <ShieldCheckIcon className="h-6 w-6 text-white" />
                </div>
              </motion.div>
              <div className="ml-3">
                <h1 className="text-xl font-bold text-gray-900">BankProject</h1>
                <p className="text-xs text-gray-500">Administration</p>
              </div>
            </div>
            
            {/* Bouton retour */}
            <div className="flex items-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/dashboard')}
                className="flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Retour
              </motion.button>
            </div>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {/* Affichage du succès */}
          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
              >
                <CheckCircleIcon className="h-12 w-12 text-green-500" />
              </motion.div>
              
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Compte créé avec succès !
              </h2>
              <p className="text-gray-600 mb-6">
                L'utilisateur peut maintenant se connecter
              </p>
              
              {/* Informations du compte créé */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-medium text-gray-700 mb-3">
                  Informations du compte
                </h3>
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">Nom :</span> {createdUser?.name}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Email :</span> {createdUser?.email}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Rôle :</span> {createdUser?.role}
                  </p>
                </div>
              </div>
              
              {/* Boutons d'action */}
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleReset}
                  className="w-full py-2 px-4 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded-lg transition-colors"
                >
                  Créer un autre compte
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg transition-colors"
                >
                  Retour au tableau de bord
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <>
              {/* En-tête du formulaire */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4"
                >
                  <UserPlusIcon className="h-8 w-8 text-yellow-600" />
                </motion.div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Inscription Administrateur
                </h2>
                <p className="text-gray-600">
                  Créer un nouveau compte avec un rôle spécifique
                </p>
              </div>

              {/* Messages d'erreur */}
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm"
                >
                  {error}
                </motion.div>
              )}

              {/* Formulaire d'inscription */}
              <RegisterForm 
                onSubmit={handleRegister} 
                loading={loading}
                isAdmin={true}
              />
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}