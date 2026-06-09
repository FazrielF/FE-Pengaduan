import { useState } from 'react';
import styles from './SearchComp.module.css';

function SearchComp({
  value,
  onChange,
  sort,
  onSortChange,
  placeholder = 'Cari...',
  showSort = true,
}) {
  const [inputValue, setInputValue] = useState(value || '');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      onChange(inputValue);
    }
  };

  const handleClear = () => {
    setInputValue('');
    onChange('');
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.searchBox}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={styles.input}
        />
        {inputValue && (
          <button className={styles.clearBtn} onClick={handleClear}>✕</button>
        )}
        <button
          className={styles.searchBtn}
          onClick={() => onChange(inputValue)}
        >
          Cari
        </button>
      </div>

      {showSort && (
        <button
          className={`${styles.sortBtn} ${sort === 'asc' ? styles.sortAsc : styles.sortDesc}`}
          onClick={() => onSortChange(sort === 'asc' ? 'desc' : 'asc')}
        >
          {sort === 'asc' ? '↑ Terlama' : '↓ Terbaru'}
        </button>
      )}
    </div>
  );
}

export default SearchComp;
