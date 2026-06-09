import { useState, useEffect, useCallback } from 'react';
import {
  getCategories, createCategory, updateCategory, deleteCategory
} from '../../api/category.api';
import TableComp from '../../components/TableComp';
import PaginationComp from '../../components/PaginationComp';
import SearchComp from '../../components/SearchComp';
import ModalComp from '../../components/ModalComp';
import LoadingComp from '../../components/LoadingComp';
import { Btn, FormField, FormInput, FormTextarea } from '../../components/FormComp';
import styles from './Complaint.module.css';

const EMPTY_FORM = { name: '', description: '' };

export default function AdminCategories() {
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, total_page: 1 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formModal, setFormModal] = useState({ open: false, mode: 'create', item: null });
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formLoading, setFormLoading] = useState(false);

  const [deleteModal, setDeleteModal] = useState({ open: false, item: null });
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchData = useCallback(async (page = 1, searchVal = search, sortVal = sort) => {
    setLoading(true);
    setError('');
    try {
      const res = await getCategories({ page, limit: 10, search: searchVal, sort: sortVal });
      setData(res.data.data.rows || []);
      setPagination(res.data.data.pagination);
    } catch {
      setError('Gagal memuat data kategori.');
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  useEffect(() => { fetchData(1); }, []);

  const handleSearch = (val) => { setSearch(val); fetchData(1, val, sort); };
  const handleSort = (val) => { setSort(val); fetchData(1, search, val); };
  const handlePage = (page) => fetchData(page, search, sort);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormModal({ open: true, mode: 'create', item: null });
  };

  const openEdit = (item) => {
    setForm({ name: item.name, description: item.description });
    setFormErrors({});
    setFormModal({ open: true, mode: 'edit', item });
  };

  const closeForm = () => setFormModal({ open: false, mode: 'create', item: null });

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 3) errs.name = 'Nama minimal 3 karakter';
    if (!form.description.trim() || form.description.trim().length < 3) errs.description = 'Deskripsi minimal 3 karakter';
    return errs;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length > 0) { setFormErrors(errs); return; }

    setFormLoading(true);
    setError('');
    try {
      if (formModal.mode === 'create') {
        await createCategory(form);
      } else {
        await updateCategory(formModal.item.id, form);
      }
      closeForm();
      fetchData(pagination.current_page, search, sort);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal menyimpan kategori.');
    } finally {
      setFormLoading(false);
    }
  };

  const openDelete = (item) => setDeleteModal({ open: true, item });
  const closeDelete = () => setDeleteModal({ open: false, item: null });
  const handleDelete = async () => {
    setDeleteLoading(true);
    setError('');
    try {
      await deleteCategory(deleteModal.item.id);
      closeDelete();
      fetchData(pagination.current_page, search, sort);
    } catch {
      setError('Gagal menghapus kategori.');
      closeDelete();
    } finally {
      setDeleteLoading(false);
    }
  };

  const columns = [
    { key: 'no', label: 'No', render: (_, idx) => (pagination.current_page - 1) * 10 + idx + 1 },
    { key: 'name', label: 'Nama', render: (row) => <strong>{row.name}</strong> },
    { key: 'description', label: 'Deskripsi', render: (row) => <span className={styles.titleCell}>{row.description}</span> },
    {
      key: 'action', label: 'Aksi',
      render: (row) => (
        <div className={styles.actions}>
          <Btn variant="outline" size="sm" onClick={() => openEdit(row)}>Edit</Btn>
          <Btn variant="danger" size="sm" onClick={() => openDelete(row)}>Hapus</Btn>
        </div>
      )
    },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Categories</h2>
          <p className={styles.pageSubtitle}>Kelola kategori pengaduan</p>
        </div>
        <Btn variant="primary" size="md" onClick={openCreate}>+ Tambah Kategori</Btn>
      </div>
      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.card}>
        <div className={styles.toolbar}>
          <SearchComp value={search} onChange={handleSearch} sort={sort} onSortChange={handleSort} placeholder="Cari kategori..." />
        </div>
        {loading ? <LoadingComp /> : (
          <>
            <TableComp columns={columns} data={data} emptyMessage="Tidak ada kategori." />
            <PaginationComp currentPage={pagination.current_page} totalPage={pagination.total_page} onPageChange={handlePage} />
          </>
        )}
      </div>

      <ModalComp
        isOpen={formModal.open}
        onClose={closeForm}
        title={formModal.mode === 'create' ? 'Tambah Kategori' : 'Edit Kategori'}
        size="md"
      >
        <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
          <FormField label="Nama Kategori" error={formErrors.name} required>
            <FormInput
              type="text"
              value={form.name}
              onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); setFormErrors((p) => ({ ...p, name: '' })); }}
              placeholder="Nama kategori"
              error={formErrors.name}
            />
          </FormField>
          <FormField label="Deskripsi" error={formErrors.description} required>
            <FormTextarea
              value={form.description}
              onChange={(e) => { setForm((p) => ({ ...p, description: e.target.value })); setFormErrors((p) => ({ ...p, description: '' })); }}
              placeholder="Deskripsi kategori"
              rows={3}
              error={formErrors.description}
            />
          </FormField>
          <div className={styles.modalActions}>
            <Btn variant="ghost" type="button" onClick={closeForm} disabled={formLoading}>Batal</Btn>
            <Btn variant="primary" type="submit" disabled={formLoading}>
              {formLoading ? 'Menyimpan...' : 'Simpan'}
            </Btn>
          </div>
        </form>
      </ModalComp>

      <ModalComp isOpen={deleteModal.open} onClose={closeDelete} title="Hapus Kategori" size="sm">
        <p className={styles.confirmText}>
          Yakin ingin menghapus kategori <strong>"{deleteModal.item?.name}"</strong>?
        </p>
        <div className={styles.modalActions}>
          <Btn variant="ghost" onClick={closeDelete} disabled={deleteLoading}>Batal</Btn>
          <Btn variant="danger" onClick={handleDelete} disabled={deleteLoading}>
            {deleteLoading ? 'Menghapus...' : 'Ya, Hapus'}
          </Btn>
        </div>
      </ModalComp>
    </div>
  );
}
