import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as loginApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { FormField, FormInput, Btn } from '../components/FormComp';
import styles from './Auth.module.css';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const errs = {};
    if (!form.username) errs.username = 'Username wajib diisi';
    if (!form.password) errs.password = 'Password wajib diisi';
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
      const res = await loginApi(form);
      const { user, token } = res.data.data;

      login({ user, token });
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } catch (err) {
      const msg = err.response?.data?.data;
      setApiError(
        typeof msg === 'string' ? msg : 'Username atau password salah.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h1 className={styles.title}>Masuk ke Akun</h1>
          <p className={styles.subtitle}>Sistem Layanan Pengaduan Masyarakat</p>
        </div>

        {apiError && (
          <div className={styles.alertError}>
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <FormField label="Username" error={errors.username} required>
            <FormInput
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Masukkan username"
              error={errors.username}
            />
          </FormField>

          <FormField label="Password" error={errors.password} required>
            <FormInput
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Masukkan password"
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
            {loading ? 'Memproses...' : 'Masuk'}
          </Btn>
        </form>

        <p className={styles.footer}>
          Belum punya akun?{' '}
          <Link to="/register" className={styles.link}>
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}

