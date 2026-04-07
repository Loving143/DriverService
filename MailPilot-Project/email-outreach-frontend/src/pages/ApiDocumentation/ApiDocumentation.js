import React from 'react';
import { useMutation } from 'react-query';
import { 
  Download, 
  FileText, 
  Code, 
  Server,
  Book,
  ExternalLink
} from 'lucide-react';
import { apiDocAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const ApiDocumentation = () => {
  // Export API documentation mutation
  const exportApiDocMutation = useMutation(
    () => apiDocAPI.exportExcel(),
    {
      onSuccess: (response) => {
        // Create blob and download file
        const blob = new Blob([response.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'all-rest-apis.xlsx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        toast.success('API documentation exported successfully!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to export API documentation');
      },
    }
  );

  const handleExportDocs = () => {
    exportApiDocMutation.mutate();
  };

  const apiEndpoints = [
    {
      category: 'Authentication',
      icon: '🔐',
      endpoints: [
        { method: 'POST', path: '/api/auth/send-otp', description: 'Send OTP for authentication' },
        { method: 'POST', path: '/api/auth/verify-otp', description: 'Verify OTP and login' },
        { method: 'POST', path: '/api/auth/forgot-password', description: 'Request password reset' },
        { method: 'POST', path: '/api/auth/reset-password', description: 'Reset password with token' },
      ]
    },
    {
      category: 'Email Management',
      icon: '📧',
      endpoints: [
        { method: 'POST', path: '/email/send', description: 'Send bulk emails' },
        { method: 'PUT', path: '/email/update/status', description: 'Update email status' },
        { method: 'GET', path: '/email/fetch/all', description: 'Fetch all email logs' },
        { method: 'POST', path: '/email/quick-send', description: 'Quick send email' },
        { method: 'POST', path: '/email/send/intent-email', description: 'Send intent email' },
        { method: 'GET', path: '/email/generate/excel', description: 'Generate Excel report' },
        { method: 'DELETE', path: '/email/delete/{id}', description: 'Delete email log' },
      ]
    },
    {
      category: 'User Management',
      icon: '👤',
      endpoints: [
        { method: 'GET', path: '/api/user/profile', description: 'Get user profile' },
        { method: 'PUT', path: '/api/user/profile/update', description: 'Update user profile' },
        { method: 'PUT', path: '/api/user/logout', description: 'Logout user' },
      ]
    },
    {
      category: 'Intent Management',
      icon: '🎯',
      endpoints: [
        { method: 'POST', path: '/create/category', description: 'Create intent category' },
        { method: 'GET', path: '/fetch/category/all', description: 'Get all categories' },
        { method: 'POST', path: '/create/intent-code', description: 'Create intent code' },
        { method: 'GET', path: '/fetch/intentCode/{code}', description: 'Fetch intent by code' },
        { method: 'GET', path: '/fetch/intents/byCategoryCode/{category}', description: 'Get intents by category' },
      ]
    },
    {
      category: 'File Management',
      icon: '📁',
      endpoints: [
        { method: 'POST', path: '/resume/upload', description: 'Upload resume file' },
        { method: 'GET', path: '/export-excel', description: 'Export API documentation' },
      ]
    }
  ];

  const getMethodColor = (method) => {
    switch (method) {
      case 'GET':
        return 'bg-success-100 text-success-800';
      case 'POST':
        return 'bg-primary-100 text-primary-800';
      case 'PUT':
        return 'bg-warning-100 text-warning-800';
      case 'DELETE':
        return 'bg-danger-100 text-danger-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">API Documentation</h1>
          <p className="text-gray-600">Comprehensive documentation of all REST API endpoints</p>
        </div>
        
        <button
          onClick={handleExportDocs}
          disabled={exportApiDocMutation.isLoading}
          className="btn-primary flex items-center"
        >
          {exportApiDocMutation.isLoading ? (
            <LoadingSpinner size="sm" />
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Export to Excel
            </>
          )}
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-primary-500 rounded-md flex items-center justify-center">
                  <Server className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Endpoints</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {apiEndpoints.reduce((total, category) => total + category.endpoints.length, 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-success-500 rounded-md flex items-center justify-center">
                  <Code className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Categories</p>
                <p className="text-2xl font-semibold text-gray-900">{apiEndpoints.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-content">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-warning-500 rounded-md flex items-center justify-center">
                  <FileText className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Version</p>
                <p className="text-2xl font-semibold text-gray-900">v1.0</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* API Endpoints */}
      <div className="space-y-6">
        {apiEndpoints.map((category, categoryIndex) => (
          <div key={categoryIndex} className="card">
            <div className="card-header">
              <div className="flex items-center">
                <span className="text-2xl mr-3">{category.icon}</span>
                <h3 className="text-lg font-medium text-gray-900">{category.category}</h3>
              </div>
            </div>
            
            <div className="card-content p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Method
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Endpoint
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {category.endpoints.map((endpoint, endpointIndex) => (
                      <tr key={endpointIndex} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getMethodColor(endpoint.method)}`}>
                            {endpoint.method}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <code className="text-sm font-mono text-gray-900 bg-gray-100 px-2 py-1 rounded">
                            {endpoint.path}
                          </code>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {endpoint.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Export Information */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center">
            <Book className="h-5 w-5 text-primary-600 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Export Information</h3>
          </div>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">What's Included</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Complete endpoint documentation
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  HTTP methods and paths
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Request/response examples
                </li>
                <li className="flex items-start">
                  <FileText className="h-4 w-4 text-primary-500 mr-2 mt-0.5 flex-shrink-0" />
                  Authentication requirements
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-3">Export Features</h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li className="flex items-start">
                  <Download className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Excel format (.xlsx)
                </li>
                <li className="flex items-start">
                  <Download className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Organized by categories
                </li>
                <li className="flex items-start">
                  <Download className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Searchable and filterable
                </li>
                <li className="flex items-start">
                  <Download className="h-4 w-4 text-success-500 mr-2 mt-0.5 flex-shrink-0" />
                  Ready for sharing
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Base URL Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <Server className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Base URL Information
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p className="mb-2">
                <strong>Development:</strong> <code className="bg-blue-100 px-2 py-1 rounded">http://localhost:8091</code>
              </p>
              <p className="mb-2">
                <strong>Authentication:</strong> Most endpoints require JWT token in Authorization header
              </p>
              <p>
                <strong>Content-Type:</strong> application/json for most requests
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiDocumentation;