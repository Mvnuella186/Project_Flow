import { useState, useEffect } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { projectService, taskService, userService, notificationService } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { 
  Container, Row, Col, Card, Table, Button, Form, 
  Modal, Badge, Spinner, Alert, ProgressBar 
} from 'react-bootstrap';
import { 
  FolderPlusIcon, ClipboardDocumentCheckIcon, UserGroupIcon,
  ClockIcon, CheckCircleIcon, PencilSquareIcon, TrashIcon
} from '@heroicons/react/24/outline';

export default function ProjectManagerDashboard() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // États pour les Modals
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: '',
    client: '',
    budget: '',
    description: '',
    endDate: '',
    status: 'En cours',
    progress: 0
  });

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    projectId: '',
    name: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    status: 'À faire'
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      // 1. Récupérer les projets créés par ce manager
      const allProjects = await projectService.getByManager(user.uid);
      setProjects(allProjects);

      // 2. Récupérer tous les employés pour l'attribution des tâches
      const empRes = await userService.getUsersByRole('employee');
      setEmployees(empRes.success ? empRes.users : []);

      // 3. Récupérer toutes les tâches associées à ces projets
      let allTasks = [];
      for (const proj of allProjects) {
        const projTasks = await taskService.getByProject(proj.id);
        allTasks = [...allTasks, ...projTasks];
      }
      setTasks(allTasks);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  }

  // --- Gestion des Projets ---
  const handleOpenProjectModal = (proj = null) => {
    if (proj) {
      setSelectedProject(proj);
      setProjectForm({
        name: proj.name,
        client: proj.client,
        budget: proj.budget,
        description: proj.description || '',
        endDate: proj.endDate,
        status: proj.status,
        progress: proj.progress || 0
      });
    } else {
      setSelectedProject(null);
      setProjectForm({
        name: '',
        client: '',
        budget: '',
        description: '',
        endDate: '',
        status: 'En cours',
        progress: 0
      });
    }
    setIsProjectModalOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (selectedProject) {
        await projectService.update(selectedProject.id, {
          ...projectForm,
          managerUid: user.uid
        });
        setSuccess('Projet mis à jour avec succès.');
      } else {
        await projectService.create({
          ...projectForm,
          managerUid: user.uid
        });
        setSuccess('Projet créé avec succès.');
      }
      setIsProjectModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteProject = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce projet ainsi que ses tâches ?')) {
      try {
        await projectService.delete(id);
        setSuccess('Projet supprimé.');
        loadData();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // --- Gestion des Tâches ---
  const handleOpenTaskModal = (task = null) => {
    if (task) {
      setSelectedTask(task);
      setTaskForm({
        projectId: task.projectId,
        name: task.name,
        description: task.description || '',
        assignedTo: task.assignedTo,
        dueDate: task.dueDate,
        status: task.status
      });
    } else {
      setSelectedTask(null);
      setTaskForm({
        projectId: projects[0]?.id || '',
        name: '',
        description: '',
        assignedTo: employees[0]?.uid || '',
        dueDate: '',
        status: 'À faire'
      });
    }
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const assignedUser = employees.find(emp => emp.uid === taskForm.assignedTo);
    const selectedProj = projects.find(p => p.id === taskForm.projectId);

    const taskPayload = {
      ...taskForm,
      projectName: selectedProj?.name || 'Projet bancaire',
      assignedToName: assignedUser?.fullName || assignedUser?.nom || 'Non assigné'
    };

    try {
      if (selectedTask) {
        await taskService.update(selectedTask.id, taskPayload);
        setSuccess('Tâche mise à jour avec succès.');
      } else {
        const taskId = await taskService.create(taskPayload);
        
        // Créer une notification pour l'employé
        if (taskForm.assignedTo) {
          await notificationService.create({
            userId: taskForm.assignedTo,
            title: 'Nouvelle tâche assignée',
            message: `Vous avez été assigné à la tâche "${taskForm.name}" pour le projet ${selectedProj?.name}.`,
            taskId
          });
        }
        setSuccess('Tâche créée et assignée.');
      }
      setIsTaskModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTask = async (id) => {
    if (window.confirm('Voulez-vous supprimer cette tâche ?')) {
      try {
        await taskService.delete(id);
        setSuccess('Tâche supprimée.');
        loadData();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  // Stats
  const totalProjects = projects.length;
  const completedProjects = projects.filter(p => p.status === 'Terminé').length;
  const tasksPending = tasks.filter(t => t.status !== 'Terminé').length;
  const totalBudget = projects.reduce((acc, curr) => acc + (Number(curr.budget) || 0), 0);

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
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap">
          <div>
            <h1 className="h2 fw-bold text-gray-900">Espace Chef de Projet</h1>
            <p className="text-muted">Gérer les portefeuilles de projets, attribuer les tâches bancaires et suivre l'avancement.</p>
          </div>
          <div className="d-flex gap-2 my-2">
            <Button 
              variant="warning" 
              className="text-white border-0 bg-yellow-500 hover:bg-yellow-600 fw-semibold"
              onClick={() => handleOpenProjectModal()}
            >
              + Nouveau Projet
            </Button>
            <Button 
              variant="outline-dark" 
              disabled={projects.length === 0}
              onClick={() => handleOpenTaskModal()}
            >
              + Assigner une Tâche
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

        {/* Stats */}
        <Row className="g-4 mb-4">
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white py-2">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Mes Projets</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{totalProjects}</h3>
                </div>
                <div className="bg-yellow-50 text-yellow-600 p-3 rounded-xl">
                  <FolderPlusIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white py-2">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Projets Terminés</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{completedProjects}</h3>
                </div>
                <div className="bg-green-50 text-green-600 p-3 rounded-xl">
                  <CheckCircleIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white py-2">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Tâches en Cours</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">{tasksPending}</h3>
                </div>
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <ClipboardDocumentCheckIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="border-0 shadow-sm bg-white py-2">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted mb-1 text-uppercase tracking-wider small">Budget total géré</h6>
                  <h3 className="fw-bold mb-0 text-gray-900">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(totalBudget)}
                  </h3>
                </div>
                <div className="bg-purple-50 text-purple-600 p-3 rounded-xl">
                  <UserGroupIcon className="h-6 w-6" />
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Section Projets */}
        <Card className="border-0 shadow-sm bg-white mb-5">
          <Card.Header className="bg-white border-0 py-3">
            <h5 className="fw-bold mb-0 text-gray-950">Suivi des Projets Bancaires</h5>
          </Card.Header>
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0 align-middle">
              <thead className="bg-gray-50 border-bottom">
                <tr>
                  <th className="px-4 py-3 text-muted text-uppercase tracking-wider small">Nom du Projet</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Client</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Budget</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Avancement</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Statut</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Date Limite</th>
                  <th className="px-4 py-3 text-end text-muted text-uppercase tracking-wider small">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {projects.map((proj) => (
                  <tr key={proj.id}>
                    <td className="px-4 py-3">
                      <div className="fw-semibold text-gray-900">{proj.name}</div>
                      <div className="small text-muted">{proj.description?.substring(0, 70)}...</div>
                    </td>
                    <td>{proj.client}</td>
                    <td className="fw-semibold">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(proj.budget)}
                    </td>
                    <td style={{ minWidth: 140 }}>
                      <div className="d-flex align-items-center gap-2">
                        <ProgressBar 
                          now={proj.progress} 
                          variant={proj.progress >= 80 ? "success" : proj.progress >= 40 ? "warning" : "danger"} 
                          className="flex-grow-1" 
                          style={{ height: 6 }} 
                        />
                        <span className="small font-medium">{proj.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <Badge bg={
                        proj.status === 'Terminé' ? 'success' :
                        proj.status === 'En cours' ? 'warning' :
                        proj.status === 'En retard' ? 'danger' : 'secondary'
                      } pill>
                        {proj.status}
                      </Badge>
                    </td>
                    <td>{new Date(proj.endDate).toLocaleDateString('fr-FR')}</td>
                    <td className="px-4 py-3 text-end">
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="mr-2 text-gray-600 hover:text-yellow-600"
                        onClick={() => handleOpenProjectModal(proj)}
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="text-gray-400 hover:text-red-600"
                        onClick={() => handleDeleteProject(proj.id)}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {projects.length === 0 && (
                  <tr>
                    <td colSpan={7} className="text-center py-4 text-muted">Aucun projet en cours. Cliquez sur "+ Nouveau Projet" pour débuter.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        {/* Section Tâches assignées */}
        <Card className="border-0 shadow-sm bg-white">
          <Card.Header className="bg-white border-0 py-3">
            <h5 className="fw-bold mb-0 text-gray-950">Suivi des Tâches Assignées</h5>
          </Card.Header>
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0 align-middle">
              <thead className="bg-gray-50 border-bottom">
                <tr>
                  <th className="px-4 py-3 text-muted text-uppercase tracking-wider small">Tâche</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Projet</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Assignée à</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Statut</th>
                  <th className="py-3 text-muted text-uppercase tracking-wider small">Échéance</th>
                  <th className="px-4 py-3 text-end text-muted text-uppercase tracking-wider small">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="px-4 py-3">
                      <div className="fw-semibold text-gray-900">{task.name}</div>
                      <div className="small text-muted">{task.description?.substring(0, 50)}...</div>
                    </td>
                    <td>{task.projectName}</td>
                    <td>
                      <Badge bg="light" className="text-gray-800 border font-medium">
                        👤 {task.assignedToName}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={
                        task.status === 'Terminé' ? 'success' :
                        task.status === 'En cours' ? 'warning' : 'secondary'
                      }>
                        {task.status}
                      </Badge>
                    </td>
                    <td className="small text-muted">
                      <div className="d-flex align-items-center gap-1">
                        <ClockIcon className="h-4 w-4 text-gray-400" />
                        {new Date(task.dueDate).toLocaleDateString('fr-FR')}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="mr-2 text-gray-600 hover:text-yellow-600"
                        onClick={() => handleOpenTaskModal(task)}
                      >
                        <PencilSquareIcon className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="light" 
                        size="sm" 
                        className="text-gray-400 hover:text-red-600"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <TrashIcon className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-4 text-muted">Aucune tâche créée pour vos projets.</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </Card.Body>
        </Card>

        {/* Modal Projet */}
        <Modal show={isProjectModalOpen} onHide={() => setIsProjectModalOpen(false)} size="lg">
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">{selectedProject ? 'Modifier le projet' : 'Nouveau Projet Bancaire'}</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSaveProject}>
            <Modal.Body>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Nom du projet *</Form.Label>
                    <Form.Control 
                      type="text" 
                      required 
                      value={projectForm.name} 
                      onChange={e => setProjectForm({ ...projectForm, name: e.target.value })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Client *</Form.Label>
                    <Form.Control 
                      type="text" 
                      required 
                      placeholder="ex. Crédit Agricole, Banque Populaire" 
                      value={projectForm.client} 
                      onChange={e => setProjectForm({ ...projectForm, client: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Budget (€) *</Form.Label>
                    <Form.Control 
                      type="number" 
                      required 
                      value={projectForm.budget} 
                      onChange={e => setProjectForm({ ...projectForm, budget: parseFloat(e.target.value) || '' })}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Date limite de livraison *</Form.Label>
                    <Form.Control 
                      type="date" 
                      required 
                      value={projectForm.endDate} 
                      onChange={e => setProjectForm({ ...projectForm, endDate: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label className="small font-medium text-gray-700">Description du projet</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={3} 
                  placeholder="Objectif, livrables attendus..."
                  value={projectForm.description} 
                  onChange={e => setProjectForm({ ...projectForm, description: e.target.value })}
                />
              </Form.Group>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Statut</Form.Label>
                    <Form.Select 
                      value={projectForm.status} 
                      onChange={e => setProjectForm({ ...projectForm, status: e.target.value })}
                    >
                      <option>En cours</option>
                      <option>Terminé</option>
                      <option>En retard</option>
                      <option>En attente</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Progression ({projectForm.progress}%)</Form.Label>
                    <Form.Range 
                      min={0} 
                      max={100} 
                      value={projectForm.progress} 
                      onChange={e => setProjectForm({ ...projectForm, progress: parseInt(e.target.value) || 0 })}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setIsProjectModalOpen(false)}>Annuler</Button>
              <Button type="submit" variant="warning" className="text-white bg-yellow-500 hover:bg-yellow-600 border-0">Enregistrer</Button>
            </Modal.Footer>
          </Form>
        </Modal>

        {/* Modal Tâche */}
        <Modal show={isTaskModalOpen} onHide={() => setIsTaskModalOpen(false)} size="md">
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">{selectedTask ? 'Modifier la tâche' : 'Assigner une Nouvelle Tâche'}</Modal.Title>
          </Modal.Header>
          <Form onSubmit={handleSaveTask}>
            <Modal.Body>
              <Form.Group className="mb-3">
                <Form.Label className="small font-medium text-gray-700">Projet associé *</Form.Label>
                <Form.Select 
                  required
                  value={taskForm.projectId}
                  onChange={e => setTaskForm({ ...taskForm, projectId: e.target.value })}
                >
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Client: {p.client})</option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small font-medium text-gray-700">Nom de la tâche *</Form.Label>
                <Form.Control 
                  type="text" 
                  required 
                  placeholder="ex. Rédaction des spécifications d'API"
                  value={taskForm.name} 
                  onChange={e => setTaskForm({ ...taskForm, name: e.target.value })}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="small font-medium text-gray-700">Description</Form.Label>
                <Form.Control 
                  as="textarea" 
                  rows={2} 
                  placeholder="Instructions détaillées pour le collaborateur..."
                  value={taskForm.description} 
                  onChange={e => setTaskForm({ ...taskForm, description: e.target.value })}
                />
              </Form.Group>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Attribuer à *</Form.Label>
                    <Form.Select 
                      required
                      value={taskForm.assignedTo}
                      onChange={e => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                    >
                      {employees.map(emp => (
                        <option key={emp.uid} value={emp.uid}>{emp.fullName || emp.nom} ({emp.department || 'Général'})</option>
                      ))}
                      {employees.length === 0 && (
                        <option value="">Aucun employé enregistré</option>
                      )}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label className="small font-medium text-gray-700">Date d'échéance *</Form.Label>
                    <Form.Control 
                      type="date" 
                      required 
                      value={taskForm.dueDate} 
                      onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group className="mb-3">
                <Form.Label className="small font-medium text-gray-700">Statut</Form.Label>
                <Form.Select 
                  value={taskForm.status} 
                  onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}
                >
                  <option>À faire</option>
                  <option>En cours</option>
                  <option>Terminé</option>
                </Form.Select>
              </Form.Group>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="secondary" onClick={() => setIsTaskModalOpen(false)}>Annuler</Button>
              <Button type="submit" variant="warning" className="text-white bg-yellow-500 hover:bg-yellow-600 border-0">Assigner</Button>
            </Modal.Footer>
          </Form>
        </Modal>
      </Container>
    </MainLayout>
  );
}
