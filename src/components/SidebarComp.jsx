import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './SidebarComp.module.css';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard'},
  { to: '/admin/complaints', label: 'Complaints'},
  { to: '/admin/complaint-responses', label: 'Responses'},
  { to: '/admin/categories', label: 'Categories'},
  { to: '/admin/users', label: 'Users'},
];

function SidebarComp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <div>
          <p className={styles.brandName}>Pengaduan</p>
        </div>
      </div>

      <div className={styles.userInfo}>
        <div className={styles.avatar}>
          {user?.name?.charAt(0)?.toUpperCase() || 'A'}
        </div>
        <div className={styles.userDetail}>
          <p className={styles.userName}>{user?.name || 'Admin'}</p>
          <span className="badge badge-admin">Admin</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default SidebarComp;
