import { useState, useEffect, useCallback } from 'react';
import { getComplaints } from '../../api/complaint.api';
import { getCategories } from '../../api/category.api';
import { getUsers } from '../../api/user.api';
import LoadingComp from '../../components/LoadingComp';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import styles from './Dashboard.module.css';

const STATUS_LIST = ['pending', 'process', 'completed', 'rejected'];
const STATUS_COLORS = {
  pending: '#f59e0b',
  process: '#3b82f6',
  completed: '#10b981',
  rejected: '#ef4444',
};
const STATUS_LABELS = {
  pending: 'Pending',
  process: 'Diproses',
  completed: 'Selesai',
  rejected: 'Ditolak',
};

function StatCard({ label, value, color}) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statValue}>{value ?? '-'}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch all complaints (large limit to get full data for charts)
      const [cmpRes, catRes, usrRes] = await Promise.all([
        getComplaints({ page: 1, limit: 1000 }),
        getCategories({ page: 1, limit: 1000 }),
        // getUsers(),
      ]);

      setComplaints(cmpRes.data.data.rows || []);
      setCategories(catRes.data.data.rows || []);
    //   setUsers(usrRes.data.data.rows || usrRes.data.data || []);
    } catch {
      setError('Gagal memuat data dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Computed stats
  const total = complaints.length;
  const byStatus = STATUS_LIST.reduce((acc, s) => {
    acc[s] = complaints.filter((c) => c.status === s).length;
    return acc;
  }, {});

  // Chart: complaints by category
  const categoryChartData = categories.map((cat) => ({
    name: cat.name,
    total: complaints.filter((c) => c.category_id === cat.id).length,
  }));

  // Chart: status distribution
  const statusChartData = STATUS_LIST.map((s) => ({
    name: STATUS_LABELS[s],
    value: byStatus[s],
    color: STATUS_COLORS[s],
  })).filter((d) => d.value > 0);

  if (loading) return <LoadingComp fullPage />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>Dashboard</h2>
        <p className={styles.pageSubtitle}>Ringkasan sistem layanan pengaduan</p>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}

      {/* Summary Cards */}
      <div className={styles.statsGrid}>
        <StatCard label="Total Pengaduan" value={total} color="#A5C89E"/>
        <StatCard label="Pending" value={byStatus.pending} color="#f59e0b"/>
        <StatCard label="Diproses" value={byStatus.process} color="#3b82f6"/>
        <StatCard label="Selesai" value={byStatus.completed} color="#10b981"/>
        <StatCard label="Ditolak" value={byStatus.rejected} color="#ef4444"/>
      </div>

      {/* Charts */}
      <div className={styles.chartsGrid}>
        {/* Bar Chart - Complaints per Category */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Pengaduan per Kategori</h3>
          {categoryChartData.length === 0 ? (
            <p className={styles.noData}>Belum ada data kategori.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={categoryChartData} margin={{ top: 8, right: 16, left: 0, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, fontSize: 13 }}
                  labelStyle={{ fontWeight: 600 }}
                />
                <Bar dataKey="total" fill="#A5C89E" radius={[4, 4, 0, 0]} name="Pengaduan" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie Chart - Status Distribution */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Distribusi Status Pengaduan</h3>
          {statusChartData.length === 0 ? (
            <p className={styles.noData}>Belum ada data pengaduan.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={90}
                  innerRadius={50}
                  paddingAngle={3}
                >
                  {statusChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 13 }} />
                <Legend
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{ fontSize: 13 }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}