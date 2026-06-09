import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getComplaints } from '../../api/complaint.api';
import { useAuth } from '../../context/AuthContext';
import LoadingComp from '../../components/LoadingComp';
import styles from './UserDashboard.module.css';

const STATUS_LIST = ['pending', 'process', 'completed', 'rejected'];
const STATUS_LABELS = { pending: 'Pending', process: 'Diproses', completed: 'Selesai', rejected: 'Ditolak' };
const STATUS_COLORS = { pending: '#f59e0b', process: '#3b82f6', completed: '#10b981', rejected: '#ef4444' };

export default function UserDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getComplaints({ page: 1, limit: 1000, sort: 'desc' });
      const all = res.data.data.rows || [];
      const mine = all.filter((c) => c.user_id === user?.id);
      setComplaints(mine);
    } catch {
      setError('Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const byStatus = STATUS_LIST.reduce((acc, s) => {
    acc[s] = complaints.filter((c) => c.status === s).length;
    return acc;
  }, {});

  const recent = complaints.slice(0, 5);

  if (loading) return <LoadingComp fullPage />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.greeting}>Halo, {user?.name || 'User'}!</h2>
          <p className={styles.subtitle}>Berikut ringkasan pengaduan Anda</p>
        </div>
        <Link to="/user/create-complaint" className={styles.createBtn}>
          + Buat Pengaduan
        </Link>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}
      <div className={styles.statsGrid}>
        <div className={styles.statCardMain}>
          <div className={styles.statValue}>{complaints.length}</div>
          <div className={styles.statLabel}>Total Pengaduan</div>
        </div>
        {STATUS_LIST.map((s) => (
          <div key={s} className={styles.statCard} style={{ borderTopColor: STATUS_COLORS[s] }}>
            <div className={styles.statValue}>{byStatus[s]}</div>
            <div className={styles.statLabel}>{STATUS_LABELS[s]}</div>
          </div>
        ))}
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h3 className={styles.cardTitle}>Pengaduan Terbaru</h3>
          <Link to="/user/complaints" className={styles.viewAll}>Lihat Semua →</Link>
        </div>

        {recent.length === 0 ? (
          <div className={styles.empty}>
            <p>Belum ada pengaduan.</p>
            <Link to="/user/create-complaint" className={styles.createLink}>
              Buat pengaduan pertama Anda
            </Link>
          </div>
        ) : (
          <div className={styles.recentList}>
            {recent.map((c) => (
              <Link key={c.id} to={`/user/complaints/${c.id}`} className={styles.recentItem}>
                <div className={styles.recentInfo}>
                  <p className={styles.recentTitle}>{c.title}</p>
                  <p className={styles.recentMeta}>
                    {c.Category?.name || '-'} ·{' '}
                    {new Date(c.createdAt).toLocaleDateString('id-ID')}
                  </p>
                </div>
                <span className={`badge badge-${c.status}`}>{STATUS_LABELS[c.status]}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
