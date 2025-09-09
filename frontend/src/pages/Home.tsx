import { Link } from 'react-router-dom';
import { Briefcase, Search, Users, TrendingUp, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

const Home = () => {
  const { isAuthenticated, user } = useAuthStore();
  
  const features = [
    {
      icon: Search,
      title: 'Find Your Dream Job',
      description: 'Browse thousands of job listings from top companies and startups.',
    },
    {
      icon: Users,
      title: 'Connect with Employers',
      description: 'Direct communication with hiring managers and recruiters.',
    },
    {
      icon: TrendingUp,
      title: 'Career Growth',
      description: 'Discover opportunities that match your skills and aspirations.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-gray-900 dark:to-gray-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Find Your Dream{' '}
              <span className="text-primary-600 dark:text-primary-400">Job</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Connect with top employers and discover opportunities that match your skills and career goals.
              Whether you're looking for your next role or want to hire talent, we've got you covered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                // User is logged in - show role-specific actions
                <>
                  {user?.role === 'job_seeker' ? (
                    // Job seeker - show browse jobs and profile
                    <>
                      <Link
                        to="/jobs"
                        className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Search className="w-5 h-5" />
                        <span>Browse Jobs</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Briefcase className="w-5 h-5" />
                        <span>My Profile</span>
                      </Link>
                    </>
                  ) : (
                    // Employer - show post job and manage jobs
                    <>
                      <Link
                        to={user?.role === 'employer' ? '/new-job' : '/register?role=employer'}
                        className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Briefcase className="w-5 h-5" />
                        <span>Post a Job</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Search className="w-5 h-5" />
                        <span>Manage Jobs</span>
                      </Link>
                    </>
                  )}
                </>
              ) : (
                // User is not logged in - show registration options
                <>
                  <Link
                    to="/register"
                    className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                  >
                    <Search className="w-5 h-5" />
                    <span>Find Jobs</span>
                  </Link>
                  <Link
                    to="/register?role=employer"
                    className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                  >
                    <Briefcase className="w-5 h-5" />
                    <span>Post a Job</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose JobFinder?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              We provide the tools and platform you need to succeed in your career journey.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card text-center hover:shadow-lg transition-shadow duration-300"
              >
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-8 h-8 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
              Ready to Take the Next Step?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
              Join thousands of professionals who have found their dream jobs through JobFinder.
              Start your journey today!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isAuthenticated ? (
                // User is logged in - show role-specific actions
                <>
                  {user?.role === 'job_seeker' ? (
                    <>
                      <Link
                        to="/jobs"
                        className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Search className="w-5 h-5" />
                        <span>Browse Jobs</span>
                      </Link>
                      <Link
                        to="/favorites"
                        className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <span>My Favorites</span>
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/new-job"
                        className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <Briefcase className="w-5 h-5" />
                        <span>Post a Job</span>
                      </Link>
                      <Link
                        to="/profile"
                        className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                      >
                        <span>Manage Jobs</span>
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </>
                  )}
                </>
              ) : (
                // User is not logged in - show registration options
                <>
                  <Link
                    to="/register"
                    className="btn-primary text-lg px-8 py-3 flex items-center justify-center space-x-2"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link
                    to="/jobs"
                    className="btn-outline text-lg px-8 py-3 flex items-center justify-center space-x-2"
                  >
                    <Search className="w-5 h-5" />
                    <span>Explore Jobs</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary-600 dark:bg-primary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-white mb-2">10K+</div>
              <div className="text-primary-100">Active Job Listings</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">5K+</div>
              <div className="text-primary-100">Companies Hiring</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-2">50K+</div>
              <div className="text-primary-100">Successful Placements</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

