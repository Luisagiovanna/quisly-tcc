import { useEffect, useRef, useState } from 'react'
import type { User } from './types'
import { Alert, Btn } from './ui'

export function StudyFeedback({user}:{user:User}) {
  const audio=useRef<AudioContext|null>(null)
  const [reminder,setReminder]=useState(false)
  useEffect(()=>{
    const prefs=user.preferences
    const tone=(frequency:number,time:number,duration:number,volume:number)=>{
      const context=audio.current
      if(!context||context.state!=='running')return
      const oscillator=context.createOscillator(),gain=context.createGain()
      oscillator.type='sine';oscillator.frequency.value=frequency
      gain.gain.setValueAtTime(0, time);gain.gain.linearRampToValueAtTime(volume,time+0.02);gain.gain.exponentialRampToValueAtTime(0.0001,time+duration)
      oscillator.connect(gain);gain.connect(context.destination);oscillator.start(time);oscillator.stop(time+duration)
    }
    const melody=()=>{const context=audio.current;if(!prefs?.music||!context)return;[261.63,329.63,392,329.63].forEach((frequency,i)=>tone(frequency,context.currentTime+i*0.6,0.55,0.018))}
    const interact=(event:Event)=>{
      if(!prefs?.sound&&!prefs?.music)return
      try {
        const context=audio.current ?? (audio.current=new AudioContext())
        if(context.state==='suspended')void context.resume().then(()=>{if(prefs?.music)melody()}).catch(()=>{})
        if(prefs?.sound&&(event.target as Element)?.closest?.('button'))tone(660,context.currentTime,0.07,0.025)
      } catch { /* Audio can be disabled by the browser; the app remains usable. */ }
    }
    document.addEventListener('pointerdown',interact)
    document.addEventListener('keydown',interact)
    const timer=window.setInterval(melody,6000)
    return()=>{document.removeEventListener('pointerdown',interact);document.removeEventListener('keydown',interact);clearInterval(timer)}
  },[user.preferences?.sound,user.preferences?.music])
  useEffect(()=>()=>{void audio.current?.close()},[])
  useEffect(()=>{
    const check=()=>{
      const today=new Date().toLocaleDateString('en-CA')
      if(user.preferences?.notifications&&user.preferences.dailyReminder&&user.lastStudyDate!==today){
        const key=`quisly:reminder:${user.email}:${today}`
        if(!sessionStorage.getItem(key)){setReminder(true);sessionStorage.setItem(key,'shown')}
      }
    }
    const first=setTimeout(check,1500), timer=setInterval(check,60000)
    return()=>{clearTimeout(first);clearInterval(timer)}
  },[user.email,user.lastStudyDate,user.preferences?.notifications,user.preferences?.dailyReminder])
  return reminder&&user.preferences?.notifications ? <div className="px-4 pt-3"><Alert type="info"><div className="flex justify-between gap-3 items-center"><span>Reserve alguns minutos para estudar hoje. Seu progresso será salvo neste navegador.</span><Btn variant="ghost" size="sm" onClick={()=>setReminder(false)}>Entendi</Btn></div></Alert></div>:null
}
