import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getComplaints, deleteComplaint } from '../../api/complaint.api';
import { useAuth } from '../../context/AuthContext';
import TableComp from '../../components/TableComp';
import SearchComp from '../../components/SearchComp';
import PaginationComp from '../../components/PaginationComp';
import ModalComp from '../../components/ModalComp';
import LoadingComp from '../../components/LoadingComp';
import styles from './Complaints.module.css';

const STATUS_LABELS = {
  pending: 'Pending',
  process: 'Diproses',
  completed: 'Selesai',
  rejected: 'Ditolak'
};

const STATUS_COLORS = {
  pending: '#f59e0b',
  process: '#3b82f6',
  completed: '#10b981',
  rejected: '#ef4444'
};

export default function Complaints() {
  const { user } = useAuth();
  const [allComplaints, setAllComplaints] = useState([]);
  const [filteredComplaints, setFilteredComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const limit = 10;

  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, title: '' });
  const [deleting, setDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState('');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getComplaints({ page: 1, limit: 1000, sort });
      const all = res.data.data.rows || [];
      const mine = all.filter((c) => c.user_id === user?.id);
      setAllComplaints(mine);
    } catch {
      setError('Gagal memuat data pengaduan.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, sort]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    let filtered = allComplaints;
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.Category?.name?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q)
      );
    }
    setFilteredComplaints(filtered);
    setPage(1);
  }, [search, allComplaints]);

  const totalPages = Math.ceil(filteredComplaints.length / limit);
  const paginatedData = filteredComplaints.slice((page - 1) * limit, page * limit);

  const handleDeleteClick = (complaint) => {
    setDeleteModal({ show: true, id: complaint.id, title: complaint.title });
  };

  const confirmDelete = async () => {
    if (!deleteModal.id) return;
    setDeleting(true);
    setError('');
    try {
      const res = await deleteComplaint(deleteModal.id);
      const msg = res?.data?.message || 'Pengaduan berhasil dihapus.';
      setDeleteSuccess(msg);

      setTimeout(() => {
        setAllComplaints((prev) => prev.filter((c) => c.id !== deleteModal.id));
        setDeleteModal({ show: false, id: null, title: '' });
        setDeleteSuccess('');
        setDeleting(false);
        setApiSuccess(msg);
        setTimeout(() => setApiSuccess(''), 1600);
      }, 1200);
    } catch (err) {
      console.error('Delete complaint error:', err);
      const serverMsg = err.response?.data?.data || err.response?.data?.message || err.message;
      setError(typeof serverMsg === 'string' ? serverMsg : 'Gagal menghapus pengaduan.');
      setDeleting(false);
    }
  };

  if (loading) return <LoadingComp fullPage />;

  const columns = [
    { key: 'title', label: 'Judul' },
    {
      key: 'category',
      label: 'Kategori',
      render: (row) => row.Category?.name || '-'
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={styles.statusBadge}
          style={{ backgroundColor: STATUS_COLORS[row.status] }}
        >
          {STATUS_LABELS[row.status]}
        </span>
      )
    },
    {
      key: 'createdAt',
      label: 'Tanggal',
      render: (row) => new Date(row.createdAt).toLocaleDateString('id-ID')
    },
    {
      key: 'actions',
      label: 'Aksi',
      render: (row) => (
        <div className={styles.actions}>
          <Link to={`/user/complaints/${row.id}`} className={styles.actionBtn}>
            Detail
          </Link>
          <button
            className={`${styles.actionBtn} ${styles.danger}`}
            onClick={() => handleDeleteClick(row)}
          >
            Hapus
          </button>
        </div>
      )
    }
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Pengaduan Saya</h2>
          <p className={styles.pageSubtitle}>Kelola semua pengaduan Anda</p>
        </div>
        <Link to="/user/create-complaint" className={styles.createBtn}>
          + Buat Pengaduan
        </Link>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}
      {apiSuccess && <div className={styles.successMsg}>{apiSuccess}</div>}

      <div className={styles.card}>
        <SearchComp
          placeholder="Cari judul, kategori..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sortValue={sort}
          onSortChange={(e) => setSort(e.target.value)}
          sortOptions={[
            { label: 'Terbaru', value: 'desc' },
            { label: 'Terlama', value: 'asc' }
          ]}
        />

        <TableComp columns={columns} data={paginatedData} emptyMessage="Belum ada pengaduan." />

        {totalPages > 1 && (
          <PaginationComp
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      <ModalComp
        isOpen={deleteModal.show}
        title="Hapus Pengaduan?"
        onClose={() => !deleting && setDeleteModal({ show: false, id: null, title: '' })}
        size="sm"
      >
        <p className={styles.modalMessage}>
          {deleteSuccess ? (
            <span className={styles.successMsg}>{deleteSuccess}</span>
          ) : (
            <>Anda yakin ingin menghapus pengaduan <strong>"{deleteModal.title}"</strong>? Tindakan ini tidak dapat dibatalkan.</>
          )}
        </p>
        <div className={styles.modalActions}>
          {!deleteSuccess && (
            <>
              <button
                className={styles.btnCancel}
                onClick={() => setDeleteModal({ show: false, id: null, title: '' })}
                disabled={deleting}
              >
                Batal
              </button>
              <button
                className={styles.btnDelete}
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </>
          )}
        </div>
      </ModalComp>
    </div>
  );
}
