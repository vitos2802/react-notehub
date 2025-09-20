import css from './SearchBox.module.css';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';

interface SearchBoxProps {
  onSearch: (query: string) => void; // Callback function to handle search input
}

export default function SearchBox({ onSearch }: SearchBoxProps) {
  const [query, setQuery] = useState('');

  const debounceSearch = useDebouncedCallback((value: string) => {
    onSearch(value);
  }, 300);

  const updateQuery = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    debounceSearch(value);
  };
  return (
    <input
      type="text"
      placeholder="Search notes..."
      className={css.input}
      value={query}
      onChange={updateQuery}
    />
  );
}
