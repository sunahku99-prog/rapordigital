
import { prisma } from '@/lib/prisma'

export async function PUT(req: Request, { params }: { params: { key: string } }){
  const { value } = await req.json()
  await prisma.setting.update({ where: { key: params.key }, data: { value } })
  return Response.json({ ok:true })
}

export async function DELETE(req: Request, { params }: { params: { key: string } }){
  await prisma.setting.delete({ where: { key: params.key } })
  return Response.json({ ok:true })
}
