
import { prisma } from '@/lib/prisma'

export async function POST(req: Request){
  const { studentId, extracurricularId, score, description } = await req.json()
  await prisma.extracurricularScore.upsert({
    where: { studentId_extracurricularId: { studentId, extracurricularId } },
    update: { score, description },
    create: { studentId, extracurricularId, score, description }
  })
  return Response.json({ ok:true })
}
