import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Container, Row, Col, Form, Button, Alert } from 'react-bootstrap';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setLoading(true);
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError('Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: '#f0f2f5a1' }}>
      {/* Bloc centré */}
      <div className="w-100" style={{ maxWidth: '900px' }}>
        <Row className="g-0 shadow-lg rounded-4 overflow-hidden">
          {/* Colonne gauche : présentation */}
          <Col md={6} className="bg-warning bg-opacity-75 text-white p-4 d-flex flex-column justify-content-center">
        <div className="text-center">
    <h2 className="fw-bold mb-4">ProjectFlow</h2>
          <p className="mb-0">
      Gérez vos projets et vos tâches de manière efficace.<br />
      Une solution complète pour votre entreprise.
               </p>
        </div>
          </Col>

          {/* Colonne droite : formulaire */}
          <Col md={6} className="bg-white p-5">
            <div className="w-100" style={{ maxWidth: '320px', margin: '0 auto' }}>
              <h2 className="fw-bold text-center mb-1">Bon retour !</h2>
              <p className="text-center text-muted mb-4">Connectez-vous à votre compte</p>

              {error && <Alert variant="danger">{error}</Alert>}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Nom d'utilisateur</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="exemple@banque.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Mot de passe</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="warning"
                  className="w-100 py-2 bg-warning bg-opacity-75 border-0"
                  disabled={loading}
                >
                  {loading ? 'Connexion...' : 'Se connecter'}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <span className="text-muted">Pas encore inscrit ? </span>
                <Button
                  variant="link"
                  className="p-0 text-warning fw-semibold"
                  style={{ border: 'none', boxShadow: 'none' }}
                  onClick={() => navigate('/register')}
                >
                  S'inscrire
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}