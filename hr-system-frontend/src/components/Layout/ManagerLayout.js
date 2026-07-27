import React from 'react';
import { Outlet } from 'react-router-dom';
import ManagerSidebar from './ManagerSidebar';
import Topbar from './Topbar';
import './MainLayout.css';

const ManagerLayout = () => {
  return (
    <div className="main-layout">
      <ManagerSidebar />
      <div className="main-content">
        <Topbar />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ManagerLayout;
