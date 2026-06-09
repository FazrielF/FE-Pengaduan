import styles from './LoadingComp.module.css';

function LoadingComp({ fullPage = false, text = 'Memuat data...' }) {
  if (fullPage) {
    return (
      <div className={styles.fullPage}>
        <div className={styles.spinner}></div>
        <p className={styles.text}>{text}</p>
      </div>
    );
  }
  return (
    <div className={styles.inline}>
      <div className={styles.spinnerSmall}></div>
      <span>{text}</span>
    </div>
  );
}

export default LoadingComp;
