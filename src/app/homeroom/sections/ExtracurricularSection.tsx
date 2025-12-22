
'use client'
import { useEffect, useState } from 'react'

export default function ExtracurricularSection(){
  const [students, setStudents] = useState<any[]>([])
  const [extras, setExtras] = useState<any[]>([])

  useEffect(()=>{ (async()=>{
    const s = await fetch('/api/homeroom/students'); const sj = await s.json(); setStudents(sj.students)
    const e = await fetch('/api/admin/extracurriculars'); const ej = await e.json(); setExtras(ej)
  })() },[])

  const saveScore = async (studentId:string, extracurricularId:string, score:string, description:string)=>{
    await fetch('/api/homeroom/extracurricular/score', {
      method:'POST', headers:{'content-type':'application/json'},
      body: JSON.stringify({ studentId, extracurricularId, score, description })
    })
    alert('Nilai ekstrakurikuler disimpan')
  }

  return (
    <div className='overflow-x-auto'>
      <table className='min-w-full text-sm'>
        <thead><tr>
          <th className='border px-2 py-1'>Nama</th>
          <th className='border px-2 py-1'>Ekskul</th>
          <th className='border px-2 py-1'>Nilai (A/B/C)</th>
          <th className='border px-2 py-1'>Keterangan</th>
          <th className='border px-2 py-1'>Aksi</th>
        </tr></thead>
        <tbody>
          {students.map(s=>{
            const st:any = { extracurricularId: extras[0]?.id || '', score:'A', description:'' }
            return (
              <tr key={s.id}>
                <td className='border px-2 py-1'>{s.name}</td>
                <td className='border px-2 py-1'>
                  <select className='input' defaultValue={st.extracurricularId} onChange={e=>st.extracurricularId=e.target.value}>
                    {extras.map((ex:any)=> <option key={ex.id} value={ex.id}>{ex.name}</option>)}
                  </select>
                </td>
                <td className='border px-2 py-1'>
                  <select className='input' defaultValue={st.score} onChange={e=>st.score=e.target.value}>
                    {['A','B','C'].map(v=> <option key={v} value={v}>{v}</option>)}
                  </select>
                </td>
                <td className='border px-2 py-1'><input className='input' placeholder='Keterangan' onChange={e=>st.description=e.target.value} /></td>
                <td className='border px-2 py-1'><button className='btn' onClick={()=>saveScore(s.id, st.extracurricularId, st.score, st.description)}>Simpan</button></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
