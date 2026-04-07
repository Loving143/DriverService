import React, { useState, useRef } from 'react';
import { useMutation } from 'react-query';
import { 
  Upload, 
  File, 
  CheckCircle, 
  AlertCircle, 
  Download,
  Trash2,
  FileText
} from 'lucide-react';
import { resumeAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const ResumeUpload = () => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Upload resume mutation
  const uploadResumeMutation = useMutation(
    (file) => resumeAPI.uploadResume(file),
    {
      onSuccess: () => {
        toast.success('Resume uploaded successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to upload resume');
        setUploadedFile(null);
      },
    }
  );

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    // Validate file type
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file only');
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploadedFile(file);
    uploadResumeMutation.mutate(file);
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resume Upload</h1>
        <p className="text-gray-600">Upload your resume to include in email campaigns</p>
      </div>

      {/* Upload Section */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Upload Resume</h3>
          <p className="text-sm text-gray-600 mt-1">
            Upload a PDF version of your resume to automatically attach to job application emails
          </p>
        </div>
        
        <div className="card-content">
          {!uploadedFile ? (
            <div
              className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
                dragActive
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              <div className="text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <div className="space-y-2">
                  <p className="text-lg font-medium text-gray-900">
                    Drop your resume here, or{' '}
                    <button
                      onClick={handleButtonClick}
                      className="text-primary-600 hover:text-primary-500 underline"
                    >
                      browse
                    </button>
                  </p>
                  <p className="text-sm text-gray-500">
                    PDF files only, up to 5MB
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* File Preview */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {uploadResumeMutation.isSuccess ? (
                        <CheckCircle className="h-8 w-8 text-success-500" />
                      ) : uploadResumeMutation.isError ? (
                        <AlertCircle className="h-8 w-8 text-danger-500" />
                      ) : uploadResumeMutation.isLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <FileText className="h-8 w-8 text-primary-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {uploadedFile.name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatFileSize(uploadedFile.size)}
                      </p>
                      {uploadResumeMutation.isSuccess && (
                        <p className="text-sm text-success-600">
                          ✓ Upload successful
                        </p>
                      )}
                      {uploadResumeMutation.isError && (
                        <p className="text-sm text-danger-600">
                          ✗ Upload failed
                        </p>
                      )}
                      {uploadResumeMutation.isLoading && (
                        <p className="text-sm text-primary-600">
                          Uploading...
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleRemoveFile}
                      className="text-danger-600 hover:text-danger-700"
                      title="Remove file"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Upload Another */}
              <div className="text-center">
                <button
                  onClick={() => {
                    handleRemoveFile();
                    handleButtonClick();
                  }}
                  className="btn-secondary"
                >
                  Upload Different File
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Current Resume Status */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Current Resume</h3>
        </div>
        <div className="card-content">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <File className="h-8 w-8 text-primary-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Prateek_Kumar_Resume.pdf
                </p>
                <p className="text-sm text-gray-500">
                  Currently used in email campaigns
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-success-100 text-success-800">
                Active
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Guidelines */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Resume Guidelines</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Best Practices</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Keep file size under 5MB
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Use PDF format for compatibility
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Include relevant keywords
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Keep it concise (1-2 pages)
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">What to Include</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Contact information
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Professional summary
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Work experience
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Skills and certifications
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <AlertCircle className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              How Your Resume is Used
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                Your uploaded resume will be automatically attached to emails sent through:
              </p>
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>Email campaigns from the Campaigns page</li>
                <li>Quick send emails using templates</li>
                <li>Individual job application emails</li>
              </ul>
              <p className="mt-2">
                The resume file is stored securely and only accessible to you.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;