
import * as XLSX from 'xlsx'

export async function GET(){
  const headers = ['NISN','NAMA SISWA','KELAS','NAMA ORANG TUA','SUBJECT CODE','ACADEMIC YEAR','SEMESTER','NILAI RAPOR','CAPAIAN KOMPETENSI']
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([headers])
  XLSX.utils.book_append_sheet(wb, ws, 'Template Rapor')
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  return new Response(buf, {
    headers: {
      'content-type':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition':'attachment; filename="TEMPLATE_RAPOR_NARASI.xlsx"'
    }
  })
}
