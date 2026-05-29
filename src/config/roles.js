// ============================================
// DÉFINITION DES RÔLES ET PERMISSIONS
// ============================================

// Hiérarchie des rôles (du plus bas au plus élevé)
export const ROLES = {
  EMPLOYEE: {
    id: 'employee',
    label: 'Employé',
    icon: '👤',
    color: 'blue',
    description: 'Accès aux projets assignés',
    permissions: [
      'view_assigned_tasks',
      'update_task_status',
      'view_project_details'
    ]
  },
  PROJECT_MANAGER: {
    id: 'project_manager',
    label: 'Chef de projet',
    icon: '👔',
    color: 'purple',
    description: 'Gestion complète des projets',
    permissions: [
      'create_projects',
      'edit_projects',
      'delete_projects',
      'assign_tasks',
      'manage_team',
      'view_all_tasks'
    ]
  },
  ADMIN: {
    id: 'admin',
    label: 'Administrateur',
    icon: '⚙️',
    color: 'red',
    description: 'Contrôle total du système',
    permissions: [
      'manage_users',
      'create_accounts',
      'delete_accounts',
      'view_all_projects',
      'system_configuration',
      'view_audit_logs'
    ]
  }
};

// Liste des rôles pour les formulaires
export const ROLE_OPTIONS = [
  { value: 'employee', label: 'Employé', description: 'Accès de base aux projets' },
  { value: 'project_manager', label: 'Chef de projet', description: 'Gestion des projets et équipes' },
  { value: 'admin', label: 'Administrateur', description: 'Contrôle total du système' }
];

// Vérifier si un utilisateur a un rôle spécifique
export const hasRole = (user, role) => {
  return user?.role === role;
};

// Vérifier si un utilisateur a une permission spécifique
export const hasPermission = (user, permission) => {
  if (!user || !user.role) return false;
  const roleConfig = Object.values(ROLES).find(r => r.id === user.role);
  return roleConfig?.permissions?.includes(permission) || false;
};

// Obtenir la hiérarchie des rôles
export const getRoleHierarchy = () => {
  return {
    'employee': 1,
    'project_manager': 2,
    'admin': 3
  };
};

// Vérifier si un rôle peut gérer un autre rôle
export const canManageRole = (managerRole, targetRole) => {
  const hierarchy = getRoleHierarchy();
  return hierarchy[managerRole] > hierarchy[targetRole];
};