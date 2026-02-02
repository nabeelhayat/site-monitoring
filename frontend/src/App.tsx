import { useState, useEffect } from 'react';
import { apiService } from './services/api';
import type { Site, FilterState } from './types';
import FilterSection from './components/FilterSection';
import LoadCurrentChart from './components/LoadCurrentChart';
import PowerSourceChart from './components/PowerSourceChart';
import { formatDate } from './utils/helpers';

function App() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    siteId: '',
    dateRange: {
      startDate: formatDate(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)), // 7 days ago
      endDate: formatDate(new Date()),
    },
  });

  useEffect(() => {
    loadSites();
  }, []);

  const loadSites = async () => {
    try {
      const data = await apiService.getSites();
      setSites(data);
      if (data.length > 0) {
        setFilters(prev => ({ ...prev, siteId: data[0].site_id }));
      }
    } catch (err) {
      setError('Failed to load sites');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Site Power Monitoring Dashboard
          </h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <FilterSection
          sites={sites}
          filters={filters}
          onFilterChange={setFilters}
        />

        {filters.siteId && (
          <>
            <LoadCurrentChart
              siteId={filters.siteId}
              dateRange={filters.dateRange}
            />

            <PowerSourceChart
              siteId={filters.siteId}
              dateRange={filters.dateRange}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
