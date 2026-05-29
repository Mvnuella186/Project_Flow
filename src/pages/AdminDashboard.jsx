import { useState, useEffect } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { userService, projectService, db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Badge, Spinner, Alert 
} from 'react-bootstrap';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend 
} from 'recharts';
import { 
  UserPlusIcon, PencilIcon, TrashIcon, ShieldCheckIcon,
  UsersIcon, FolderIcon, CurrencyEuroIcon, CheckCircleIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

const COLORS = ['#eab308', '#3b82f6', '#10b981', '#ef4444'];

export default function AdminDashboard() {
  const { userData } = useAuth();
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalProjects: 0,
    totalBudget: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // États pour la création de compte
  const [newUser, setNewUser] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'employee',
    department: 'Général',
    phoneNumber: ''
  });
  const [createLoading, setCreateLoading] = useState(false);

  // États pour l'édition de compte
  const [editingUser, setEditingUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const usersRes = await userService.getAllUsers();
      const projRes = await projectService.getAll();
      
      const loadedUsers = usersRes.success ? usersRes.users : [];
      setUsers(loadedUsers);
      setProjects(projRes);

      const totalBudget = projRes.reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0);

      setStats({
        totalUsers: loadedUsers.length,
        activeUsers: loadedUsers.filter(u => u.isActive || u.statut === 'actif').length,
        totalProjects: projRes.length,
        totalBudget
      });
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await userService.adminCreateUser({
        fullName: newUser.fullName,
        email: newUser.email,
        password: newUser.password,
        role: newUser.role,
        department: newUser.department,
        phoneNumber: newUser.phoneNumber
      });

      if (res.success) {
        setSuccess(`Le compte de ${newUser.fullName} a été créé avec succès.`);
        setNewUser({
          fullName: '',
          email: '',
          password: '',
          role: 'employee',
          department: 'Général',
          phoneNumber: ''
        });
        loadData();
      } else {
        setError(res.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleEditClick = (user) => {
    setEditingUser({ ...user });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setError('');
    
    try {
      const res = await userService.updateUser(editingUser.uid, {
        fullName: editingUser.fullName,
        role: editingUser.role,
        department: editingUser.department,
        phoneNumber: editingUser.phoneNumber,
        isActive: editingUser.isActive
      });

      if (res.success) {
        setSuccess('Utilisateur mis à jour avec succès.');
        setIsEditModalOpen(false);
        setEditingUser(null);
        loadData();
      } else {
        setError(res.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setEditLoading(false);
    }
  };

  const handleToggleStatus = async (uid, currentStatus) => {
    if (window.confirm("Voulez-vous modifier le statut de cet utilisateur ?")) {
      const newStatus = !currentStatus;
      const res = await userService.toggleUserStatus(uid, newStatus);
      if (res.success) {
        setSuccess(res.message);
        loadData();
      } else {
        setError(res.error);
      }
    }
  };

  const handleDeleteUser = async (uid) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur de la base de données ? (Attention, cette action ne supprime pas son authentification Firebase Auth).")) {
      const res = await userService.deleteUserFromFirestore(uid);
      if (res.success) {
        setSuccess(res.message);
        loadData();
      } else {
        setError(res.error);
      }
    }
  };

  // Graphique de distribution des rôles
  const roleDistribution = [
    { name: 'Employés', value: users.filter(u => u.role === 'employee').length },
    { name: 'Chefs de Projet', value: users.filter(u => u.role === 'project_manager').length },
    { name: 'Administrateurs', value: users.filter(u => u.role === 'admin').length }
  ].filter(d => d.value > 0);

  if (loading) {
    return (
      <MainLayout>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <Spinner animation="border" variant="warning" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Container fluid className="px-4 py-3">
        {/* Header */}
        <div className="mb-4">
          <h1 className="h2 fw-bold text-gray-900">Console d'Administration</h1>
          <p className="text-muted">Gérer les accès, les rôles et visualiser l'activité globale de la banque.</p>
        </div>

        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

        {/* Stats */}
        <Row className="g-4 mb-4">
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white hover-card">
              <Card.Body className="d-flex justify-content-between align-items-center py-4">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Collaborateurs</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{stats.totalUsers}</h3>
                </div>
                <div className="bg-yellow-50 text-yellow-600 p-3 rounded-xl">
                  <UsersIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white hover-card">
              <Card.Body className="d-flex justify-content-between align-items-center py-4">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Comptes Actifs</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{stats.activeUsers}</h3>
                </div>
                <div className="bg-green-50 text-green-600 p-3 rounded-xl">
                  <CheckCircleIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white hover-card">
              <Card.Body className="d-flex justify-content-between align-items-center py-4">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Projets Bancaires</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{stats.totalProjects}</h3>
                </div>
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <FolderIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white hover-card">
              <Card.Body className="d-flex justify-content-between align-items-center py-4">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Budget Global</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(stats.totalBudget)}
                  </h3>
                </div>
                <div className="bg-purple-50 text-purple-600 p-3 rounded-xl">
                  <CurrencyEuroIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="g-4 mb-5">
          {/* Formulaire de création de compte */}
          <Col lg={7}>
            <Card className="border-0 shadow-sm bg-white h-100">
              <Card.Header className="bg-white border-0 py-3 d-flex align-items-center">
                <UserPlusIcon className="h-5 w-5 text-yellow-500 mr-2" />
                <h5 className="fw-bold mb-0 text-gray-950">Créer un nouveau compte</h5>
              </Card.Header>
              <Card.Body>
                <Form onSubmit={handleCreateUser}>
                  <Row className="mb-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Nom complet *</Form.Label>
                        <Form.Control 
                          type="text" 
                          required
                          placeholder="Marie Dupont"
                          value={newUser.fullName}
                          onChange={e => setNewUser({ ...newUser, fullName: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Email professionnel *</Form.Label>
                        <Form.Control 
                          type="email" 
                          required
                          placeholder="marie.dupont@banque.fr"
                          value={newUser.email}
                          onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Mot de passe temporaire *</Form.Label>
                        <Form.Control 
                          type="password" 
                          required
                          placeholder="••••••••"
                          value={newUser.password}
                          onChange={e => setNewUser({ ...newUser, password: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Rôle *</Form.Label>
                        <Form.Select
                          value={newUser.role}
                          onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                        >
                          <option value="employee">Employé (Employee)</option>
                          <option value="project_manager">Chef de Projet (Project Manager)</option>
                          <option value="admin">Administrateur (Admin)</option>
                        </Form.Select>
                      </Form.Group>
                    </Col>
                  </Row>

                  <Row className="mb-3">
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Département</Form.Label>
                        <Form.Control 
                          type="text" 
                          placeholder="ex. Crédits, Audit, Front Office"
                          value={newUser.department}
                          onChange={e => setNewUser({ ...newUser, department: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group>
                        <Form.Label className="small font-medium text-gray-700">Téléphone</Form.Label>
                        <Form.Control 
                          type="text" 
                          placeholder="ex. +33 6 12 34 56 78"
                          value={newUser.phoneNumber}
                          onChange={e => setNewUser({ ...newUser, phoneNumber: e.target.value })}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <div className="d-flex justify-content-end mt-4">
                    <Button 
                      type="submit" 
                      variant="warning"
                      disabled={createLoading}
                      className="px-4 py-2 text-white bg-yellow-500 hover:bg-yellow-600 border-0 fw-semibold rounded-lg"
                    >
                      {createLoading ? 'Création...' : 'Créer le compte'}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>

          {/* Graphique de distribution */}
          <Col lg={5}>
            <Card className="border-0 shadow-sm bg-white h-100">
              <Card.Header className="bg-white border-0 py-3">
                <h5 className="fw-bold mb-0 text-gray-950">Répartition des effectifs</h5>
              </Card.Header>
              <Card.Body className="d-flex flex-column justify-content-center">
                {roleDistribution.length > 0 ? (
                  <div style={{ width: '100%', height: 220 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={roleDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {roleDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted">Aucune donnée disponible</div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Table des utilisateurs */}
        <Card className="border-0 shadow-sm bg-white">
          <Card.Header className="bg-white border-0 py-3">
            <h5 className="fw-bold mb-0 text-gray-950">Liste des Utilisateurs</h5>
          </Card.Header>
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0 align-middle">
              <thead className="bg-gray-50 border-bottom">
                <tr>
                  <th className="px-4 py-3 text-muted text-uppercase tracking-wider small">Collaborateur</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Email</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Département</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Rôle</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Statut</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Date de Création</th>
                  <th className="px-4 py-3 text-end text-muted text-uppercase tracking-wider small">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => {
                  const isActiveUser = user.isActive !== undefined ? user.isActive : (user.statut === 'actif');
                  return (
                    <tr key={user.uid}>
                      <td className="px-4 py-3">
                        <div className="d-flex align-items-center">
                          <img 
                            src={user.photoProfil || `https://api.dicebear.com/7.x/initials/svg?seed=${user.fullName || 'User'}`} 
                            alt={user.fullName} 
                            className="rounded-circle mr-3 border" 
                            style={{ width: 36, height: 36, objectFit: 'cover' }}
                          />
                          <div>
                            <div className="fw-semibold text-gray-900">{user.fullName || user.nom}</div>
                            <div className="small text-muted">{user.phoneNumber || 'Pas de numéro'}</div>
                          </div>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.department || 'Général'}</td>
                      <td>
                        <Badge 
                          bg={
                            user.role === 'admin' ? 'danger' :
                            user.role === 'project_manager' ? 'purple' : 'info'
                          }
                          className="font-medium text-capitalize"
                          style={{
                            backgroundColor: user.role === 'project_manager' ? '#a855f7' : undefined
                          }}
                        >
                          {user.role === 'admin' ? 'Administrateur' :
                           user.role === 'project_manager' ? 'Chef de Projet' : 'Employé'}
                        </Badge>
                      </td>
                      <td>
                        <Badge 
                          pill 
                          bg={isActiveUser ? 'success' : 'secondary'}
                          className="font-semibold"
                        >
                          {isActiveUser ? 'Actif' : 'Inactif'}
                        </Badge>
                      </td>
                      <td className="small text-muted">
                        {user.dateCreation ? new Date(user.dateCreation).toLocaleDateString('fr-FR') : 
                         user.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR') : 'Inconnue'}
                      </td>
                      <td className="px-4 py-3 text-end">
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="mr-2 text-gray-600 hover:text-yellow-600"
                          onClick={() => handleEditClick(user)}
                        >
                          <PencilIcon className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className={`mr-2 ${isActiveUser ? 'text-gray-500 hover:text-red-500' : 'text-gray-500 hover:text-green-500'}`}
                          onClick={() => handleToggleStatus(user.uid, isActiveUser)}
                        >
                          {isActiveUser ? 'Désactiver' : 'Activer'}
                        </Button>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="text-gray-400 hover:text-red-600"
                          onClick={() => handleDeleteUser(user.uid)}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-muted">Aucun collaborateur enregistré</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        {/* Modal d'édition */}
        <Modal show={isEditModalOpen} onHide={() => setIsEditModalOpen(false)}>
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">Modifier le collaborateur</Modal.Title>
          </Modal.Header>
          {editingUser && (
            <Form onSubmit={handleUpdateUser}>
              <Modal.Body>
                <Form.Group className="mb-3">
                  <Form.Label className="small font-medium text-gray-700">Nom complet</Form.Label>
                  <Form.Control 
                    type="text" 
                    required 
                    value={editingUser.fullName}
                    onChange={e => setEditingUser({ ...editingUser, fullName: e.target.value })}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small font-medium text-gray-700">Rôle</Form.Label>
                  <Form.Select 
                    value={editingUser.role}
                    onChange={e => setEditingUser({ ...editingUser, role: e.target.value })}
                  >
                    <option value="employee">Employé</option>
                    <option value="project_manager">Chef de Projet</option>
                    <option value="admin">Administrateur</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small font-medium text-gray-700">Département</Form.Label>
                  <Form.Control 
                    type="text" 
                    value={editingUser.department || ''}
                    onChange={e => setEditingUser({ ...editingUser, department: e.target.value })}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small font-medium text-gray-700">Téléphone</Form.Label>
                  <Form.Control 
                    type="text" 
                    value={editingUser.phoneNumber || ''}
                    onChange={e => setEditingUser({ ...editingUser, phoneNumber: e.target.value })}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Check 
                    type="switch"
                    id="edit-user-active-switch"
                    label="Compte actif"
                    checked={editingUser.isActive !== undefined ? editingUser.isActive : editingUser.statut === 'actif'}
                    onChange={e => setEditingUser({ ...editingUser, isActive: e.target.checked })}
                  />
                </Form.Group>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>Annuler</Button>
                <Button type="submit" variant="warning" className="text-white" disabled={editLoading}>
                  {editLoading ? 'Enregistrement...' : 'Enregistrer'}
                </Button>
              </Modal.Footer>
            </Form>
          )}
        </Modal>
      </Container>
    </MainLayout>
  );
}
