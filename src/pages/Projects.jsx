import { useState, useEffect } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { projectService } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Modal, Button, Form, Table, Badge, ProgressBar, Spinner, Container, Row, Col, InputGroup } from 'react-bootstrap';

// Composant Modal (intégré directement pour éviter un import externe)
function ProjectModal({ isOpen, onClose, project, onSave }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    client: '',
    budget: '',
    description: '',
    endDate: '',
    status: 'En cours',
    progress: 0
  });

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name || '',
        client: project.client || '',
        budget: project.budget || '',
        description: project.description || '',
        endDate: project.endDate || '',
        status: project.status || 'En cours',
        progress: project.progress || 0
      });
    } else {
      setFormData({
        name: '',
        client: '',
        budget: '',
        description: '',
        endDate: '',
        status: 'En cours',
        progress: 0
      });
    }
  }, [project]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        managerUid: project ? (project.managerUid || user?.uid || 'admin') : (user?.uid || 'admin')
      };
      if (project) {
        await projectService.update(project.id, payload);
      } else {
        await projectService.create(payload);
      }
      onSave();
      onClose();
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  return (
    <Modal show={isOpen} onHide={onClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{project ? 'Modifier le projet' : 'Nouveau projet'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Nom du projet *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Client *</Form.Label>
                <Form.Control
                  type="text"
                  required
                  value={formData.client}
                  onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                />
              </Form.Group>
            </Col>
          </Row>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Budget (€) *</Form.Label>
                <Form.Control
                  type="number"
                  required
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: parseFloat(e.target.value) })}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Date de fin *</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </Form.Group>
            </Col>
          </Row>
          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Form.Group>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Statut</Form.Label>
                <Form.Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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
                <Form.Label>Progression (%)</Form.Label>
                <Form.Range
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={(e) => setFormData({ ...formData, progress: parseInt(e.target.value) })}
                />
                <Form.Text>{formData.progress}%</Form.Text>
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" type="submit">Enregistrer</Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [filter, setFilter] = useState('tous');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const data = await projectService.getAll();
      setProjects(data);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesFilter = filter === 'tous' || project.status === filter;
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (project.client && project.client.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      await projectService.delete(id);
      loadProjects();
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'En cours': return 'warning';
      case 'Terminé': return 'success';
      case 'En retard': return 'danger';
      case 'En attente': return 'secondary';
      default: return 'primary';
    }
  };

  return (
    <MainLayout>
      <Container fluid className="px-4 py-3">
        {/* En-tête */}
        <Row className="align-items-center mb-4">
          <Col>
            <h1 className="h2 fw-semibold text-dark">Gestion des Projets</h1>
            <p className="text-muted">Gérez vos projets bancaires</p>
          </Col>
          <Col xs="auto">
            <Button variant="primary" onClick={() => { setSelectedProject(null); setIsModalOpen(true); }}>
              + Nouveau projet
            </Button>
          </Col>
        </Row>

        {/* Filtres et recherche */}
        <Row className="mb-4">
          <Col md={4} className="mb-2 mb-md-0">
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Rechercher un projet..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </Col>
          <Col md={8}>
            <div className="d-flex flex-wrap gap-2">
              {['tous', 'En cours', 'Terminé', 'En retard', 'En attente'].map((status) => (
                <Button
                  key={status}
                  variant={filter === status ? 'primary' : 'outline-secondary'}
                  size="sm"
                  onClick={() => setFilter(status)}
                >
                  {status === 'tous' ? 'Tous' : status}
                </Button>
              ))}
            </div>
          </Col>
        </Row>

        {/* Liste des projets */}
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <div className="table-responsive">
            <Table striped hover className="align-middle">
              <thead className="table-light">
                <tr>
                  <th>Projet</th>
                  <th>Client</th>
                  <th>Budget</th>
                  <th>Progression</th>
                  <th>Statut</th>
                  <th>Date fin</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-3" style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span className="fw-bold text-primary">{project.name?.charAt(0)}</span>
                        </div>
                        <div>
                          <div className="fw-semibold">{project.name}</div>
                          <div className="small text-muted">{project.description?.substring(0, 50)}...</div>
                        </div>
                      </div>
                    </td>
                    <td>{project.client}</td>
                    <td>{new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(project.budget)}</td>
                    <td style={{ minWidth: 120 }}>
                      <div className="d-flex align-items-center gap-2">
                        <ProgressBar now={project.progress} variant="success" className="flex-grow-1" style={{ height: 6 }} />
                        <span className="small">{project.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <Badge bg={getStatusVariant(project.status)} pill>
                        {project.status}
                      </Badge>
                    </td>
                    <td>{new Date(project.endDate).toLocaleDateString('fr-FR')}</td>
                    <td className="text-end">
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => { setSelectedProject(project); setIsModalOpen(true); }}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(project.id)}
                      >
                        Supprimer
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {filteredProjects.length === 0 && (
              <div className="text-center py-4 text-muted">Aucun projet trouvé</div>
            )}
          </div>
        )}
      </Container>

      {/* Modal intégré */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        project={selectedProject}
        onSave={loadProjects}
      />
    </MainLayout>
  );
}