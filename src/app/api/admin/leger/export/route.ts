
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function GET(req: Request){
  const url = new URL(req.url)
  const className = url.searchParams.get('className') || 'VII-I'
  const academicYear = url.searchParams.get('academicYear') || '2025/2026'
  const semester = Number(url.searchParams.get('semester') || '1')

  const students = await prisma.student.findMany({ where: { className } })
  const studentIds = students.map(s=> s.id)

  const grades = await prisma.grade.findMany({
    where: { studentId: { in: studentIds }, academicYear, semester },
    include: { subject: true, student: true }
  })

  const subjects = Array.from(new Set(grades.map(g=> g.subject.code)))

  const rows = students.map(s=>{
    const row: any = { NISN: s.nisn, 'NAMA SISWA': s.name, KELAS: s.className }
    subjects.forEach(code => {
      const g = grades.find(gr => gr.studentId===s.id && gr.subject.code===code)
      row[`${code} (Nilai Rapor)`] = g?.nilaiRapor ?? ''
    })
    const vals = subjects.map(code => row[`${code} (Nilai Rapor)`]).filter(v => v !== '')
    const avg = vals.length ? (vals.reduce((a:number,b:number)=>a+b,0) / vals.length) : ''
    row['Rata-rata'] = avg
    return row
  })

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.json_to_sheet(rows)
  XLSX.utils.book_append_sheet(wb, ws, `Leger ${className}`)
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(buf, {
    headers: {
      'content-type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition': `attachment; filename="leger_${className}_${academicYear}_S${semester}.xlsx"`
    }
  })
}
