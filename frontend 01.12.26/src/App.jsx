import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate, useNavigate } from 'react-router-dom';
import { ChevronDown, CircleUserRound, LogOut } from 'lucide-react';
import Login from './Pages/Login';
import Sidebar from './Components/Sidebar';
import SwalAlertHost from './Components/SwalAlert';
import AssetDetailsPage from './Pages/AssetDetailsPage';
import PurchaseOrder from './Components/PurchaseOrder';

import EmployeeDetailPage from './Components/employeeDetail';
import AssetForm from './Pages/AssetForm';
import IdleList from './Pages/IdleList';
import IdleForm from './Pages/IdleForm';
import InUseList from './Pages/InUseList';
import InUseForm from './Pages/InUseForm';
import AssetDashboard from './Components/AssetDashboard';
import TicketListDetails from './Pages/TicketListDetails'

// Asset Transfer flow
import { AssetTransferProvider } from './context/AssetTransferContext';
import AssetTransferList from './Pages/AssetTransferList';
import AssetTransferForm from './Pages/AssetTransferForm';

// ✅ Write Off flow
import WriteOffList from './Pages/WriteOffList';
import WriteOffForm from './Pages/WriteOffForm';

// ✅ Repair Service flow
import RepairServiceList from './Pages/RepairServiceList';
import RepairServiceForm from './Pages/RepairServiceForm';

// ✅ Spares flow
import SparesList from './Pages/SparesList';
import SparesForm from './Pages/SparesForm';

// ✅ Asset Log
import AssetLog from './Pages/AssetLog';

import SpareMaster from './Pages/SpareMaster';
import Reports from './Pages/Reports';
import VendorMaster from './Pages/VendorMaster';

import AssetHandoverForm from './Pages/AssetHandoverForm';

import AssetTakeoverForm from './Pages/AssetTakeoverForm';

// import CreateTicket from './Components/CreateTicket';
import CreateTicket from './Pages/CreateTicket';

import HelpdeskDashboard from './Pages/HelpdeskDashboard';


import './App.css';

function MainLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const profileName = localStorage.getItem('name') || 'User';
 // console.log("name",profileName);
  const profileRole = localStorage.getItem('role') || 'Account';
 //  console.log("role",profileRole);
  const profileInitials = profileName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  // const handleLogout = () => {
  //   localStorage.removeItem('token');
  //   localStorage.removeItem('user');
  //   localStorage.removeItem('isAuthenticated');
  //   localStorage.removeItem('name');
  //   localStorage.removeItem('role');
  //   sessionStorage.clear();
  //   navigate('/');
  // };
  const handleLogout = () => {
  localStorage.removeItem('employeeCode');
  localStorage.removeItem('employeeID');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('name');
  localStorage.removeItem('role');
  sessionStorage.clear();
  navigate('/login', { replace: true }); // or navigate('/', { replace: true }) if '/' is your Login page
};


  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onClose={() => setMobileSidebarOpen(false)}
        onExpand={() => setSidebarCollapsed(false)}
      />
      {mobileSidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}
      <div className={`app-workspace${sidebarCollapsed ? ' sidebar-is-collapsed' : ''}`}>
        <header className="app-header">
          <button
            type="button"
            className="sidebar-toggle"
            aria-label={mobileSidebarOpen ? 'Close navigation' : 'Toggle navigation'}
            aria-expanded={
              window.matchMedia('(max-width: 760px)').matches
                ? mobileSidebarOpen
                : !sidebarCollapsed
            }
            onClick={() => {
              if (window.matchMedia('(max-width: 760px)').matches) {
                setMobileSidebarOpen((open) => !open);
              } else {
                setSidebarCollapsed((collapsed) => !collapsed);
              }
            }}
          >
            <span aria-hidden="true">☰</span>
          </button>
          <div className="app-header-title">
            Chakradhara Aerospace and Cargo Private Limited - <span className="ldDivision" style={{ color: '#120e0d' }}>LD</span>-<span className="pjctTitle" style={{ color: 'green' }}>Asset Management System & Helpdesk</span> 
          </div>
          <div
            className="header-profile"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setProfileOpen(false);
              }
            }}
          >
            <button
              type="button"
              className="header-profile-button"
              aria-label={`Account: ${profileName}`}
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen((open) => !open)}
            >
              <span className="header-profile-avatar" aria-hidden="true">
                {profileInitials || <CircleUserRound size={25} />}
              </span>
              <span className="header-profile-copy">
                <span className="header-profile-name">{profileName}</span>
                <span className="header-profile-role">{profileRole}</span>
              </span>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
            {profileOpen && (
              <div className="header-profile-menu">
                <div className="header-profile-menu-info">
                  <span>{profileName}</span>
                  <small>{profileRole}</small>
                </div>
                <button type="button" onClick={handleLogout}>
                  <LogOut size={16} aria-hidden="true" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </header>
        <main className="app-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span><strong>Copyright © 2026 CACPL.</strong> All rights reserved.</span>
          <span>(Use Chrome and Firefox for better compatibility)</span>
        </footer>
      </div>
    </div>
  );
}

function App() {
  return (
    
    <Router>
      <SwalAlertHost />
      <Routes>
        
        <Route path="/" element={<Login />} />

        <Route element={<MainLayout />}>
          {/* ============ Asset CRUD ============ */}
          <Route path="/assetdetails" element={<AssetDetailsPage />} />
          <Route path="/assetdetails/add" element={<AssetForm />} />
          <Route path="/assetdetails/edit/:id" element={<AssetForm />} />

          {/* ============ 1. Asset Transfer ============ */}
          <Route
            path="/asset-transfers"
            element={
              <AssetTransferProvider>
                <AssetTransferList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/asset-transfers/new"
            element={
              <AssetTransferProvider>
                <AssetTransferForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/asset-transfers/edit/:id"
            element={
              <AssetTransferProvider>
                <AssetTransferForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 2. Write Off ============ */}
          <Route
            path="/write-off"
            element={
              <AssetTransferProvider>
                <WriteOffList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/write-off/new"
            element={
              <AssetTransferProvider>
                <WriteOffForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/write-off/edit/:id"
            element={
              <AssetTransferProvider>
                <WriteOffForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 3. Repair Service ============ */}
          <Route
            path="/repair-service"
            element={
              <AssetTransferProvider>
                <RepairServiceList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/repair-service/new"
            element={
              <AssetTransferProvider>
                <RepairServiceForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/repair-service/edit/:id"
            element={
              <AssetTransferProvider>
                <RepairServiceForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 4. Spares ============ */}
          <Route
            path="/spares"
            element={
              <AssetTransferProvider>
                <SparesList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/spares/new"
            element={
              <AssetTransferProvider>
                <SparesForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/spares/edit/:id"
            element={
              <AssetTransferProvider>
                <SparesForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 5. Idle ============ */}
          <Route
            path="/idle"
            element={
              <AssetTransferProvider>
                <IdleList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/idle/new"
            element={
              <AssetTransferProvider>
                <IdleForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/idle/edit/:id"
            element={
              <AssetTransferProvider>
                <IdleForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 6. In-Use ============ */}
          <Route
            path="/in-use"
            element={
              <AssetTransferProvider>
                <InUseList />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/in-use/new"
            element={
              <AssetTransferProvider>
                <InUseForm />
              </AssetTransferProvider>
            }
          />
          <Route
            path="/in-use/edit/:id"
            element={
              <AssetTransferProvider>
                <InUseForm />
              </AssetTransferProvider>
            }
          />

          {/* ============ 7. Dashboard ============ */}
          <Route
            path="/dashboard"
            element={
              <AssetTransferProvider>
                <AssetDashboard />
              </AssetTransferProvider>
            }
          />
  {/* ============ 8. Helpdesk Dashboard ============ */}
          <Route path="/ithelpdesk/dashboard" element={<HelpdeskDashboard />} />

          {/* ============ Asset Log ============ */}
          <Route
            path="/asset-log"
            element={
              <AssetTransferProvider>
                <AssetLog />
              </AssetTransferProvider>
            }
          />

          {/* ============ Other pages ============ */}

          <Route path="/ithelpdesk" element={<TicketListDetails />} />
          <Route path="/ithelpdesk/new" element={<CreateTicket />} />
          <Route path="/ithelpdesk/edit/:id" element={<CreateTicket />} />
          <Route path="/ticketlist" element={<Navigate to="/ithelpdesk" replace />} />
   
          <Route path="/purchase-orders" element={<PurchaseOrder />} />
       
          <Route path="/employeedetails" element={<EmployeeDetailPage />} />
          <Route path="/spare-master" element={<SpareMaster />} />
      <Route path="/vendor-master" element={<VendorMaster />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/assets/:id/handover-form" element={<AssetHandoverForm />} />
          <Route path="/assets/:id/takeover-form" element={<AssetTakeoverForm />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;