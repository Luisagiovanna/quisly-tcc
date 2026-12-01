import { useState } from 'react'
import type { Screen, User, UserPreferences } from '../types'
import { Card, Btn, Input, Page, C, Alert, Modal } from '../ui'
import { createRecoveryCode } from '../auth'

function Toggle({checked,onChange,label}:{checked:boolean;onChange:(v:boolean)=>void;label:string}) {
  return <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={()=>onChange(!checked)} className="relative w-11 h-6 rounded-full flex-shrink-0" style={{background:checked?C.primary:'rgba(255,255,255,0.15)'}}><span className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform" style={{transform:checked?'translateX(20px)':'translateX(0)'}}/></button>
}
export function SettingsScreen({user,onUserChange,onLogout,onDeleteAccount,onNav}:{user:User;onUserChange:(user:User)=>void;onLogout:()=>void;onDeleteAccount:()=>void;onNav:(s:Screen)=>void}) {
  const prefs={sound:true,music:false,reduceAnimations:false,notifications:true,dailyReminder:true,...user.preferences}
  const [name,setName]=useState(user.name)
  const [course,setCourse]=useState(user.course??'')
  const [university,setUniversity]=useState(user.university??'')
  const [password,setPassword]=useState('')
  const [recovery,setRecovery]=useState('')
  const [message,setMessage]=useState('')
  const [error,setError]=useState('')
  const [deleteOpen,setDeleteOpen]=useState(false)
  const [about,setAbout]=useState(false)
  const update=(key:keyof UserPreferences,value:boolean)=>onUserChange({...user,preferences:{...prefs,[key]:value}})
  function exportProgress(){const url=URL.createObjectURL(new Blob([JSON.stringify({application:'Quisly',version:1,exportedAt:new Date().toISOString(),profile:user},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='quisly-meus-dados.json';a.click();URL.revokeObjectURL(url)}
  return <Page><div className="px-4 py-5 flex flex-col gap-5 max-w-2xl mx-auto"><h1 className="font-display text-2xl font-bold" style={{color:C.text}}>⚙️ Configurações</h1>
    <Card><h2 className="font-bold mb-4" style={{color:C.text}}>Conta</h2><div className="flex flex-col gap-3"><Input label="Nome" value={name} onChange={setName}/><Input label="Curso desejado" value={course} onChange={setCourse}/><Input label="Universidade desejada" value={university} onChange={setUniversity}/><p style={{color:C.textSec}}>{user.email}</p><Btn onClick={()=>{if(!name.trim()){setError('Informe seu nome.');return}onUserChange({...user,name:name.trim(),course:course.trim(),university:university.trim()});setError('');setMessage('Perfil atualizado e salvo.')}}>Salvar perfil</Btn></div></Card>
    <Card><h2 className="font-bold mb-3" style={{color:C.text}}>Língua estrangeira</h2><p className="mb-3" style={{color:C.textSec}}>A escolha define as questões de língua estrangeira nas atividades e nos simulados.</p><div className="flex gap-3">{(['english','spanish'] as const).map(language=><Btn key={language} full variant={user.language===language?'primary':'secondary'} onClick={()=>onUserChange({...user,language})}>{language==='english'?'🇺🇸 Inglês':'🇪🇸 Espanhol'}</Btn>)}</div></Card>
    <Card><h2 className="font-bold mb-3" style={{color:C.text}}>Áudio e acessibilidade</h2>{([
      ['sound','Sons do jogo','Sons curtos ao usar os botões.'],['music','Música de fundo','Melodia suave enquanto você mantém o app aberto.'],['reduceAnimations','Reduzir animações','Reduz movimentos e transições.'],['notifications','Avisos no aplicativo','Exibe lembretes dentro do Quisly.'],['dailyReminder','Lembrete diário','Aparece uma vez por dia enquanto o app estiver aberto.'],
    ] as [keyof UserPreferences,string,string][]).map(([key,label,desc])=><div key={key} className="flex items-center justify-between gap-3 py-3"><div><p className="font-semibold" style={{color:C.text}}>{label}</p><p className="text-sm" style={{color:C.textSec}}>{desc}</p></div><Toggle label={label} checked={prefs[key]} onChange={value=>update(key,value)}/></div>)}</Card>
    <Card><h2 className="font-bold mb-3" style={{color:C.text}}>Recuperação de acesso local</h2><p className="mb-3" style={{color:C.textSec}}>Crie e guarde um código para recuperar sua senha neste navegador. Ele substitui o código anterior e só funciona enquanto os dados da conta existirem.</p><Input label="Senha atual" type="password" value={password} onChange={setPassword}/><div className="mt-3"><Btn disabled={!password} onClick={async()=>{try{setRecovery(await createRecoveryCode(password));setPassword('');setError('');setMessage('Código criado. Guarde-o em um lugar seguro.')}catch(e){setError(e instanceof Error?e.message:'Não foi possível criar o código.')}}}>Gerar código de recuperação</Btn></div>{recovery&&<div className="mt-3"><p className="mb-2" style={{color:C.gold}}>Guarde este código. Ele não será exibido novamente:</p><code className="break-all select-all" style={{color:C.text}}>{recovery}</code><div className="mt-3"><Btn variant="ghost" onClick={()=>setRecovery('')}>Ocultar código</Btn></div></div>}</Card>
    <Card><h2 className="font-bold mb-3" style={{color:C.text}}>Privacidade e dados</h2><p className="mb-3" style={{color:C.textSec}}>Contas, progresso e redações ficam neste navegador. Limpar os dados do navegador apaga essas informações. O arquivo de exportação não contém sua senha.</p><div className="flex flex-wrap gap-3"><Btn variant="secondary" onClick={exportProgress}>Exportar meus dados</Btn><Btn variant="secondary" onClick={()=>onNav('admin')}>Gerenciar questões</Btn><Btn variant="ghost" onClick={()=>setAbout(true)}>Sobre e condições de uso</Btn><Btn variant="danger" onClick={()=>setDeleteOpen(true)}>Excluir conta</Btn></div></Card>
    {error&&<Alert type="error">{error}</Alert>}{message&&<Alert type="success">{message}</Alert>}
    <Btn variant="danger" full onClick={onLogout}>Sair da conta</Btn>
    <Modal open={deleteOpen} onClose={()=>setDeleteOpen(false)} title="Excluir conta"><div style={{color:C.text}}><p className="mb-4">Excluir esta conta e seu progresso deste navegador? Esta ação é permanente.</p><div className="flex gap-3"><Btn variant="secondary" onClick={()=>setDeleteOpen(false)}>Cancelar</Btn><Btn variant="danger" onClick={onDeleteAccount}>Excluir definitivamente</Btn></div></div></Modal>
    <Modal open={about} onClose={()=>setAbout(false)} title="Sobre o Quisly"><div className="flex flex-col gap-3" style={{color:C.textSec}}><p>Aplicação educacional desenvolvida para prática e demonstração no TCC. Gratuita, sem anúncios e sem compras.</p><p>As questões autorais são materiais de estudo, não representam itens ou gabaritos oficiais. A autoavaliação de redação não substitui correção por professor nem gera nota oficial.</p><p>Esta versão funciona com dados locais e não compartilha informações entre dispositivos. O gerenciamento de conteúdo é um editor local, sem papéis administrativos online.</p></div></Modal>
  </div></Page>
}
