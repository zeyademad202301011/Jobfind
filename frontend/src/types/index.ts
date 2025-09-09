export interface User {
  _id: string;
  id?: string; // For compatibility with Eloquent models
  name: string;
  email: string;
  role: 'job_seeker' | 'employer' | 'admin';
  companyRole?: string; // New field for admin company role
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
  // Extended profile fields
  title?: string;
  phone?: string;
  location?: string;
  bio?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  profilePhoto?: string;
  skills?: Skill[];
  experiences?: Experience[];
  education?: Education[];
  certificates?: Certificate[];
  projects?: Project[];
}

export interface Skill {
  id: string;
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  linkedExperience?: string;
  certificate?: string;
}

export interface Experience {
  id: string;
  title: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  url?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  url?: string;
  githubUrl?: string;
  image?: string;
}

export interface Job {
  _id: string;
  id?: string; // For compatibility with Eloquent models
  title: string;
  description: string;
  price: number; // salary
  city: string;
  district?: string;
  rooms?: number; // can be repurposed for job requirements
  baths?: number; // can be repurposed for job benefits
  area?: number; // can be repurposed for job type
  lat?: number;
  lng?: number;
  images: string[];
  owner_id: string;
  features: string[]; // job requirements, benefits, etc.
  created_at: string;
  updated_at: string;
}

export interface Favorite {
  _id: string;
  id?: string; // For compatibility with Eloquent models
  user_id: string;
  job_id: string;
  created_at: string;
  job?: Job; // populated when fetching favorites
  user?: User; // populated when fetching favorites
}

export interface Message {
  _id: string;
  id?: string; // For compatibility with Eloquent models
  sender_id: string;
  receiver_id: string;
  job_id?: string;
  content: string;
  created_at: string;
  read_at?: string; // When the message was read
  sender?: User; // populated when fetching messages
  receiver?: User;
  job?: Job;
}

export interface FileUpload {
  file: File;
  type: 'resume' | 'logo' | 'image';
  job_id?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface JobFilters {
  search?: string;
  city?: string;
  minSalary?: number;
  maxSalary?: number;
  jobType?: string;
}

export interface CreateJobData {
  title: string;
  description: string;
  price: number;
  city: string;
  district?: string;
  features: string[];
  images?: File[];
}

export interface JobApplication {
  _id: string;
  job_id: string;
  applicant_id: string;
  employer_id: string;
  status: 'pending' | 'reviewed' | 'shortlisted' | 'interviewed' | 'accepted' | 'rejected' | 'withdrawn';
  cover_letter: string;
  resume_url: string;
  applied_at: string;
  reviewed_at?: string;
  interview_date?: string;
  notes?: string;
  rejection_reason?: string;
  job?: Job;
  applicant?: User;
  employer?: User;
}

export interface JobApplicationStats {
  total_applications: number;
  pending_applications: number;
  shortlisted_applications: number;
  accepted_applications: number;
  rejected_applications: number;
}

export interface CreateJobApplicationData {
  job_id: string;
  cover_letter: string;
  resume: File;
}

export interface UpdateApplicationStatusData {
  status: 'pending' | 'reviewed' | 'shortlisted' | 'interviewed' | 'accepted' | 'rejected';
  notes?: string;
  interview_date?: string;
  rejection_reason?: string;
}

