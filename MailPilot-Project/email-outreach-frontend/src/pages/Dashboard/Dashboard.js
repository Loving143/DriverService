import React from 'react';
import { useQuery } from 'react-query';
import { 
  Mail, 
  Send, 
  Users, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  XCircle,
  AlertCircle,
  Upload
} from 'lucide-react';
import { emailAPI, EMAIL_STATUS } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Badge from '../../components/UI/Badge';

const Dashboard = () => {
  const { data: emailLogs, isLoading } = useQuery(
    'emailLogs',
    () => emailAPI.fetchAllEmails(),
    {
      select: (response) => response.data.data || [],
    }
  );

  // Calculate statistics
  const stats = React.useMemo(() => {
    if (!emailLogs) return null;

    const total = emailLogs.length;
    const sent = emailLogs.filter(log => log.status === EMAIL_STATUS.EMAIL_SENT).length;
    const received = emailLogs.filter(log => log.status === EMAIL_STATUS.EMAIL_RECEIVED).length;
    const hired = emailLogs.filter(log => log.status === EMAIL_STATUS.HIRED).length;
    const rejected = emailLogs.filter(log => log.status === EMAIL_STATUS.REJECTED).length;
    
    const responseRate = total > 0 ? ((received / sent) * 100).toFixed(1) : 0;
    const successRate = total > 0 ? ((hired / total) * 100).toFixed(1) : 0;

    return {
      total,
      sent,
      received,
      hired,
      rejected,
      responseRate,
      successRate,
    };
  }, [emailLogs]);

  const recentEmails = React.useMemo(() => {
    if (!emailLogs) return [];
    return emailLogs
      .sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt))
      .slice(0, 5);
  }, [emailLogs]);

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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Overview of your email outreach campaigns</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Emails"
          value={stats?.total || 0}
          icon={Mail}
          color="primary"
        />
        <StatCard
          title="Emails Sent"
          value={stats?.sent || 0}
          icon={Send}
          color="success"
        />
        <StatCard
          title="Response Rate"
          value={`${stats?.responseRate || 0}%`}
          icon={TrendingUp}
          color="warning"
        />
        <StatCard
          title="Success Rate"
          value={`${stats?.successRate || 0}%`}
          icon={CheckCircle}
          color="success"
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Status Distribution</h3>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              <StatusItem
                label="Email Sent"
                count={stats?.sent || 0}
                total={stats?.total || 0}
                color="primary"
                icon={Send}
              />
              <StatusItem
                label="Email Received"
                count={stats?.received || 0}
                total={stats?.total || 0}
                color="success"
                icon={CheckCircle}
              />
              <StatusItem
                label="Hired"
                count={stats?.hired || 0}
                total={stats?.total || 0}
                color="success"
                icon={Users}
              />
              <StatusItem
                label="Rejected"
                count={stats?.rejected || 0}
                total={stats?.total || 0}
                color="danger"
                icon={XCircle}
              />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-medium text-gray-900">Recent Activity</h3>
          </div>
          <div className="card-content">
            {recentEmails.length > 0 ? (
              <div className="space-y-4">
                {recentEmails.map((email, index) => (
                  <div key={index} className="flex items-center justify-between py-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {email.name || 'Unknown'}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {email.recipientEmail}
                      </p>
                      <p className="text-xs text-gray-400">
                        {email.company}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={email.status}>
                        {email.status?.replace('_', ' ') || 'Unknown'}
                      </Badge>
                      <div className="text-xs text-gray-400">
                        {new Date(email.sentAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              title="Send New Campaign"
              description="Create and send a new email campaign"
              icon={Send}
              href="/campaigns"
              color="primary"
            />
            <QuickActionCard
              title="Quick Send"
              description="Send a quick email using recent template"
              icon={Mail}
              href="/quick-send"
              color="success"
            />
            <QuickActionCard
              title="View Logs"
              description="Review all email logs and analytics"
              icon={AlertCircle}
              href="/logs"
              color="warning"
            />
            <QuickActionCard
              title="Upload Resume"
              description="Update your resume for campaigns"
              icon={Upload}
              href="/resume-upload"
              color="primary"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
  };

  return (
    <div className="card">
      <div className="card-content">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 rounded-md ${colorClasses[color]} flex items-center justify-center`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-semibold text-gray-900">{value}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Status Item Component
const StatusItem = ({ label, count, total, color, icon: Icon }) => {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  
  const colorClasses = {
    primary: 'bg-primary-500',
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    danger: 'bg-danger-500',
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center">
        <Icon className="h-4 w-4 text-gray-400 mr-2" />
        <span className="text-sm text-gray-600">{label}</span>
      </div>
      <div className="flex items-center space-x-2">
        <div className="w-20 bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${colorClasses[color]}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-sm font-medium text-gray-900 w-8 text-right">
          {count}
        </span>
      </div>
    </div>
  );
};

// Quick Action Card Component
const QuickActionCard = ({ title, description, icon: Icon, href, color }) => {
  const colorClasses = {
    primary: 'text-primary-600 bg-primary-50 hover:bg-primary-100',
    success: 'text-success-600 bg-success-50 hover:bg-success-100',
    warning: 'text-warning-600 bg-warning-50 hover:bg-warning-100',
    danger: 'text-danger-600 bg-danger-50 hover:bg-danger-100',
  };

  return (
    <a
      href={href}
      className={`block p-4 rounded-lg border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors ${colorClasses[color]}`}
    >
      <div className="text-center">
        <Icon className="h-8 w-8 mx-auto mb-2" />
        <h4 className="text-sm font-medium mb-1">{title}</h4>
        <p className="text-xs opacity-75">{description}</p>
      </div>
    </a>
  );
};

export default Dashboard;