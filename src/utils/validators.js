// ============================================
// VALIDATEURS DE FORMULAIRES
// ============================================

/**
 * Valide un email professionnel
 * @param {string} email - L'email à valider
 * @returns {Object} Résultat de la validation
 */
export const validateEmail = (email) => {
  if (!email) {
    return { isValid: false, error: "L'email est requis" };
  }
  
  // Regex pour validation email standard
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: "Format d'email invalide" };
  }
  
  // Vérification domaine professionnel (optionnel)
  const allowedDomains = ['banque.fr', 'gmail.com', 'outlook.com'];
  const domain = email.split('@')[1];
  
  // Décommentez pour restreindre aux domaines bancaires uniquement
  // if (!allowedDomains.includes(domain)) {
  //   return { isValid: false, error: "Seuls les emails professionnels sont acceptés" };
  // }
  
  return { isValid: true };
};

/**
 * Valide un mot de passe fort
 * @param {string} password - Le mot de passe à valider
 * @returns {Object} Résultat de la validation avec score
 */
export const validatePassword = (password) => {
  if (!password) {
    return { 
      isValid: false, 
      error: "Le mot de passe est requis",
      score: 0 
    };
  }
  
  if (password.length < 8) {
    return { 
      isValid: false, 
      error: "Le mot de passe doit contenir au moins 8 caractères",
      score: 0 
    };
  }
  
  // Calcul du score de force du mot de passe
  let score = 0;
  
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  
  // Le mot de passe doit avoir au moins un score de 3
  if (score < 3) {
    return { 
      isValid: false, 
      error: "Le mot de passe doit contenir majuscules, minuscules, chiffres et caractères spéciaux",
      score 
    };
  }
  
  return { isValid: true, score };
};

/**
 * Obtient le texte de force du mot de passe
 * @param {number} score - Score de force (0-5)
 * @returns {Object} Label et couleur
 */
export const getPasswordStrength = (score) => {
  if (score <= 1) return { label: 'Très faible', color: 'red', width: '20%' };
  if (score === 2) return { label: 'Faible', color: 'orange', width: '40%' };
  if (score === 3) return { label: 'Moyen', color: 'yellow', width: '60%' };
  if (score === 4) return { label: 'Fort', color: 'blue', width: '80%' };
  return { label: 'Très fort', color: 'green', width: '100%' };
};

/**
 * Valide un nom complet
 * @param {string} name - Le nom à valider
 * @returns {Object} Résultat de la validation
 */
export const validateFullName = (name) => {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: "Le nom complet est requis" };
  }
  
  if (name.trim().length < 3) {
    return { isValid: false, error: "Le nom doit contenir au moins 3 caractères" };
  }
  
  return { isValid: true };
};

/**
 * Valide tout le formulaire d'inscription
 * @param {Object} formData - Les données du formulaire
 * @returns {Object} Résultat de la validation avec toutes les erreurs
 */
export const validateRegisterForm = (formData) => {
  const errors = {};
  
  // Validation du nom
  const nameValidation = validateFullName(formData.fullName);
  if (!nameValidation.isValid) {
    errors.fullName = nameValidation.error;
  }
  
  // Validation de l'email
  const emailValidation = validateEmail(formData.email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error;
  }
  
  // Validation du mot de passe
  const passwordValidation = validatePassword(formData.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error;
  }
  
  // Validation de la confirmation du mot de passe
  if (!formData.confirmPassword) {
    errors.confirmPassword = "La confirmation du mot de passe est requise";
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = "Les mots de passe ne correspondent pas";
  }
  
  // Validation du rôle
  if (!formData.role) {
    errors.role = "Le rôle est requis";
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};