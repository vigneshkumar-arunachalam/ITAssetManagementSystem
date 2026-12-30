import { useState, useRef, useEffect, useMemo } from 'react';

export default function SearchableIssueTypeSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Search or select Issue Type...',
  inputStyle = {},
  inputClassName = 'w-full rounded-md border border-gray-300 bg-white px-3 py-2 pr-14 text-sm focus:border-blue-500 focus:outline-none',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  const selectedOption = useMemo(
    () => options.find((item) => String(item.id) === String(value)) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return options;
    return options.filter((item) =>
      String(item.issueTypeName || '').toLowerCase().includes(q)
    );
  }, [options, searchTerm]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    // Emit a synthetic event shaped like <select onChange={handleIssueTypeChange}>
    onChange({ target: { value: String(item.id) } });
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange({ target: { value: '' } });
    setSearchTerm('');
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <input
          type="text"
          style={inputStyle}
          className={inputClassName}
          placeholder={selectedOption ? selectedOption.issueTypeName : placeholder}
          value={isOpen ? searchTerm : selectedOption ? selectedOption.issueTypeName : ''}
          onFocus={() => {
            setIsOpen(true);
            setSearchTerm('');
          }}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            title="Clear selection"
            className="absolute right-7 text-xs text-gray-400 hover:text-gray-700"
          >
            ✕
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2.5 text-xs text-gray-500"
          tabIndex={-1}
        >
          ▼
        </button>
      </div>

      {isOpen && (
        <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-gray-200 bg-white py-1 text-sm shadow-lg">
          {filteredOptions.length === 0 ? (
            <li className="px-3 py-2 text-xs italic text-gray-400">
              No matching issue type found
            </li>
          ) : (
            filteredOptions.map((item) => {
              const isSelected = String(item.id) === String(value);
              return (
                <li
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`cursor-pointer px-3 py-2 transition ${
                    isSelected
                      ? 'bg-blue-600 font-medium text-white'
                      : 'text-gray-800 hover:bg-blue-50'
                  }`}
                >
                  {item.issueTypeName}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
