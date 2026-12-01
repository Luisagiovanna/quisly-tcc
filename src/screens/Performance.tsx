import type { Screen, User } from '../types'
import { Card, Btn, ProgressBar, Page, C, SectionTitle } from '../ui'
import { subjectMeta } from '../data'
import { emptyStats } from '../progress'

export function PerformanceScreen({ user, onNav }: { user: User; onNav: (s: Screen) => void }) {
  const stats = { ...emptyStats, ...user.stats }
  const accuracy = stats.questionsAnswered > 0
    ? Math.round((stats.correctAnswers / stats.questionsAnswered) * 100)
    : 0
  const subjectPerformance = (Object.entries(subjectMeta) as [
    keyof typeof subjectMeta,
    typeof subjectMeta[keyof typeof subjectMeta],
  ][]).map(([key, meta]) => {
    const subjectStats = stats.bySubject?.[key]
    const answered = subjectStats?.questionsAnswered ?? 0
    const correct = subjectStats?.correctAnswers ?? 0
    return {
      key,
      meta,
      answered,
      correct,
      pct: answered > 0 ? Math.round((correct / answered) * 100) : 0,
    }
  })
  const practicedSubjects = subjectPerformance.filter(subject => subject.answered > 0)
  const strongest = [...practicedSubjects].sort((a, b) => b.pct - a.pct)[0]
  const needsReview = [...practicedSubjects].filter(subject => subject.pct < 70).sort((a, b) => a.pct - b.pct)[0]

  return (
    <Page>
      <div className="px-4 py-5 flex flex-col gap-6 max-w-3xl mx-auto">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: C.text }}>📊 Meu Desempenho</h1>
          <p className="text-sm mt-1" style={{ color: C.textSec }}>Acompanhe sua evolução e identifique onde melhorar.</p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: '📝', val: stats.questionsAnswered, label: 'Questões respondidas', color: C.primaryLight },
            { icon: '✅', val: `${accuracy}%`, label: 'Taxa de acerto', color: C.success },
            { icon: '⭐', val: user.xp.toLocaleString('pt-BR'), label: 'XP total', color: C.gold },
            { icon: '🏛️', val: stats.activitiesCompleted, label: 'Atividades concluídas', color: C.blue },
          ].map(s => (
            <Card key={s.label} padding="p-4">
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="font-display text-2xl font-bold" style={{ color: s.color }}>{s.val}</div>
              <div className="text-xs" style={{ color: C.textMuted }}>{s.label}</div>
            </Card>
          ))}
        </div>

        {/* By subject */}
        <div>
          <SectionTitle>Por Matéria</SectionTitle>
          <div className="flex flex-col gap-3">
            {subjectPerformance.map(({ key, meta: m, answered, correct, pct }) => {
              return (
                <Card key={key} padding="p-4" onClick={() => onNav('journey')}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ background: m.bgGlow }}>{m.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-sm" style={{ color: C.text }}>{m.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-base" style={{ color: m.color }}>{pct}%</span>
                        </div>
                      </div>
                      <ProgressBar value={pct} max={100} color={m.gradient} height={6} animated />
                    </div>
                  </div>
                  <div className="flex gap-2 ml-13">
                    <span className="text-xs px-2 py-0.5 rounded-lg font-semibold" style={{ background: pct >= 75 ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.12)', color: pct >= 75 ? C.success : C.gold }}>
                      {answered === 0 ? 'Ainda não praticada' : `${correct}/${answered} acertos`}
                    </span>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Strength / Weakness */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* You dominate */}
          <Card padding="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">💪</span>
              <div className="font-display font-semibold" style={{ color: C.success }}>Você Domina</div>
            </div>
            {strongest ? (
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">{strongest.meta.icon}</span>
                  <span className="text-sm" style={{ color: C.textSec }}>{strongest.meta.label}</span>
                </div>
                <span className="font-bold text-sm" style={{ color: C.success }}>{strongest.pct}%</span>
              </div>
            ) : <div className="text-sm" style={{ color: C.textMuted }}>Conclua uma atividade para ver seu destaque.</div>}
          </Card>

          {/* Needs review */}
          <Card padding="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">🎯</span>
              <div className="font-display font-semibold" style={{ color: C.gold }}>Precisa Revisar</div>
            </div>
            {needsReview ? (
              <div className="flex items-center justify-between py-2">
                <div className="flex items-center gap-2">
                  <span className="text-base">{needsReview.meta.icon}</span>
                  <div>
                    <div className="text-sm" style={{ color: C.textSec }}>{needsReview.meta.label}</div>
                    <div className="text-xs" style={{ color: C.error }}>{needsReview.pct}% de acertos</div>
                  </div>
                </div>
                <Btn variant="outline" size="xs" onClick={() => onNav('journey')}>TREINAR</Btn>
              </div>
            ) : <div className="text-sm" style={{ color: C.textMuted }}>{practicedSubjects.length ? 'Nenhuma matéria praticada abaixo de 70%.' : 'Seus próximos resultados aparecerão aqui.'}</div>}
          </Card>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: '🔥', val: user.streak, label: 'Dias de sequência', color: '#fb923c' },
            { icon: '⭐', val: stats.totalStars, label: 'Estrelas conquistadas', color: C.gold },
            { icon: '✓', val: stats.bestCorrectStreak, label: 'Melhor sequência', color: C.success },
            { icon: '🏆', val: stats.perfectActivities, label: 'Fases perfeitas', color: '#f472b6' },
          ].map(s => (
            <Card key={s.label} padding="p-4 text-center">
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="font-display text-3xl font-bold" style={{ color: s.color }}>{s.val}</div>
              <div className="text-xs" style={{ color: C.textMuted }}>{s.label}</div>
            </Card>
          ))}
        </div>
      </div>
    </Page>
  )
}
