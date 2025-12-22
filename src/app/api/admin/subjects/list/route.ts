
import { prisma } from '@/lib/prisma'

export async function GET(){
  const subjects = await prisma.subject.findMany({ select: { code:true, name:true }, orderBy: { name:'asc' } })
  return Response.json({ subjects })
}
