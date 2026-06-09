import styles from './PaginationComp.module.css';

function PaginationComp({ currentPage, totalPage, onPageChange }) {
  if (totalPage <= 1) return null;

  const pages = [];
  const delta = 2;
  const range = [];

  for (
    let i = Math.max(2, currentPage - delta);
    i <= Math.min(totalPage - 1, currentPage + delta);
    i++
  ) {
    range.push(i);
  }

  if (currentPage - delta > 2) range.unshift('...');
  if (currentPage + delta < totalPage - 1) range.push('...');

  pages.push(1);
  pages.push(...range);
  if (totalPage > 1) pages.push(totalPage);

  return (
    <div className={styles.pagination}>
      <button
        className={styles.btn}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        ← Prev
      </button>

      {pages.map((page, idx) =>
        page === '...' ? (
          <span key={`ellipsis-${idx}`} className={styles.ellipsis}>…</span>
        ) : (
          <button
            key={page}
            className={`${styles.btn} ${currentPage === page ? styles.active : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        )
      )}

      <button
        className={styles.btn}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPage}
      >
        Next →
      </button>
    </div>
  );
}

export default PaginationComp;
