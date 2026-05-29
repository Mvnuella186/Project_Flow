import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { authService } from '../services/firebase';
import RegisterForm from '../components/auth/RegisterForm';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [createdUser, setCreatedUser] = useState(null);
  const navigate = useNavigate();

  const handleRegister = async (formData) => {
    setLoading(true);
    setError('');

    try {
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

  const handleReset = () => {
    setSuccess(false);
    setCreatedUser(null);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50">
      <div className="flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          {success ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl p-8 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
                className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
              >
                <svg className="h-12 w-12 text-green-500" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414 0L8 12.586 4.707 9.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l8-8a1 1 0 000-1.414z" clipRule="evenodd" />
                </svg>
              </motion.div>

              <h2 className="text-2xl font-bold text-gray-900 mb-2">Compte créé avec succès !</h2>
              <p className="text-gray-600 mb-6">Vous pouvez maintenant vous connecter.</p>

              <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Informations du compte</h3>
                <div className="space-y-2">
                  <p className="text-sm"><span className="font-medium">Nom :</span> {createdUser?.name}</p>
                  <p className="text-sm"><span className="font-medium">Email :</span> {createdUser?.email}</p>
                  <p className="text-sm"><span className="font-medium">Rôle :</span> {createdUser?.role}</p>
                </div>
              </div>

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
                  onClick={() => navigate('/login')}
                  className="w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium rounded-lg transition-colors"
                >
                  Retour à la connexion
                </motion.button>
              </div>
            </motion.div>
          ) : (
            <>
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Inscription</h2>
                <p className="text-gray-600">Créez un compte et choisissez votre rôle.</p>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm"
                >
                  {error}
                </motion.div>
              )}

              <RegisterForm onSubmit={handleRegister} loading={loading} isAdmin={false} />
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
