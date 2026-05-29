import { useState, useEffect } from 'react';
import MainLayout from '../components/Layout/MainLayout';
import { taskService, notificationService } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { 
  Container, Row, Col, Card, Button, Form, 
  Badge, Spinner, Alert, ListGroup, Modal 
} from 'react-bootstrap';
import { 
  ClipboardDocumentCheckIcon, ClockIcon, ChatBubbleLeftEllipsisIcon,
  BellIcon, CheckIcon, PlayIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function EmployeeDashboard() {
  const { user, userData } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // États pour les commentaires
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      // 1. Récupérer les tâches assignées à cet employé
      const assignedTasks = await taskService.getByUser(user.uid);
      setTasks(assignedTasks);

      // 2. Récupérer les notifications actives
      const notifRes = await notificationService.getByUser(user.uid);
      setNotifications(notifRes.success ? notifRes.notifications : []);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des tâches ou notifications.');
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (taskId, newStatus) => {
    setError('');
    try {
      await taskService.updateStatus(taskId, newStatus);
      setSuccess(`Statut de la tâche mis à jour : ${newStatus}`);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkNotificationRead = async (notifId) => {
    try {
      await notificationService.markAsRead(notifId);
      loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleOpenComments = (task) => {
    setSelectedTask(task);
    setIsCommentModalOpen(true);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setCommentLoading(true);
    try {
      const existingComments = selectedTask.comments || [];
      const updatedComments = [
        ...existingComments,
        {
          text: newComment,
          senderName: userData?.fullName || userData?.nom || 'Collaborateur',
          senderUid: user.uid,
          createdAt: new Date().toISOString()
        }
      ];

      await taskService.update(selectedTask.id, {
        comments: updatedComments
      });

      // Mettre à jour l'état local du modal
      setSelectedTask({
        ...selectedTask,
        comments: updatedComments
      });
      setNewComment('');
      loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setCommentLoading(false);
    }
  };

  // Répartition des tâches par statut
  const tasksToDo = tasks.filter(t => t.status === 'À faire');
  const tasksInProgress = tasks.filter(t => t.status === 'En cours');
  const tasksDone = tasks.filter(t => t.status === 'Terminé');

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
          <h1 className="h2 fw-bold text-gray-900">Espace Employé</h1>
          <p className="text-muted">Consulter vos tâches assignées, mettre à jour votre avancement et communiquer avec votre Chef de Projet.</p>
        </div>

        {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}
        {success && <Alert variant="success" onClose={() => setSuccess('')} dismissible>{success}</Alert>}

        <Row className="g-4 mb-5">
          {/* Notifications active */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm bg-white h-100">
              <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center">
                  <BellIcon className="h-5 w-5 text-yellow-500 mr-2" />
                  <h5 className="fw-bold mb-0 text-gray-950">Mes Notifications</h5>
                </div>
                {notifications.length > 0 && (
                  <Badge bg="danger" pill>{notifications.length}</Badge>
                )}
              </Card.Header>
              <Card.Body className="p-0">
                <ListGroup variant="flush">
                  {notifications.map((notif) => (
                    <ListGroup.Item key={notif.id} className="py-3 px-4 border-bottom">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <div className="fw-semibold text-gray-900 small">{notif.title}</div>
                          <p className="text-muted small mb-1 mt-1">{notif.message}</p>
                          <span className="text-gray-400 small" style={{ fontSize: '10px' }}>
                            {new Date(notif.createdAt).toLocaleString('fr-FR')}
                          </span>
                        </div>
                        <Button 
                          variant="light" 
                          size="sm" 
                          className="rounded-circle p-1 text-green-600 hover:bg-green-50"
                          onClick={() => handleMarkNotificationRead(notif.id)}
                        >
                          <CheckIcon className="h-4 w-4" />
                        </Button>
                      </div>
                    </ListGroup.Item>
                  ))}
                  {notifications.length === 0 && (
                    <div className="text-center py-5 text-muted small">
                      <span className="fs-3 mb-2 d-block">🎉</span>
                      Aucune nouvelle notification.
                    </div>
                  )}
                </ListGroup>
              </Card.Body>
            </Card>
          </Col>

          {/* Kanban / Liste des tâches */}
          <Col lg={8}>
            <Row className="g-3">
              {/* À FAIRE */}
              <Col md={4}>
                <Card className="border-0 shadow-sm bg-light-gray bg-opacity-30 h-100">
                  <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-gray-700">À FAIRE</span>
                    <Badge bg="secondary" pill>{tasksToDo.length}</Badge>
                  </Card.Header>
                  <Card.Body className="p-2 d-flex flex-column gap-2">
                    {tasksToDo.map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        onStart={() => handleUpdateStatus(task.id, 'En cours')}
                        onComments={() => handleOpenComments(task)}
                      />
                    ))}
                    {tasksToDo.length === 0 && (
                      <div className="text-center text-muted py-4 small">Aucune tâche</div>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              {/* EN COURS */}
              <Col md={4}>
                <Card className="border-0 shadow-sm bg-light-gray bg-opacity-30 h-100">
                  <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-yellow-600">EN COURS</span>
                    <Badge bg="warning" pill>{tasksInProgress.length}</Badge>
                  </Card.Header>
                  <Card.Body className="p-2 d-flex flex-column gap-2">
                    {tasksInProgress.map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        onComplete={() => handleUpdateStatus(task.id, 'Terminé')}
                        onComments={() => handleOpenComments(task)}
                      />
                    ))}
                    {tasksInProgress.length === 0 && (
                      <div className="text-center text-muted py-4 small">Aucune tâche en cours</div>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              {/* TERMINÉ */}
              <Col md={4}>
                <Card className="border-0 shadow-sm bg-light-gray bg-opacity-30 h-100">
                  <Card.Header className="bg-white border-0 py-3 d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-green-600">TERMINÉ</span>
                    <Badge bg="success" pill>{tasksDone.length}</Badge>
                  </Card.Header>
                  <Card.Body className="p-2 d-flex flex-column gap-2">
                    {tasksDone.map(task => (
                      <TaskCard 
                        key={task.id} 
                        task={task} 
                        isDone
                        onComments={() => handleOpenComments(task)}
                      />
                    ))}
                    {tasksDone.length === 0 && (
                      <div className="text-center text-muted py-4 small">Aucune tâche terminée</div>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>

        {/* Modal de commentaires et détails de la tâche */}
        <Modal show={isCommentModalOpen} onHide={() => setIsCommentModalOpen(false)} size="md">
          <Modal.Header closeButton>
            <Modal.Title className="fw-bold">Détails et Commentaires</Modal.Title>
          </Modal.Header>
          {selectedTask && (
            <Modal.Body>
              <div className="mb-4">
                <h5 className="fw-bold text-gray-900">{selectedTask.name}</h5>
                <Badge bg="light" className="text-gray-700 border mb-2">{selectedTask.projectName}</Badge>
                <p className="text-muted small mt-1">{selectedTask.description || "Aucune description fournie."}</p>
                <div className="d-flex align-items-center text-gray-500 small gap-1 mt-2">
                  <ClockIcon className="h-4 w-4" />
                  <span>Échéance : <strong>{new Date(selectedTask.dueDate).toLocaleDateString('fr-FR')}</strong></span>
                </div>
              </div>

              <hr />

              <h6 className="fw-bold mb-3">Discussion</h6>
              <div className="overflow-y-auto mb-3 pr-2" style={{ maxHeight: '200px' }}>
                {(selectedTask.comments || []).map((comm, idx) => (
                  <div key={idx} className="bg-light p-2 rounded mb-2">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-semibold small text-gray-800">{comm.senderName}</span>
                      <span className="text-gray-400 small" style={{ fontSize: '10px' }}>
                        {new Date(comm.createdAt).toLocaleString('fr-FR')}
                      </span>
                    </div>
                    <p className="small mb-0 text-gray-700">{comm.text}</p>
                  </div>
                ))}
                {(!selectedTask.comments || selectedTask.comments.length === 0) && (
                  <p className="text-muted small text-center my-3">Aucun commentaire sur cette tâche.</p>
                )}
              </div>

              <Form onSubmit={handleAddComment}>
                <Form.Group className="mb-2">
                  <Form.Control 
                    as="textarea" 
                    rows={2} 
                    placeholder="Écrire un commentaire..."
                    required
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                  />
                </Form.Group>
                <div className="d-flex justify-content-end">
                  <Button 
                    type="submit" 
                    variant="warning" 
                    size="sm"
                    className="text-white bg-yellow-500 hover:bg-yellow-600 border-0"
                    disabled={commentLoading}
                  >
                    {commentLoading ? 'Envoi...' : 'Commenter'}
                  </Button>
                </div>
              </Form>
            </Modal.Body>
          )}
        </Modal>
      </Container>
    </MainLayout>
  );
}

// Composant interne pour la carte de tâche
function TaskCard({ task, onStart, onComplete, onComments, isDone = false }) {
  return (
    <Card className="border-0 shadow-sm bg-white p-3 hover-card">
      <div className="d-flex justify-content-between align-items-start mb-2">
        <span className="small text-muted font-semibold">{task.projectName}</span>
        <Badge bg={
          task.status === 'Terminé' ? 'success' :
          task.status === 'En cours' ? 'warning' : 'secondary'
        } size="sm">
          {task.status}
        </Badge>
      </div>
      <h6 className="fw-bold text-gray-900 mb-1">{task.name}</h6>
      <p className="text-gray-500 small mb-3 text-truncate-2">{task.description}</p>
      
      <div className="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
        <div className="d-flex align-items-center text-gray-400 small gap-1">
          <ClockIcon className="h-4 w-4" />
          <span style={{ fontSize: '11px' }}>{new Date(task.dueDate).toLocaleDateString('fr-FR')}</span>
        </div>
        <div className="d-flex gap-1">
          <Button 
            variant="light" 
            size="sm" 
            className="p-1 text-gray-400 hover:text-yellow-600"
            onClick={onComments}
          >
            <ChatBubbleLeftEllipsisIcon className="h-4 w-4" />
          </Button>
          
          {onStart && (
            <Button 
              variant="light" 
              size="sm" 
              className="p-1 text-yellow-600 hover:bg-yellow-50"
              onClick={onStart}
            >
              <PlayIcon className="h-4 w-4" />
            </Button>
          )}
          
          {onComplete && (
            <Button 
              variant="light" 
              size="sm" 
              className="p-1 text-green-600 hover:bg-green-50"
              onClick={onComplete}
            >
              <CheckIcon className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
