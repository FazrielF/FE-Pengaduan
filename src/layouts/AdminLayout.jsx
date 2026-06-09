import { Outlet } from 'react-router-dom';
import SidebarComp from '../components/SidebarComp';
import styles from './AdminLayout.module.css';

export default function AdminLayout() {
  return (
    <div className={styles.layout}>
      <SidebarComp />
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  );
}
