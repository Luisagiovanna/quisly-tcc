import type { ActivityResult, ActivityReward, SubjectKey, SubjectStats, User, UserStats } from './types'

export const subjectKeys: SubjectKey[] = ['history', 'geography', 'philosophy', 'sociology', 'language']

export function emptySubjectStats(): Record<SubjectKey, SubjectStats> {
  return {
    history: { questionsAnswered: 0, correctAnswers: 0 },
    geography: { questionsAnswered: 0, correctAnswers: 0 },
    philosophy: { questionsAnswered: 0, correctAnswers: 0 },
    sociology: { questionsAnswered: 0, correctAnswers: 0 },
    language: { questionsAnswered: 0, correctAnswers: 0 },
  }
}

export const emptyStats: UserStats = {
  questionsAnswered: 0,
  correctAnswers: 0,
  activitiesCompleted: 0,
  bestCorrectStreak: 0,
  perfectActivities: 0,
  totalStars: 0,
  bySubject: emptySubjectStats(),
}

export const achievementDefinitions = [
  {
    id: 'first-activity',
    icon: '🚀',
    title: 'Primeira missão',
    desc: 'Conclua sua primeira atividade',
    reward: 25,
    isUnlocked: (stats: UserStats) => stats.activitiesCompleted >= 1,
  },
  {
    id: 'first-answer',
    icon: '📝',
    title: 'Primeiro passo',
    desc: 'Responda sua primeira questão',
    reward: 20,
    isUnlocked: (stats: UserStats) => stats.questionsAnswered >= 1,
  },
  {
    id: 'five-correct',
    icon: '✅',
    title: 'Conhecimento em ação',
    desc: 'Acerte 5 questões',
    reward: 35,
    isUnlocked: (stats: UserStats) => stats.correctAnswers >= 5,
  },
  {
    id: 'ten-questions',
    icon: '📚',
    title: 'Ritmo de estudos',
    desc: 'Responda 10 questões',
    reward: 30,
    isUnlocked: (stats: UserStats) => stats.questionsAnswered >= 10,
  },
  {
    id: 'five-streak',
    icon: '🔥',
    title: 'Mente afiada',
    desc: 'Acerte 5 questões consecutivas',
    reward: 40,
    isUnlocked: (stats: UserStats) => stats.bestCorrectStreak >= 5,
  },
  {
    id: 'perfect-activity',
    icon: '⭐',
    title: 'Fase perfeita',
    desc: 'Acerte todas as questões de uma atividade',
    reward: 60,
    isUnlocked: (stats: UserStats) => stats.perfectActivities >= 1,
  },
] as const

function starsForResult(correct: number, total: number) {
  const percentage = total > 0 ? (correct / total) * 100 : 0
  if (percentage >= 90) return 3
  if (percentage >= 70) return 2
  if (percentage >= 50) return 1
  return 0
}

export function applyActivityResult(user: User, result: ActivityResult): {
  user: User
  reward: ActivityReward
} {
  const previousStats = { ...emptyStats, ...user.stats }
  const previousBySubject = { ...emptySubjectStats(), ...previousStats.bySubject }
  const bySubject = subjectKeys.reduce<Record<SubjectKey, SubjectStats>>((next, subject) => {
    const previous = previousBySubject[subject]
    const activity = result.bySubject?.[subject]
    next[subject] = {
      questionsAnswered: previous.questionsAnswered + (activity?.questionsAnswered ?? 0),
      correctAnswers: previous.correctAnswers + (activity?.correctAnswers ?? 0),
    }
    return next
  }, emptySubjectStats())
  const stars = starsForResult(result.correct, result.total)
  const questionsAnswered = result.questionsAnswered ?? result.total
  const stats: UserStats = {
    questionsAnswered: previousStats.questionsAnswered + questionsAnswered,
    correctAnswers: previousStats.correctAnswers + result.correct,
    activitiesCompleted: previousStats.activitiesCompleted + 1,
    bestCorrectStreak: Math.max(previousStats.bestCorrectStreak, result.bestCorrectStreak),
    perfectActivities: previousStats.perfectActivities + (
      result.total > 0 && result.correct === result.total ? 1 : 0
    ),
    totalStars: previousStats.totalStars + stars,
    bySubject,
  }

  const previouslyUnlocked = user.unlockedAchievements ?? []
  const unlockedAchievements = achievementDefinitions
    .filter(achievement => (
      !previouslyUnlocked.includes(achievement.id) && achievement.isUnlocked(stats)
    ))
    .map(achievement => achievement.id)
  const achievementCoins = achievementDefinitions
    .filter(achievement => unlockedAchievements.includes(achievement.id))
    .reduce((total, achievement) => total + achievement.reward, 0)
  const answerCoins = result.correct * 5
  const xp = result.correct * 10 + (result.participationXp ?? 0)
  const totalXp = user.xp + xp
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const previousStudy = user.lastStudyDate ? new Date(`${user.lastStudyDate}T00:00:00`) : null
  const todayStart = new Date(`${todayKey}T00:00:00`)
  const daysSincePrevious = previousStudy
    ? Math.round((todayStart.getTime() - previousStudy.getTime()) / 86_400_000)
    : null
  const streak = user.lastStudyDate === todayKey
    ? user.streak
    : daysSincePrevious === 1 ? user.streak + 1 : 1
  const league = totalXp >= 5000
    ? 'master'
    : totalXp >= 3000
      ? 'diamond'
      : totalXp >= 1500
        ? 'gold'
        : totalXp >= 500
          ? 'silver'
          : 'bronze'

  return {
    user: {
      ...user,
      xp: totalXp,
      coins: user.coins + answerCoins + achievementCoins,
      level: Math.floor(totalXp / 500) + 1,
      league,
      streak,
      lastStudyDate: todayKey,
      activityLog: [...(user.activityLog ?? []), {date: new Date().toISOString(), xp}],
      stats,
      unlockedAchievements: [...previouslyUnlocked, ...unlockedAchievements],
    },
    reward: {
      ...result,
      stars,
      xp,
      answerCoins,
      achievementCoins,
      totalCoins: answerCoins + achievementCoins,
      unlockedAchievements,
    },
  }
}
