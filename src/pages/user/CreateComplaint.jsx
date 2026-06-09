import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../../api/complaint.api';
import { getCategories } from '../../api/category.api';
import { FormField, FormInput, FormSelect, FormTextarea, Btn } from '../../components/FormComp';
import LoadingComp from '../../components/LoadingComp';
import styles from './CreateComplaint.module.css';

export default function CreateComplaint() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [catLoading, setCatLoading] = useState(true);

  const [form, setForm] = useState({ category_id: '', title: '', description: '' });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiSuccess, setApiSuccess] = useState('');

  const fetchCategories = useCallback(async () => {
    setCatLoading(true);
    try {
      const res = await getCategories();
      setCategories(res.data.data.rows || []);
    } catch {
      setApiError('Gagal memuat kategori.');
    } finally {
      setCatLoading(false);
    }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
    if (errors.photo) setErrors((p) => ({ ...p, photo: '' }));
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const validate = () => {
    const errs = {};
    if (!form.category_id) errs.category_id = 'Pilih kategori';
    if (!form.title || form.title.length < 3) errs.title = 'Judul minimal 3 karakter';
    if (!form.description || form.description.length < 3) errs.description = 'Deskripsi minimal 3 karakter';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    const formData = new FormData();
    formData.append('category_id', form.category_id);
    formData.append('title', form.title);
    formData.append('description', form.description);
    if (photo) formData.append('photo', photo);

    setSubmitting(true);
    setApiError('');
    setApiSuccess('');
    try {
      const res = await createComplaint(formData);
      const msg = res?.data?.message || 'Pengaduan berhasil dibuat.';
      setApiSuccess(msg);
      setTimeout(() => navigate('/user/complaints'), 1400);
    } catch (err) {
      const msg = err.response?.data?.message || 'Gagal membuat pengaduan.';
      setApiError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (catLoading) return <LoadingComp fullPage />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>Buat Pengaduan</h2>
        <p className={styles.pageSubtitle}>Sampaikan pengaduan Anda kepada kami</p>
      </div>

      <div className={styles.card}>
        {apiError && <div className={styles.errorMsg}>{apiError}</div>}
        {apiSuccess && <div className={styles.successMsg}>{apiSuccess}</div>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <FormField label="Kategori" error={errors.category_id} required>
            <FormSelect name="category_id" value={form.category_id} onChange={handleChange} error={errors.category_id}>
              <option value="">-- Pilih Kategori --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </FormSelect>
          </FormField>

          <FormField label="Judul Pengaduan" error={errors.title} required>
            <FormInput
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Tulis judul pengaduan yang jelas..."
              error={errors.title}
              maxLength={100}
            />
          </FormField>

          <FormField label="Deskripsi" error={errors.description} required>
            <FormTextarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Jelaskan pengaduan Anda secara detail..."
              rows={6}
              error={errors.description}
            />
          </FormField>

          <FormField label="Foto (Opsional)" error={errors.photo}>
            {photoPreview ? (
              <div className={styles.photoPreview}>
                <img src={photoPreview} alt="Preview" className={styles.previewImg} />
                <button type="button" className={styles.removePhoto} onClick={removePhoto}>✕ Hapus foto</button>
              </div>
            ) : (
              <label className={styles.photoLabel}>
                <input type="file" accept="image/*" onChange={handlePhoto} className={styles.photoInput} />
                <div className={styles.photoPlaceholder}>
                  <span>Klik untuk upload foto</span>
                  <span className={styles.photoHint}>JPG, PNG, GIF (maks 10MB)</span>
                </div>
              </label>
            )}
          </FormField>

          <div className={styles.formActions}>
            <Btn variant="ghost" type="button" onClick={() => navigate(-1)} disabled={submitting}>
              Batal
            </Btn>
            <Btn variant="primary" type="submit" size="lg" disabled={submitting}>
              {submitting ? 'Mengirim...' : 'Kirim Pengaduan'}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
