import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatsCard({ icon: Icon, iconBg, iconColor, label, value, trend, trendLabel, subtitle }) {
  const isPositive = trend >= 0;

  return (
    <div className="card p-5 hover:shadow-card-hover transition-all cursor-default">
      <div className="flex items-start justify-between">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconBg || 'bg-purple-100 dark:bg-purple-900/30'}`}>
          {Icon && <Icon className={`w-6 h-6 ${iconColor || 'text-purple-600'}`} />}
        </div>
        {trend !== undefined && (
          <div
            className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${
              isPositive
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {(trendLabel || subtitle) && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{trendLabel || subtitle}</p>
        )}
      </div>
    </div>
  );
}
