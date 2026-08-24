import { Search, X, SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'newest', label: 'Newest' },
  { value: 'most_registered', label: 'Most Registered' },
  { value: 'closing_soon', label: 'Registration Closing Soon' },
];

export default function SearchBar({ search, onSearch, sort, onSort, onClear }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search events by title, organizer, or venue..."
          className="input pl-10 pr-9"
          aria-label="Search events"
        />
        {search && (
          <button
            onClick={() => onSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value)}
            className="input pl-9 pr-4 appearance-none cursor-pointer min-w-[180px]"
            aria-label="Sort events"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <button onClick={onClear} className="btn-secondary whitespace-nowrap">
          Clear Filters
        </button>
      </div>
    </div>
  );
}
