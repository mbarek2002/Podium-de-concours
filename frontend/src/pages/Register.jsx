import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authAPI } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

const Register = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [registrationKey, setRegistrationKey] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const navigate = useNavigate()

  const registerMutation = useMutation({
    mutationFn: ({ username, password, registrationKey }) => 
      authAPI.register(username, password, registrationKey),
    onSuccess: () => {
      setSuccess(true)
      setError('')
      setTimeout(() => {
        navigate('/admin')
      }, 2000)
    },
    onError: (err) => {
      setError(err.response?.data?.error || 'Registration failed')
      setSuccess(false)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // Validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters long')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    registerMutation.mutate({ username, password, registrationKey: registrationKey || undefined })
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
        <ThemeToggle />
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Account Created Successfully!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Redirecting to admin dashboard...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <ThemeToggle />
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-4 sm:p-6 md:p-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">
          Create Admin Account
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-4 md:mb-6 text-xs sm:text-sm">
          Create your first admin account to access the dashboard
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Username *
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
              autoComplete="username"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Password *
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              minLength={6}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm Password *
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              required
              autoComplete="new-password"
              placeholder="Confirm your password"
              minLength={6}
            />
          </div>

          <div>
            <label htmlFor="registrationKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Registration Key
              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">(Optional if no admins exist)</span>
            </label>
            <input
              id="registrationKey"
              type="password"
              value={registrationKey}
              onChange={(e) => setRegistrationKey(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              autoComplete="off"
              placeholder="Leave empty if creating first admin"
            />
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Required only if admin accounts already exist. Check your backend .env file for REGISTRATION_KEY.
            </p>
          </div>

          {error && (
            <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={registerMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {registerMutation.isPending ? 'Creating Account...' : 'Create Admin Account'}
          </button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <Link
            to="/admin"
            className="text-blue-600 dark:text-blue-400 hover:underline block"
          >
            Already have an account? Login →
          </Link>
          <Link
            to="/"
            className="text-gray-600 dark:text-gray-400 hover:underline block text-sm"
          >
            ← Back to Leaderboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Register

