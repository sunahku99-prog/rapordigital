
'use client'
import { useState } from 'react'

export default function TeacherPage(){
  const [meta, setMeta] = useState({ academicYear: '2025/2026', semester: 1, subjectCode: '', className: '' })
  return (
    <div className='container p-4 space-y-4'>
      <h1 className='text-xl font-semibold'>Dashboard Guru</h1>

      <div className='grid grid-cols-1 md:grid-cols-4 gap-2'>
        <input className='input' placeholder='Tahun Ajaran' value={meta.academicYear} onChange={e=>setMeta({...meta, academicYear: e.target.value})} />
        <select className='input' value={meta.semester} onChange={e=>setMeta({...meta, semester: Number(e.target.value)})}>
          <option value={1}>Semester 1 (Gasal)</option>
          <option value={2}>Semester 2 (Genap)</option>
        </select>
        <input className='input' placeholder='Kode Mapel (ex: MAT)' value={meta.subjectCode} onChange={e=>setMeta({...meta, subjectCode: e.target.value})} />
        <input className='input' placeholder='Kelas (ex: VII-I)' value={meta.className} onChange={e=>setMeta({...meta, className: e.target.value})} />
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-2'>
        <a className='btn' href='/api/templates/nilai-harian' download>Unduh Template Nilai (Harian + STS/SAS + Rapor)</a>
        <a className='btn' href='/api/templates/rapor' download>Unduh Template Rapor + Narasi</a>
        <a className='btn' href='/api/templates/siswa' download>Unduh Template Data Siswa</a>
      </div>
    </div>
  )
}
