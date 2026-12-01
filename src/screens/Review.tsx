import type { AnswerRecord } from '../types'
import { BackHeader, Badge, Card, C, EmptyState } from '../ui'

export function ReviewScreen({ answers, onBack }: { answers: AnswerRecord[]; onBack: () => void }) {
  return <div className="max-w-3xl mx-auto w-full pb-24">
    <BackHeader title="Revisão das respostas" onBack={onBack} />
    <div className="px-4 py-5 flex flex-col gap-4">
      <p style={{ color: C.textSec }}>A revisão não altera a pontuação. Confira sua resposta, o gabarito e a explicação.</p>
      {answers.length === 0 && <EmptyState icon="✅" title="Nenhum erro para revisar" description="Conclua uma atividade ou simulado para consultar as respostas." />}
      {answers.map((answer, index) => <Card key={`${answer.question.id}-${index}`}>
        <Badge color={answer.correct ? 'success' : 'error'}>{answer.correct ? 'Correta' : answer.selected ? 'Incorreta' : 'Não respondida'}</Badge>
        <h2 className="font-semibold mt-3" style={{ color: C.text }}>{answer.question.statement}</h2>
        {answer.question.supportText && <p className="text-sm mt-3" style={{ color: C.textSec }}>{answer.question.supportText}</p>}
        <div className="flex flex-col gap-2 my-4">{answer.question.options.map(option => <p key={option.id} style={{ color: option.id === answer.question.correct ? C.success : option.id === answer.selected ? C.error : C.textSec }}>{option.id}. {option.text}{option.id === answer.question.correct ? ' ✓ Gabarito' : option.id === answer.selected ? ' — Sua resposta' : ''}</p>)}</div>
        <p style={{ color: C.primaryLight }}>{answer.question.explanation}</p>
        <p className="text-xs mt-3" style={{ color: C.textMuted }}>{answer.question.source}</p>
        {answer.question.referenceUrl && <a className="text-sm underline" style={{ color: C.primaryLight }} href={answer.question.referenceUrl} target="_blank" rel="noreferrer">Consultar fonte de referência</a>}
      </Card>)}
    </div>
  </div>
}
