import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { connectSocket, disconnectSocket, getSocket } from '../services/socket'
import { authAPI, teamsAPI } from '../services/api'
import ThemeToggle from '../components/ThemeToggle'

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [customScoreDelta, setCustomScoreDelta] = useState({})
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      setIsAuthenticated(true)
      const socket = connectSocket(token)
      
      // Listen for real-time updates
      socket.on('teamsUpdated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamUpdated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamCreated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamDeleted', () => {
        queryClient.invalidateQueries(['teams'])
      })
    }
    return () => {
      disconnectSocket()
    }
  }, [queryClient])

  const { data: teams = [], isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: teamsAPI.getAll,
    enabled: isAuthenticated,
  })

  const loginMutation = useMutation({
    mutationFn: ({ username, password }) => authAPI.login(username, password),
    onSuccess: (data) => {
      localStorage.setItem('token', data.token)
      setIsAuthenticated(true)
      const socket = connectSocket(data.token)
      
      // Listen for real-time updates
      socket.on('teamsUpdated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamUpdated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamCreated', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      socket.on('teamDeleted', () => {
        queryClient.invalidateQueries(['teams'])
      })
      
      setError('')
    },
    onError: (err) => {
      setError(err.response?.data?.error || 'Login failed')
    },
  })

  const createTeamMutation = useMutation({
    mutationFn: teamsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['teams'])
      setShowAddForm(false)
      setEditingTeam(null)
    },
  })

  const updateTeamMutation = useMutation({
    mutationFn: ({ id, data }) => teamsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teams'])
      setEditingTeam(null)
    },
  })

  const deleteTeamMutation = useMutation({
    mutationFn: teamsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(['teams'])
    },
  })

  const handleLogin = (e) => {
    e.preventDefault()
    setError('')
    loginMutation.mutate({ username, password })
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
    disconnectSocket()
    navigate('/')
  }

  const handleAddTeam = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    createTeamMutation.mutate({
      name: formData.get('name'),
      logoUrl: formData.get('logoUrl') || '',
      score: parseInt(formData.get('score')) || 0,
      progress: parseInt(formData.get('progress')) || 0,
    })
    e.target.reset()
  }

  const handleUpdateScore = (teamId, delta) => {
    const team = teams.find((t) => t._id === teamId)
    if (team) {
      updateTeamMutation.mutate({
        id: teamId,
        data: { score: Math.max(0, team.score + delta) },
      })
    }
  }

  const handleCustomScoreDelta = (teamId, delta) => {
    if (delta === 0 || isNaN(delta)) return
    handleUpdateScore(teamId, delta)
    setCustomScoreDelta({ ...customScoreDelta, [teamId]: '' })
  }

  const handleUpdateProgress = (teamId, progress) => {
    updateTeamMutation.mutate({
      id: teamId,
      data: { progress: Math.max(0, Math.min(100, progress)) },
    })
  }

  const handleDelete = (teamId) => {
    if (window.confirm('Are you sure you want to delete this team?')) {
      deleteTeamMutation.mutate(teamId)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
        <div className="fixed inset-0 -z-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 dark:bg-blue-600/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        </div>
        <ThemeToggle />
        <div className="max-w-md w-full glass-effect-strong rounded-2xl shadow-2xl p-8 md:p-10 relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-2xl"></div>
          <h1 className="text-4xl font-black text-center gradient-text mb-2 relative z-10">
            Admin Login
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-400 mb-8 text-sm">Accédez au tableau de bord</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                required
                autoComplete="current-password"
              />
            </div>
            {error && (
              <div className="bg-red-100 dark:bg-red-900/20 border border-red-400 text-red-700 dark:text-red-400 px-4 py-3 rounded">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {loginMutation.isPending ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <div className="mt-4 text-center space-y-2">
            <div>
              <button
                onClick={() => navigate('/register')}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Create Admin Account →
              </button>
            </div>
            <div>
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 dark:text-gray-400 hover:underline text-sm"
              >
                ← Back to Leaderboard
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 relative overflow-hidden">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/20 dark:bg-blue-600/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>
      <ThemeToggle />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 md:mb-10 gap-4">
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 rounded-xl blur-lg"></div>
            <div className="relative">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-black gradient-text">
                Admin Dashboard
              </h1>
              <p className="text-sm md:text-base text-white dark:text-gray-300 mt-2 font-semibold drop-shadow-sm">
                Manage teams and scores
              </p>
            </div>
          </div>
          <div className="flex gap-2 md:gap-4 w-full sm:w-auto">
            <button
              onClick={() => navigate('/')}
              className="px-4 md:px-6 py-2.5 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 hover:from-gray-300 hover:to-gray-400 dark:hover:from-gray-600 dark:hover:to-gray-500 text-gray-900 dark:text-white rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              View Leaderboard
            </button>
            <button
              onClick={handleLogout}
              className="px-4 md:px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm md:text-base font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              Logout
            </button>
          </div>
        </header>

        <div className="mb-6 md:mb-8">
          <button
            onClick={() => {
              setShowAddForm(!showAddForm)
              setEditingTeam(null)
            }}
            className="group bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white font-bold py-3 px-6 md:px-8 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm md:text-base w-full sm:w-auto shadow-2xl hover:shadow-purple-500/50 transform hover:scale-105 relative overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2 justify-center">
              {showAddForm ? (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Cancel
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Team
                </>
              )}
            </span>
            <div className="absolute inset-0 bg-white/20 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
          </button>
        </div>

        {showAddForm && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              Add New Team
            </h2>
            <form onSubmit={handleAddTeam} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <label htmlFor="add-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Team Name *
                  </label>
                  <input
                    id="add-name"
                    name="name"
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="add-score" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Initial Score
                  </label>
                  <input
                    id="add-score"
                    name="score"
                    type="number"
                    min="0"
                    defaultValue="0"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="add-progress" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Progression du Projet (0-100%)
                  </label>
                  <input
                    id="add-progress"
                    name="progress"
                    type="number"
                    min="0"
                    max="100"
                    defaultValue="0"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="0"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    💡 Pourcentage d'avancement du projet (ex: 0% = début, 100% = terminé)
                  </p>
                </div>
              </div>
              <button
                type="submit"
                disabled={createTeamMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {createTeamMutation.isPending ? 'Creating...' : 'Create Team'}
              </button>
            </form>
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading teams...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {teams.map((team) => (
              <div
                key={team._id}
                className="glass-effect rounded-xl shadow-lg p-4 md:p-6 card-hover"
              >
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-2 md:gap-3">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 dark:from-blue-600 dark:to-purple-700 flex items-center justify-center flex-shrink-0">
                      {team.logoUrl ? (
                        <img
                          src={team.logoUrl}
                          alt={`${team.name} logo`}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-xl font-bold text-white">
                          {team.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-base md:text-lg text-gray-900 dark:text-white truncate">
                        {team.name}
                      </h3>
                      <p className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {team.score} pts
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(team._id)}
                    className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 focus:outline-none focus:ring-2 focus:ring-red-500 rounded p-1 flex-shrink-0"
                    aria-label={`Delete ${team.name}`}
                  >
                    <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Score: <span className="font-bold text-blue-600 dark:text-blue-400">{team.score}</span>
                    </label>
                    
                    {/* Preset Quick Adjust Buttons */}
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Quick Adjust:</p>
                      <div className="flex items-center gap-1 md:gap-2 flex-wrap">
                        <button
                          onClick={() => handleUpdateScore(team._id, -100)}
                          className="px-2 md:px-3 py-1.5 bg-red-200 dark:bg-red-900/30 text-red-800 dark:text-red-300 rounded-lg hover:bg-red-300 dark:hover:bg-red-900/40 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Subtract 100"
                        >
                          -100
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, -50)}
                          className="px-2 md:px-3 py-1.5 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Subtract 50"
                        >
                          -50
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, -10)}
                          className="px-2 md:px-3 py-1.5 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/30 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Subtract 10"
                        >
                          -10
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, -5)}
                          className="px-2 md:px-3 py-1.5 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Subtract 5"
                        >
                          -5
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, -1)}
                          className="px-2 md:px-3 py-1.5 bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Subtract 1"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, 1)}
                          className="px-2 md:px-3 py-1.5 bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/20 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Add 1"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, 5)}
                          className="px-2 md:px-3 py-1.5 bg-green-50 dark:bg-green-900/10 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/20 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Add 5"
                        >
                          +5
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, 10)}
                          className="px-2 md:px-3 py-1.5 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/30 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Add 10"
                        >
                          +10
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, 50)}
                          className="px-2 md:px-3 py-1.5 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/30 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Add 50"
                        >
                          +50
                        </button>
                        <button
                          onClick={() => handleUpdateScore(team._id, 100)}
                          className="px-2 md:px-3 py-1.5 bg-green-200 dark:bg-green-900/30 text-green-800 dark:text-green-300 rounded-lg hover:bg-green-300 dark:hover:bg-green-900/40 focus:outline-none focus:ring-2 focus:ring-green-500 text-xs md:text-sm font-semibold shadow-sm transition-all"
                          title="Add 100"
                        >
                          +100
                        </button>
                      </div>
                    </div>

                    {/* Custom Delta Input */}
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Custom Adjust:</p>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          value={customScoreDelta[team._id] || ''}
                          onChange={(e) => setCustomScoreDelta({ ...customScoreDelta, [team._id]: e.target.value })}
                          placeholder="Enter amount"
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                        <button
                          onClick={() => {
                            const delta = parseInt(customScoreDelta[team._id]) || 0
                            handleCustomScoreDelta(team._id, delta)
                          }}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-semibold shadow-md"
                        >
                          Apply
                        </button>
                      </div>
                    </div>

                    {/* Direct Score Input */}
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Set Exact Score:</p>
                      <input
                        type="number"
                        value={team.score}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          updateTeamMutation.mutate({
                            id: team._id,
                            data: { score: Math.max(0, value) },
                          });
                        }}
                        min="0"
                        step="1"
                        className="w-full px-3 py-2 border-2 border-blue-300 dark:border-blue-600 rounded-lg text-center bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm md:text-base font-semibold shadow-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Progression du Projet
                      </label>
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        {team.progress}%
                      </span>
                    </div>
                    <div className="mb-2">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={team.progress}
                        onChange={(e) => handleUpdateProgress(team._id, parseInt(e.target.value))}
                        className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>0%</span>
                        <span>25%</span>
                        <span>50%</span>
                        <span>75%</span>
                        <span>100%</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      💡 Indique l'avancement du projet de l'équipe (0-100%). 
                      {team.progress === 0 && ' Actuellement non définie.'}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleUpdateProgress(team._id, 0)}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                      >
                        Réinitialiser
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(team._id, 25)}
                        className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/30"
                      >
                        25%
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(team._id, 50)}
                        className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/30"
                      >
                        50%
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(team._id, 75)}
                        className="px-2 py-1 text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/30"
                      >
                        75%
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(team._id, 100)}
                        className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded hover:bg-green-200 dark:hover:bg-green-900/30"
                      >
                        100%
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard

