import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getComplaints, deleteComplaint, updateComplaintStatus } from '../../api/complaint.api';
import TableComp from '../../components/TableComp';
import PaginationComp from '../../components/PaginationComp';
import SearchComp from '../../components/SearchComp';
import ModalComp from '../../components/ModalComp';
import LoadingComp from '../../components/LoadingComp';
import { Btn, FormField, FormSelect } from '../../components/FormComp';
import { exportToExcel, formatDateISO } from '../../utils/exportExcel';
import styles from './Complaint.module.css';

const STATUS_OPTIONS = ['pending', 'process', 'completed', 'rejected'];
const STATUS_LABELS = { pending: 'Pending', process: 'Diproses', completed: 'Selesai', rejected: 'Ditolak' };

function statusBadge(status) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status] || status}</span>;
}

export default function AdminComplaint() {
  const navigate = useNavigate();

  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, total_page: 1 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [statusModal, setStatusModal] = useState({ open: false, item: null });
  const [newStatus, setNewStatus] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchData = useCallback(async (page = 1, searchVal = search, sortVal = sort) => {
    setLoading(true);
    setError('');
    try {
      const res = await getComplaints({ page, limit: 10, search: searchVal, sort: sortVal });
      setData(res.data.data.rows || []);
      setPagination(res.data.data.pagination);
    } catch {
      setError('Gagal memuat data pengaduan.');
    } finally {
      setLoading(false);
    }
  }, [search, sort]);
  useEffect(() => { fetchData(1); }, []);

  const handleSearch = (val) => {
    setSearch(val);
    fetchData(1, val, sort);
  };

  const handleSort = (val) => {
    setSort(val);
    fetchData(1, search, val);
  };
  const handlePage = (page) => fetchData(page, search, sort);

  const openDelete = (item) => setDeleteModal({ open: true, item });
  const closeDelete = () => setDeleteModal({ open: false, item: null });
  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteComplaint(deleteModal.item.id);
      closeDelete();
      fetchData(pagination.current_page, search, sort);
    } catch {
      setError('Gagal menghapus pengaduan.');
      closeDelete();
    } finally {
      setDeleteLoading(false);
    }
  };

  const openStatus = (item) => {
    setStatusModal({ open: true, item });
    setNewStatus(item.status);
  };
  const closeStatus = () => setStatusModal({ open: false, item: null });
  const handleStatusUpdate = async () => {
    setStatusLoading(true);
    try {
      await updateComplaintStatus(statusModal.item.id, { status: newStatus });
      closeStatus();
      fetchData(pagination.current_page, search, sort);
    } catch {
      setError('Gagal mengubah status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const columns = [
    { key: 'no', label: 'No', render: (_, idx) => (pagination.current_page - 1) * 10 + idx + 1 },
    { key: 'title', label: 'Judul', render: (row) => <span className={styles.titleCell}>{row.title}</span> },
    { key: 'category', label: 'Kategori', render: (row) => row.Category?.name || '-' },
    { key: 'user', label: 'Pengguna', render: (row) => row.User?.name || '-' },
    { key: 'status', label: 'Status', render: (row) => statusBadge(row.status) },
    {
      key: 'createdAt', label: 'Dibuat',
      render: (row) => new Date(row.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
    },
    {
      key: 'action', label: 'Aksi',
      render: (row) => (
        <div className={styles.actions}>
          <Btn variant="outline" size="sm" onClick={() => navigate(`/admin/complaints/${row.id}`)}>Detail</Btn>
          <Btn variant="secondary" size="sm" onClick={() => openStatus(row)}>Status</Btn>
          <Btn variant="danger" size="sm" onClick={() => openDelete(row)}>Hapus</Btn>
        </div>
      )
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Complaints</h2>
          <p className={styles.pageSubtitle}>Kelola seluruh pengaduan masyarakat</p>
        </div>
        <div>
          <Btn variant="outline" size="md" onClick={async () => {
            try {
              // fetch all complaints with large limit
              const res = await getComplaints({ page: 1, limit: 10000, sort: 'desc' });
              const rows = res.data.data?.rows || [];
              const payload = rows.map(r => ({
                ID: r.id,
                Title: r.title,
                Category: r.Category?.name || '',
                User: r.User?.name || r.User?.username || '',
                Status: r.status,
                Created: formatDateISO(r.createdAt),
                Updated: formatDateISO(r.updatedAt)
              }));
              exportToExcel('complaints.xlsx', payload, 'Complaints');
            } catch (e) {
              console.error('Export complaints error', e);
            }
          }}>Export Excel</Btn>
        </div>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.card}>
        <div className={styles.toolbar}>
          <SearchComp
            value={search}
            onChange={handleSearch}
            sort={sort}
            onSortChange={handleSort}
            placeholder="Cari judul pengaduan..."
          />
        </div>

        {loading ? (
          <LoadingComp />
        ) : (
          <>
            <TableComp columns={columns} data={data} emptyMessage="Tidak ada pengaduan ditemukan." />
            <PaginationComp
              currentPage={pagination.current_page}
              totalPage={pagination.total_page}
              onPageChange={handlePage}
            />
          </>
        )}
      </div>

      {/* Delete Modal */}
      <ModalComp isOpen={deleteModal.open} onClose={closeDelete} title="Hapus Pengaduan" size="sm">
        <p className={styles.confirmText}>
          Apakah Anda yakin ingin menghapus pengaduan{' '}
          <strong>"{deleteModal.item?.title}"</strong>? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className={styles.modalActions}>
          <Btn variant="ghost" size="md" onClick={closeDelete} disabled={deleteLoading}>Batal</Btn>
          <Btn variant="danger" size="md" onClick={handleDelete} disabled={deleteLoading}>
            {deleteLoading ? 'Menghapus...' : 'Ya, Hapus'}
          </Btn>
        </div>
      </ModalComp>

      {/* Status Modal */}
      <ModalComp isOpen={statusModal.open} onClose={closeStatus} title="Ubah Status Pengaduan" size="sm">
        <p className={styles.confirmText}>
          Pengaduan: <strong>{statusModal.item?.title}</strong>
        </p>
        <FormField label="Status Baru">
          <FormSelect value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option> 
            ))}
          </FormSelect>
        </FormField>
        <div className={styles.modalActions} style={{ marginTop: '20px' }}>
          <Btn variant="ghost" size="md" onClick={closeStatus} disabled={statusLoading}>Batal</Btn>
          <Btn variant="primary" size="md" onClick={handleStatusUpdate} disabled={statusLoading}>
            {statusLoading ? 'Menyimpan...' : 'Simpan'}
          </Btn>
        </div>
      </ModalComp>
    </div>
  );
}