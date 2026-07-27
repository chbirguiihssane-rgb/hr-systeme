import { useState, useEffect } from 'react';
import { Navbar, Container, Dropdown } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../config/axios';
import './Topbar.css';

const Topbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnreadCount();
    // Rafraîchir le compte toutes les 30 secondes
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await axiosInstance.get('/notifications/unread-count');
      setUnreadCount(response.data.count);
    } catch (error) {
      console.error('Erreur lors de la récupération du nombre de notifications:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleNotificationClick = () => {
    // Rediriger selon le rôle de l'utilisateur
    if (user?.role === 'admin') {
      navigate('/dashboard/notifications');
    } else if (user?.role === 'manager') {
      navigate('/manager/notifications');
    } else {
      navigate('/employee/notifications');
    }
  };

  return (
    <Navbar bg="white" className="topbar shadow-sm">
      <Container fluid>
        <div className="topbar-content">
          <div className="topbar-left">
            <span className="topbar-title">Système de Gestion RH</span>
          </div>
          
          <div className="topbar-center">
            <h5 className="mb-0">HR SYSTEM</h5>
          </div>
          
          <div className="topbar-right">
            <div className="notification-icon" onClick={handleNotificationClick}>
              🔔
              {unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </div>
            
            <Dropdown align="end">
              <Dropdown.Toggle variant="link" className="user-dropdown">
                <span className="user-avatar">👤</span>
                <span className="user-name">{user?.email}</span>
              </Dropdown.Toggle>

              <Dropdown.Menu className="user-dropdown-menu">
                <Dropdown.Item onClick={() => {
                  if (user?.role === 'admin') {
                    navigate('/dashboard/profile');
                  } else if (user?.role === 'manager') {
                    navigate('/manager/profile');
                  } else {
                    navigate('/employee/profile');
                  }
                }}>
                  👤 Mon Profil
                </Dropdown.Item>
                {user?.role === 'admin' && (
                  <Dropdown.Item onClick={() => navigate('/dashboard/settings')}>
                    ⚙️ Paramètres
                  </Dropdown.Item>
                )}
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout} className="logout-item">
                  🚪 Déconnexion
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </Container>
    </Navbar>
  );
};

export default Topbar;
