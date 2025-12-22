"use client"
import React, { useEffect, useState } from 'react'

export default function GradingPolicyPage(){
  const [settings, setSettings] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(()=>{
    fetch('/api/admin/settings').then(r=>r.json()).then(data=>{ setSettings(data); setLoading(false) }).catch(()=>setLoading(false))
  },[])

  if(loading) return <div>Loading...</div>

  return (
    <div style={{padding:20}}>
      <h1>Grading Policy</h1>
      <p>Use this page to view/edit grading settings.</p>
      <ul>
        {settings.map(s=> (
          <li key={s.key}><strong>{s.key}:</strong> {JSON.stringify(s.value)}</li>
        ))}
      </ul>
    </div>
  )
}
