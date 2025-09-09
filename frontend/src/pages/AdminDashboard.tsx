import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Users, Briefcase, MessageSquare, Heart, TrendingUp, 
  Eye, Edit, Trash2, Plus, Search, Download,
  MapPin, DollarSign, UserCheck,
  Activity, User as UserIcon
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { User, Job, Message, Favorite } from '@/types';
import { Link } from 'react-router-dom';
import SimpleChart from '@/components/SimpleChart';
import ViewEditModal from '@/components/ViewEditModal';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteType, setDeleteType] = useState<'user' | 'job' | 'message' | 'favorite'>('user');
  const [showViewEditModal, setShowViewEditModal] = useState(false);
  const [viewEditType, setViewEditType] = useState<'user' | 'job'>('user');
  const [viewEditData, setViewEditData] = useState<any>(null);
  const queryClient = useQueryClient();

  // Fetch all data for admin dashboard
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => apiClient.getAdminUsers(),
    enabled: activeTab === 'users',
  });

  const { data: jobs, isLoading: jobsLoading } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: () => apiClient.getAdminJobs(),
    enabled: activeTab === 'jobs',
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['admin-messages'],
    queryFn: () => apiClient.getAdminMessages(),
    enabled: activeTab === 'messages',
  });

  const { data: favorites, isLoading: favoritesLoading } = useQuery({
    queryKey: ['admin-favorites'],
    queryFn: () => apiClient.getAdminFavorites(),
    enabled: activeTab === 'favorites',
  });

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => apiClient.getAdminStats(),
    enabled: activeTab === 'overview',
  });

  // Delete mutations
  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => apiClient.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowDeleteModal(false);
    },
  });

  const deleteJobMutation = useMutation({
    mutationFn: (jobId: string) => apiClient.deleteAdminJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowDeleteModal(false);
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: (messageId: string) => apiClient.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-messages'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowDeleteModal(false);
    },
  });

  const deleteFavoriteMutation = useMutation({
    mutationFn: (favoriteId: string) => apiClient.deleteFavorite(favoriteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-favorites'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowDeleteModal(false);
    },
  });

  // Update mutations
  const updateUserMutation = useMutation({
    mutationFn: (data: any) => apiClient.updateAdminUser(data._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowViewEditModal(false);
    },
  });

  const updateJobMutation = useMutation({
    mutationFn: (data: any) => apiClient.updateAdminJob(data._id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowViewEditModal(false);
    },
  });

  // Real stats from API
  const realStats = [
    { 
      title: 'Total Users', 
      value: stats?.data?.total_users || '0', 
      icon: Users, 
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive'
    },
    { 
      title: 'Active Jobs', 
      value: stats?.data?.total_jobs || '0', 
      icon: Briefcase, 
      color: 'bg-green-500',
      change: '+8%',
      changeType: 'positive'
    },
    { 
      title: 'Messages', 
      value: stats?.data?.total_messages || '0', 
      icon: MessageSquare, 
      color: 'bg-purple-500',
      change: '+15%',
      changeType: 'positive'
    },
    { 
      title: 'Favorites', 
      value: stats?.data?.total_favorites || '0', 
      icon: Heart, 
      color: 'bg-red-500',
      change: '+5%',
      changeType: 'positive'
    },
  ];

  const tabs = [
    { id: 'overview', name: 'Overview', icon: TrendingUp },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'jobs', name: 'Jobs', icon: Briefcase },
    { id: 'messages', name: 'Messages', icon: MessageSquare },
    { id: 'favorites', name: 'Favorites', icon: Heart },
  ];

  const filteredUsers = users?.data?.filter((user: User) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const filteredJobs = jobs?.data?.filter((job: Job) =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.city.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const handleDelete = (item: any, type: 'user' | 'job' | 'message' | 'favorite') => {
    // Check if item exists and has a valid _id
    if (!item) {
      console.error('Cannot delete item: item is null or undefined');
      return;
    }
    
    // Debug: Log the item to see its structure
    console.log('Delete item:', item);
    console.log('Item _id:', item._id);
    console.log('Item id:', item.id);
    
    // Check for both _id and id (MongoDB vs Eloquent)
    const itemId = item._id || item.id;
    
    if (!itemId || typeof itemId !== 'string' || itemId.trim() === '') {
      console.error('Cannot delete item: missing or invalid id', item);
      return;
    }
    
    setSelectedItem(item);
    setDeleteType(type);
    setShowDeleteModal(true);
  };

  const handleViewEdit = (item: any, type: 'user' | 'job') => {
    setViewEditData(item);
    setViewEditType(type);
    setShowViewEditModal(true);
  };

  const handleSaveItem = (data: any) => {
    if (viewEditType === 'user') {
      updateUserMutation.mutate(data);
    } else {
      updateJobMutation.mutate(data);
    }
  };

  // Generate real chart data from database
  const generateChartData = () => {
    const userGrowthData = [0, 0, 0, 0, 0, 0]; // 6 months
    const jobCategoriesData = [0, 0, 0, 0, 0]; // 5 categories
    const jobCategoriesLabels = ['Technology', 'Marketing', 'Design', 'Sales', 'Other'];

    // Calculate user growth over last 6 months
    if (users?.data) {
      const now = new Date();
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
      
      users.data.forEach((user: User) => {
        const userDate = new Date(user.created_at);
        if (userDate >= sixMonthsAgo) {
          const monthIndex = userDate.getMonth();
          const currentMonth = now.getMonth();
          const monthDiff = currentMonth - monthIndex;
          if (monthDiff >= 0 && monthDiff < 6) {
            userGrowthData[5 - monthDiff]++;
          }
        }
      });
    }

    // Calculate job categories based on job title keywords
    if (jobs?.data) {
      jobs.data.forEach((job: Job) => {
        const title = job.title.toLowerCase();
        if (title.includes('developer') || title.includes('programmer') || title.includes('engineer') || title.includes('tech')) {
          jobCategoriesData[0]++; // Technology
        } else if (title.includes('marketing') || title.includes('social') || title.includes('content')) {
          jobCategoriesData[1]++; // Marketing
        } else if (title.includes('design') || title.includes('ui') || title.includes('ux') || title.includes('creative')) {
          jobCategoriesData[2]++; // Design
        } else if (title.includes('sales') || title.includes('business') || title.includes('account')) {
          jobCategoriesData[3]++; // Sales
        } else {
          jobCategoriesData[4]++; // Other
        }
      });
    }

    return {
      userGrowth: {
        data: userGrowthData,
        labels: ['6 months ago', '5 months ago', '4 months ago', '3 months ago', '2 months ago', 'Last month']
      },
      jobCategories: {
        data: jobCategoriesData,
        labels: jobCategoriesLabels
      }
    };
  };

  const chartData = generateChartData();

  const confirmDelete = () => {
    if (!selectedItem) return;

    // Get the correct ID (MongoDB _id or Eloquent id)
    const itemId = selectedItem._id || selectedItem.id;

    switch (deleteType) {
      case 'user':
        deleteUserMutation.mutate(itemId);
        break;
      case 'job':
        deleteJobMutation.mutate(itemId);
        break;
      case 'message':
        deleteMessageMutation.mutate(itemId);
        break;
      case 'favorite':
        deleteFavoriteMutation.mutate(itemId);
        break;
    }
  };

  const getDeleteModalTitle = () => {
    switch (deleteType) {
      case 'user':
        return `Delete User: ${selectedItem?.name}`;
      case 'job':
        return `Delete Job: ${selectedItem?.title}`;
      case 'message':
        return 'Delete Message';
      case 'favorite':
        return 'Delete Favorite';
      default:
        return 'Delete Item';
    }
  };

  const getDeleteModalMessage = () => {
    switch (deleteType) {
      case 'user':
        return `Are you sure you want to delete the user "${selectedItem?.name}"? This action cannot be undone.`;
      case 'job':
        return `Are you sure you want to delete the job "${selectedItem?.title}"? This action cannot be undone.`;
      case 'message':
        return 'Are you sure you want to delete this message? This action cannot be undone.';
      case 'favorite':
        return 'Are you sure you want to delete this favorite? This action cannot be undone.';
      default:
        return 'Are you sure you want to delete this item? This action cannot be undone.';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Manage your job finding platform
              </p>
            </div>
            <Link
              to="/admin/profile"
              className="btn-primary flex items-center space-x-2"
            >
              <UserIcon className="w-4 h-4" />
              <span>Profile</span>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8 border-b border-gray-200 dark:border-gray-700">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm
                    ${activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10 w-full max-w-md"
            />
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {realStats.map((stat, index) => {
                  const Icon = stat.icon;
                  return (
                    <div key={`stat-${stat.title}-${index}`} className="card">
                      <div className="flex items-center">
                        <div className={`${stat.color} p-3 rounded-lg`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                            {stat.title}
                          </p>
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            {stat.value}
                          </p>
                          <p className={`text-xs ${stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                            {stat.change} from last month
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* User Growth Chart */}
                <SimpleChart
                  data={chartData.userGrowth.data}
                  labels={chartData.userGrowth.labels}
                  title="User Growth"
                  type="bar"
                  color="#3B82F6"
                />

                {/* Job Categories Chart */}
                <SimpleChart
                  data={chartData.jobCategories.data}
                  labels={chartData.jobCategories.labels}
                  title="Job Categories"
                  type="pie"
                />
              </div>

              {/* Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Recent Users
                  </h3>
                  <div className="space-y-3">
                    {users?.data?.slice(0, 5).map((user: User, index: number) => (
                      <div key={user._id || user.id || `user-${index}`} className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <Users className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {user.email}
                          </p>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(user.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Recent Jobs
                  </h3>
                  <div className="space-y-3">
                    {jobs?.data?.slice(0, 5).map((job: Job, index: number) => (
                      <div key={job._id || job.id || `job-${index}`} className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-green-200 dark:bg-green-700 rounded-lg flex items-center justify-center">
                          <Briefcase className="w-4 h-4 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {job.title}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {job.city} • ${job.price.toLocaleString()}
                          </p>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(job.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  All Users ({filteredUsers.length})
                </h3>
                <button className="btn-primary flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>

              {usersLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredUsers.map((user: User, index: number) => (
                        <tr key={user._id || user.id || `user-${index}`}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <Users className="w-5 h-5 text-gray-400" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900 dark:text-white">
                                  {user.name}
                                </div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                              user.role === 'admin' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                              user.role === 'employer' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                              'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            }`}>
                              {user.role.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {new Date(user.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                              <UserCheck className="w-3 h-3 mr-1" />
                              Active
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                         <div className="flex items-center justify-end space-x-2">
                               <button 
                                 onClick={() => handleViewEdit(user, 'user')}
                                 className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                                 title="View User"
                               >
                                 <Eye className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => handleViewEdit(user, 'user')}
                                 className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                                 title="Edit User"
                               >
                                 <Edit className="w-4 h-4" />
                               </button>
                               <button 
                                 onClick={() => handleDelete(user, 'user')}
                                 className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                                 title="Delete User"
                               >
                                 <Trash2 className="w-4 h-4" />
                               </button>
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  All Jobs ({filteredJobs.length})
                </h3>
                <button className="btn-primary flex items-center space-x-2">
                  <Plus className="w-4 h-4" />
                  <span>Add Job</span>
                </button>
              </div>

              {jobsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredJobs.map((job: Job, index: number) => (
                    <div key={job._id || job.id || `job-${index}`} className="card hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                            {job.title}
                          </h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-3">
                            <span className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4" />
                              <span>{job.city}</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <DollarSign className="w-4 h-4" />
                              <span>${job.price.toLocaleString()}</span>
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                            {job.description}
                          </p>
                        </div>
                                                 <div className="flex items-center space-x-2 ml-4">
                           <button 
                             onClick={() => handleViewEdit(job, 'job')}
                             className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                             title="View Job"
                           >
                             <Eye className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => handleViewEdit(job, 'job')}
                             className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                             title="Edit Job"
                           >
                             <Edit className="w-4 h-4" />
                           </button>
                           <button 
                             onClick={() => handleDelete(job, 'job')}
                             className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                             title="Delete Job"
                           >
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                All Messages ({messages?.data?.length || 0})
              </h3>
              {messagesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages?.data?.map((message: Message, index: number) => (
                    <div key={message._id || message.id || `message-${index}`} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {message.sender?.name || 'Unknown'}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">→</span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {message.receiver?.name || 'Unknown'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {message.content}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                            {new Date(message.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button 
                            onClick={() => window.open(`/messages/${message._id}`, '_blank')}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            title="View Message"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(message, 'message')}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                            title="Delete Message"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                All Favorites ({favorites?.data?.length || 0})
              </h3>
              {favoritesLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
                </div>
              ) : (
                <div className="space-y-4">
                  {favorites?.data?.map((favorite: Favorite, index: number) => (
                    <div key={favorite._id || favorite.id || `favorite-${index}`} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                            {favorite.job?.title || 'Unknown Job'}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                            Saved by: {favorite.user?.name || favorite.user_id}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(favorite.created_at).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          <button 
                            onClick={() => window.open(`/jobs/${favorite.job_id}`, '_blank')}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                            title="View Job"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(favorite, 'favorite')}
                            className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                            title="Delete Favorite"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {getDeleteModalTitle()}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {getDeleteModalMessage()}
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteUserMutation.isPending || deleteJobMutation.isPending || deleteMessageMutation.isPending || deleteFavoriteMutation.isPending}
                className="btn-primary flex-1 bg-red-600 hover:bg-red-700"
              >
                {deleteUserMutation.isPending || deleteJobMutation.isPending || deleteMessageMutation.isPending || deleteFavoriteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View/Edit Modal */}
      <ViewEditModal
        isOpen={showViewEditModal}
        onClose={() => setShowViewEditModal(false)}
        type={viewEditType}
        data={viewEditData}
        onSave={handleSaveItem}
        isLoading={updateUserMutation.isPending || updateJobMutation.isPending}
      />
    </div>
  );
};

export default AdminDashboard;
