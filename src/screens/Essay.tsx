import { useState } from 'react'
import type { EssaySubmission, Screen, User } from '../types'
import { Card, Btn, Badge, ProgressBar, BackHeader, Page, C, SectionTitle, Modal, Alert, Select } from '../ui'

const lessons = [
  ['Estrutura da Redação','🏗️','Organize introdução, desenvolvimento e conclusão. Apresente uma tese, desenvolva argumentos e proponha uma intervenção coerente. O texto dissertativo-argumentativo defende um ponto de vista com justificativas; não é apenas uma lista de fatos.','Planeje uma tese e dois argumentos antes de escrever.'],
  ['Introdução','🚀','Apresente o tema e delimite o problema. Formule uma tese que deixe claro seu posicionamento. Uma referência cultural pode ajudar, mas precisa ser pertinente e estar conectada à discussão; citações decoradas não substituem o raciocínio.','Escreva uma frase que apresente o problema e outra que explicite sua tese.'],
  ['Desenvolvimento','📝','Cada parágrafo pode desenvolver um argumento central: apresente a ideia, explique-a, acrescente um exemplo ou repertório pertinente e relacione-a à tese. A conexão entre as partes importa mais que uma quantidade rígida de frases.','Verifique se cada parágrafo explica por que o problema ocorre ou quais efeitos produz.'],
  ['Argumentação','⚖️','Argumentar é justificar uma posição. Compare causas e consequências e explique relações. Evite generalizações como todos ou sempre sem sustentação. Diferencie informação verificável, opinião e hipótese; não invente pesquisas ou estatísticas.','Escolha um argumento e acrescente uma justificativa e um exemplo.'],
  ['Repertório Sociocultural','🎭','Utilize conhecimentos históricos, literários, científicos ou sociais para sustentar o argumento. Explique a relação da referência com a tese. Uma obra citada corretamente e de forma produtiva vale mais do que várias referências sem conexão.','Relacione uma referência que você conhece ao argumento, explicando sua pertinência.'],
  ['Coesão','🔗','As ideias precisam se ligar dentro dos parágrafos e entre eles. Conectivos como porém, portanto e além disso expressam relações diferentes. Pronomes e retomadas também ajudam, desde que fique claro a que se referem.','Confira se cada conectivo expressa a relação pretendida e evite repetições desnecessárias.'],
  ['Conclusão','🎯','Retome o problema sem copiar a introdução e apresente um encaminhamento que resulte da discussão. Não introduza um argumento totalmente novo sem desenvolvimento. Na prática para o ENEM, articule a conclusão à proposta de intervenção.','Compare a conclusão com a tese: elas defendem a mesma posição?'],
  ['Proposta de Intervenção','💡','Uma proposta consistente identifica quem pode agir, o que será feito, por quais meios e com qual finalidade, acrescentando detalhamento pertinente. A solução deve respeitar os direitos humanos e se relacionar aos problemas analisados.','Indique agente, ação, meio, finalidade e um detalhamento coerente.'],
  ['Redação Completa','✅','Planeje, escreva, revise e reescreva. Verifique se você permaneceu no tema, se os argumentos se sustentam e se a proposta responde ao problema. A lista de revisão é uma autoavaliação; não gera uma nota oficial nem substitui a leitura de um professor.','Salve uma redação e faça a autoavaliação nas cinco competências.'],
] as const

const themes = [
  {id:'saude-mental',title:'Desafios para ampliar o cuidado em saúde mental no Brasil',texts:[
    'O cuidado em saúde mental envolve acolhimento, prevenção e acesso a serviços. Distância, custos de deslocamento e falta de informação podem dificultar a busca por atendimento.',
    'O estigma pode fazer com que pessoas evitem pedir ajuda. Escolas, famílias, comunidades e serviços de saúde têm papéis diferentes e complementares no enfrentamento desse problema.',
    'Ao propor ações, considere a formação de profissionais, a divulgação de informações confiáveis e a articulação entre serviços públicos. Textos motivadores autorais para prática, sem estatísticas atribuídas a pesquisas não verificadas.',
  ]},
  {id:'inclusao-digital',title:'Caminhos para enfrentar a exclusão digital no Brasil',texts:[
    'O acesso à internet depende de conexão, equipamentos e condições de uso. Ter um celular não significa necessariamente conseguir estudar, trabalhar ou acessar serviços digitais de modo adequado.',
    'Além de infraestrutura, o uso autônomo das tecnologias exige aprendizagem. Pessoas idosas, moradores de áreas rurais e famílias de baixa renda podem enfrentar barreiras distintas.',
    'Uma política de inclusão pode articular conectividade, acessibilidade e educação digital. Discuta como reduzir desigualdades sem tratar todos os usuários como se tivessem as mesmas necessidades. Texto autoral para prática.',
  ]},
  {id:'cidades-clima',title:'Desafios para proteger populações vulneráveis diante de eventos climáticos extremos',texts:[
    'Enchentes e ondas de calor atingem territórios de modo desigual. Infraestrutura urbana, moradia, arborização e acesso a serviços interferem na exposição e na capacidade de resposta.',
    'A prevenção pode combinar informação acessível, alertas, planejamento urbano e participação dos moradores. Medidas emergenciais não substituem ações de longo prazo.',
    'Ao elaborar sua proposta, considere o direito à moradia e a necessidade de proteger as pessoas sem culpabilizar quem vive em áreas de risco. Texto autoral para prática.',
  ]},
]
const checks = ['Revisei a norma escrita e a clareza das frases.','Mantive o tema e o formato dissertativo-argumentativo.','Justifiquei minha tese com argumentos e referências pertinentes.','Conectei as ideias de forma coerente.','Apresentei uma intervenção detalhada que respeita os direitos humanos.']
function downloadText(title:string,text:string) {const url=URL.createObjectURL(new Blob([`${title}\n\n${text}`],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='quisly-redacao.txt';a.click();URL.revokeObjectURL(url)}

export function EssayHubScreen({user,onNav,onUserChange}:{user:User;onNav:(s:Screen)=>void;onUserChange:(user:User)=>void}) {
  const [lesson,setLesson]=useState<number|null>(null)
  const [submission,setSubmission]=useState<EssaySubmission|null>(null)
  const completed=user.essayLessons ?? []
  const drafts: Record<string,string>={...(user.essayDraft ? {'saude-mental':user.essayDraft}:{}),...user.essayDrafts}
  return <Page><div className="px-4 py-5 flex flex-col gap-5 max-w-3xl mx-auto">
    <h1 className="font-display text-2xl font-bold" style={{color:C.text}}>✍️ Redação ENEM</h1>
    <Card elevated><div className="flex justify-between mb-3"><h2 className="font-bold" style={{color:C.text}}>Sua jornada de escrita</h2><Badge>{completed.length}/9 lições lidas</Badge></div><ProgressBar value={completed.length} max={9}/><p className="mt-3 text-sm" style={{color:C.textSec}}>{user.essays?.length ?? 0} redações salvas · {Object.values(drafts).filter(Boolean).length} rascunhos</p></Card>
    <Alert type="info">Pratique e faça sua autoavaliação. As redações são salvas neste navegador; não há correção automática nem envio para um professor.</Alert>
    <SectionTitle>Escolha um tema para escrever</SectionTitle>
    {themes.map(theme=><Card key={theme.id} padding="p-4"><h2 className="font-semibold mb-3" style={{color:C.text}}>{theme.title}</h2><Btn onClick={()=>{onUserChange({...user,essayThemeId:theme.id});onNav('essay-write')}}>{drafts[theme.id]?'Continuar rascunho':'Escrever redação'}</Btn></Card>)}
    <SectionTitle>Guia da Redação</SectionTitle>
    <div className="flex flex-col gap-2">{lessons.map(([title,icon],index)=><button type="button" key={title} onClick={()=>setLesson(index)} className="text-left rounded-xl p-4 flex items-center gap-3" style={{background:C.bgCard,border:`1px solid ${C.border}`,color:C.text}}><span>{completed.includes(index)?'✓':icon}</span><span className="flex-1">{title}</span>{completed.includes(index)&&<Badge color="success">Lida</Badge>}</button>)}</div>
    <SectionTitle>Suas redações</SectionTitle>
    {(user.essays??[]).map(essay=><Card key={essay.id} padding="p-4"><h3 className="font-semibold" style={{color:C.text}}>{essay.title ?? 'Redação de prática'}</h3><p className="text-sm my-2" style={{color:C.textSec}}>{new Date(essay.submittedAt).toLocaleDateString('pt-BR')} · {essay.wordCount} palavras</p><div className="flex gap-2"><Btn size="sm" onClick={()=>setSubmission(essay)}>Ler e revisar</Btn><Btn size="sm" variant="secondary" onClick={()=>downloadText(essay.title ?? 'Redação',essay.text)}>Baixar texto</Btn></div></Card>)}
    {!user.essays?.length&&<p style={{color:C.textMuted}}>Você ainda não salvou uma redação completa.</p>}
    <Modal open={lesson!==null} onClose={()=>setLesson(null)} title={lesson!==null?lessons[lesson][0]:''}><div className="flex flex-col gap-4" style={{color:C.text}}>{lesson!==null&&<><p>{lessons[lesson][2]}</p><Alert type="info">{lessons[lesson][3]}</Alert><Btn onClick={()=>{onUserChange({...user,essayLessons:[...new Set([...completed,lesson])]});setLesson(null)}}>Marcar como lida</Btn></>}</div></Modal>
    <Modal open={submission!==null} onClose={()=>setSubmission(null)} title={submission?.title ?? 'Redação salva'} wide><div className="flex flex-col gap-4" style={{color:C.text}}><p className="whitespace-pre-wrap">{submission?.text}</p><p className="font-semibold">Autoavaliação: {submission?.checklist?.length ?? 0}/5 itens revisados</p>{submission?.checklist?.map(item=><p key={item}>✓ {item}</p>)}</div></Modal>
  </div></Page>
}

export function EssayWriteScreen({user,onNav,onSaveDraft,onSubmit}:{user:User;onNav:(s:Screen)=>void;onSaveDraft:(text:string,themeId:string)=>void;onSubmit:(essay:EssaySubmission)=>void}) {
  const theme=themes.find(t=>t.id===user.essayThemeId) ?? themes[0]
  const [text,setText]=useState(user.essayDrafts?.[theme.id] ?? (theme.id==='saude-mental'?user.essayDraft:'') ?? '')
  const [saved,setSaved]=useState(false)
  const [checklist,setChecklist]=useState<string[]>([])
  const wordCount=text.trim()?text.trim().split(/\s+/).length:0
  return <div className="max-w-3xl mx-auto w-full pb-24"><BackHeader title="Prática de redação" onBack={()=>{onSaveDraft(text,theme.id);onNav('essay-hub')}}/><div className="px-4 py-5 flex flex-col gap-5">
    <Card elevated><Badge>Tema autoral para prática</Badge><h1 className="text-xl font-bold mt-3" style={{color:C.text}}>{theme.title}</h1><p className="mt-3" style={{color:C.textSec}}>Escreva um texto dissertativo-argumentativo, defenda uma tese e apresente uma intervenção que respeite os direitos humanos.</p></Card>
    <SectionTitle>Textos motivadores</SectionTitle>{theme.texts.map((text,i)=><Card key={i} padding="p-4"><h2 className="font-semibold mb-2" style={{color:C.primaryLight}}>Texto {i+1}</h2><p style={{color:C.textSec}}>{text}</p></Card>)}
    <label className="font-semibold" htmlFor="essay-editor" style={{color:C.text}}>Sua redação</label>
    <textarea id="essay-editor" aria-label="Sua redação" className="w-full rounded-2xl px-5 py-4 leading-relaxed" rows={18} style={{background:C.bgCard,color:C.text,border:`1px solid ${C.borderStrong}`}} placeholder="Escreva sua introdução, desenvolva argumentos e conclua com uma proposta de intervenção." value={text} onChange={event=>{setText(event.target.value);onSaveDraft(event.target.value,theme.id);setSaved(false)}}/>
    <div className="flex justify-between" style={{color:C.textSec}}><span>{wordCount} palavras · {text.length} caracteres</span><span>Rascunho salvo localmente</span></div>
    <Card><h2 className="font-bold mb-3" style={{color:C.text}}>Autoavaliação nas 5 competências</h2><div className="flex flex-col gap-3">{checks.map(check=><label key={check} className="flex gap-3 items-start" style={{color:C.textSec}}><input type="checkbox" checked={checklist.includes(check)} onChange={event=>setChecklist(current=>event.target.checked?[...current,check]:current.filter(c=>c!==check))}/><span>{check}</span></label>)}</div><p className="text-sm mt-3" style={{color:C.textMuted}}>Esta lista é uma revisão pessoal e não atribui nota ENEM.</p></Card>
    {wordCount<50&&<p style={{color:C.textSec}}>Escreva ao menos 50 palavras para salvar como redação completa. O rascunho pode ser salvo a qualquer momento.</p>}
    <div className="flex flex-wrap gap-3"><Btn variant="secondary" onClick={()=>{onSaveDraft(text,theme.id);setSaved(true)}}>{saved?'✓ Salvo':'Salvar rascunho'}</Btn><Btn disabled={wordCount<50} onClick={()=>onSubmit({id:crypto.randomUUID(),themeId:theme.id,title:theme.title,text,wordCount,checklist,submittedAt:new Date().toISOString()})}>Salvar redação completa</Btn><Btn variant="ghost" disabled={!text.trim()} onClick={()=>downloadText(theme.title,text)}>Baixar texto</Btn></div>
  </div></div>
}
