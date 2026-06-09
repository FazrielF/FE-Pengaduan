import styles from './FormComp.module.css';

export function FormField({ label, error, required, children }) {
  return (
    <div className={styles.field}>
      {label && (
        <label className={styles.label}>
          {label}
          {required && <span className={styles.required}> *</span>}
        </label>
      )}
      {children}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export function FormInput({ error, ...props }) {
  return (
    <input
      {...props}
      className={`${styles.input} ${error ? styles.inputError : ''}`}
    />
  );
}

export function FormTextarea({ error, rows = 4, ...props }) {
  return (
    <textarea
      {...props}
      rows={rows}
      className={`${styles.textarea} ${error ? styles.inputError : ''}`}
    />
  );
}

export function FormSelect({ error, children, ...props }) {
  return (
    <select
      {...props}
      className={`${styles.select} ${error ? styles.inputError : ''}`}
    >
      {children}
    </select>
  );
}

export function FormActions({ children }) {
  return <div className={styles.actions}>{children}</div>;
}

export function Btn({ variant = 'primary', size = 'md', children, ...props }) {
  return (
    <button
      {...props}
      className={`${styles.btn} ${styles[`btn-${variant}`]} ${styles[`btn-${size}`]}`}
    >
      {children}
    </button>
  );
}

export default {
  FormField,
  FormInput,
  FormTextarea,
  FormSelect,
  FormActions,
  Btn,
};  

