import { CATEGORIES } from '../data/events';

export default function CategoryFilters({ selected, onSelect, counts }) {
  return (
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Category filters">
      {CATEGORIES.map((cat) => {
        const isActive =
          selected === cat || (cat === 'All' && (!selected || selected === 'All'));
        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 whitespace-nowrap border focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1 ${
              isActive
                ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white border-transparent shadow-md'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-purple-300 hover:text-purple-600 dark:hover:text-purple-400'
            }`}
            aria-pressed={isActive}
          >
            {cat}
            {counts && counts[cat] !== undefined && (
              <span
                className={`ml-1.5 text-xs ${
                  isActive ? 'text-white/80' : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {counts[cat]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
