
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Filter, DollarSign, X } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Job, JobFilters, ApiResponse } from '@/types';
import JobCard from '@/components/JobCard';

const Jobs = () => {
  const [filters, setFilters] = useState<JobFilters>({
    search: '',
    city: '',
    minSalary: undefined,
    maxSalary: undefined,
  });

  // Convert frontend filter names to backend parameter names
  const getApiParams = () => {
    const params: Record<string, any> = {};
    if (filters.search) params.search = filters.search;
    if (filters.city) params.city = filters.city;
    if (filters.minSalary) params.min_price = filters.minSalary;
    if (filters.maxSalary) params.max_price = filters.maxSalary;
    return params;
  };
  const [showFilters, setShowFilters] = useState(false);

  const { data: jobsResponse, isLoading, error } = useQuery<ApiResponse<Job[]>, Error>({
    queryKey: ['jobs', filters],
    queryFn: () => apiClient.getJobs(getApiParams()),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const jobs: Job[] = jobsResponse?.data || [];

  const handleFilterChange = (key: keyof JobFilters, value: string | number | undefined) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      city: '',
      minSalary: undefined,
      maxSalary: undefined,
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '' && value !== undefined);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Find Your Next Job
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Browse through our latest job opportunities
          </p>
        </div>

        {/* Loading State */}
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <div key={index} className="card animate-pulse">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          )}

          {/* Search and Filters */}
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search Bar */}
              <div className="flex-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search jobs by title, company, or keywords..."
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input-field pl-10 w-full"
                />
              </div>

              {/* Filter Toggle Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="btn-outline flex items-center space-x-2 lg:w-auto"
              >
                <Filter className="w-5 h-5" />
                <span>Filters</span>
                {hasActiveFilters && (
                  <span className="bg-primary-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {Object.values(filters).filter((v): v is string | number => v !== '' && v !== undefined).length}
                  </span>
                )}
              </button>
            </div>

            {/* Filters Panel */}
            {showFilters && (
              <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* City Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      City
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPin className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        placeholder="Enter city..."
                        value={filters.city || ''}
                        onChange={(e) => handleFilterChange('city', e.target.value)}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>

                  {/* Min Salary Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Min Salary
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="number"
                        placeholder="Min salary..."
                        value={filters.minSalary || ''}
                        onChange={(e) => handleFilterChange('minSalary', e.target.value ? Number(e.target.value) : undefined)}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>

                  {/* Max Salary Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Max Salary
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                      </div>
                      <input
                        type="number"
                        placeholder="Max salary..."
                        value={filters.maxSalary || ''}
                        onChange={(e) => handleFilterChange('maxSalary', e.target.value ? Number(e.target.value) : undefined)}
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </div>

                {/* Clear Filters */}
                {hasActiveFilters && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={clearFilters}
                      className="btn-outline flex items-center space-x-2 text-sm"
                    >
                      <X className="w-4 h-4" />
                      <span>Clear Filters</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Results Count */}
          <div className="mb-6 flex items-center justify-between">
            <p className="text-gray-600 dark:text-gray-400">
              {isLoading ? 'Loading...' : `${jobs.length} jobs found`}
            </p>
          </div>
        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <div className="text-red-600 dark:text-red-400 mb-4">
              <Search className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Error loading jobs</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Something went wrong while fetching jobs. Please try again later.
              </p>
            </div>
          </div>
        )}

        {/* No Results */}
        {!isLoading && !error && jobs.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <Search className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No jobs found</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your search criteria or check back later for new opportunities.
              </p>
            </div>
          </div>
        )}

        {/* Jobs Grid */}
        {!isLoading && !error && jobs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.map((job: Job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;

