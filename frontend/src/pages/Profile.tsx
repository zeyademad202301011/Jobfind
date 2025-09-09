import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { 
  User, Mail, Edit3, Save, X, Briefcase, Heart, MessageSquare, Plus, 
  Camera, MapPin, Calendar, Award, BookOpen, Globe, Phone, Linkedin,
  Github, ExternalLink, Trash2, Plus as PlusIcon
} from 'lucide-react';
import { validateEmail } from '@/utils';
import { Link } from 'react-router-dom';
import { Skill, Experience, Education, Certificate, Project } from '@/types';

const Profile = () => {
  const { user, updateProfile, uploadProfilePhoto, isLoading } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  
  // Basic info
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    title: user?.title || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    linkedin: user?.linkedin || '',
    github: user?.github || '',
    website: user?.website || '',
  });

  // Skills
  const [skills, setSkills] = useState<Skill[]>(user?.skills || []);
  const [showSkillsForm, setShowSkillsForm] = useState(false);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  // Experience
  const [experiences, setExperiences] = useState<Experience[]>(user?.experiences || []);
  const [showExperienceForm, setShowExperienceForm] = useState(false);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);

  // Education
  const [education, setEducation] = useState<Education[]>(user?.education || []);
  const [showEducationForm, setShowEducationForm] = useState(false);
  const [editingEducation, setEditingEducation] = useState<Education | null>(null);

  // Certificates
  const [certificates, setCertificates] = useState<Certificate[]>(user?.certificates || []);
  const [showCertificateForm, setShowCertificateForm] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null);

  // Projects
  const [projects, setProjects] = useState<Project[]>(user?.projects || []);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Profile photo
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Function to generate different colors for different items
  const getItemColor = (index: number) => {
    const colors = [
      'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
      'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
      'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
      'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
      'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800',
      'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800',
    ];
    return colors[index % colors.length];
  };

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        title: user.title || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        website: user.website || '',
      });
      setSkills(user.skills || []);
      setExperiences(user.experiences || []);
      setEducation(user.education || []);
      setCertificates(user.certificates || []);
      setProjects(user.projects || []);
    }
  }, [user]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const updatedData = {
        ...formData,
        skills,
        experiences,
        education,
        certificates,
        projects,
      };

      await updateProfile(updatedData);
      setIsEditing(false);
      setErrors({});
    } catch (error) {
      // Error is handled by the store
    }
  };

  const handleCancel = () => {
    if (user) {
    setFormData({
        name: user.name || '',
        email: user.email || '',
        title: user.title || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        website: user.website || '',
      });
      setSkills(user.skills || []);
      setExperiences(user.experiences || []);
      setEducation(user.education || []);
      setCertificates(user.certificates || []);
      setProjects(user.projects || []);
    }
    setErrors({});
    setIsEditing(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Skills management
  const addSkill = (skill: Omit<Skill, 'id'>) => {
    setSkills(prev => [...prev, { ...skill, id: Date.now().toString() }]);
    setShowSkillsForm(false);
    setEditingSkill(null);
  };

  const removeSkill = (id: string) => {
    setSkills(prev => prev.filter(skill => skill.id !== id));
  };

  // Experience management
  const addExperience = (experience: Omit<Experience, 'id'>) => {
    if (editingExperience) {
      setExperiences(prev => prev.map(exp => 
        exp.id === editingExperience.id ? { ...experience, id: exp.id } : exp
      ));
      setEditingExperience(null);
    } else {
      setExperiences(prev => [...prev, { ...experience, id: Date.now().toString() }]);
    }
    setShowExperienceForm(false);
  };

  const removeExperience = (id: string) => {
    setExperiences(prev => prev.filter(exp => exp.id !== id));
  };

  // Education management
  const addEducation = (edu: Omit<Education, 'id'>) => {
    if (editingEducation) {
      setEducation(prev => prev.map(e => 
        e.id === editingEducation.id ? { ...edu, id: e.id } : e
      ));
      setEditingEducation(null);
    } else {
      setEducation(prev => [...prev, { ...edu, id: Date.now().toString() }]);
    }
    setShowEducationForm(false);
  };

  const removeEducation = (id: string) => {
    setEducation(prev => prev.filter(edu => edu.id !== id));
  };

  // Certificate management
  const addCertificate = (cert: Omit<Certificate, 'id'>) => {
    if (editingCertificate) {
      setCertificates(prev => prev.map(c => 
        c.id === editingCertificate.id ? { ...cert, id: c.id } : c
      ));
      setEditingCertificate(null);
    } else {
      setCertificates(prev => [...prev, { ...cert, id: Date.now().toString() }]);
    }
    setShowCertificateForm(false);
  };

  const removeCertificate = (id: string) => {
    setCertificates(prev => prev.filter(cert => cert.id !== id));
  };

  // Project management
  const addProject = (project: Omit<Project, 'id'>) => {
    if (editingProject) {
      setProjects(prev => prev.map(p => 
        p.id === editingProject.id ? { ...project, id: p.id } : p
      ));
      setEditingProject(null);
    } else {
      setProjects(prev => [...prev, { ...project, id: Date.now().toString() }]);
    }
    setShowProjectForm(false);
  };

  const removeProject = (id: string) => {
    setProjects(prev => prev.filter(project => project.id !== id));
  };

  // Photo upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        await uploadProfilePhoto(file);
        // The auth store will update the user state with the new photo
        console.log('✅ Profile photo uploaded successfully');
      } catch (error: any) {
        console.error('❌ Failed to upload photo:', error);
        alert('Failed to upload photo: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'basic', name: 'Basic Info', icon: User },
    { id: 'skills', name: 'Skills', icon: Award },
    { id: 'experience', name: 'Experience', icon: Briefcase },
    { id: 'education', name: 'Education', icon: BookOpen },
    { id: 'certificates', name: 'Certificates', icon: Award },
    { id: 'projects', name: 'Projects', icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your professional profile and showcase your skills
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="card">
              <div className="text-center">
                {/* Profile Photo */}
                <div className="relative mx-auto mb-4">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 mx-auto">
                    {user?.profilePhoto ? (
                      <img 
                        src={user.profilePhoto} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-16 h-16 text-gray-400" />
                      </div>
                    )}
                  </div>
                  {isEditing && (
                    <label className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full cursor-pointer hover:bg-primary-700 transition-colors">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Basic Info */}
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                  {user.name}
                </h2>
                {user.title && (
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    {user.title}
                  </p>
                )}
                {user.location && (
                  <p className="text-gray-500 dark:text-gray-500 text-sm flex items-center justify-center space-x-1">
                    <MapPin className="w-4 h-4" />
                    <span>{user.location}</span>
                  </p>
                )}

                {/* Online Status */}
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Online</span>
                </div>

                {/* Social Links */}
                {(user.linkedin || user.github || user.website) && (
                  <div className="mt-4 flex justify-center space-x-3">
                    {user.linkedin && (
                      <a href={user.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-blue-600 transition-colors">
                        <Linkedin className="w-5 h-5" />
                      </a>
                    )}
                    {user.github && (
                      <a href={user.github} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-gray-600 transition-colors">
                        <Github className="w-5 h-5" />
                      </a>
                    )}
                    {user.website && (
                      <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-primary-600 transition-colors">
                        <ExternalLink className="w-5 h-5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card mt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                {user.role === 'employer' && (
                  <Link
                    to="/new-job"
                    className="w-full btn-primary text-sm flex items-center justify-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Post New Job</span>
                  </Link>
                )}
                {user.role === 'job_seeker' && (
                  <Link
                    to="/favorites"
                    className="w-full btn-outline text-sm flex items-center justify-center space-x-2"
                  >
                    <Heart className="w-4 h-4" />
                    <span>View Favorites</span>
                  </Link>
                )}
                <Link
                  to="/messages"
                  className="w-full btn-outline text-sm flex items-center justify-center space-x-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>View Messages</span>
                </Link>
                <Link
                  to="/jobs"
                  className="w-full btn-outline text-sm flex items-center justify-center space-x-2"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Browse Jobs</span>
                </Link>
              </div>
            </div>

            {/* Account Info */}
            <div className="card mt-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Account Information
              </h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Role</span>
                  <p className="text-gray-900 dark:text-white font-medium capitalize">
                    {user.role.replace('_', ' ')}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Member Since</span>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {new Date(user.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Last Online</span>
                  <p className="text-gray-900 dark:text-white font-medium">
                    Just now
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Professional Profile
                </h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-outline flex items-center space-x-2"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex space-x-8">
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

              {/* Tab Content */}
              <div className="min-h-[400px]">
                {activeTab === 'basic' && (
                  <div className="space-y-6">
              {isEditing ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Info Fields */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Full Name *
                    </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        className={`
                                input-field
                          ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}
                        `}
                        placeholder="Enter your full name"
                      />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Email Address *
                    </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`
                                input-field
                          ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}
                        `}
                        placeholder="Enter your email"
                      />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                    )}
                          </div>

                          <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Professional Title
                            </label>
                            <input
                              id="title"
                              name="title"
                              type="text"
                              value={formData.title}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="e.g., Senior Software Engineer"
                            />
                          </div>

                          <div>
                            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Phone Number
                            </label>
                            <input
                              id="phone"
                              name="phone"
                              type="tel"
                              value={formData.phone}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="Enter your phone number"
                            />
                          </div>

                          <div>
                            <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Location
                            </label>
                            <input
                              id="location"
                              name="location"
                              type="text"
                              value={formData.location}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="e.g., New York, NY"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Bio
                          </label>
                          <textarea
                            id="bio"
                            name="bio"
                            rows={4}
                            value={formData.bio}
                            onChange={handleChange}
                            className="input-field resize-none"
                            placeholder="Tell us about yourself..."
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div>
                            <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              LinkedIn
                            </label>
                            <input
                              id="linkedin"
                              name="linkedin"
                              type="url"
                              value={formData.linkedin}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="LinkedIn profile URL"
                            />
                          </div>

                          <div>
                            <label htmlFor="github" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              GitHub
                            </label>
                            <input
                              id="github"
                              name="github"
                              type="url"
                              value={formData.github}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="GitHub profile URL"
                            />
                          </div>

                          <div>
                            <label htmlFor="website" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Website
                            </label>
                            <input
                              id="website"
                              name="website"
                              type="url"
                              value={formData.website}
                              onChange={handleChange}
                              className="input-field"
                              placeholder="Personal website URL"
                            />
                          </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-primary flex items-center space-x-2"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isLoading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCancel}
                      className="btn-outline flex items-center space-x-2"
                    >
                      <X className="w-4 h-4" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                        {/* Display Basic Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900 dark:text-white">{user.name}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900 dark:text-white">{user.email}</span>
                    </div>
                          </div>

                          {user.title && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Professional Title
                              </label>
                              <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <Briefcase className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-900 dark:text-white">{user.title}</span>
                  </div>
                </div>
              )}

                          {user.phone && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Phone Number
                              </label>
                              <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <Phone className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-900 dark:text-white">{user.phone}</span>
            </div>
          </div>
                          )}

                          {user.location && (
                <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Location
                              </label>
                              <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <MapPin className="h-5 w-5 text-gray-400" />
                                <span className="text-gray-900 dark:text-white">{user.location}</span>
                </div>
                            </div>
                          )}
                </div>

                        {user.bio && (
                <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Bio
                            </label>
                            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <p className="text-gray-900 dark:text-white">{user.bio}</p>
                </div>
              </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'skills' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Skills</h3>
                      {isEditing && (
                        <button
                          onClick={() => setShowSkillsForm(true)}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Add Skill</span>
                        </button>
                      )}
                    </div>

                    {showSkillsForm && (
                      <SkillsForm
                        skill={editingSkill}
                        onSubmit={addSkill}
                        onCancel={() => {
                          setShowSkillsForm(false);
                          setEditingSkill(null);
                        }}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {skills.map((skill) => (
                        <div key={skill.id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{skill.name}</h4>
                              <p className="text-gray-600 dark:text-gray-400 capitalize">
                                Level: {skill.level}
                              </p>
                              {skill.linkedExperience && (
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                  Experience: {skill.linkedExperience}
                                </p>
                              )}
                              {skill.certificate && (
                                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                  Certificate: {skill.certificate}
                                </p>
                              )}
                            </div>
                            {isEditing && (
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => {
                                    setEditingSkill(skill);
                                    setShowSkillsForm(true);
                                  }}
                                  className="text-blue-500 hover:text-blue-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeSkill(skill.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {skills.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No skills added yet</p>
                        {isEditing && (
                          <p className="text-sm mt-2">Add your first skill above</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Experience Tab */}
                {activeTab === 'experience' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Work Experience</h3>
                      {isEditing && (
                        <button
                          onClick={() => setShowExperienceForm(true)}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Add Experience</span>
                        </button>
                      )}
                    </div>

                    {showExperienceForm && (
                      <ExperienceForm
                        experience={editingExperience}
                        onSubmit={addExperience}
                        onCancel={() => {
                          setShowExperienceForm(false);
                          setEditingExperience(null);
                        }}
                      />
                    )}

                    <div className="space-y-4">
                      {experiences.map((experience, index) => (
                        <div key={experience.id} className={`p-4 rounded-lg border ${getItemColor(index)}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{experience.title}</h4>
                              <p className="text-gray-600 dark:text-gray-400">{experience.company}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center space-x-1">
                                  <MapPin className="w-4 h-4" />
                                  <span>{experience.location}</span>
                                </span>
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>
                                    {experience.startDate} - {experience.current ? 'Present' : experience.endDate}
                                  </span>
                                </span>
                              </div>
                              <p className="mt-3 text-gray-700 dark:text-gray-300">{experience.description}</p>
                            </div>
                            {isEditing && (
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => {
                                    setEditingExperience(experience);
                                    setShowExperienceForm(true);
                                  }}
                                  className="text-blue-500 hover:text-blue-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeExperience(experience.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {experiences.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No work experience added yet</p>
                        {isEditing && (
                          <p className="text-sm mt-2">Add your first work experience above</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Education Tab */}
                {activeTab === 'education' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Education</h3>
                      {isEditing && (
                        <button
                          onClick={() => setShowEducationForm(true)}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Add Education</span>
                        </button>
                      )}
                    </div>

                    {showEducationForm && (
                      <EducationForm
                        education={editingEducation}
                        onSubmit={addEducation}
                        onCancel={() => {
                          setShowEducationForm(false);
                          setEditingEducation(null);
                        }}
                      />
                    )}

                    <div className="space-y-4">
                      {education.map((edu, index) => (
                        <div key={edu.id} className={`p-4 rounded-lg border ${getItemColor(index)}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{edu.degree}</h4>
                              <p className="text-gray-600 dark:text-gray-400">{edu.institution}</p>
                              <p className="text-gray-500 dark:text-gray-400">{edu.field}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>
                                    {edu.startDate} - {edu.current ? 'Present' : edu.endDate}
                                  </span>
                                </span>
                              </div>
                            </div>
                            {isEditing && (
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => {
                                    setEditingEducation(edu);
                                    setShowEducationForm(true);
                                  }}
                                  className="text-blue-500 hover:text-blue-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeEducation(edu.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {education.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No education added yet</p>
                        {isEditing && (
                          <p className="text-sm mt-2">Add your first education entry above</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Certificates Tab */}
                {activeTab === 'certificates' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Certificates</h3>
                      {isEditing && (
                        <button
                          onClick={() => setShowCertificateForm(true)}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Add Certificate</span>
                        </button>
                      )}
                    </div>

                    {showCertificateForm && (
                      <CertificateForm
                        certificate={editingCertificate}
                        onSubmit={addCertificate}
                        onCancel={() => {
                          setShowCertificateForm(false);
                          setEditingCertificate(null);
                        }}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {certificates.map((cert, index) => (
                        <div key={cert.id} className={`p-4 rounded-lg border ${getItemColor(index)}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{cert.name}</h4>
                              <p className="text-gray-600 dark:text-gray-400">{cert.issuer}</p>
                              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center space-x-1">
                                  <Calendar className="w-4 h-4" />
                                  <span>Issued: {cert.issueDate}</span>
                                </span>
                                {cert.expiryDate && (
                                  <span className="flex items-center space-x-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>Expires: {cert.expiryDate}</span>
                                  </span>
                                )}
                              </div>
                              {cert.credentialId && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                  ID: {cert.credentialId}
                                </p>
                              )}
                              {cert.url && (
                                <a
                                  href={cert.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center space-x-1 text-blue-500 hover:text-blue-600 mt-2"
                                >
                                  <ExternalLink className="w-4 h-4" />
                                  <span>View Certificate</span>
                                </a>
                              )}
                </div>
                            {isEditing && (
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => {
                                    setEditingCertificate(cert);
                                    setShowCertificateForm(true);
                                  }}
                                  className="text-blue-500 hover:text-blue-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeCertificate(cert.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
              </div>
                            )}
                          </div>
                        </div>
                      ))}
            </div>

                    {certificates.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No certificates added yet</p>
                        {isEditing && (
                          <p className="text-sm mt-2">Add your first certificate above</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Projects Tab */}
                {activeTab === 'projects' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Projects</h3>
                      {isEditing && (
                        <button
                          onClick={() => setShowProjectForm(true)}
                          className="btn-outline flex items-center space-x-2"
                        >
                          <PlusIcon className="w-4 h-4" />
                          <span>Add Project</span>
                  </button>
                )}
                    </div>

                    {showProjectForm && (
                      <ProjectForm
                        project={editingProject}
                        onSubmit={addProject}
                        onCancel={() => {
                          setShowProjectForm(false);
                          setEditingProject(null);
                        }}
                      />
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {projects.map((project, index) => (
                        <div key={project.id} className={`p-4 rounded-lg border ${getItemColor(index)}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 dark:text-white">{project.title}</h4>
                              <p className="text-gray-700 dark:text-gray-300 mt-2">{project.description}</p>
                              <div className="mt-3">
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Technologies:</p>
                                <div className="flex flex-wrap gap-2">
                                  {project.technologies.map((tech, index) => (
                                    <span
                                      key={index}
                                      className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-xs rounded"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              </div>
                              <div className="flex items-center space-x-4 mt-4">
                                {project.url && (
                                  <a
                                    href={project.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center space-x-1 text-blue-500 hover:text-blue-600"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                    <span>Live Demo</span>
                                  </a>
                                )}
                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center space-x-1 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                                  >
                                    <Github className="w-4 h-4" />
                                    <span>GitHub</span>
                                  </a>
                                )}
                              </div>
                            </div>
                            {isEditing && (
                              <div className="flex items-center space-x-2 ml-4">
                                <button
                                  onClick={() => {
                                    setEditingProject(project);
                                    setShowProjectForm(true);
                                  }}
                                  className="text-blue-500 hover:text-blue-600"
                                >
                                  <Edit3 className="w-4 h-4" />
                  </button>
                                <button
                                  onClick={() => removeProject(project.id)}
                                  className="text-red-500 hover:text-red-600"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {projects.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                        <Globe className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>No projects added yet</p>
                        {isEditing && (
                          <p className="text-sm mt-2">Add your first project above</p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Form Components
interface ExperienceFormProps {
  experience?: Experience | null;
  onSubmit: (experience: Omit<Experience, 'id'>) => void;
  onCancel: () => void;
}

const ExperienceForm = ({ experience, onSubmit, onCancel }: ExperienceFormProps) => {
  const [formData, setFormData] = useState({
    title: experience?.title || '',
    company: experience?.company || '',
    location: experience?.location || '',
    startDate: experience?.startDate || '',
    endDate: experience?.endDate || '',
    current: experience?.current || false,
    description: experience?.description || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
        {experience ? 'Edit Experience' : 'Add Experience'}
      </h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Job Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company *
            </label>
            <input
              type="text"
              value={formData.company}
              onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
              className="input-field"
              required
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Location
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            className="input-field"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Start Date *
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              className="input-field"
              disabled={formData.current}
            />
          </div>
          <div className="flex items-center">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.current}
                onChange={(e) => setFormData(prev => ({ ...prev, current: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Current Position</span>
            </label>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="input-field"
            rows={4}
            placeholder="Describe your role and responsibilities..."
          />
        </div>
        <div className="flex justify-end space-x-3">
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {experience ? 'Update' : 'Add'} Experience
                </button>
              </div>
      </form>
            </div>
  );
};

interface EducationFormProps {
  education?: Education | null;
  onSubmit: (education: Omit<Education, 'id'>) => void;
  onCancel: () => void;
}

const EducationForm = ({ education, onSubmit, onCancel }: EducationFormProps) => {
  const [formData, setFormData] = useState({
    degree: education?.degree || '',
    institution: education?.institution || '',
    field: education?.field || '',
    startDate: education?.startDate || '',
    endDate: education?.endDate || '',
    current: education?.current || false,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
        {education ? 'Edit Education' : 'Add Education'}
      </h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Degree *
            </label>
            <input
              type="text"
              value={formData.degree}
              onChange={(e) => setFormData(prev => ({ ...prev, degree: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Institution *
            </label>
            <input
              type="text"
              value={formData.institution}
              onChange={(e) => setFormData(prev => ({ ...prev, institution: e.target.value }))}
              className="input-field"
              required
            />
        </div>
      </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Field of Study
          </label>
          <input
            type="text"
            value={formData.field}
            onChange={(e) => setFormData(prev => ({ ...prev, field: e.target.value }))}
            className="input-field"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Start Date *
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
              className="input-field"
              disabled={formData.current}
            />
          </div>
          <div className="flex items-center">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={formData.current}
                onChange={(e) => setFormData(prev => ({ ...prev, current: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Currently Studying</span>
            </label>
          </div>
        </div>
        <div className="flex justify-end space-x-3">
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {education ? 'Update' : 'Add'} Education
          </button>
        </div>
      </form>
    </div>
  );
};

interface CertificateFormProps {
  certificate?: Certificate | null;
  onSubmit: (certificate: Omit<Certificate, 'id'>) => void;
  onCancel: () => void;
}

const CertificateForm = ({ certificate, onSubmit, onCancel }: CertificateFormProps) => {
  const [formData, setFormData] = useState({
    name: certificate?.name || '',
    issuer: certificate?.issuer || '',
    issueDate: certificate?.issueDate || '',
    expiryDate: certificate?.expiryDate || '',
    credentialId: certificate?.credentialId || '',
    url: certificate?.url || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
        {certificate ? 'Edit Certificate' : 'Add Certificate'}
      </h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Certificate Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Issuing Organization *
            </label>
            <input
              type="text"
              value={formData.issuer}
              onChange={(e) => setFormData(prev => ({ ...prev, issuer: e.target.value }))}
              className="input-field"
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Issue Date *
            </label>
            <input
              type="date"
              value={formData.issueDate}
              onChange={(e) => setFormData(prev => ({ ...prev, issueDate: e.target.value }))}
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Expiry Date
            </label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={(e) => setFormData(prev => ({ ...prev, expiryDate: e.target.value }))}
              className="input-field"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Credential ID
          </label>
          <input
            type="text"
            value={formData.credentialId}
            onChange={(e) => setFormData(prev => ({ ...prev, credentialId: e.target.value }))}
            className="input-field"
            placeholder="e.g., CERT-12345"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Certificate URL
          </label>
          <input
            type="url"
            value={formData.url}
            onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
            className="input-field"
            placeholder="https://..."
          />
        </div>
        <div className="flex justify-end space-x-3">
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {certificate ? 'Update' : 'Add'} Certificate
          </button>
        </div>
      </form>
    </div>
  );
};

interface ProjectFormProps {
  project?: Project | null;
  onSubmit: (project: Omit<Project, 'id'>) => void;
  onCancel: () => void;
}

const ProjectForm = ({ project, onSubmit, onCancel }: ProjectFormProps) => {
  const [formData, setFormData] = useState({
    title: project?.title || '',
    description: project?.description || '',
    technologies: project?.technologies || [],
    url: project?.url || '',
    githubUrl: project?.githubUrl || '',
    image: project?.image || '',
  });
  const [newTechnology, setNewTechnology] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addTechnology = () => {
    if (newTechnology.trim() && !formData.technologies.includes(newTechnology.trim())) {
      setFormData(prev => ({ ...prev, technologies: [...prev.technologies, newTechnology.trim()] }));
      setNewTechnology('');
    }
  };

  const removeTechnology = (tech: string) => {
    setFormData(prev => ({ ...prev, technologies: prev.technologies.filter(t => t !== tech) }));
  };

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
        {project ? 'Edit Project' : 'Add Project'}
      </h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Project Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            className="input-field"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description *
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            className="input-field"
            rows={4}
            placeholder="Describe your project..."
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Technologies
          </label>
          <div className="flex space-x-2 mb-2">
            <input
              type="text"
              value={newTechnology}
              onChange={(e) => setNewTechnology(e.target.value)}
              className="input-field flex-1"
              placeholder="Add technology..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTechnology())}
            />
            <button
              type="button"
              onClick={addTechnology}
              className="btn-outline"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.technologies.map((tech, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 text-xs rounded flex items-center space-x-1"
              >
                <span>{tech}</span>
                <button
                  type="button"
                  onClick={() => removeTechnology(tech)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Live Demo URL
            </label>
            <input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              className="input-field"
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              GitHub URL
            </label>
            <input
              type="url"
              value={formData.githubUrl}
              onChange={(e) => setFormData(prev => ({ ...prev, githubUrl: e.target.value }))}
              className="input-field"
              placeholder="https://github.com/..."
            />
          </div>
        </div>
        <div className="flex justify-end space-x-3">
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {project ? 'Update' : 'Add'} Project
          </button>
        </div>
      </form>
    </div>
  );
};

interface SkillsFormProps {
  skill?: Skill | null;
  onSubmit: (skill: Omit<Skill, 'id'>) => void;
  onCancel: () => void;
}

const SkillsForm = ({ skill, onSubmit, onCancel }: SkillsFormProps) => {
  const [formData, setFormData] = useState({
    name: skill?.name || '',
    level: skill?.level || 'intermediate' as const,
    linkedExperience: skill?.linkedExperience || '',
    certificate: skill?.certificate || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
      <h4 className="font-semibold text-gray-900 dark:text-white mb-4">
        {skill ? 'Edit Skill' : 'Add Skill'}
      </h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Skill Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="input-field"
              placeholder="e.g., JavaScript, React, Python"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Proficiency Level *
            </label>
            <select
              value={formData.level}
              onChange={(e) => setFormData(prev => ({ ...prev, level: e.target.value as any }))}
              className="input-field"
              required
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Linked Experience
          </label>
          <input
            type="text"
            value={formData.linkedExperience}
            onChange={(e) => setFormData(prev => ({ ...prev, linkedExperience: e.target.value }))}
            className="input-field"
            placeholder="e.g., 2 years at Google, Freelance projects"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Certificate
          </label>
          <input
            type="text"
            value={formData.certificate}
            onChange={(e) => setFormData(prev => ({ ...prev, certificate: e.target.value }))}
            className="input-field"
            placeholder="e.g., AWS Certified Developer, Google Cloud Professional"
          />
        </div>
        <div className="flex justify-end space-x-3">
          <button type="button" onClick={onCancel} className="btn-outline">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {skill ? 'Update' : 'Add'} Skill
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;


