import { useState, useEffect, useCallback } from 'react';
import { getUsers } from '../../api/user.api';
import TableComp from '../../components/TableComp';
import LoadingComp from '../../components/LoadingComp';
import { Btn } from '../../components/FormComp';
import { exportToExcel, formatDateISO } from '../../utils/exportExcel';
import styles from './Complaint.module.css';

export default function AdminUsers() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getUsers();
      const users = res.data.data?.rows || res.data.data || [];
      setData(users);
    } catch {
      setError('Gagal memuat data pengguna.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const columns = [
    { key: 'no', label: 'No', render: (_, idx) => idx + 1 },
    { key: 'name', label: 'Nama', render: (row) => <strong>{row.name}</strong> },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Telepon', render: (row) => row.phone || '-' },
    {
      key: 'role', label: 'Role',
      render: (row) => (
        <span className={`badge badge-${row.role}`}>
          {row.role === 'admin' ? 'Admin' : 'User'}
        </span>
      )
    },
    {
      key: 'createdAt', label: 'Bergabung',
      render: (row) => new Date(row.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Users</h2>
          <p className={styles.pageSubtitle}>Daftar seluruh pengguna terdaftar</p>
        </div>
        <div>
          <Btn variant="outline" size="md" onClick={async () => {
            try {
              const res = await getUsers();
              const users = res.data.data?.rows || res.data.data || [];
              const payload = users.map(u => ({
                ID: u.id,
                Username: u.username,
                Name: u.name,
                Email: u.email,
                Phone: u.phone || '',
                Role: u.role,
                Joined: formatDateISO(u.createdAt)
              }));
              exportToExcel('users.xlsx', payload, 'Users');
            } catch (e) {
              console.error('Export users error', e);
            }
          }}>Export Excel</Btn>
        </div>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.card}>
        {loading ? (
          <LoadingComp />
        ) : (
          <TableComp columns={columns} data={data} emptyMessage="Tidak ada pengguna." />
        )}
      </div>
    </div>
  );
}