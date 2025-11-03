import React, { useState } from 'react';

interface AuthState {
  isLoading: boolean;
  error: string | null;
  step: 'email' | 'code' | 'authenticated';
  email: string;
  user: any | null;
}

export default function AuthComponent() {
  const [state, setState] = useState<AuthState>({
    isLoading: false,
    error: null,
    step: 'email',
    email: '',
    user: null,
  });

  const [code, setCode] = useState('');

  const sendCode = async (email: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/auth/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setState(prev => ({
          ...prev,
          step: 'code',
          email: email,
          isLoading: false,
        }));
        // For demo purposes, show the code in console
        if (data.debug_code) {
          console.log('Magic code:', data.debug_code);
          alert(`Magic code sent! For demo: ${data.debug_code}`);
        }
      } else {
        setState(prev => ({
          ...prev,
          error: data.error,
          isLoading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to send code',
        isLoading: false,
      }));
    }
  };

  const verifyCode = async (code: string) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: state.email, code }),
      });

      const data = await response.json();

      if (data.success) {
        setState(prev => ({
          ...prev,
          step: 'authenticated',
          user: data.user,
          isLoading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: data.error,
          isLoading: false,
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to verify code',
        isLoading: false,
      }));
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setState({
        isLoading: false,
        error: null,
        step: 'email',
        email: '',
        user: null,
      });
      setCode('');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (state.step === 'authenticated' && state.user) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome!</h2>
          <p className="text-gray-600 mb-4">You are logged in as:</p>
          <p className="font-semibold text-lg text-amber-600 mb-6">{state.user.email}</p>
          <button
            onClick={logout}
            className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 transition duration-200"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-md mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
        {state.step === 'email' ? 'Sign In' : 'Enter Code'}
      </h2>

      {state.error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {state.error}
        </div>
      )}

      {state.step === 'email' ? (
        <EmailForm onSubmit={sendCode} isLoading={state.isLoading} />
      ) : (
        <CodeForm
          onSubmit={verifyCode}
          onBack={() => setState(prev => ({ ...prev, step: 'email' }))}
          isLoading={state.isLoading}
          code={code}
          setCode={setCode}
        />
      )}
    </div>
  );
}

function EmailForm({ onSubmit, isLoading }: { onSubmit: (email: string) => void; isLoading: boolean }) {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      onSubmit(email.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
          Email Address
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
          required
          disabled={isLoading}
        />
      </div>
      <button
        type="submit"
        disabled={isLoading || !email.trim()}
        className="w-full bg-amber-600 text-white py-2 px-4 rounded-md hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
      >
        {isLoading ? 'Sending...' : 'Send Magic Code'}
      </button>
    </form>
  );
}

function CodeForm({
  onSubmit,
  onBack,
  isLoading,
  code,
  setCode,
}: {
  onSubmit: (code: string) => void;
  onBack: () => void;
  isLoading: boolean;
  code: string;
  setCode: (code: string) => void;
}) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      onSubmit(code.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-1">
          Magic Code
        </label>
        <input
          type="text"
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter 6-digit code"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent text-center text-lg tracking-widest"
          maxLength={6}
          required
          disabled={isLoading}
        />
        <p className="text-sm text-gray-500 mt-1">
          Check your email for the 6-digit code
        </p>
      </div>
      <div className="space-y-2">
        <button
          type="submit"
          disabled={isLoading || code.length !== 6}
          className="w-full bg-amber-600 text-white py-2 px-4 rounded-md hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
        >
          {isLoading ? 'Verifying...' : 'Verify Code'}
        </button>
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="w-full bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
        >
          Back
        </button>
      </div>
    </form>
  );
}