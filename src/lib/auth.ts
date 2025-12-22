
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email:    { label: 'Email atau NISN', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null
        const input = String(credentials.email).trim()
        const isNisn = /^\d{8,}$/.test(input)

        if (isNisn) {
          const student = await prisma.student.findUnique({ where: { nisn: input }, include: { user: true } })
          if (!student?.user) return null
          const match = await bcrypt.compare(String(credentials.password), String(student.user.password))
          if (!match) return null
          return { id: student.user.id, name: student.name, email: student.user.email, role: 'STUDENT' } as any
        } else {
          const user = await prisma.user.findUnique({ where: { email: input } })
          if (!user) return null
          const match = await bcrypt.compare(String(credentials.password), String(user.password))
          if (!match) return null
          return { id: user.id, name: user.name, email: user.email, role: user.role } as any
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    async jwt({ token, user }: any) { if (user) token.role = (user as any).role; return token },
    async session({ session, token }: any) { (session as any).role = token.role; return session },
  },
  pages: { signIn: '/' }
}
