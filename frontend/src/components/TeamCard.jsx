import { useEffect, useRef, useState } from 'react'

const TeamCard = ({ team, rank, previousRank }) => {
  const [isAnimating, setIsAnimating] = useState(false)
  const cardRef = useRef(null)

  useEffect(() => {
    if (previousRank !== null && previousRank !== rank) {
      setIsAnimating(true)
      const timer = setTimeout(() => setIsAnimating(false), 600)
      return () => clearTimeout(timer)
    }
  }, [rank, previousRank])

  const rankChange = previousRank !== null ? previousRank - rank : 0
  const isMovingUp = rankChange > 0
  const isMovingDown = rankChange < 0

  return (
    <div
      ref={cardRef}
      className={`glass-effect-strong rounded-2xl p-5 md:p-7 mb-5 card-hover relative overflow-hidden ${
        isAnimating
          ? isMovingUp
            ? 'animate-slide-up bg-gradient-to-r from-green-50/90 to-emerald-50/90 dark:from-green-900/30 dark:to-emerald-900/30'
            : isMovingDown
            ? 'animate-slide-down bg-gradient-to-r from-red-50/90 to-rose-50/90 dark:from-red-900/30 dark:to-rose-900/30'
            : 'animate-flip'
          : ''
      } ${rank <= 3 ? 'ring-4 ring-blue-400 dark:ring-blue-500 shadow-blue-500/40 animate-glow' : ''}`}
    >
      {/* Decorative gradient overlay */}
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-20 ${
        rank === 1 ? 'bg-yellow-400' : rank === 2 ? 'bg-gray-300' : rank === 3 ? 'bg-orange-400' : 'bg-blue-400'
      }`}></div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1 min-w-0">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 dark:from-blue-600 dark:to-purple-700 flex items-center justify-center">
              {team.logoUrl ? (
                <img
                  src={team.logoUrl}
                  alt={`${team.name} logo`}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-xl md:text-2xl font-bold text-white">
                  {team.name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 sm:gap-2 mb-1 md:mb-2 flex-wrap">
              <span className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-700 dark:text-gray-300 flex-shrink-0">
                #{rank}
              </span>
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-white truncate flex-1 min-w-0">
                {team.name}
              </h3>
              {rankChange !== 0 && (
                <span
                  className={`text-sm font-semibold px-2 py-1 rounded ${
                    isMovingUp
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}
                  aria-label={isMovingUp ? `Moved up ${rankChange} positions` : `Moved down ${Math.abs(rankChange)} positions`}
                >
                  {isMovingUp ? '↑' : '↓'} {Math.abs(rankChange)}
                </span>
              )}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400 font-medium">Progression</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">{team.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 md:h-3 overflow-hidden shadow-inner">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    team.progress === 0 
                      ? 'bg-gray-300 dark:bg-gray-600' 
                      : team.progress < 25
                      ? 'bg-gradient-to-r from-red-500 to-orange-500'
                      : team.progress < 50
                      ? 'bg-gradient-to-r from-orange-500 to-yellow-500'
                      : team.progress < 75
                      ? 'bg-gradient-to-r from-yellow-500 to-blue-500'
                      : 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500'
                  }`}
                  style={{ width: `${team.progress}%` }}
                  role="progressbar"
                  aria-valuenow={team.progress}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label={`${team.name} progression: ${team.progress}%`}
                >
                  {team.progress > 0 && (
                    <div className="h-full w-full shimmer"></div>
                  )}
                </div>
              </div>
              {team.progress === 0 && (
                <p className="text-xs text-gray-500 dark:text-gray-500 italic">
                  Non définie - À mettre à jour dans le dashboard admin
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="ml-2 sm:ml-4 text-right flex-shrink-0 relative z-10">
          <div className="inline-block p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 dark:from-blue-600/30 dark:to-purple-600/30 backdrop-blur-sm">
            <p className="text-3xl sm:text-4xl md:text-5xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              {team.score}
            </p>
            <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300 mt-1">points</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TeamCard

