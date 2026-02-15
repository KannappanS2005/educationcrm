import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

export const authOptions: NextAuthOptions = {
    session: {
        strategy: "jwt",
    },
    pages: {
        signIn: "/login",
    },
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                username: { label: "Username", type: "text" },
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
                role: { label: "Role", type: "text" }
            },
            async authorize(credentials) {
                console.log('🔐 AUTH: Received credentials:', {
                    username: credentials?.username,
                    email: credentials?.email,
                    role: credentials?.role,
                    hasPassword: !!credentials?.password
                })

                if (!credentials?.username || !credentials?.email || !credentials?.password || !credentials?.role) {
                    console.log('❌ AUTH: Missing required fields')
                    return null
                }

                console.log('🔍 AUTH: Searching for user...')
                const user = await db.user.findFirst({
                    where: {
                        username: credentials.username,
                        email: credentials.email,
                        role: credentials.role as any
                    }
                })

                if (!user) {
                    console.log('❌ AUTH: User not found')
                    return null
                }

                console.log('✅ AUTH: User found:', user.name, user.id)

                const isValid = await bcrypt.compare(credentials.password, user.passwordHash)

                if (!isValid) {
                    console.log('❌ AUTH: Invalid password')
                    return null
                }

                console.log('✅ AUTH: Login successful!')

                // Update last login time
                await db.user.update({
                    where: { id: user.id },
                    data: { lastLoginAt: new Date() }
                })

                return {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    role: user.role,
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role
                token.id = user.id
            }
            return token
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.role = token.role as string
                session.user.id = token.id as string
            }
            return session
        }
    }
}
