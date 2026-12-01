import { useState } from 'react'
import type { Screen, User } from '../types'
import { Card, Btn, Badge, LeagueBadge, Avatar, Page, C, Alert } from '../ui'
import { getLocalStudents } from '../auth'

export function RankingScreen({ user, onUserChange }: { user: User; onNav: (s: Screen) => void; onUserChange: (user:User)=>void }) {
  const [tab,setTab]=useState('geral')
  const [notice,setNotice]=useState('')
  const id=(student:User)=>student.id ?? student.email
  const students=getLocalStudents().filter(s=>s.email!==user.email).concat(user)
  const weekStart=new Date();weekStart.setHours(0,0,0,0);weekStart.setDate(weekStart.getDate()-((weekStart.getDay()+6)%7))
  const score=(s:User)=>tab==='semanal'?(s.activityLog??[]).filter(a=>new Date(a.date)>=weekStart).reduce((sum,a)=>sum+a.xp,0):s.xp
  const ranking=students.filter(s=>tab==='liga'?s.league===user.league:tab==='amigos'?s.email===user.email||(user.friends??[]).includes(id(s)):true).sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name,'pt-BR'))
  return <Page><div className="px-4 py-5 flex flex-col gap-5 max-w-3xl mx-auto">
    <h1 className="font-display text-2xl font-bold" style={{color:C.text}}>🏆 Ranking</h1>
    <Alert type="info">Classificação real entre contas cadastradas neste navegador. Para competir entre dispositivos, será necessário conectar o serviço online.</Alert>
    <div className="flex gap-1 rounded-xl p-1" style={{background:C.bgCard}}>{['geral','semanal','liga','amigos'].map((value,i)=><Btn key={value} size="sm" full variant={tab===value?'gold':'ghost'} onClick={()=>setTab(value)}>{['Geral','Semanal','Minha liga','Amigos'][i]}</Btn>)}</div>
    {tab==='semanal'&&<p style={{color:C.textSec}}>XP obtido desde segunda-feira, {weekStart.toLocaleDateString('pt-BR')}. Atividades antigas sem data não entram nesta contagem.</p>}
    {ranking.map((student,index)=><Card key={id(student)} padding="p-4"><div className="flex items-center gap-3"><strong style={{color:C.gold}}>{index+1}º</strong><Avatar name={student.name} size={40} avatar={student.avatar}/><div className="flex-1"><p className="font-bold" style={{color:C.text}}>{student.name} {student.email===user.email&&<Badge>Você</Badge>}</p><LeagueBadge league={student.league}/></div><strong style={{color:C.primaryLight}}>{score(student)} XP</strong></div></Card>)}
    {tab==='amigos'&&<Card><h2 className="font-bold mb-3" style={{color:C.text}}>Gerenciar amigos locais</h2><p className="text-sm mb-3" style={{color:C.textSec}}>Adicione outras contas deste navegador à sua lista.</p>{students.filter(s=>s.email!==user.email).map(student=>{const added=(user.friends??[]).includes(id(student));return <div key={id(student)} className="flex items-center justify-between gap-3 py-2"><span style={{color:C.text}}>{student.name}</span><Btn size="sm" variant={added?'ghost':'secondary'} onClick={()=>{onUserChange({...user,friends:added?(user.friends??[]).filter(v=>v!==id(student)):[...(user.friends??[]),id(student)]});setNotice(added?'Amigo removido da lista.':'Amigo adicionado.')}}>{added?'Remover':'Adicionar'}</Btn></div>})}{students.length===1&&<p style={{color:C.textMuted}}>Ainda não há outras contas locais.</p>}</Card>}
    {notice&&<Alert type="success">{notice}</Alert>}
  </div></Page>
}
