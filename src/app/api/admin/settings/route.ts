
import { prisma } from '@/lib/prisma'

export async function GET(){
  const list = await prisma.setting.findMany()
  return Response.json(list)
}

export async function POST(req: Request){
  const body = await req.json() as { key: string, value: any }
  if(!body?.key || !body?.value) return new Response('Bad Request', { status: 400 })
  await prisma.setting.upsert({ where: { key: body.key }, update: { value: body.value }, create: { key: body.key, value: body.value } })
  return Response.json({ ok:true })
}
