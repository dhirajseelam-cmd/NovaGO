import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { NovaGoIcon } from '../constants';

export const LoginView: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, signup } = useContext(AuthContext);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Username and password cannot be empty.');
      return;
    }

    let success = false;
    if (isLogin) {
      success = login(username, password);
      if (!success) setError('Invalid username or password.');
    } else {
      success = signup(username, password);
      if (!success) setError('Username already exists. Try logging in.');
    }
  };

  return (
    <div className="h-screen w-screen bg-gray-900 text-white flex items-center justify-center">
      <div className="w-full max-w-md p-8 bg-gray-800 rounded-lg shadow-2xl border border-gray-700">
        <div className="flex flex-col items-center mb-6">
          <NovaGoIcon className="w-16 h-16 text-blue-500 mb-2" />
          <h1 className="text-3xl font-bold text-white">Welcome to NovaGO</h1>
          <p className="text-gray-400">Your personalized, AI-powered browser</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-300">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="mt-1 w-full bg-gray-900 text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
            />
          </div>
          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-gray-300">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full bg-gray-900 text-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-600"
            />
          </div>

          {error && <p className="text-sm text-red-400 text-center">{error}</p>}

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500"
          >
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-400 mt-6">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => { setIsLogin(!isLogin); setError(''); }} className="font-medium text-blue-400 hover:underline ml-1">
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
        <p className="text-center text-xs text-gray-500 mt-4">
            (User data is stored locally in your browser.)
        </p>
      </div>
    </div>
  );
};