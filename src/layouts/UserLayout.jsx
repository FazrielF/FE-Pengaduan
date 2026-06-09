import { Outlet } from 'react-router-dom';
import NavbarComp from '../components/NavbarComp';
import styles from './UserLayout.module.css';

export default function UserLayout() {
  return (
    <div className={styles.layout}>
      <NavbarComp />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}