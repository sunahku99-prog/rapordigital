
import { prisma } from '@/lib/prisma'
import { deriveFaseFromClassName, deriveJenjangFromClassName } from '@/lib/phase'

type Weights = { harian:number; tugas:number; sts:number; sas:number }

async function getWeights({ academicYear, semester, className, subjectCode }:
  { academicYear:string; semester:number; className?:string; subjectCode?:string }): Promise<Weights> {

  const fase = deriveFaseFromClassName(className)
  const jenjang = deriveJenjangFromClassName(className)

  const candidates = [
    `gradingWeights_${academicYear}_${semester}_${className}_${subjectCode}`,
    `gradingWeights_${academicYear}_${semester}_${className}`,
    `gradingWeights_${academicYear}_${semester}_${fase}`,
    `gradingWeights_${academicYear}_${semester}_${jenjang}`,
    `gradingWeights_${academicYear}_${semester}`,
    `gradingWeights_default`
  ].filter(Boolean)

  for (const key of candidates) {
    const s = await prisma.setting.findUnique({ where: { key } })
    if (s?.value) {
      const v = s.value as any
      return {
        harian: Number(v.harian ?? 0.30),
        tugas:  Number(v.tugas  ?? 0.20),
        sts:    Number(v.sts    ?? 0.20),
        sas:    Number(v.sas    ?? 0.30),
      }
    }
  }
  return { harian:0.30, tugas:0.20, sts:0.20, sas:0.30 }
}

function hitungNilaiRaporDinamis(
  { harian, tugas, sts, sas }: { harian:number; tugas:number; sts:number|null; sas:number|null },
  w: Weights
){
  const total = (Number(harian||0)*w.harian) + (Number(tugas||0)*w.tugas) + (Number(sts||0)*w.sts) + (Number(sas||0)*w.sas)
  return Math.round(total)
}

export async function POST(req: Request){
  const { rows, subjectCode, academicYear, semester, className } = await req.json()

  for (const r of rows) {
    const nisn = String(r.NISN || r.nisn || '').trim()
    if (!nisn) continue

    const student = await prisma.student.findUnique({ where: { nisn } })
    const subject = await prisma.subject.findUnique({ where: { code: String(subjectCode) } })
    if (!student || !subject) continue

    const hDetails: Record<string, number> = {}
    for (let i=1; i<=20; i++){
      const key = `H${i}`
      if (r[key] !== undefined && r[key] !== '') hDetails[key] = Number(r[key])
    }
    const hValues = Object.values(hDetails)
    const harian = hValues.length ? hValues.reduce((a,b)=>a+b,0)/hValues.length : Number(r['NILAI HARIAN DAN TUGAS'] || 0)

    const sts = r['NILAI STS'] ?? r.STS ?? r['NILAI PTS'] ?? r.PTS ?? null
    const sas = r['NILAI SAS'] ?? r.SAS ?? null
    const tugas = r['NILAI HARIAN DAN TUGAS'] ? Number(r['NILAI HARIAN DAN TUGAS']) : 0

    const weights = await getWeights({ academicYear, semester, className: String(className || student.className || ''), subjectCode })

    const nilaiRapor = (r['NILAI RAPOR'] !== undefined && r['NILAI RAPOR'] !== '')
      ? Number(r['NILAI RAPOR'])
      : hitungNilaiRaporDinamis({ harian, tugas, sts: sts!==null?Number(sts):null, sas: sas!==null?Number(sas):null }, weights)

    const capaian = r['CAPAIAN KOMPETENSI'] ? String(r['CAPAIAN KOMPETENSI']) : null

    await prisma.grade.upsert({
      where: {
        grade_unique_per_period: {
          studentId: student.id,
          subjectId: subject.id,
          academicYear: String(academicYear),
          semester: Number(semester),
        }
      },
      update: {
        harian, tugas,
        uts: sts !== null ? Number(sts) : null,
        uas: sas !== null ? Number(sas) : null,
        nilaiRapor,
          harianDetails: hValues.length ? hDetails : undefined,
        competencyAchievement: capaian
      },
      create: {
        studentId: student.id,
        subjectId: subject.id,
        academicYear: String(academicYear),
        semester: Number(semester),
        harian, tugas,
        uts: sts !== null ? Number(sts) : null,
        uas: sas !== null ? Number(sas) : null,
        nilaiRapor,
          harianDetails: hValues.length ? hDetails : undefined,
        competencyAchievement: capaian
      }
    })
  }

  return Response.json({ ok:true, message:'Nilai diunggah/diupdate (upsert)' })
}
