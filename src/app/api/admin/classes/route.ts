
import { prisma } from '@/lib/prisma'

export async function GET(){
  const rows = await prisma.student.findMany({ select: { className: true }, distinct: ['className'], orderBy: { className: 'asc' } })
  const classes = rows.map(r=> r.className).filter(Boolean)
  return Response.json({ classes })
}
