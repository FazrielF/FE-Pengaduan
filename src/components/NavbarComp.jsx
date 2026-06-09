import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './NavbarComp.module.css';

const navItems = [
  { to: '/user/dashboard', label: 'Dashboard' },
  { to: '/user/create-complaint', label: 'Buat Pengaduan' },
  { to: '/user/complaints', label: 'Pengaduan Saya' },
];

function NavbarComp() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className={styles.navbar}>
      <div className={styles.brand}>
        <span className={styles.brandName}>Pengaduan Masyarakat</span>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.userArea}>
        <div className={styles.avatar}>
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <span className={styles.userName}>{user?.name || 'User'}</span>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default NavbarComp;
