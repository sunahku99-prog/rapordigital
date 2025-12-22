
'use client'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

function semesterLabel(s:number){ return s===1 ? 'Semester 1 (Gasal)' : 'Semester 2 (Genap)' }

export default function StudentPage(){
  const data:any = { name:'', className:'', attendance:{ sick:0, permit:0, absent:0 }, grades:[], extras:[], notes:'' }

  const printPDF = () => {
    const doc = new jsPDF()
    const latest = data.grades?.[0]
    const tahun = latest?.academicYear || '2025/2026'
    const semester = latest?.semester || 1

    doc.setFontSize(14)
    doc.text('RAPOR DIGITAL', 105, 15, { align: 'center' })
    doc.setFontSize(10)

    doc.text(`Nama: ${data.name}`, 14, 25)
    doc.text(`Kelas: ${data.className}`, 14, 30)
    doc.text(`${semesterLabel(semester)} | Tahun Ajaran: ${tahun}`, 14, 35)

    autoTable(doc, {
      startY: 45,
      head: [['Mapel', 'Harian', 'Tugas', 'STS', 'SAS', 'Nilai Rapor']],
      body: data.grades.map((g:any)=> [g.subject, g.harian, g.tugas, g.uts ?? '-', g.uas ?? '-', g.nilaiRapor])
    })

    let y = (doc as any).lastAutoTable.finalY + 10
    doc.text('Capaian Kompetensi:', 14, y)
    y += 5
    data.grades.forEach((g:any)=>{ if(g.competencyAchievement){ doc.text(`- ${g.subject}: ${g.competencyAchievement}`, 18, y); y += 6 } })

    y += 4
    doc.text(`Absensi: Sakit ${data.attendance?.sick || 0}, Izin ${data.attendance?.permit || 0}, Alpa ${data.attendance?.absent || 0}`, 14, y)
    y += 6

    doc.text('Ekstrakurikuler:', 14, y)
    y += 5
    data.extras.forEach((ex:any)=>{ doc.text(`- ${ex.name}: ${ex.score} (${ex.description || '-'})`, 18, y); y += 6 })

    y += 8
    doc.text(`Catatan Wali Kelas: ${data.notes || '-'}`, 14, y)

    doc.save('rapor.pdf')
  }

  return (
    <div className='p-4'>
      <button className='btn' onClick={printPDF}>Cetak Rapor (PDF)</button>
    </div>
  )
}
