import React, { useState, useEffect } from 'react';
import { useHackathon } from '../../context/HackathonContext';
import Modal from './Modal';
import Button from './Button';
import { Input } from './Input';
import { LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useHackathon();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    handle: '',
    title: ''
  });

  useEffect(() => {
    if (!isOpen) {
      setErrorMessage('');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    if (errorMessage) setErrorMessage('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    if (isRegisterMode) {
      const res = await register(formData);
      setLoading(false);
      if (res?.success) {
        onClose();
      } else {
        setErrorMessage(res?.error || 'Could not create your account. Please try again.');
      }
    } else {
      const res = await login({ email: formData.email, password: formData.password });
      setLoading(false);
      if (res?.success) {
        onClose();
      } else {
        setErrorMessage(res?.error || 'Invalid email or password.');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isRegisterMode ? 'Create Your HackOn Account' : 'Welcome Back to HackOn'}
      subtitle={
        isRegisterMode
          ? 'Join builders, friends, and communities creating real projects together.'
          : 'Sign in to access your hackathons, teams, and solo AI project challenges.'
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {isRegisterMode && (
          <Input
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Alex Rivera"
            required
          />
        )}

        {isRegisterMode && (
          <Input
            label="Unique Username / Handle"
            name="handle"
            value={formData.handle}
            onChange={handleChange}
            placeholder="e.g. arivera"
          />
        )}

        <Input
          label="Email Address"
          name="email"
          type="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="you@example.com"
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="••••••••"
          required
        />

        {isRegisterMode && (
          <Input
            label="Role or Title (Optional)"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. CS Student, AI Builder, Full-Stack Developer"
          />
        )}

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            loading={loading}
            icon={isRegisterMode ? UserPlus : LogIn}
          >
            {isRegisterMode ? 'Create Account' : 'Sign In'}
          </Button>
        </div>

        <div className="text-center pt-2 text-xs text-ink-secondary">
          {isRegisterMode ? (
            <span>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(false);
                  setErrorMessage('');
                }}
                className="text-brand-500 font-semibold hover:underline"
              >
                Sign in
              </button>
            </span>
          ) : (
            <span>
              New to HackOn?{' '}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode(true);
                  setErrorMessage('');
                }}
                className="text-brand-500 font-semibold hover:underline"
              >
                Create an account
              </button>
            </span>
          )}
        </div>
      </form>
    </Modal>
  );
}
