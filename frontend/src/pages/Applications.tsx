import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Briefcase, Clock, CheckCircle, XCircle, AlertCircle, 
  Eye, FileText, MapPin, DollarSign, Calendar, Trash2,
  Filter
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { JobApplication } from '@/types';
import { formatCurrency, formatRelativeTime } from '@/utils';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

const Applications = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data: applicationsResponse, isLoading, error } = useQuery({
    queryKey: ['applications', statusFilter],
    queryFn: () => apiClient.getApplications(statusFilter || undefined),
    enabled: isAuthenticated,
  });

  const withdrawMutation = useMutation({
    mutationFn: (applicationId: string) => apiClient.withdrawApplication(applicationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] });
    },
  });

  const applications = applicationsResponse?.data || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'shortlisted':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'interviewed':
        return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400';
      case 'accepted':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'reviewed':
        return <Eye className="w-4 h-4" />;
      case 'shortlisted':
        return <AlertCircle className="w-4 h-4" />;
      case 'interviewed':
        return <Calendar className="w-4 h-4" />;
      case 'accepted':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      case 'withdrawn':
        return <Trash2 className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const handleWithdraw = (applicationId: string) => {
    if (!applicationId) {
      console.error('Cannot withdraw application: missing application ID');
      return;
    }
    if (window.confirm('Are you sure you want to withdraw this application?')) {
      withdrawMutation.mutate(applicationId);
    }
  };

  const canWithdraw = (status: string) => {
    return ['pending', 'reviewed'].includes(status);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-gray-400 dark:text-gray-500 mb-4">
            <Briefcase className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Please log in</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              You need to be logged in to view your applications.
            </p>
            <Link
              to="/login"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <span>Login</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading applications...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="text-red-600 dark:text-red-400 mb-4">
            <Briefcase className="w-16 h-16 mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Error loading applications</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Something went wrong while fetching your applications. Please try again later.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your job applications and their status
          </p>
        </div>

        {/* Filter */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by status:</span>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
            >
              <option value="">All Applications</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interviewed">Interviewed</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>
        </div>

        {/* Applications Count */}
        <div className="mb-6">
          <p className="text-gray-600 dark:text-gray-400">
            {applications.length} application{applications.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* No Applications */}
        {applications.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 dark:text-gray-500 mb-4">
              <Briefcase className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No applications yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start applying to jobs to see your applications here.
              </p>
              <Link
                to="/jobs"
                className="btn-primary inline-flex items-center space-x-2"
              >
                <Briefcase className="w-4 h-4" />
                <span>Browse Jobs</span>
              </Link>
            </div>
          </div>
        )}

        {/* Applications List */}
        {applications.length > 0 && (
          <div className="space-y-6">
            {applications.map((application: JobApplication, index: number) => (
              <div key={`application-${application._id}-${index}`} className="card hover:shadow-lg transition-shadow duration-300">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Job Info */}
                    <div className="flex items-start space-x-4 mb-4">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                        <Briefcase className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                          {application.job?.title || 'Unknown Job'}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <span className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{application.job?.city || 'Unknown Location'}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            <DollarSign className="w-4 h-4" />
                            <span>{application.job ? formatCurrency(application.job.price) : 'Unknown Salary'}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Application Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Applied</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatRelativeTime(application.applied_at)}
                        </p>
                      </div>
                      {application.reviewed_at && (
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Reviewed</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {formatRelativeTime(application.reviewed_at)}
                          </p>
                        </div>
                      )}
                      {application.interview_date && (
                        <div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">Interview Date</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {new Date(application.interview_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Status */}
                    <div className="flex items-center space-x-2 mb-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(application.status)}`}>
                        {getStatusIcon(application.status)}
                        <span className="ml-1 capitalize">{application.status}</span>
                      </span>
                    </div>

                    {/* Notes */}
                    {application.notes && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Notes:</p>
                        <p className="text-sm text-gray-900 dark:text-white">{application.notes}</p>
                      </div>
                    )}

                    {/* Rejection Reason */}
                    {application.rejection_reason && (
                      <div className="mb-3">
                        <p className="text-sm text-gray-600 dark:text-gray-400">Rejection Reason:</p>
                        <p className="text-sm text-red-600 dark:text-red-400">{application.rejection_reason}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-4">
                    <a
                      href={application.resume_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      title="View Resume"
                    >
                      <FileText className="w-4 h-4" />
                    </a>
                    {canWithdraw(application.status) && (
                      <button
                        onClick={() => handleWithdraw(application._id)}
                        disabled={withdrawMutation.isPending}
                        className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                        title="Withdraw Application"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Applications;
