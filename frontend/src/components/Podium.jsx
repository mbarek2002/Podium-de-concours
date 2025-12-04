import { useEffect, useRef } from 'react'
import confetti from 'canvas-confetti'

const Podium = ({ teams }) => {
  const prevTopThree = useRef([])
  const confettiTriggered = useRef(false)

  useEffect(() => {
    const topThree = teams.slice(0, 3).map(t => t._id)
    const prevTopThreeIds = prevTopThree.current.map(t => t._id || t)

    // Check if a new team entered the podium
    if (prevTopThree.current.length > 0 && topThree.length > 0) {
      const newTeamInPodium = topThree.find(id => !prevTopThreeIds.includes(id))
      if (newTeamInPodium && !confettiTriggered.current) {
        confettiTriggered.current = true
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        })
        setTimeout(() => {
          confettiTriggered.current = false
        }, 2000)
      }
    }

    prevTopThree.current = teams.slice(0, 3)
  }, [teams])

  if (teams.length === 0) {
    return (
      <div className="flex justify-center items-end gap-4 mb-8 md:mb-12 h-48 sm:h-56 md:h-64">
        <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base">No teams yet</p>
      </div>
    )
  }

  const [first, second, third] = teams

  const PodiumPlace = ({ team, position, height, medal }) => {
    if (!team) return null

    return (
      <div
        className={`flex flex-col items-center animate-bounce-in ${position === 1 ? 'order-2' : position === 2 ? 'order-1' : 'order-3'}`}
        style={{ animationDelay: `${position * 0.1}s` }}
      >
        <div className="mb-2 md:mb-4 text-center">
          {medal && (
            <span className="text-2xl sm:text-3xl md:text-4xl mb-1 md:mb-2 block" role="img" aria-label={`${medal} medal`}>
              {medal}
            </span>
          )}
          <div className="relative mb-1 md:mb-2">
            <div className={`absolute inset-0 rounded-full blur-xl ${
              position === 1 ? 'bg-yellow-400/50' : position === 2 ? 'bg-gray-300/50' : 'bg-orange-400/50'
            } animate-pulse`}></div>
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 rounded-full bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 dark:from-blue-600 dark:via-purple-700 dark:to-pink-600 flex items-center justify-center mx-auto shadow-2xl ring-4 ring-white/50 dark:ring-gray-800/50">
              {team.logoUrl ? (
                <img src={team.logoUrl} alt={`${team.name} logo`} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black text-white drop-shadow-lg">
                  {team.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          <h3 className="font-black text-base sm:text-lg md:text-xl lg:text-2xl text-white dark:text-gray-100 mb-2 truncate px-2 drop-shadow-lg">
            {team.name}
          </h3>
          <div className="inline-block px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-pink-500/30 backdrop-blur-sm border border-white/20">
            <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-300 bg-clip-text text-transparent">
              {team.score}
            </p>
          </div>
        </div>
        <div
          className={`bg-gradient-to-t ${
            position === 1 
              ? 'from-yellow-400 via-yellow-300 to-yellow-200 dark:from-yellow-500 dark:via-yellow-400 dark:to-yellow-300' 
              : position === 2
              ? 'from-gray-300 via-gray-200 to-gray-100 dark:from-gray-500 dark:via-gray-400 dark:to-gray-300'
              : 'from-orange-400 via-orange-300 to-orange-200 dark:from-orange-500 dark:via-orange-400 dark:to-orange-300'
          } rounded-t-2xl shadow-2xl flex items-end justify-center min-w-[70px] sm:min-w-[90px] md:min-w-[140px] lg:min-w-[170px] animate-pulse-glow relative overflow-hidden border-4 border-white/50 dark:border-gray-800/50`}
          style={{ height: `clamp(70px, ${height * 0.6}px, ${height}px)` }}
        >
          <div className="absolute inset-0 shimmer"></div>
          <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-white/30 to-transparent"></div>
          <span className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-2 md:mb-3 relative z-10 ${
            position === 1 ? 'text-yellow-900 dark:text-yellow-800' : position === 2 ? 'text-gray-800 dark:text-gray-700' : 'text-orange-900 dark:text-orange-800'
          } drop-shadow-2xl neon-glow`}>
            {position}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex justify-center items-end gap-1 sm:gap-2 md:gap-4 mb-8 md:mb-12 h-48 sm:h-56 md:h-64 lg:h-80 px-2">
      <PodiumPlace team={second} position={2} height={100} medal="🥈" />
      <PodiumPlace team={first} position={1} height={150} medal="🥇" />
      <PodiumPlace team={third} position={3} height={90} medal="🥉" />
    </div>
  )
}

export default Podium

