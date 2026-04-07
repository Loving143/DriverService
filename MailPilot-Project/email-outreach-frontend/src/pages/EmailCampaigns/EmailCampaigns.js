import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { Plus, Trash2, Send, Upload, Download } from 'lucide-react';
import { emailAPI, EMAIL_STATUS, EMAIL_STATUS_LABELS } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Modal from '../../components/UI/Modal';
import toast from 'react-hot-toast';

const EmailCampaigns = () => {
  const [showModal, setShowModal] = useState(false);
  const [csvData, setCsvData] = useState([]);
  const queryClient = useQueryClient();

  const { control, register, handleSubmit, formState: { errors }, reset, watch } = useForm({
    defaultValues: {
      hrDetails: [
        {
          name: '',
          email: '',
          company: '',
          mobNo: '',
          subject: '',
          body: '',
          status: EMAIL_STATUS.EMAIL_SENT,
        }
      ]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'hrDetails'
  });

  // Send emails mutation
  const sendEmailsMutation = useMutation(
    (data) => emailAPI.sendEmails(data),
    {
      onSuccess: () => {
        toast.success('Emails sent successfully!');
        queryClient.invalidateQueries('emailLogs');
        reset();
        setShowModal(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send emails');
      },
    }
  );

  // Add HR details mutation
  const addHrDetailsMutation = useMutation(
    (data) => emailAPI.addHrDetails(data),
    {
      onSuccess: () => {
        toast.success('HR details added successfully!');
        queryClient.invalidateQueries('emailLogs');
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add HR details');
      },
    }
  );

  const handleSendEmails = (data) => {
    sendEmailsMutation.mutate(data);
  };

  const handleAddHrDetails = (data) => {
    addHrDetailsMutation.mutate(data);
  };

  const handleAddRecipient = () => {
    append({
      name: '',
      email: '',
      company: '',
      mobNo: '',
      subject: '',
      body: '',
      status: EMAIL_STATUS.EMAIL_SENT,
    });
  };

  const handleRemoveRecipient = (index) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const handleCSVUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'text/csv') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const csv = e.target.result;
        const lines = csv.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        const data = lines.slice(1).filter(line => line.trim()).map(line => {
          const values = line.split(',').map(v => v.trim());
          const obj = {};
          headers.forEach((header, index) => {
            obj[header.toLowerCase()] = values[index] || '';
          });
          return {
            name: obj.name || '',
            email: obj.email || '',
            company: obj.company || '',
            mobNo: obj.mobno || obj.mobile || obj.phone || '',
            subject: obj.subject || '',
            body: obj.body || obj.message || '',
            status: EMAIL_STATUS.EMAIL_SENT,
          };
        });
        
        setCsvData(data);
        setShowModal(true);
      };
      reader.readAsText(file);
    } else {
      toast.error('Please select a valid CSV file');
    }
  };

  const handleImportCSV = () => {
    reset({ hrDetails: csvData });
    setShowModal(false);
    setCsvData([]);
    toast.success('CSV data imported successfully!');
  };

  const downloadTemplate = () => {
    const csvContent = 'name,email,company,mobNo,subject,body\n' +
      'John Doe,john@example.com,Example Corp,1234567890,Job Application,Hello...';
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'email_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Campaigns</h1>
          <p className="text-gray-600">Create and manage your email outreach campaigns</p>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={downloadTemplate}
            className="btn-secondary flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Template
          </button>
          
          <label className="btn-secondary flex items-center cursor-pointer">
            <Upload className="h-4 w-4 mr-2" />
            Import CSV
            <input
              type="file"
              accept=".csv"
              onChange={handleCSVUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Campaign Form */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Create Email Campaign</h3>
        </div>
        
        <div className="card-content">
          <form onSubmit={handleSubmit(handleSendEmails)} className="space-y-6">
            {/* Recipients */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-md font-medium text-gray-900">Recipients</h4>
                <button
                  type="button"
                  onClick={handleAddRecipient}
                  className="btn-secondary flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Recipient
                </button>
              </div>

              {fields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h5 className="text-sm font-medium text-gray-700">
                      Recipient {index + 1}
                    </h5>
                    {fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRecipient(index)}
                        className="text-danger-600 hover:text-danger-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </label>
                      <input
                        {...register(`hrDetails.${index}.name`, {
                          required: 'Name is required'
                        })}
                        className="input"
                        placeholder="Recipient name"
                      />
                      {errors.hrDetails?.[index]?.name && (
                        <p className="mt-1 text-sm text-danger-600">
                          {errors.hrDetails[index].name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        {...register(`hrDetails.${index}.email`, {
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address'
                          }
                        })}
                        type="email"
                        className="input"
                        placeholder="recipient@example.com"
                      />
                      {errors.hrDetails?.[index]?.email && (
                        <p className="mt-1 text-sm text-danger-600">
                          {errors.hrDetails[index].email.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company
                      </label>
                      <input
                        {...register(`hrDetails.${index}.company`)}
                        className="input"
                        placeholder="Company name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mobile Number
                      </label>
                      <input
                        {...register(`hrDetails.${index}.mobNo`)}
                        className="input"
                        placeholder="Phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject
                    </label>
                    <input
                      {...register(`hrDetails.${index}.subject`, {
                        required: 'Subject is required'
                      })}
                      className="input"
                      placeholder="Email subject"
                    />
                    {errors.hrDetails?.[index]?.subject && (
                      <p className="mt-1 text-sm text-danger-600">
                        {errors.hrDetails[index].subject.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Message
                    </label>
                    <textarea
                      {...register(`hrDetails.${index}.body`, {
                        required: 'Message is required'
                      })}
                      rows={4}
                      className="textarea"
                      placeholder="Email message content..."
                    />
                    {errors.hrDetails?.[index]?.body && (
                      <p className="mt-1 text-sm text-danger-600">
                        {errors.hrDetails[index].body.message}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleSubmit(handleAddHrDetails)}
                disabled={addHrDetailsMutation.isLoading}
                className="btn-secondary flex items-center"
              >
                {addHrDetailsMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Save as Draft
                  </>
                )}
              </button>
              
              <button
                type="submit"
                disabled={sendEmailsMutation.isLoading}
                className="btn-primary flex items-center"
              >
                {sendEmailsMutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Emails
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* CSV Import Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Import CSV Data"
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Preview of imported data ({csvData.length} records):
          </p>
          
          <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {csvData.slice(0, 10).map((row, index) => (
                  <tr key={index}>
                    <td className="px-3 py-2 text-sm text-gray-900">{row.name}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{row.email}</td>
                    <td className="px-3 py-2 text-sm text-gray-900">{row.company}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {csvData.length > 10 && (
            <p className="text-sm text-gray-500">
              ... and {csvData.length - 10} more records
            </p>
          )}
          
          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setShowModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleImportCSV}
              className="btn-primary"
            >
              Import Data
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default EmailCampaigns;