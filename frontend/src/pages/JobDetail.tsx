import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  MapPin, 
  DollarSign, 
  Clock, 
  Building, 
  Heart, 
  Send, 
  ArrowLeft
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency, formatRelativeTime, generateInitials } from '@/utils';
import JobApplicationForm from '@/components/JobApplicationForm';
import { Link } from 'react-router-dom';

const JobDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [isFavorite, setIsFavorite] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const queryClient = useQueryClient();

  const { data: jobResponse, isLoading, error } = useQuery({
    queryKey: ['job', id],
    queryFn: () => apiClient.getJob(id!),
    enabled: !!id,
  });

  const addFavoriteMutation = useMutation({
    mutationFn: () => apiClient.addFavorite(id!),
    onSuccess: () => {
      setIsFavorite(true);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: () => apiClient.removeFavorite(id!),
    onSuccess: () => {
      setIsFavorite(false);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });

  const submitApplicationMutation = useMutation({
    mutationFn: (data: FormData) => apiClient.submitApplication(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
      setShowApplyForm(false);
      setShowSuccessMessage(true);
      // Hide success message after 5 seconds
      setTimeout(() => setShowSuccessMessage(false), 5000);
    },
  });

  const handleSubmitApplication = async (data: FormData) => {
    await submitApplicationMutation.mutateAsync(data);
  };

  const job = jobResponse?.data;

  const handleFavoriteToggle = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isFavorite) {
      removeFavoriteMutation.mutate();
    } else {
      addFavoriteMutation.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-red-600 dark:text-red-400 mb-4">
            <Building className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Job not found</h3>
            <p className="text-gray-600 dark:text-gray-400">
              The job you're looking for doesn't exist or has been removed.
            </p>
            <Link to="/jobs" className="btn-primary mt-4 inline-flex items-center space-x-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Jobs</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Message */}
        {showSuccessMessage && (
          <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800 dark:text-green-200">
                  Application submitted successfully! The employer will review your application and get back to you soon.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Back Button */}
        <div className="mb-6">
          <Link
            to="/jobs"
            className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Jobs</span>
          </Link>
        </div>

        {/* Job Header */}
        <div className="card mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start space-x-4">
              {/* Company Logo/Initials */}
                          {job.images && Array.isArray(job.images) && job.images.length > 0 ? (
              <img
                src={job.images[0]}
                  alt="Company logo"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              ) : (
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                  <span className="text-primary-600 dark:text-primary-400 font-semibold text-lg">
                    {generateInitials(job.title)}
                  </span>
                </div>
              )}
              
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  {job.title}
                </h1>
                <div className="flex items-center space-x-4 text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Building className="w-4 h-4" />
                    <span>{job.district || 'Company'}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{job.city}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>{formatRelativeTime(job.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Favorite Button */}
            {isAuthenticated && user?.role === 'job_seeker' && (
              <button
                onClick={handleFavoriteToggle}
                disabled={addFavoriteMutation.isPending || removeFavoriteMutation.isPending}
                className={`
                  p-3 rounded-lg transition-colors duration-200
                  ${isFavorite
                    ? 'text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-900/20'
                    : 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                  }
                `}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Heart className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}
          </div>

          {/* Salary */}
          <div className="flex items-center space-x-2 text-2xl font-bold text-primary-600 dark:text-primary-400 mb-6">
            <DollarSign className="w-6 h-6" />
            <span>{formatCurrency(job.price)}</span>
            <span className="text-lg font-normal text-gray-600 dark:text-gray-400">/year</span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {isAuthenticated && user?.role === 'job_seeker' ? (
              <button
                onClick={() => setShowApplyForm(true)}
                className="btn-primary flex items-center justify-center space-x-2 py-3"
              >
                <Send className="w-5 h-5" />
                <span>Apply Now</span>
              </button>
            ) : !isAuthenticated ? (
              <Link
                to="/login"
                className="btn-primary flex items-center justify-center space-x-2 py-3"
              >
                <Send className="w-5 h-5" />
                <span>Login to Apply</span>
              </Link>
            ) : null}
            
            <Link
              to="/jobs"
              className="btn-outline flex items-center justify-center space-x-2 py-3"
            >
              <Building className="w-5 h-5" />
              <span>Browse More Jobs</span>
            </Link>
          </div>
        </div>

        {/* Job Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Job Description
              </h2>
              <div className="prose dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {job.description}
                </p>
              </div>
            </div>

            {/* Requirements & Benefits */}
            {job.features && Array.isArray(job.features) && job.features.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Requirements & Benefits
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {job.features.map((feature: string, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                      <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Images */}
            {job.images && Array.isArray(job.images) && job.images.length > 1 && (
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Company Images
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {job.images.slice(1).map((image: string, index: number) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Company image ${index + 2}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Summary */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Job Summary
              </h3>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Location</p>
                    <p className="text-gray-900 dark:text-white font-medium">{job.city}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <DollarSign className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Salary</p>
                    <p className="text-gray-900 dark:text-white font-medium">{formatCurrency(job.price)}/year</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Posted</p>
                    <p className="text-gray-900 dark:text-white font-medium">{formatRelativeTime(job.created_at)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Job Application Form Modal */}
      {showApplyForm && job && (
        <JobApplicationForm
          job={job}
          onClose={() => setShowApplyForm(false)}
          onSubmit={handleSubmitApplication}
          isLoading={submitApplicationMutation.isPending}
        />
      )}
    </div>
  );
};

export default JobDetail;

