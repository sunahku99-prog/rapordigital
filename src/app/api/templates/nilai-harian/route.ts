
import * as XLSX from 'xlsx'

export async function GET(){
  const headers = [
    'NISN','NAMA SISWA','KELAS','NAMA ORANG TUA',
    'SUBJECT CODE','ACADEMIC YEAR','SEMESTER',
    'H1','H2','H3','H4','H5','H6','H7','H8','H9','H10',
    'NILAI HARIAN DAN TUGAS','NILAI STS','NILAI SAS','NILAI RAPOR','CAPAIAN KOMPETENSI'
  ]
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers])
  XLSX.utils.book_append_sheet(wb, ws, 'Template Nilai')
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  return new Response(buf, {
    headers: {
      'content-type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition':'attachment; filename="TEMPLATE_NILAI_HARIAN_STS_SAS_RAPOR.xlsx"'
    }
  })
}
