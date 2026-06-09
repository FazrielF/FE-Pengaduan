import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register as registerApi } from '../api/auth.api';
import { FormField, FormInput, Btn } from '../components/FormComp';
import styles from './Auth.module.css';

export default function Register() {
  const [form, setForm] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.username) errs.username = 'Username wajib diisi';
    if (!form.name || form.name.length < 3)
      errs.name = 'Nama minimal 3 karakter';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email))
      errs.email = 'Email tidak valid';
    if (!form.password || form.password.length < 3)
      errs.password = 'Password minimal 3 karakter';
    if (!form.phone || form.phone.length < 10)
      errs.phone = 'Nomor telepon minimal 10 digit';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    if (apiError) setApiError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setLoading(true);
    setApiError('');
    try {
      await registerApi(form);
      navigate('/', {
        state: { message: 'Registrasi berhasil! Silakan masuk.' },
      });
    } catch (err) {
      const msg = err.response?.data?.data;
      setApiError(typeof msg === 'string' ? msg : 'Registrasi gagal. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={`${styles.card} ${styles.cardWide}`}>
        <div className={styles.cardHeader}>
          <h1 className={styles.title}>Buat Akun Baru</h1>
          <p className={styles.subtitle}>Sistem Layanan Pengaduan Masyarakat</p>
        </div>
        {apiError && (
          <div className={styles.alertError}>{apiError}</div>
        )}
        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <div className={styles.grid2}>
            <FormField label="Username" error={errors.username} required>
              <FormInput
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="Pilih username unik"
                error={errors.username}
              />
            </FormField>

            <FormField label="Nama Lengkap" error={errors.name} required>
              <FormInput
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nama lengkap Anda"
                error={errors.name}
              />
            </FormField>

            <FormField label="Email" error={errors.email} required>
              <FormInput
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="email@contoh.com"
                error={errors.email}
              />
            </FormField>

            <FormField label="Nomor Telepon" error={errors.phone} required>
              <FormInput
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
                error={errors.phone}
              />
            </FormField>
          </div>

          <FormField label="Password" error={errors.password} required>
            <FormInput
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Minimal 3 karakter"
              error={errors.password}
            />
          </FormField>

          <Btn
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            style={{ width: '100%', marginTop: '8px' }}
          >
            {loading ? 'Mendaftar...' : 'Daftar Sekarang'}
          </Btn>
        </form>
        <p className={styles.footer}>
          Sudah punya akun?{' '}
          <Link to="/" className={styles.link}>
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
