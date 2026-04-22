import { useState } from 'react';
import './FilterDropdown.css';

function FilterDropdown({ label, value, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  function handleOptionSelect(option) {
    onChange(option);
    setIsOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div
      className="control-group dropdown-group"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        className="dropdown-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <small>{label}</small>
        <strong>{value}</strong>
        <span className={`dropdown-chevron ${isOpen ? 'open' : ''}`} aria-hidden="true">
          ▾
        </span>
      </button>

      {isOpen && (
        <ul className="dropdown-menu" role="listbox" aria-label={label}>
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                className={`dropdown-option ${option === value ? 'active' : ''}`}
                onClick={() => handleOptionSelect(option)}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default FilterDropdown;