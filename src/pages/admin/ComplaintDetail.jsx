import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getComplaintById } from '../../api/complaint.api';
import { createResponse, getResponsesByComplaintId } from '../../api/complaintResponse.api';
import LoadingComp from '../../components/LoadingComp';
import { Btn, FormField, FormTextarea } from '../../components/FormComp';
import styles from './ComplaintDetail.module.css';

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const STATUS_LABELS = { pending: 'Pending', process: 'Diproses', completed: 'Selesai', rejected: 'Ditolak' };

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [responseText, setResponseText] = useState('');
  const [responseError, setResponseError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');

  const fetchDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cmpRes, respRes] = await Promise.all([
        getComplaintById(id),
        getResponsesByComplaintId(id),
      ]);
      setComplaint(cmpRes.data.data);
      setResponses(respRes.data.data || []);
    } catch {
      setError('Gagal memuat detail pengaduan.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchDetail(); }, [fetchDetail]);

  const handleSubmitResponse = async (e) => {
    e.preventDefault();
    if (!responseText || responseText.length < 3) {
      setResponseError('Respons minimal 3 karakter.');
      return;
    }
    setSubmitting(true);
    setResponseError('');
    setSubmitSuccess('');
    try {
      await createResponse(id, { response: responseText });
      setResponseText('');
      setSubmitSuccess('Respons berhasil dikirim.');
      fetchDetail();
    } catch {
      setResponseError('Gagal mengirim respons.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingComp fullPage />;
  if (error) return (
    <div className={styles.page}>
      <div className={styles.errorMsg}>{error}</div>
      <Btn variant="ghost" size="md" onClick={() => navigate(-1)}>← Kembali</Btn>
    </div>
  );
  if (!complaint) return null;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Kembali</button>
        <div>
          <h2 className={styles.pageTitle}>{complaint.title}</h2>
          <span className={`badge badge-${complaint.status}`}>{STATUS_LABELS[complaint.status]}</span>
        </div>
      </div>

      <div className={styles.grid}>
        {/* Main Info */}
        <div className={styles.mainCol}>
          <div className={styles.card}>
            <h3 className={styles.sectionTitle}>Detail Pengaduan</h3>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Pengguna</span>
                <span className={styles.infoValue}>{complaint.User?.name || '-'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Kategori</span>
                <span className={styles.infoValue}>{complaint.Category?.name || '-'}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Status</span>
                <span className={`badge badge-${complaint.status}`}>{STATUS_LABELS[complaint.status]}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Dibuat</span>
                <span className={styles.infoValue}>
                  {new Date(complaint.createdAt).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {complaint.photo && (
              <div className={styles.photoSection}>
                <span className={styles.infoLabel}>Foto Pengaduan</span>
                <img
                  src={`${BASE_URL}/${complaint.photo}`}
                  alt="Foto pengaduan"
                  className={styles.photo}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}

            <div className={styles.descSection}>
              <span className={styles.infoLabel}>Deskripsi</span>
              <p className={styles.descText}>{complaint.description}</p>
            </div>
          </div>

          {/* Add Response */}
          <div className={styles.card}>
            <h3 className={styles.sectionTitle}>Tambah Respons</h3>
            {submitSuccess && <div className={styles.successMsg}>{submitSuccess}</div>}
            <form onSubmit={handleSubmitResponse}>
              <FormField label="Respons Admin" error={responseError}>
                <FormTextarea
                  value={responseText}
                  onChange={(e) => {
                    setResponseText(e.target.value);
                    if (responseError) setResponseError('');
                    if (submitSuccess) setSubmitSuccess('');
                  }}
                  placeholder="Tulis respons untuk pengaduan ini..."
                  rows={4}
                  error={responseError}
                />
              </FormField>
              <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
                <Btn type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Mengirim...' : 'Kirim Respons'}
                </Btn>
              </div>
            </form>
          </div>
        </div>

        {/* Response History */}
        <div className={styles.sideCol}>
          <div className={styles.card}>
            <h3 className={styles.sectionTitle}>
              Riwayat Respons <span className={styles.badge}>{responses.length}</span>
            </h3>
            {responses.length === 0 ? (
              <p className={styles.emptyText}>Belum ada respons.</p>
            ) : (
              <div className={styles.responseList}>
                {responses.map((r) => (
                  <div key={r.id} className={styles.responseItem}>
                    <div className={styles.responseHeader}>
                      <div className={styles.responseAvatar}>
                        {r.User?.name?.charAt(0)?.toUpperCase() || 'A'}
                      </div>
                      <div>
                        <p className={styles.responseName}>{r.User?.name || 'Admin'}</p>
                        <p className={styles.responseDate}>
                          {new Date(r.createdAt).toLocaleString('id-ID')}
                        </p>
                      </div>
                    </div>
                    <p className={styles.responseText}>{r.response}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
