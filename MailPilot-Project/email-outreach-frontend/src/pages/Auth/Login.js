import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Login = () => {
  const [step, setStep] = useState('email'); // 'email' or 'otp'
  const [email, setEmail] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const { sendOtp, login } = useAuth();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const handleSendOtp = async (data) => {
    setLoading(true);
    const result = await sendOtp(data.email);
    
    if (result.success) {
      setEmail(data.email);
      setStep('otp');
      reset();
    }
    setLoading(false);
  };

  const handleVerifyOtp = async (data) => {
    setLoading(true);
    const result = await login(email, data.otp);
    
    if (!result.success) {
      // Error is handled in the auth context
    }
    setLoading(false);
  };

  const handleBackToEmail = () => {
    setStep('email');
    setEmail('');
    reset();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div>
          <div className="mx-auto h-12 w-12 bg-primary-600 rounded-lg flex items-center justify-center">
            <Mail className="h-8 w-8 text-white" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {step === 'email' ? 'Sign in to your account' : 'Enter verification code'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {step === 'email' ? (
              <>
                Don't have an account?{' '}
                <span className="font-medium text-primary-600">
                  Contact administrator
                </span>
              </>
            ) : (
              <>
                We sent a verification code to{' '}
                <span className="font-medium text-primary-600">{email}</span>
              </>
            )}
          </p>
        </div>

        {/* Email Step */}
        {step === 'email' && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(handleSendOtp)}>
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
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
                      message: 'Invalid email address',
                    },
                  })}
                  type="email"
                  autoComplete="email"
                  className="input pl-10"
                  placeholder="Email address"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-danger-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full flex justify-center"
              >
                {loading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  'Send verification code'
                )}
              </button>
            </div>

            <div className="text-center">
              <Link
                to="/forgot-password"
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Forgot your password?
              </Link>
            </div>
          </form>
        )}

        {/* OTP Step */}
        {step === 'otp' && (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit(handleVerifyOtp)}>
            <div>
              <label htmlFor="otp" className="sr-only">
                Verification code
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  {...register('otp', {
                    required: 'Verification code is required',
                    pattern: {
                      value: /^\d{6}$/,
                      message: 'Please enter a valid 6-digit code',
                    },
                  })}
                  type={showOtp ? 'text' : 'password'}
                  autoComplete="one-time-code"
                  className="input pl-10 pr-10"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowOtp(!showOtp)}
                >
                  {showOtp ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.otp && (
                <p className="mt-1 text-sm text-danger-600">{errors.otp.message}</p>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={handleBackToEmail}
                className="btn-secondary flex-1"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex justify-center"
              >
                {loading ? <LoadingSpinner size="sm" /> : 'Verify & Sign in'}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => handleSendOtp({ email })}
                className="text-sm text-primary-600 hover:text-primary-500"
              >
                Didn't receive the code? Resend
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;