import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { connectSocket, disconnectSocket, getSocket } from '../services/socket'
import { teamsAPI } from '../services/api'
import Podium from '../components/Podium'
import TeamCard from '../components/TeamCard'
import ThemeToggle from '../components/ThemeToggle'

const Leaderboard = () => {
  const [teams, setTeams] = useState([])
  const [previousRanks, setPreviousRanks] = useState(new Map())
  const socketRef = useRef(null)

  const { data: initialTeams, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: teamsAPI.getAll,
    refetchInterval: 30000, // Fallback refetch every 30s
  })

  useEffect(() => {
    if (initialTeams) {
      // Initialize previous ranks
      const ranksMap = new Map()
      initialTeams.forEach((team, index) => {
        ranksMap.set(team._id, index + 1)
      })
      setPreviousRanks(ranksMap)
      setTeams(initialTeams)
    }
  }, [initialTeams])

  useEffect(() => {
    // Connect to socket
    const socket = connectSocket()
    socketRef.current = socket

    socket.on('connect', () => {
      console.log('Connected to server')
    })

    socket.on('teamsUpdated', (updatedTeams) => {
      // Update previous ranks before setting new teams
      const newRanksMap = new Map()
      updatedTeams.forEach((team, index) => {
        newRanksMap.set(team._id, index + 1)
      })
      setPreviousRanks(newRanksMap)
      setTeams(updatedTeams)
    })

    socket.on('teamUpdated', (team) => {
      setTeams((prev) => {
        // Store current ranks before update
        const currentRanks = new Map()
        prev.forEach((t, index) => {
          currentRanks.set(t._id, index + 1)
        })
        setPreviousRanks(currentRanks)
        
        const updated = prev.map((t) => (t._id === team._id ? team : t))
        return updated.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score
          return new Date(b.updatedAt) - new Date(a.updatedAt)
        })
      })
    })

    socket.on('teamCreated', (team) => {
      setTeams((prev) => {
        // Store current ranks before update
        const currentRanks = new Map()
        prev.forEach((t, index) => {
          currentRanks.set(t._id, index + 1)
        })
        setPreviousRanks(currentRanks)
        
        const updated = [...prev, team]
        return updated.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score
          return new Date(b.updatedAt) - new Date(a.updatedAt)
        })
      })
    })

    socket.on('teamDeleted', ({ id }) => {
      setTeams((prev) => {
        // Store current ranks before deletion
        const currentRanks = new Map()
        prev.forEach((t, index) => {
          currentRanks.set(t._id, index + 1)
        })
        setPreviousRanks(currentRanks)
        
        return prev.filter((t) => t._id !== id)
      })
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from server')
    })

    return () => {
      disconnectSocket()
    }
  }, [])

  const getPreviousRank = (teamId) => {
    return previousRanks.get(teamId) || null
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading leaderboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 relative overflow-hidden">
      {/* Enhanced animated background elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-400/20 dark:bg-blue-600/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-0 left-1/3 w-[450px] h-[450px] bg-pink-400/20 dark:bg-pink-600/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        {/* Floating particles */}
        <div className="absolute top-20 left-20 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute top-40 right-40 w-3 h-3 bg-white/30 rounded-full animate-float" style={{ animationDelay: '1.5s' }}></div>
        <div className="absolute bottom-40 left-60 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: '2.5s' }}></div>
      </div>
      
      <ThemeToggle />
      
      <div className="max-w-6xl mx-auto relative z-10">
        <header className="text-center mb-10 md:mb-16">
          <div className="inline-block mb-6 relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-2xl blur-xl opacity-30 animate-pulse"></div>
            <div className="relative">
              <h1 className="text-6xl md:text-8xl font-black mb-3 gradient-text animate-bounce-in sparkle">
                🏆 Podium NIRD
              </h1>
              <div className="h-1.5 w-32 md:w-48 mx-auto bg-gradient-to-r from-blue-600 via-purple-600 via-pink-600 to-orange-500 rounded-full shadow-lg"></div>
            </div>
          </div>
          <p className="text-xl md:text-2xl text-white dark:text-gray-200 mb-8 font-bold drop-shadow-lg">
            Nuit de l'Info 2025 - Leaderboard
          </p>
          <div className="flex justify-center gap-3 md:gap-4 flex-wrap">
            <Link
              to="/admin"
              className="group px-6 md:px-8 py-3 md:py-3.5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white rounded-xl transition-all duration-300 text-sm md:text-base font-bold shadow-2xl hover:shadow-purple-500/50 transform hover:scale-110 relative overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Admin Login
              </span>
              <div className="absolute inset-0 bg-white/20 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            </Link>
          </div>
        </header>

        <Podium teams={teams} />

        <div className="mt-10 md:mt-14">
          <div className="relative mb-6 md:mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 blur-2xl rounded-full"></div>
            <h2 className="relative text-2xl md:text-3xl lg:text-4xl font-black text-white dark:text-gray-100 mb-4 md:mb-6 flex items-center gap-4 drop-shadow-lg">
              <span className="h-2 w-16 md:w-24 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-full shadow-lg"></span>
              <span className="gradient-text-gold">Full Rankings</span>
              <span className="h-2 flex-1 bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 rounded-full shadow-lg"></span>
            </h2>
          </div>
          <div className="space-y-4">
            {teams.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  No teams registered yet
                </p>
              </div>
            ) : (
              teams.map((team, index) => (
                <TeamCard
                  key={team._id}
                  team={team}
                  rank={index + 1}
                  previousRank={getPreviousRank(team._id)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Leaderboard

