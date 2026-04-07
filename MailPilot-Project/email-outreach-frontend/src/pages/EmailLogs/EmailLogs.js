import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Search, 
  Filter, 
  Download, 
  Edit, 
  Trash2, 
  Eye,
  RefreshCw,
  Calendar
} from 'lucide-react';
import { emailAPI, EMAIL_STATUS, EMAIL_STATUS_LABELS, getStatusColor } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Badge from '../../components/UI/Badge';
import Modal from '../../components/UI/Modal';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const EmailLogs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', mobNo: '' });
  
  const queryClient = useQueryClient();

  // Fetch email logs
  const { data: emailLogs, isLoading, refetch } = useQuery(
    'emailLogs',
    () => emailAPI.fetchAllEmails(),
    {
      select: (response) => response.data.data || [],
    }
  );

  // Generate Excel mutation
  const generateExcelMutation = useMutation(
    () => emailAPI.generateExcel(),
    {
      onSuccess: () => {
        toast.success('Excel report generated and sent to your email!');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to generate Excel report');
      },
    }
  );

  // Update email status mutation
  const updateStatusMutation = useMutation(
    (data) => emailAPI.updateEmailStatus(data),
    {
      onSuccess: () => {
        toast.success('Email status updated successfully!');
        queryClient.invalidateQueries('emailLogs');
        setShowUpdateModal(false);
        setSelectedEmail(null);
        setUpdateData({ status: '', mobNo: '' });
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update email status');
      },
    }
  );

  // Delete email mutation
  const deleteEmailMutation = useMutation(
    (id) => emailAPI.deleteEmailById(id),
    {
      onSuccess: () => {
        toast.success('Email log deleted successfully!');
        queryClient.invalidateQueries('emailLogs');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete email log');
      },
    }
  );

  // Filter emails based on search and status
  const filteredEmails = React.useMemo(() => {
    if (!emailLogs) return [];
    
    return emailLogs.filter(email => {
      const matchesSearch = !searchTerm || 
        email.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.recipientEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.company?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !statusFilter || email.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [emailLogs, searchTerm, statusFilter]);

  const handleViewDetails = (email) => {
    setSelectedEmail(email);
    setShowDetailsModal(true);
  };

  const handleUpdateStatus = (email) => {
    setSelectedEmail(email);
    setUpdateData({
      status: email.status || EMAIL_STATUS.EMAIL_SENT,
      mobNo: email.mobNo || ''
    });
    setShowUpdateModal(true);
  };

  const handleSubmitUpdate = () => {
    if (!selectedEmail) return;
    
    updateStatusMutation.mutate({
      hrDetails: [{
        email: selectedEmail.recipientEmail,
        status: updateData.status,
        mobNo: updateData.mobNo
      }]
    });
  };

  const handleDeleteEmail = (email) => {
    if (window.confirm('Are you sure you want to delete this email log?')) {
      deleteEmailMutation.mutate(email.id);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Logs</h1>
          <p className="text-gray-600">Track and manage your email outreach history</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => refetch()}
            className="btn-secondary flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          
          <button
            onClick={() => generateExcelMutation.mutate()}
            disabled={generateExcelMutation.isLoading}
            className="btn-primary flex items-center"
          >
            {generateExcelMutation.isLoading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-content">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search by name, email, or company..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input pl-10"
                />
              </div>
            </div>
            
            {/* Status Filter */}
            <div className="sm:w-48">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Filter className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="input pl-10 appearance-none"
                >
                  <option value="">All Statuses</option>
                  {Object.entries(EMAIL_STATUS_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Logs Table */}
      <div className="card">
        <div className="card-content p-0">
          {filteredEmails.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Subject
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Sent At
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredEmails.map((email, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {email.name || 'Unknown'}
                          </div>
                          <div className="text-sm text-gray-500">
                            {email.recipientEmail}
                          </div>
                          {email.mobNo && (
                            <div className="text-xs text-gray-400">
                              {email.mobNo}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {email.company || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 max-w-xs truncate">
                          {email.subject || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={email.status}>
                          {EMAIL_STATUS_LABELS[email.status] || email.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {email.sentAt ? (
                          <div>
                            <div>{format(new Date(email.sentAt), 'MMM dd, yyyy')}</div>
                            <div className="text-xs">{format(new Date(email.sentAt), 'HH:mm')}</div>
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleViewDetails(email)}
                            className="text-primary-600 hover:text-primary-900"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleUpdateStatus(email)}
                            className="text-warning-600 hover:text-warning-900"
                            title="Update Status"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmail(email)}
                            className="text-danger-600 hover:text-danger-900"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No email logs found</h3>
              <p className="text-gray-500">
                {searchTerm || statusFilter 
                  ? 'Try adjusting your search or filter criteria'
                  : 'Start by sending your first email campaign'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Email Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Email Details"
        size="lg"
      >
        {selectedEmail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <p className="text-sm text-gray-900">{selectedEmail.name || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="text-sm text-gray-900">{selectedEmail.recipientEmail}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Company</label>
                <p className="text-sm text-gray-900">{selectedEmail.company || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Mobile</label>
                <p className="text-sm text-gray-900">{selectedEmail.mobNo || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <Badge variant={selectedEmail.status}>
                  {EMAIL_STATUS_LABELS[selectedEmail.status] || selectedEmail.status}
                </Badge>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Sent At</label>
                <p className="text-sm text-gray-900">
                  {selectedEmail.sentAt 
                    ? format(new Date(selectedEmail.sentAt), 'MMM dd, yyyy HH:mm')
                    : '-'
                  }
                </p>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
              <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
                {selectedEmail.subject || '-'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Update Status Modal */}
      <Modal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        title="Update Email Status"
      >
        {selectedEmail && (
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-4">
                Updating status for: <strong>{selectedEmail.recipientEmail}</strong>
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={updateData.status}
                onChange={(e) => setUpdateData(prev => ({ ...prev, status: e.target.value }))}
                className="input"
              >
                {Object.entries(EMAIL_STATUS_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number (Optional)
              </label>
              <input
                type="text"
                value={updateData.mobNo}
                onChange={(e) => setUpdateData(prev => ({ ...prev, mobNo: e.target.value }))}
                className="input"
                placeholder="Enter mobile number"
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowUpdateModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitUpdate}
                disabled={updateStatusMutation.isLoading}
                className="btn-primary flex items-center"
              >
                {updateStatusMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Update Status'
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EmailLogs;