import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComplaintById } from '../../api/complaint.api';
import { getResponsesByComplaintId } from '../../api/complaintResponse.api';
import LoadingComp from '../../components/LoadingComp';
import styles from './ComplaintDetail.module.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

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

export default function ComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        // Fetch complaint detail
        const complaintRes = await getComplaintById(id);
        setComplaint(complaintRes.data.data);

        // Fetch responses
        try {
          const responsesRes = await getResponsesByComplaintId(id);
          setResponses(responsesRes.data.data || []);
        } catch {
          // If no responses available, set empty array
          setResponses([]);
        }
      } catch {
        setError('Gagal memuat detail pengaduan.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return <LoadingComp fullPage />;

  if (!complaint) {
    return (
      <div className={styles.page}>
        <div className={styles.errorContainer}>
          <p className={styles.errorMsg}>{error || 'Pengaduan tidak ditemukan.'}</p>
          <button className={styles.backBtn} onClick={() => navigate(-1)}>
            Kembali
          </button>
        </div>
      </div>
    );
  }

  const photoUrl = complaint.photo
    ? `${API_BASE_URL}/${complaint.photo}`
    : null;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          ← Kembali
        </button>
      </div>

      {/* Main Complaint Detail */}
      <div className={styles.card}>
        <div className={styles.titleSection}>
          <h2 className={styles.title}>{complaint.title}</h2>
          <span
            className={styles.statusBadge}
            style={{ backgroundColor: STATUS_COLORS[complaint.status] }}
          >
            {STATUS_LABELS[complaint.status]}
          </span>
        </div>

        <div className={styles.metaRow}>
          <div className={styles.metaItem}>
            <label>Kategori</label>
            <p>{complaint.Category?.name || '-'}</p>
          </div>
          <div className={styles.metaItem}>
            <label>Tanggal Dibuat</label>
            <p>{new Date(complaint.createdAt).toLocaleDateString('id-ID')}</p>
          </div>
          <div className={styles.metaItem}>
            <label>Pembaruan Terakhir</label>
            <p>{new Date(complaint.updatedAt).toLocaleDateString('id-ID')}</p>
          </div>
        </div>

        {photoUrl && (
          <div className={styles.photoSection}>
            <label>Foto</label>
            <img src={photoUrl} alt="Complaint" className={styles.photo} />
          </div>
        )}

        <div className={styles.descriptionSection}>
          <label>Deskripsi</label>
          <div className={styles.descriptionBox}>
            {complaint.description}
          </div>
        </div>
      </div>

      <div className={styles.responsesSection}>
        <h3 className={styles.responsesTitle}>
          Tanggapan Admin ({responses.length})
        </h3>

        {responses.length === 0 ? (
          <div className={styles.noResponses}>
            <p>Belum ada tanggapan dari admin.</p>
          </div>
        ) : (
          <div className={styles.responsesList}>
            {responses.map((resp, idx) => (
              <div key={resp.id || idx} className={styles.responseItem}>
                <div className={styles.responseHeader}>
                  <div className={styles.responseMeta}>
                    <p className={styles.responseUser}>{resp.User?.name || 'Admin'}</p>
                    <p className={styles.responseDate}>
                      {new Date(resp.createdAt).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <div className={styles.responseContent}>
                  {resp.response}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
