import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getComplaints } from '../../api/complaint.api';
import { createResponse } from '../../api/complaintResponse.api';
import TableComp from '../../components/TableComp';
import PaginationComp from '../../components/PaginationComp';
import SearchComp from '../../components/SearchComp';
import ModalComp from '../../components/ModalComp';
import LoadingComp from '../../components/LoadingComp';
import { Btn, FormField, FormTextarea } from '../../components/FormComp';
import styles from './Complaint.module.css';

const STATUS_LABELS = { pending: 'Pending', process: 'Diproses', completed: 'Selesai', rejected: 'Ditolak' };

export default function AdminComplaintResponses() {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, total_page: 1 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [responseModal, setResponseModal] = useState({ open: false, item: null });
  const [responseText, setResponseText] = useState('');
  const [responseError, setResponseError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async (page = 1, searchVal = search, sortVal = sort) => {
    setLoading(true);
    setError('');
    try {
      const res = await getComplaints({ page, limit: 10, search: searchVal, sort: sortVal });
      setData(res.data.data.rows || []);
      setPagination(res.data.data.pagination);
    } catch {
      setError('Gagal memuat data.');
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  useEffect(() => { fetchData(1); }, []);

  const handleSearch = (val) => { setSearch(val); fetchData(1, val, sort); };
  const handleSort = (val) => { setSort(val); fetchData(1, search, val); };
  const handlePage = (page) => fetchData(page, search, sort);

  const openResponse = (item) => {
    setResponseModal({ open: true, item });
    setResponseText('');
    setResponseError('');
  };
  const closeResponse = () => setResponseModal({ open: false, item: null });

  const handleSubmit = async () => {
    if (!responseText || responseText.length < 3) {
      setResponseError('Respons minimal 3 karakter.');
      return;
    }
    setSubmitting(true);
    setResponseError('');
    try {
      await createResponse(responseModal.item.id, { response: responseText });
      closeResponse();
      fetchData(pagination.current_page, search, sort);
    } catch {
      setResponseError('Gagal mengirim respons.');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'complaint', label: 'Pengaduan',
      render: (row) => (
        <div>
          <p style={{ fontWeight: 500, margin: '0 0 2px', fontSize: 14 }}>{row.title}</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: 0 }}>{row.Category?.name || '-'}</p>
        </div>
      )
    },
    { key: 'user', label: 'Pengguna', render: (row) => row.User?.name || '-' },
    { key: 'status', label: 'Status', render: (row) => <span className={`badge badge-${row.status}`}>{STATUS_LABELS[row.status]}</span> },
    {
      key: 'responses', label: 'Respons',
      render: (row) => (
        <span style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>
          {row.ComplaintResponses?.length || 0}
        </span>
      )
    },
    {
      key: 'action', label: 'Aksi',
      render: (row) => (
        <div className={styles.actions}>
          <Btn variant="outline" size="sm" onClick={() => navigate(`/admin/complaints/${row.id}`)}>Detail</Btn>
          <Btn variant="primary" size="sm" onClick={() => openResponse(row)}>+ Respons</Btn>
        </div>
      )
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Complaint Responses</h2>
          <p className={styles.pageSubtitle}>Kelola respons untuk setiap pengaduan</p>
        </div>
      </div>

      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.card}>
        <div className={styles.toolbar}>
          <SearchComp value={search} onChange={handleSearch} sort={sort} onSortChange={handleSort} placeholder="Cari pengaduan..." />
        </div>

        {loading ? <LoadingComp /> : (
          <>
            <TableComp columns={columns} data={data} emptyMessage="Tidak ada pengaduan." />
            <PaginationComp currentPage={pagination.current_page} totalPage={pagination.total_page} onPageChange={handlePage} />
          </>
        )}
      </div>

      <ModalComp isOpen={responseModal.open} onClose={closeResponse} title="Tambah Respons" size="md">
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>
          Pengaduan: <strong style={{ color: 'var(--text)' }}>{responseModal.item?.title}</strong>
        </p>
        <FormField label="Isi Respons" error={responseError}>
          <FormTextarea
            value={responseText}
            onChange={(e) => { setResponseText(e.target.value); setResponseError(''); }}
            placeholder="Tulis respons Anda di sini..."
            rows={5}
            error={responseError}
          />
        </FormField>
        <div className={styles.modalActions} style={{ marginTop: 20 }}>
          <Btn variant="ghost" onClick={closeResponse} disabled={submitting}>Batal</Btn>
          <Btn variant="primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Mengirim...' : 'Kirim Respons'}
          </Btn>
        </div>
      </ModalComp>
    </div>
  );
}
