import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { Send, Mail, MessageSquare } from 'lucide-react';
import { emailAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const QuickSend = () => {
  const [emailType, setEmailType] = useState('quick'); // 'quick' or 'intent'
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // Quick send mutation
  const quickSendMutation = useMutation(
    (data) => emailAPI.quickSend(data),
    {
      onSuccess: () => {
        toast.success('Email sent successfully!');
        queryClient.invalidateQueries('emailLogs');
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send email');
      },
    }
  );

  // Intent email mutation
  const intentEmailMutation = useMutation(
    (data) => emailAPI.sendIntentEmail(data),
    {
      onSuccess: () => {
        toast.success('Intent email sent successfully!');
        queryClient.invalidateQueries('emailLogs');
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to send intent email');
      },
    }
  );

  const handleQuickSend = (data) => {
    if (emailType === 'quick') {
      quickSendMutation.mutate({
        recipientEmail: data.recipientEmail
      });
    } else {
      intentEmailMutation.mutate(data);
    }
  };

  const isLoading = quickSendMutation.isLoading || intentEmailMutation.isLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quick Send</h1>
        <p className="text-gray-600">Send emails quickly using templates or custom content</p>
      </div>

      {/* Email Type Selector */}
      <div className="card">
        <div className="card-content">
          <div className="flex space-x-4">
            <button
              onClick={() => setEmailType('quick')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                emailType === 'quick'
                  ? 'bg-primary-100 text-primary-700 border-2 border-primary-200'
                  : 'bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-gray-200'
              }`}
            >
              <Send className="h-4 w-4 mr-2" />
              Quick Send (Template)
            </button>
            
            <button
              onClick={() => setEmailType('intent')}
              className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                emailType === 'intent'
                  ? 'bg-primary-100 text-primary-700 border-2 border-primary-200'
                  : 'bg-gray-100 text-gray-700 border-2 border-transparent hover:bg-gray-200'
              }`}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Custom Intent Email
            </button>
          </div>
        </div>
      </div>

      {/* Quick Send Form */}
      {emailType === 'quick' && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <Send className="h-5 w-5 text-primary-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Quick Send</h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Send an email using your most recent template to a new recipient
            </p>
          </div>
          
          <div className="card-content">
            <form onSubmit={handleSubmit(handleQuickSend)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    {...register('recipientEmail', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    className="input pl-10"
                    placeholder="recipient@example.com"
                  />
                </div>
                {errors.recipientEmail && (
                  <p className="mt-1 text-sm text-danger-600">{errors.recipientEmail.message}</p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <Mail className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-blue-800">
                      Template Email
                    </h3>
                    <div className="mt-2 text-sm text-blue-700">
                      <p>
                        This will send an email using your most recent email template with 
                        the subject and body content from your last campaign.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex items-center"
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Email
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Intent Email Form */}
      {emailType === 'intent' && (
        <div className="card">
          <div className="card-header">
            <div className="flex items-center">
              <MessageSquare className="h-5 w-5 text-primary-600 mr-2" />
              <h3 className="text-lg font-medium text-gray-900">Custom Intent Email</h3>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              Send a custom email with your own subject and content
            </p>
          </div>
          
          <div className="card-content">
            <form onSubmit={handleSubmit(handleQuickSend)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    className="input pl-10"
                    placeholder="recipient@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-danger-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  {...register('subject', {
                    required: 'Subject is required'
                  })}
                  className="input"
                  placeholder="Email subject"
                />
                {errors.subject && (
                  <p className="mt-1 text-sm text-danger-600">{errors.subject.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  {...register('body', {
                    required: 'Message is required'
                  })}
                  rows={8}
                  className="textarea"
                  placeholder="Write your email message here..."
                />
                {errors.body && (
                  <p className="mt-1 text-sm text-danger-600">{errors.body.message}</p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex items-center"
                >
                  {isLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Send Email
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Tips for Effective Emails</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Send</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Uses your most recent email template</li>
                <li>• Perfect for reaching out to new contacts</li>
                <li>• Maintains consistency in your outreach</li>
                <li>• Automatically includes your resume attachment</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Intent Email</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Fully customizable subject and content</li>
                <li>• Great for follow-ups and specific inquiries</li>
                <li>• Allows for personalized messaging</li>
                <li>• No automatic attachments</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickSend;