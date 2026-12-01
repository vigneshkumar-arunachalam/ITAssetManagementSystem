import { useState, useEffect, useRef } from 'react';

export default function SearchableDropdown({
  options = [],
  value = '',
  onChange,
  placeholder = 'Select...',
  displayKey = 'label',
  valueKey = 'value',
  searchKeys = ['label'],
  disabled = false,
  loading = false,
  label,
  required = false,
  style = {}
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  // Get selected option
  const selectedOption = options.find(opt => opt[valueKey] === value);
  const displayText = selectedOption ? selectedOption[displayKey] : '';

  // Filter options
  const filteredOptions = options.filter(option => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return searchKeys.some(key => {
      const val = option[key];
      return val && val.toString().toLowerCase().includes(searchLower);
    });
  });

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
        setHighlightedIndex(0);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ✅ Auto-focus input when dropdown opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      // Use setTimeout to ensure input is rendered
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Scroll highlighted option into view
  useEffect(() => {
    if (isOpen && listRef.current) {
      const highlighted = listRef.current.children[highlightedIndex];
      if (highlighted) {
        highlighted.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    setIsOpen(prev => !prev);
    setSearchTerm('');
    setHighlightedIndex(0);
  };

  const handleSelect = (option) => {
    onChange({
      target: {
        name: style.name || '',
        value: option[valueKey]
      }
    }, option);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClear = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onChange({
      target: {
        name: style.name || '',
        value: ''
      }
    }, null);
    setSearchTerm('');
    setIsOpen(false);
  };

  // ✅ Separate handlers for input events
  const handleInputChange = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchTerm(e.target.value);
    setHighlightedIndex(0);
  };

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev =>
          prev < filteredOptions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchTerm('');
        break;
      case 'Tab':
        setIsOpen(false);
        setSearchTerm('');
        break;
      default:
        break;
    }
  };

  return (
    <div ref={dropdownRef} style={{ ...styles.container, ...style }}>
      {label && (
        <label style={styles.label}>
          {label} {required && '*'}
        </label>
      )}

      <div
        style={{
          ...styles.inputWrapper,
          ...(disabled ? styles.inputWrapperDisabled : {}),
          ...(isOpen ? styles.inputWrapperOpen : {})
        }}
        onClick={handleToggle}
      >
        {isOpen ? (
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onClick={(e) => e.stopPropagation()}
            placeholder={selectedOption ? displayText : placeholder}
            style={styles.searchInput}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        ) : (
          <span style={selectedOption ? styles.selectedText : styles.placeholderText}>
            {displayText || placeholder}
          </span>
        )}

        <div style={styles.iconsWrapper}>
          {selectedOption && !disabled && (
            <span
              style={styles.clearIcon}
              onClick={handleClear}
              onMouseDown={(e) => e.preventDefault()}
              title="Clear"
            >
              ✕
            </span>
          )}
          <span style={styles.arrowIcon}>
            {isOpen ? '▲' : '▼'}
          </span>
        </div>
      </div>

      {isOpen && (
        <div style={styles.dropdownList} ref={listRef}>
          {loading ? (
            <div style={styles.noOptions}>Loading...</div>
          ) : filteredOptions.length === 0 ? (
            <div style={styles.noOptions}>No results found</div>
          ) : (
            filteredOptions.map((option, index) => {
              const isSelected = option[valueKey] === value;
              const isHighlighted = index === highlightedIndex;

              return (
                <div
                  key={option[valueKey]}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(e) => e.preventDefault()} // ✅ Prevent blur
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSelect(option);
                  }}
                  style={{
                    ...styles.option,
                    ...(isHighlighted ? styles.optionHighlighted : {}),
                    ...(isSelected ? styles.optionSelected : {})
                  }}
                >
                  <div style={styles.optionContent}>
                    <span style={styles.optionLabel}>
                      {option[displayKey]}
                    </span>
                    {option.subLabel && (
                      <span style={styles.optionSubLabel}>
                        {option.subLabel}
                      </span>
                    )}
                  </div>
                  {isSelected && <span style={styles.checkIcon}>✓</span>}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    width: '100%'
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#334155'
  },
  inputWrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    cursor: 'pointer',
    minHeight: '42px',
    boxSizing: 'border-box',
    transition: 'border-color 0.2s'
  },
  inputWrapperOpen: {
    borderColor: '#2563eb',
    boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)'
  },
  inputWrapperDisabled: {
    backgroundColor: '#f3f4f6',
    cursor: 'not-allowed',
    opacity: 0.7
  },
  selectedText: {
    fontSize: '14px',
    color: '#0f172a',
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  placeholderText: {
    fontSize: '14px',
    color: '#94a3b8',
    flex: 1
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '14px',
    flex: 1,
    backgroundColor: 'transparent',
    width: '100%',
    color: '#0f172a',
    padding: 0,
    margin: 0
  },
  iconsWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginLeft: '8px'
  },
  clearIcon: {
    fontSize: '12px',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '2px 6px',
    borderRadius: '50%',
    backgroundColor: '#f1f5f9',
    lineHeight: 1
  },
  arrowIcon: {
    fontSize: '10px',
    color: '#64748b',
    lineHeight: 1
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: '4px',
    backgroundColor: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    boxShadow: '0 10px 25px rgba(15, 23, 42, 0.1)',
    maxHeight: '240px',
    overflowY: 'auto',
    zIndex: 1000,
    padding: '4px'
  },
  option: {
    padding: '10px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '14px',
    color: '#1e293b',
    transition: 'background-color 0.1s'
  },
  optionHighlighted: {
    backgroundColor: '#f1f5f9'
  },
  optionSelected: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontWeight: '500'
  },
  optionContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: 1
  },
  optionLabel: {
    fontSize: '14px'
  },
  optionSubLabel: {
    fontSize: '11px',
    color: '#94a3b8'
  },
  checkIcon: {
    color: '#2563eb',
    fontWeight: 'bold',
    marginLeft: '8px'
  },
  noOptions: {
    padding: '16px',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '13px'
  }
};