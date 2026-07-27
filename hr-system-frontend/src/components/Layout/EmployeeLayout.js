import { Outlet } from 'react-router-dom';
import EmployeeSidebar from './EmployeeSidebar';
import Topbar from './Topbar';
import './MainLayout.css';

const EmployeeLayout = () => {
  return (
    <div className="main-layout">
      <EmployeeSidebar />
      <div className="main-content">
        <Topbar />
        <div className="content-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default EmployeeLayout;
