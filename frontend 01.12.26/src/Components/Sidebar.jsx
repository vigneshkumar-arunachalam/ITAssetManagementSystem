import { useState,useMemo } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';
import logo from '../assets/cacpl_logo.jpg'

const menuSections = [
  {
    title: 'Asset Details',
    icon: '▤',
    path: '/assetdetails',        // ✅ direct link (no children)
     roles: ['Admin'],
  },
  {
    title: 'Asset Dashboard',
    icon: '⊞',
    path: '/dashboard',        // ✅ direct link (no children)
     roles: ['Admin'],
  },
    {
    title: 'IT Helpdesk',
    icon: '🎧', // You can also use '🛠️' or '💬'
    path: '/ithelpdesk',        // ✅ direct link (no children)
     roles: ['Admin', 'Employee'],
  },
  {
    title: 'Ticket Dashboard',
    icon: '💬', // You can also use '🛠️' or '💬'
    path: '/ithelpdesk/dashboard',        // ✅ direct link (no children)
      roles: ['Admin'],
  },
   
  {
    title: 'Asset Transaction',
    icon: '⇄',
     roles: ['Admin'],
    children: [
      { label: 'Asset Transfer', path: '/asset-transfers', icon: '⇄',roles: ['Admin'] },
      { label: 'Write Off',      path: '/write-off',       icon: '⊗',roles: ['Admin'] },
      { label: 'Repair Service', path: '/repair-service',  icon: '⚒',roles: ['Admin'] },
      { label: 'Spares',         path: '/spares',          icon: '⚙',roles: ['Admin'] },
      { label: 'Idle',           path: '/idle',            icon: '⏸',roles: ['Admin'] },
      { label: 'In-use',         path: '/in-use',          icon: '▶',roles: ['Admin'] },
       
    ],
  },
  {
    title: 'Masters',
    icon: '❖',
     roles: ['Admin'],
    children: [
      { label: 'Employee Master', path: '/employeedetails', icon: '◉', roles: ['Admin'] },
      { label: 'Spare Master',    path: '/spare-master',    icon: '❖', roles: ['Admin'] },
      { label: 'Vendor Master',   path: '/vendor-master',   icon: '⛁', roles: ['Admin'] },  // ✅ new
    ],
  },
  {
    title: 'Reports',
    icon: '◫', 
     roles: ['Admin'],
    children: [
      { label: 'Reports',   path: '/reports',   icon: '◫', roles: ['Admin']  },
      { label: 'Asset Log', path: '/asset-log', icon: '≡', roles: ['Admin']  },
    ],
  },
];
// role [1]- david,srinivas,veeramani,vignesh=all
// role[2]- nixon- just ticket 
const hasAccess = (allowedRoles, userRole) => {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!userRole) return false;
  return allowedRoles.some((r) => r.toLowerCase() === userRole.trim().toLowerCase());
};

export default function Sidebar({ collapsed, mobileOpen, onClose, onExpand }) {
  const navigate = useNavigate();
  const location = useLocation();
    // Read logged-in user role & name from localStorage
  const userRole = localStorage.getItem('role') || 'Employee';


  // Filter sections & child items by role
  const visibleSections = useMemo(() => {
    return menuSections
      .filter((section) => hasAccess(section.roles, userRole))
      .map((section) => {
        if (!section.children) return section;
        const filteredChildren = section.children.filter((child) =>
          hasAccess(child.roles || section.roles, userRole)
        );
        return { ...section, children: filteredChildren };
      })
      .filter((section) => !section.children || section.children.length > 0);
  }, [userRole]);

  const activeSection = visibleSections.find(
    (section) =>
      section.children &&
      section.children.some(
        (item) =>
          location.pathname === item.path ||
          location.pathname.startsWith(`${item.path}/`)
      )
  );
  const [openSectionState, setOpenSectionState] = useState(() => ({
    pathname: location.pathname,
    title: activeSection?.title || '',
  }));
  const openSection =
    openSectionState.pathname === location.pathname
      ? openSectionState.title
      : activeSection?.title || openSectionState.title;

  const toggleSection = (title) => {
    if (collapsed) onExpand();
    setOpenSectionState((previous) => {
      const current =
        previous.pathname === location.pathname
          ? previous.title
          : activeSection?.title || previous.title;
      return {
        pathname: location.pathname,
        title: current === title ? '' : title,
      };
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('name');
    localStorage.removeItem('role');
    localStorage.removeItem('employeeCode');
    localStorage.removeItem('employeeID');
    sessionStorage.clear();
    navigate('/');
  };

  return (
    <nav
      className={`sidebar${collapsed ? ' sidebar-collapsed' : ''}${mobileOpen ? ' sidebar-mobile-open' : ''}`}
      aria-label="Main navigation"
    >
      <div className="sidebar-logo">
        <img src={logo} alt="CACPL" />
      </div>
      <div className="sidebar-brand">Asset Manager</div>
  

      <div className="sidebar-menu">
        {visibleSections.map((section) => {
          /* ============ Direct link (no children) ============ */
          if (!section.children) {
            return (
              <NavLink
                key={section.path}
                to={section.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-main-btn ${isActive ? 'active' : ''}`
                }
              >
                <span className="sidebar-main-label">
                  <span className="sidebar-icon">{section.icon}</span>
                  <span>{section.title}</span>
                </span>
              </NavLink>
            );
          }

          /* ============ Expandable section ============ */
          const isOpen = openSection === section.title;
          return (
            <div key={section.title} className="sidebar-section">
              <button
                type="button"
                onClick={() => toggleSection(section.title)}
                title={collapsed ? section.title : undefined}
                className={`sidebar-main-btn ${isOpen ? 'open' : ''}`}
              >
                <span className="sidebar-main-label">
                  <span className="sidebar-icon">{section.icon}</span>
                  <span>{section.title}</span>
                </span>
                <span className={`sidebar-chevron ${isOpen ? 'rotated' : ''}`}>
                  ▶
                </span>
              </button>

              {isOpen && !collapsed && (
                <div className="sidebar-submenu">
                  {section.children.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={`sidebar-sub-link ${
                        location.pathname === item.path ||
                        location.pathname.startsWith(`${item.path}/`)
                          ? 'active'
                          : ''
                      }`}
                    >
                      <span className="sidebar-icon">{item.icon}</span>
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-logout"
        >
          <span className="sidebar-icon">⏻</span> Logout
        </button>
      </div>
    </nav>
  );
}
