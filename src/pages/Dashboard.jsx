import { useState, useEffect } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { projectService } from '../services/firebase';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// Composants Bootstrap
import { Container, Row, Col, Card, Button, Dropdown, Table, Spinner, Badge, ProgressBar } from 'react-bootstrap';

const COLORS = ['#38a169', '#d69e2e', '#3182ce', '#e53e3e'];

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    inProgress: 0,
    completed: 0,
    delayed: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const allProjects = await projectService.getAll();
      setProjects(allProjects);
      
      const stats = {
        total: allProjects.length,
        inProgress: allProjects.filter(p => p.status === 'En cours').length,
        completed: allProjects.filter(p => p.status === 'Terminé').length,
        delayed: allProjects.filter(p => p.status === 'En retard').length
      };
      setStats(stats);
    } catch (error) {
      console.error('Erreur de chargement:', error);
    } finally {
      setLoading(false);
    }
  };

  // Données mockées pour les graphiques
  const monthlyData = [
    { month: 'Jan', completed: 4, ongoing: 8 },
    { month: 'Fév', completed: 3, ongoing: 9 },
    { month: 'Mar', completed: 5, ongoing: 7 },
    { month: 'Avr', completed: 6, ongoing: 10 },
    { month: 'Mai', completed: 8, ongoing: 6 },
    { month: 'Juin', completed: 7, ongoing: 5 },
  ];

  const pieData = [
    { name: 'Terminés', value: stats.completed },
    { name: 'En cours', value: stats.inProgress },
    { name: 'En attente', value: 3 },
    { name: 'En retard', value: stats.delayed },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '60vh' }}>
          <Spinner animation="border" variant="primary" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Container fluid className="px-4 py-3">
        {/* En-tête avec titre et actions */}
        <Row className="align-items-center mb-4">
          <Col>
            <h1 className="h2 fw-semibold text-dark">Tableau de Bord</h1>
            <p className="text-muted mt-1">Vue d'ensemble des projets bancaires</p>
          </Col>
          <Col xs="auto" className="d-flex gap-2">
            <Dropdown>
              <Dropdown.Toggle variant="outline-secondary" size="sm">
                Ce mois
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item>Ce mois</Dropdown.Item>
                <Dropdown.Item>Ce trimestre</Dropdown.Item>
                <Dropdown.Item>Cette année</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
            <Button variant="primary" size="sm">+ Nouveau projet</Button>
          </Col>
        </Row>

        {/* Cartes de statistiques (Bootstrap Cards) */}
        <Row className="g-4 mb-4">
          <Col md={3} sm={6}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title as="h6" className="text-muted mb-1">Total Projets</Card.Title>
                  <Card.Text as="h3" className="fw-bold mb-0">{stats.total}</Card.Text>
                </div>
                <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                  <span className="fs-3">📊</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title as="h6" className="text-muted mb-1">En cours</Card.Title>
                  <Card.Text as="h3" className="fw-bold mb-0">{stats.inProgress}</Card.Text>
                </div>
                <div className="bg-warning bg-opacity-10 p-3 rounded-circle">
                  <span className="fs-3">🔄</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title as="h6" className="text-muted mb-1">Terminés</Card.Title>
                  <Card.Text as="h3" className="fw-bold mb-0">{stats.completed}</Card.Text>
                </div>
                <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                  <span className="fs-3">✅</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={3} sm={6}>
            <Card className="h-100 shadow-sm border-0">
              <Card.Body className="d-flex justify-content-between align-items-center">
                <div>
                  <Card.Title as="h6" className="text-muted mb-1">En retard</Card.Title>
                  <Card.Text as="h3" className="fw-bold mb-0">{stats.delayed}</Card.Text>
                </div>
                <div className="bg-danger bg-opacity-10 p-3 rounded-circle">
                  <span className="fs-3">⚠️</span>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Graphiques */}
        <Row className="g-4 mb-4">
          <Col lg={6}>
            <Card className="shadow-sm h-100">
              <Card.Header className="bg-white fw-semibold">Évolution mensuelle</Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="completed" stroke="#38a169" strokeWidth={2} name="Terminés" />
                    <Line type="monotone" dataKey="ongoing" stroke="#3182ce" strokeWidth={2} name="En cours" />
                  </LineChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
          <Col lg={6}>
            <Card className="shadow-sm h-100">
              <Card.Header className="bg-white fw-semibold">Distribution des projets</Card.Header>
              <Card.Body>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                      label
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Projets récents - Table Bootstrap */}
        <Card className="shadow-sm">
          <Card.Header className="bg-white fw-semibold">Projets récents</Card.Header>
          <Card.Body className="p-0">
            <Table hover responsive className="mb-0">
              <thead className="table-light">
                <tr>
                  <th>Statut</th>
                  <th>Nom du projet</th>
                  <th>Client</th>
                  <th>Avancement</th>
                  <th>État</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 5).map((project) => (
                  <tr key={project.id}>
                    <td style={{ width: 20 }}>
                      <div className={`
                        rounded-circle 
                        ${project.status === 'En cours' ? 'bg-warning' : ''}
                        ${project.status === 'Terminé' ? 'bg-success' : ''}
                        ${project.status === 'En retard' ? 'bg-danger' : ''}
                      `} style={{ width: 12, height: 12 }} />
                    </td>
                    <td className="fw-medium">{project.name}</td>
                    <td className="text-muted">{project.client}</td>
                    <td style={{ minWidth: 150 }}>
                      <div className="d-flex align-items-center gap-2">
                        <ProgressBar 
                          now={project.progress} 
                          variant={project.progress >= 80 ? "success" : "primary"}
                          className="flex-grow-1"
                          style={{ height: 6 }}
                        />
                        <span className="small">{project.progress}%</span>
                      </div>
                    </td>
                    <td>
                      <Badge pill bg={
                        project.status === 'En cours' ? 'warning' :
                        project.status === 'Terminé' ? 'success' : 'danger'
                      }>
                        {project.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      </Container>
    </MainLayout>
  );
}