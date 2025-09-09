import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { Heart, MapPin, DollarSign, Clock, Building } from 'lucide-react';
import { Job } from '@/types';
import { formatCurrency, formatRelativeTime, generateInitials } from '@/utils';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';

interface JobCardProps {
  job: Job;
}

const JobCard: React.FC<JobCardProps> = ({ job }) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const queryClient = useQueryClient();

  // Check if this job is in user's favorites
  const { data: favoritesResponse, error: favoritesError } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => apiClient.getFavorites(),
    enabled: isAuthenticated, // Only fetch if authenticated
    retry: false, // Don't retry on error
  });

  // Debug: Log favorites error if any
  if (favoritesError) {
    console.error('Favorites error:', favoritesError);
  }

  // Update favorite state when favorites data changes
  useEffect(() => {
    if (favoritesResponse?.data) {
      const isJobFavorited = favoritesResponse.data.some(
        (favorite: any) => favorite.job_id === job._id || favorite._id === job._id
      );
      setIsFavorite(isJobFavorited);
    }
  }, [favoritesResponse, job._id]);

  const addFavoriteMutation = useMutation({
    mutationFn: () => apiClient.addFavorite(job._id),
    onSuccess: () => {
      setIsFavorite(true);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: () => {
      // Find the favorite ID for this job
      const favorite = favoritesResponse?.data?.find(
        (favorite: any) => favorite.job_id === job._id || favorite._id === job._id
      );
      return apiClient.removeFavorite(favorite?._id || job._id);
    },
    onSuccess: () => {
      setIsFavorite(false);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const handleFavoriteToggle = () => {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      window.location.href = '/login';
      return;
    }

    if (isFavorite) {
      removeFavoriteMutation.mutate();
    } else {
      addFavoriteMutation.mutate();
    }
  };

  const canFavorite = isAuthenticated; // Allow all authenticated users to favorite

  return (
    <div className="card hover:shadow-lg transition-shadow duration-300 group">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {/* Company Logo/Initials */}
                  {job.images && Array.isArray(job.images) && job.images.length > 0 ? (
          <img
            src={job.images[0]}
              alt="Company logo"
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
              <span className="text-primary-600 dark:text-primary-400 font-semibold text-sm">
                {generateInitials(job.title)}
              </span>
            </div>
          )}
          
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
              {job.title}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <Building className="w-4 h-4" />
              <span>{job.district || 'Company'}</span>
            </div>
          </div>
        </div>

        {/* Favorite Button */}
        {canFavorite && (
          <button
            onClick={handleFavoriteToggle}
            disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
            className={`
              p-2 rounded-lg transition-colors duration-200
              ${isFavorite
                ? 'text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-900/20'
                : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
              }
            `}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Description */}
      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
        {job.description}
      </p>

      {/* Features/Tags */}
      {job.features && Array.isArray(job.features) && job.features.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {job.features.slice(0, 3).map((feature, index) => (
            <span
              key={index}
              className="badge badge-secondary text-xs px-2 py-1"
            >
              {feature}
            </span>
          ))}
          {job.features.length > 3 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              +{job.features.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Location and Salary */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <MapPin className="w-4 h-4" />
          <span>{job.city}</span>
          {job.district && <span>• {job.district}</span>}
        </div>
        
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <DollarSign className="w-4 h-4" />
          <span className="font-medium text-gray-900 dark:text-white">
            {formatCurrency(job.price)}
          </span>
          <span>/year</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{job.created_at ? formatRelativeTime(job.created_at) : 'Recently'}</span>
        </div>

        <Link
          to={`/jobs/${job._id}`}
          className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium transition-colors duration-200"
        >
          View Details →
        </Link>
      </div>
    </div>
  );
};

export default JobCard;

