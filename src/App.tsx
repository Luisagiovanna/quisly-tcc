import { useEffect, useState } from 'react'
import type { ActivityReward, AnswerRecord, Question, Screen, SimulationResult, User, SubjectKey } from './types'
import { Sidebar, BottomNav, C } from './ui'
import {
  createUserProfile,
  deleteAuthenticatedAccount,
  getAuthenticatedUser,
  loginAccount,
  logoutAccount,
  registerAccount,
  saveAuthenticatedUser,
} from './auth'
import { applyActivityResult } from './progress'
import { ReviewScreen } from './screens/Review'
import { StudyFeedback } from './Audio'
import { themesBySubject } from './data'

// Auth
import { LoginScreen, RegisterScreen, ForgotScreen } from './screens/Auth'
import { OnboardingScreen } from './screens/Onboarding'

// Main screens
import { HomeScreen } from './screens/Home'
import { JourneyScreen, SubjectMapScreen } from './screens/Journey'
import { QuestionScreen, PhaseResultScreen } from './screens/Question'
import { EssayHubScreen, EssayWriteScreen } from './screens/Essay'
import { SimulationsScreen, SimRunScreen, SimResultScreen } from './screens/Simulations'
import { PerformanceScreen } from './screens/Performance'
import { RankingScreen } from './screens/Ranking'
import { ProfileScreen } from './screens/Profile'
import { SettingsScreen } from './screens/Settings'

// Admin
import { AdminDashboard, AdminQuestionForm } from './screens/Admin'

// Auth-only screens (no chrome)
const AUTH_SCREENS: Screen[] = ['login', 'register', 'forgot', 'onboarding']
// Admin screens (separate layout)
const ADMIN_SCREENS: Screen[] = ['admin', 'admin-question']
const initialSessionUser = getAuthenticatedUser()

function App() {
  const [editingQuestion, setEditingQuestion] = useState<Question | undefined>()
  const [screen, setScreen] = useState<Screen>(initialSessionUser ? 'home' : 'login')
  const [user, setUser] = useState<User>(
    initialSessionUser ?? createUserProfile('Estudante', ''),
  )
  const [selectedSubject, setSelectedSubject] = useState<SubjectKey | undefined>(undefined)
  const [reviewAnswers, setReviewAnswers] = useState<AnswerRecord[]>([])
  const [reviewBack, setReviewBack] = useState<Screen>('home')
  const [selectedPhase, setSelectedPhase] = useState<{ id: string; questionsCount: number } | null>(null)
  const [lastActivityReward, setLastActivityReward] = useState<ActivityReward | null>(null)
  const [lastSimulation, setLastSimulation] = useState<{
    result: SimulationResult
    reward: ActivityReward
  } | null>(null)
  const [simulationConfig, setSimulationConfig] = useState({
    title: 'Simulado Rápido',
    questionsCount: 10,
    humanities: false,
  })

  const nav = (s: Screen) => setScreen(s)

  useEffect(() => {
    try {
      saveAuthenticatedUser(user)
    } catch {
      // The current state remains usable when browser storage is unavailable.
    }
  }, [user])

  useEffect(() => {
    document.documentElement.classList.toggle(
      'reduce-motion',
      user.preferences?.reduceAnimations ?? false,
    )
  }, [user.preferences?.reduceAnimations])

  async function handleLogin(email: string, password: string) {
    const authenticatedUser = await loginAccount(email, password)
    setUser(authenticatedUser)
    nav('home')
  }

  async function handleRegister(name: string, email: string, password: string) {
    const registeredUser = await registerAccount(name, email, password)
    setUser(registeredUser)
    nav('onboarding')
  }

  function handleLogout() {
    logoutAccount()
    setUser(createUserProfile('Estudante', ''))
    nav('login')
  }

  function handleDeleteAccount() {
    deleteAuthenticatedAccount()
    setUser(createUserProfile('Estudante', ''))
    nav('register')
  }

  // ─── Auth / Onboarding ────────────────────────────────────────────
  if (AUTH_SCREENS.includes(screen)) {
    return (
      <div className="min-h-screen" style={{ background: C.bgDeep }}>
        {screen === 'login' && <LoginScreen onNav={nav} onLogin={handleLogin} />}
        {screen === 'register' && <RegisterScreen onNav={nav} onRegister={handleRegister} />}
        {screen === 'forgot' && <ForgotScreen onNav={nav} />}
        {screen === 'onboarding' && (
          <OnboardingScreen
            user={user}
            onComplete={(profile) => {
              setUser(currentUser => ({ ...currentUser, ...profile }))
              nav('home')
            }}
          />
        )}
      </div>
    )
  }

  // ─── Admin layout ─────────────────────────────────────────────────
  if (ADMIN_SCREENS.includes(screen)) {
    return (
      <div className="min-h-screen" style={{ background: '#060914' }}>
        {screen === 'admin' && <AdminDashboard onNav={nav} onEdit={question => {setEditingQuestion(question);nav('admin-question')}} />}
        {screen === 'admin-question' && <AdminQuestionForm onNav={nav} question={editingQuestion} />}
      </div>
    )
  }

  // ─── Main app layout ──────────────────────────────────────────────
  return (
    <div className="flex min-h-screen" style={{ background: C.bgDeep }}>
      {/* Desktop sidebar */}
      <Sidebar active={screen} onNav={nav} user={user} />

      {/* Content area */}
      <main
        className="flex-1 flex flex-col min-h-screen overflow-y-auto"
        style={{ paddingBottom: 'max(72px, calc(60px + env(safe-area-inset-bottom)))' }}
      >
        <StudyFeedback user={user}/>
        {screen === 'home' && (
          <HomeScreen
            user={user}
            onNav={(nextScreen) => {
              if (nextScreen === 'question') { setSelectedPhase(null); setSelectedSubject(undefined) }
              nav(nextScreen)
            }}
          />
        )}

        {screen === 'journey' && (
          <JourneyScreen
            user={user}
            onNav={nav}
            onSelectSubject={(s) => setSelectedSubject(s)}
          />
        )}
        {screen === 'subject-map' && (
          <SubjectMapScreen
            key={selectedSubject}
            subject={selectedSubject ?? 'history'}
            user={user}
            onNav={nav}
            onStartPhase={(id, questionsCount) => {
              setSelectedPhase({ id, questionsCount })
              nav('question')
            }}
          />
        )}
        {screen === 'question' && (
          <QuestionScreen
            onNav={nextScreen => nav(nextScreen === 'subject-map' && !selectedPhase ? 'home' : nextScreen)}
            subject={selectedSubject}
            language={user.language}
            themeId={selectedPhase && selectedSubject ? themesBySubject[selectedSubject].find(theme => theme.phases.some(phase => phase.id === selectedPhase.id))?.id : undefined}
            questionsCount={selectedPhase?.questionsCount ?? 10}
            onComplete={(result) => {
              const outcome = applyActivityResult(user, result)
              setLastActivityReward(outcome.reward)
              setReviewAnswers((result.answers ?? []).filter(answer => !answer.correct))
              setReviewBack('phase-result')
              if (!selectedPhase) { setUser(outcome.user); return }
              const previous = user.journeyProgress?.[selectedPhase.id]
              setUser({ ...outcome.user, journeyProgress: { ...user.journeyProgress, [selectedPhase.id]: {
                completed: outcome.reward.stars >= 1 || previous?.completed === true,
                stars: Math.max(previous?.stars ?? 0, outcome.reward.stars),
                bestScore: Math.max(previous?.bestScore ?? 0, result.correct),
              } } })
            }}
          />
        )}
        {screen === 'review' && <ReviewScreen answers={reviewAnswers} onBack={() => nav(reviewBack)} />}
        {screen === 'phase-result' && <PhaseResultScreen onNav={nav} reward={lastActivityReward} />}

        {screen === 'essay-hub' && <EssayHubScreen user={user} onNav={nav} onUserChange={setUser} />}
        {screen === 'essay-write' && (
          <EssayWriteScreen
            user={user}
            onNav={nav}
            onSaveDraft={(text,themeId) => setUser(current => ({ ...current, essayDraft:themeId === 'saude-mental' ? text : current.essayDraft, essayDrafts:{...current.essayDrafts,[themeId]:text} }))}
            onSubmit={(essay) => {
              setUser(current => ({
                ...current,
                essayDraft: essay.themeId === 'saude-mental' ? '' : current.essayDraft,
                essayDrafts: {...current.essayDrafts,[essay.themeId ?? 'saude-mental']:''},
                essays: [essay, ...(current.essays ?? [])],
              }))
              nav('essay-hub')
            }}
          />
        )}

        {screen === 'simulations' && (
          <SimulationsScreen
            user={user}
            onReview={(answers) => {setReviewAnswers(answers);setReviewBack('simulations');nav('review')}}
            onNav={nav}
            onStart={(config) => {
              setSimulationConfig(config)
              nav('sim-run')
            }}
          />
        )}
        {screen === 'sim-run' && (
          <SimRunScreen
            onNav={nav}
            questionsCount={simulationConfig.questionsCount}
            humanities={simulationConfig.humanities}
            language={user.language}
            onComplete={(result) => {
              const outcome = applyActivityResult(user, result)
              setUser({
                ...outcome.user,
                simulationHistory: [
                  {
                    id: crypto.randomUUID(),
                    type: simulationConfig.title,
                    correct: result.correct,
                    total: result.total,
                    answered: result.questionsAnswered ?? result.total,
                    elapsedSeconds: result.elapsedSeconds,
                    answers: result.answers,
                    completedAt: new Date().toISOString(),
                  },
                  ...(user.simulationHistory ?? []),
                ],
              })
              setLastSimulation({ result, reward: outcome.reward })
              setReviewAnswers(result.answers ?? [])
              setReviewBack('sim-result')
            }}
          />
        )}
        {screen === 'sim-result' && (
          <SimResultScreen
            onNav={(nextScreen) => {
              if (nextScreen === 'question') {
                setSelectedPhase(null)
                const weakest = Object.entries(lastSimulation?.result.bySubject ?? {}).filter(([,stats]) => stats && stats.questionsAnswered > 0).sort(([,a],[,b]) => (a!.correctAnswers / a!.questionsAnswered) - (b!.correctAnswers / b!.questionsAnswered))[0]
                setSelectedSubject(weakest?.[0] as SubjectKey | undefined)
              }
              nav(nextScreen)
            }}
            simulation={lastSimulation}
          />
        )}

        {screen === 'performance' && <PerformanceScreen user={user} onNav={nav} />}
        {screen === 'ranking' && <RankingScreen user={user} onNav={nav} onUserChange={setUser} />}

        {screen === 'profile' && <ProfileScreen user={user} onUserChange={setUser} onNav={nav} />}
        {screen === 'settings' && (
          <SettingsScreen
            user={user}
            onUserChange={setUser}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            onNav={nav}
          />
        )}
      </main>

      {/* Mobile bottom nav */}
      {!['question','sim-run','essay-write'].includes(screen) && <BottomNav active={screen} onNav={nav} />}
    </div>
  )
}

export default App
