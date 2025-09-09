import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useThemeStore } from '@/stores/themeStore';
import { useAuthStore } from '@/stores/authStore';

// Components
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Pages
import Home from '@/pages/Home';
import Jobs from '@/pages/Jobs';
import JobDetail from '@/pages/JobDetail';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Profile from '@/pages/Profile';
import NewJob from '@/pages/NewJob';
import Favorites from '@/pages/Favorites';
import Messages from '@/pages/Messages';
import Applications from '@/pages/Applications';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminProfile from '@/pages/AdminProfile';
import RoleProtectedRoute from '@/components/RoleProtectedRoute';
import ProtectedRoute from '@/components/ProtectedRoute';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const { isDark, setTheme } = useThemeStore();
  const { isAuthenticated, getProfile, initializeAuth, isInitialized } = useAuthStore();

  // Apply theme to document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme-storage');
    if (savedTheme) {
      try {
        const parsed = JSON.parse(savedTheme);
        setTheme(parsed.state?.isDark || false);
      } catch (error) {
        console.error('Error parsing theme from localStorage:', error);
      }
    }
  }, [setTheme]);

  // Initialize authentication state on app startup
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Validate token and fetch profile when authentication is initialized
  useEffect(() => {
    if (isInitialized) {
      const token = localStorage.getItem('auth_token');
      if (token && !isAuthenticated) {
        // Try to validate the token by fetching profile
        getProfile().catch((error) => {
          console.error('Token validation failed:', error);
          // If token is invalid, clear it
          localStorage.removeItem('auth_token');
          localStorage.removeItem('user');
        });
      }
    }
  }, [isInitialized, isAuthenticated, getProfile]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Protected Routes */}
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/new-job" element={
                <RoleProtectedRoute allowedRoles={['employer']}>
                  <NewJob />
                </RoleProtectedRoute>
              } />
              <Route path="/favorites" element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              } />
              <Route path="/messages" element={
                <ProtectedRoute>
                  <Messages />
                </ProtectedRoute>
              } />
              <Route path="/applications" element={
                <RoleProtectedRoute allowedRoles={['job_seeker']}>
                  <Applications />
                </RoleProtectedRoute>
              } />
              <Route path="/admin" element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleProtectedRoute>
              } />
              <Route path="/admin/profile" element={
                <RoleProtectedRoute allowedRoles={['admin']}>
                  <AdminProfile />
                </RoleProtectedRoute>
              } />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </QueryClientProvider>
  );
}

export default App;

