import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UserIcon, 
  EnvelopeIcon, 
  LockClosedIcon, 
  ShieldCheckIcon,
  EyeIcon, 
  EyeSlashIcon,
  CheckCircleIcon,
  XCircleIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline';
import { validateRegisterForm, getPasswordStrength, validatePassword } from '../../utils/validators';
import { ROLE_OPTIONS } from '../../config/roles';

function InputField({
  icon: Icon,
  label,
  type = 'text',
  field,
  value,
  error,
  showPasswordToggle = false,
  isPasswordVisible = false,
  togglePasswordVisibility,
  handleChange,
  focusedField,
  setFocusedField,
  isSubmitted,
  ...props
}) {
  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          type={showPasswordToggle ? (isPasswordVisible ? 'text' : 'password') : type}
          value={value}
          onChange={(e) => handleChange(field, e.target.value)}
          onFocus={() => setFocusedField(field)}
          onBlur={() => setFocusedField(null)}
          className={`
            block w-full pl-10 pr-12 py-3 
            border-2 rounded-lg 
            transition-all duration-200
            ${error 
              ? 'border-red-300 focus:border-red-500 focus:ring-red-200' 
              : focusedField === field
                ? 'border-yellow-400 focus:border-yellow-500 focus:ring-yellow-200'
                : 'border-gray-300 focus:border-yellow-400 focus:ring-yellow-100'
            }
            focus:outline-none focus:ring-2
          `}
          {...props}
        />
        {showPasswordToggle && (
          <button
            type="button"
            onClick={togglePasswordVisibility}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {isPasswordVisible ? (
              <EyeSlashIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            ) : (
              <EyeIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        )}
        {isSubmitted && !error && value && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
            <CheckCircleIcon className="h-5 w-5 text-green-500" />
          </div>
        )}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-2 text-sm text-red-600 flex items-center"
          >
            <XCircleIcon className="h-4 w-4 mr-1" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============================================
// COMPOSANT PRINCIPAL DU FORMULAIRE
// ============================================

export default function RegisterForm({ onSubmit, loading, isAdmin = false }) {
  // État du formulaire
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ''
  });
  
  // État des erreurs
  const [errors, setErrors] = useState({});
  
  // État de la visibilité des mots de passe
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // État du focus
  const [focusedField, setFocusedField] = useState(null);
  
  // État de la force du mot de passe
  const [passwordStrength, setPasswordStrength] = useState({ label: '', color: 'gray', width: '0%' });
  
  // État de la soumission
  const [isSubmitted, setIsSubmitted] = useState(false);

  // ============================================
  // GESTIONNAIRES D'ÉVÉNEMENTS
  // ============================================
  
  // Mise à jour des champs du formulaire
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Effacer l'erreur du champ modifié
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
    
    // Calculer la force du mot de passe en temps réel
    if (field === 'password' && value) {
      const validation = validatePassword(value);
      const strength = getPasswordStrength(validation.score || 0);
      setPasswordStrength(strength);
    }
  };
  
  // Gestion de la soumission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    
    // Valider le formulaire
    const validation = validateRegisterForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    // Soumettre le formulaire
    if (onSubmit) {
      await onSubmit(formData);
    }
  };
  
  // ============================================
  // RENDU PRINCIPAL
  // ============================================
  
  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Champ Nom complet */}
      <InputField
        icon={UserIcon}
        label="Nom complet"
        field="fullName"
        value={formData.fullName}
        error={errors.fullName}
        placeholder="Jean Dupont"
        handleChange={handleChange}
        focusedField={focusedField}
        setFocusedField={setFocusedField}
        isSubmitted={isSubmitted}
      />
      
      {/* Champ Email */}
      <InputField
        icon={EnvelopeIcon}
        label="Email professionnel"
        type="email"
        field="email"
        value={formData.email}
        error={errors.email}
        placeholder="jean.dupont@banque.fr"
        handleChange={handleChange}
        focusedField={focusedField}
        setFocusedField={setFocusedField}
        isSubmitted={isSubmitted}
      />
      
      {/* Champ Mot de passe avec indicateur de force */}
      <div className="relative">
        <InputField
          icon={LockClosedIcon}
          label="Mot de passe"
          field="password"
          value={formData.password}
          error={errors.password}
          showPasswordToggle={true}
          isPasswordVisible={showPassword}
          togglePasswordVisibility={() => setShowPassword(!showPassword)}
          placeholder="••••••••"
          handleChange={handleChange}
          focusedField={focusedField}
          setFocusedField={setFocusedField}
          isSubmitted={isSubmitted}
        />
        
        {/* Indicateur de force du mot de passe */}
        {formData.password && !errors.password && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-gray-600">Force du mot de passe:</span>
              <span className={`text-xs font-medium text-${passwordStrength.color}-600`}>
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: passwordStrength.width }}
                transition={{ duration: 0.5 }}
                className={`h-2 rounded-full bg-${passwordStrength.color}-500`}
              />
            </div>
            <div className="mt-2 text-xs text-gray-500">
              <ul className="space-y-1">
                <li className="flex items-center">
                  {formData.password.length >= 8 ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-300 mr-1" />
                  )}
                  Minimum 8 caractères
                </li>
                <li className="flex items-center">
                  {/[A-Z]/.test(formData.password) ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-300 mr-1" />
                  )}
                  Une majuscule
                </li>
                <li className="flex items-center">
                  {/[0-9]/.test(formData.password) ? (
                    <CheckCircleIcon className="h-4 w-4 text-green-500 mr-1" />
                  ) : (
                    <XCircleIcon className="h-4 w-4 text-gray-300 mr-1" />
                  )}
                  Un chiffre
                </li>
              </ul>
            </div>
          </motion.div>
        )}
      </div>
      
      {/* Champ Confirmation du mot de passe */}
      <InputField
        icon={LockClosedIcon}
        label="Confirmer le mot de passe"
        field="confirmPassword"
        value={formData.confirmPassword}
        error={errors.confirmPassword}
        showPasswordToggle={true}
        isPasswordVisible={showConfirmPassword}
        togglePasswordVisibility={() => setShowConfirmPassword(!showConfirmPassword)}
        placeholder="••••••••"
        handleChange={handleChange}
        focusedField={focusedField}
        setFocusedField={setFocusedField}
        isSubmitted={isSubmitted}
      />
      
      {/* Sélection du rôle */}
      <div className="relative">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Rôle de l'utilisateur
        </label>
        <div className="grid grid-cols-1 gap-3">
          {(isAdmin ? ROLE_OPTIONS : ROLE_OPTIONS.filter(role => role.value !== 'admin')).map((role) => (
            <motion.div
              key={role.value}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleChange('role', role.value)}
              className={`
                relative flex items-center p-4 cursor-pointer 
                border-2 rounded-lg transition-all duration-200
                ${formData.role === role.value
                  ? 'border-yellow-400 bg-yellow-50 shadow-md'
                  : 'border-gray-200 hover:border-yellow-200 hover:bg-gray-50'
                }
                ${errors.role ? 'border-red-300' : ''}
              `}
            >
              {/* Radio personnalisé */}
              <div className={`
                w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center
                ${formData.role === role.value
                  ? 'border-yellow-500 bg-yellow-500'
                  : 'border-gray-300'
                }
              `}>
                {formData.role === role.value && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-2 h-2 bg-white rounded-full"
                  />
                )}
              </div>
              
              {/* Icône du rôle */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center mr-4
                ${formData.role === role.value ? 'bg-yellow-500' : 'bg-gray-100'}
              `}>
                <UserGroupIcon className={`
                  h-5 w-5
                  ${formData.role === role.value ? 'text-white' : 'text-gray-500'}
                `} />
              </div>
              
              {/* Informations du rôle */}
              <div className="flex-1">
                <h4 className={`
                  text-sm font-semibold
                  ${formData.role === role.value ? 'text-yellow-800' : 'text-gray-900'}
                `}>
                  {role.label}
                </h4>
                <p className="text-xs text-gray-500 mt-1">
                  {role.description}
                </p>
              </div>
              
              {/* Check mark si sélectionné */}
              {formData.role === role.value && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-4"
                >
                  <CheckCircleIcon className="h-6 w-6 text-yellow-500" />
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
        
        {/* Message d'erreur pour le rôle */}
        <AnimatePresence>
          {errors.role && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-2 text-sm text-red-600 flex items-center"
            >
              <XCircleIcon className="h-4 w-4 mr-1" />
              {errors.role}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      
      {/* Bouton de soumission */}
      <motion.button
        type="submit"
        disabled={loading}
        whileHover={{ scale: loading ? 1 : 1.02 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
        className={`
          w-full flex justify-center items-center 
          py-3 px-4 border border-transparent 
          rounded-lg shadow-sm text-sm font-medium 
          text-white transition-all duration-200
          ${loading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700'
          }
        `}
      >
        {loading ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
            />
            Création en cours...
          </>
        ) : (
          <>
            <ShieldCheckIcon className="h-5 w-5 mr-2" />
            Créer le compte
          </>
        )}
      </motion.button>
    </motion.form>
  );
}