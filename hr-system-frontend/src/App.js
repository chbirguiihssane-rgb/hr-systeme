import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Departments from './pages/Departments';
import Positions from './pages/Positions';
import Leaves from './pages/Leaves';
import Certificates from './pages/Certificates';
import Contracts from './pages/Contracts';
import Notifications from './pages/Notifications';
import Messages from './pages/Messages';
import Settings from './pages/Settings';
import Profile from './pages/Profile';
import PendingUsers from './pages/PendingUsers';
import PrivateRoute from './components/PrivateRoute';
import RoleRoute from './components/RoleRoute';
import MainLayout from './components/Layout/MainLayout';
import EmployeeLayout from './components/Layout/EmployeeLayout';
import EmployeeDashboard from './pages/Employee/EmployeeDashboard';
import MyLeaves from './pages/Employee/MyLeaves';
import CreateLeave from './pages/Employee/CreateLeave';
import MyCertificates from './pages/Employee/MyCertificates';
import CreateCertificate from './pages/Employee/CreateCertificate';
import PendingApproval from './pages/Employee/PendingApproval';
import EmployeeProfileCheck from './components/EmployeeProfileCheck';
import ManagerLayout from './components/Layout/ManagerLayout';
import ManagerDashboard from './pages/Manager/ManagerDashboard';
import MyTeam from './pages/Manager/MyTeam';
import PendingLeaves from './pages/Manager/PendingLeaves';
import ManagerMyLeaves from './pages/Manager/MyLeaves';
import ManagerCreateLeave from './pages/Manager/CreateLeave';
import ManagerMyCertificates from './pages/Manager/MyCertificates';
import ManagerCreateCertificate from './pages/Manager/CreateCertificate';
import Managers from './pages/Managers';
import './App.css';

// Route spéciale : accessible si connecté, même non approuvé
const PendingApprovalRoute = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // Si déjà approuvé, rediriger vers son espace
  if (user?.approved || user?.role === 'admin') {
    if (user.role === 'admin')   return <Navigate to="/dashboard" replace />;
    if (user.role === 'manager') return <Navigate to="/manager"   replace />;
    return <Navigate to="/employee" replace />;
  }
  return <PendingApproval />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Routes Admin - Protégées par rôle */}
          <Route path="/dashboard" element={<PrivateRoute><RoleRoute allowedRoles={['admin', 'manager']}><MainLayout /></RoleRoute></PrivateRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="employees" element={<Employees />} />
            <Route path="departments" element={<Departments />} />
            <Route path="positions" element={<Positions />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="contracts" element={<Contracts />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="messages" element={<Messages />} />
            <Route path="pending-users" element={<PendingUsers />} />
            <Route path="managers" element={<Managers />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Routes Manager - Protégées par rôle */}
          <Route path="/manager" element={<PrivateRoute><RoleRoute allowedRoles={['manager']}><ManagerLayout /></RoleRoute></PrivateRoute>}>
            <Route index element={<ManagerDashboard />} />
            <Route path="team" element={<MyTeam />} />
            <Route path="leaves/pending" element={<PendingLeaves />} />
            <Route path="leaves" element={<ManagerMyLeaves />} />
            <Route path="leaves/create" element={<ManagerCreateLeave />} />
            <Route path="certificates" element={<ManagerMyCertificates />} />
            <Route path="certificates/create" element={<ManagerCreateCertificate />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Route d'attente — accessible à tout utilisateur connecté même non approuvé */}
          <Route path="/employee/pending" element={<PendingApprovalRoute />} />

          {/* Routes Employé - Accessibles à tous les utilisateurs connectés */}
          <Route path="/employee" element={<PrivateRoute><EmployeeLayout /></PrivateRoute>}>
            <Route index element={<EmployeeProfileCheck><EmployeeDashboard /></EmployeeProfileCheck>} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
            <Route path="leaves" element={<EmployeeProfileCheck><MyLeaves /></EmployeeProfileCheck>} />
            <Route path="leaves/create" element={<EmployeeProfileCheck><CreateLeave /></EmployeeProfileCheck>} />
            <Route path="certificates" element={<EmployeeProfileCheck><MyCertificates /></EmployeeProfileCheck>} />
            <Route path="certificates/create" element={<EmployeeProfileCheck><CreateCertificate /></EmployeeProfileCheck>} />
            <Route path="notifications" element={<Notifications />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
