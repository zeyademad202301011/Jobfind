import { useState } from 'react';
import { X, Upload, FileText, Send, AlertCircle } from 'lucide-react';
import { Job } from '@/types';

interface JobApplicationFormProps {
  job: Job;
  onClose: () => void;
  onSubmit: (data: FormData) => Promise<void>;
  isLoading?: boolean;
}

const JobApplicationForm = ({ job, onClose, onSubmit, isLoading = false }: JobApplicationFormProps) => {
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!coverLetter.trim()) {
      newErrors.coverLetter = 'Cover letter is required';
    } else if (coverLetter.trim().length < 50) {
      newErrors.coverLetter = 'Cover letter must be at least 50 characters';
    }

    if (!resumeFile) {
      newErrors.resume = 'Resume is required';
    } else if (resumeFile.size > 2 * 1024 * 1024) {
      newErrors.resume = 'Resume must be less than 2MB';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const formData = new FormData();
      formData.append('job_id', job._id);
      formData.append('cover_letter', coverLetter);
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      await onSubmit(formData);
      onClose();
    } catch (error) {
      console.error('Failed to submit application:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      if (errors.resume) {
        setErrors(prev => ({ ...prev, resume: '' }));
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Apply for {job.title}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {job.city} • ${job.price.toLocaleString()}/year
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Cover Letter */}
          <div>
            <label htmlFor="coverLetter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Cover Letter *
            </label>
            <textarea
              id="coverLetter"
              value={coverLetter}
              onChange={(e) => {
                setCoverLetter(e.target.value);
                if (errors.coverLetter) {
                  setErrors(prev => ({ ...prev, coverLetter: '' }));
                }
              }}
              rows={8}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${
                errors.coverLetter ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
              }`}
              placeholder="Tell us why you're interested in this position and why you'd be a great fit..."
            />
            {errors.coverLetter && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.coverLetter}
              </p>
            )}
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {coverLetter.length}/2000 characters
            </p>
          </div>

          {/* Resume Upload */}
          <div>
            <label htmlFor="resume" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Resume/CV *
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
              {resumeFile ? (
                <div className="space-y-2">
                  <FileText className="w-8 h-8 text-green-500 mx-auto" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {resumeFile.name}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                  <button
                    type="button"
                    onClick={() => setResumeFile(null)}
                    className="text-sm text-red-600 dark:text-red-400 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <label htmlFor="resume" className="cursor-pointer">
                    <span className="text-primary-600 dark:text-primary-400 hover:text-primary-500 font-medium">
                      Upload resume
                    </span>
                    <span className="text-gray-500 dark:text-gray-400"> or drag and drop</span>
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    PDF, DOC, or DOCX (max 2MB)
                  </p>
                </div>
              )}
              <input
                id="resume"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            {errors.resume && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.resume}
              </p>
            )}
          </div>

          {/* Job Summary */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Job Summary</h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              <p><strong>Position:</strong> {job.title}</p>
              <p><strong>Location:</strong> {job.city}</p>
              <p><strong>Salary:</strong> ${job.price.toLocaleString()}/year</p>
              <p><strong>Description:</strong> {job.description.substring(0, 150)}...</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center space-x-2 flex-1"
            >
              <Send className="w-4 h-4" />
              <span>{isLoading ? 'Submitting...' : 'Submit Application'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobApplicationForm;
