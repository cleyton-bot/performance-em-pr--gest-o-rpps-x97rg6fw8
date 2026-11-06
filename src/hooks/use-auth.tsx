import React, { createContext, useContext, useEffect, useState } from 'react'
import pb from '@/lib/pocketbase/client'
import type { RecordModel } from 'pocketbase'

export interface User extends RecordModel {
  email: string
  name: string
  role?: 'admin' | 'gestao' | 'tecnico' | 'conselheiro' | 'auditor'
  position?: string
  vinculo?:
    | 'diretoria'
    | 'conselho_deliberativo'
    | 'conselho_fiscal'
    | 'comite_investimentos'
    | 'colaborador'
  phone?: string
  avatar?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  loading: boolean
  signIn: (email: string, pass: string) => Promise<{ error: any }>
  signUp: (email: string, pass: string, name: string, role?: string) => Promise<{ error: any }>
  signOut: () => void
  requestPasswordReset: (email: string) => Promise<{ error: any }>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  token: null,
  loading: true,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: () => {},
  requestPasswordReset: async () => ({ error: null }),
})

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(pb.authStore.record as User | null)
  const [token, setToken] = useState<string | null>(pb.authStore.token)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUser(pb.authStore.record as User | null)
    setToken(pb.authStore.token)
    setLoading(false)

    const unsubscribe = pb.authStore.onChange((newToken, model) => {
      setToken(newToken)
      setUser(model as User | null)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const signIn = async (email: string, pass: string) => {
    try {
      const authData = await pb.collection('users').authWithPassword<User>(email, pass)
      setUser(authData.record)
      setToken(authData.token)
      return { error: null }
    } catch (error: any) {
      return { error }
    }
  }

  const signUp = async (email: string, pass: string, name: string, role = 'tecnico') => {
    try {
      await pb.collection('users').create({
        email,
        password: pass,
        passwordConfirm: pass,
        name,
        role,
      })
      // Auto login após cadastro
      return await signIn(email, pass)
    } catch (error: any) {
      return { error }
    }
  }

  const signOut = () => {
    pb.authStore.clear()
    setUser(null)
    setToken(null)
  }

  const requestPasswordReset = async (email: string) => {
    try {
      await pb.collection('users').requestPasswordReset(email)
      return { error: null }
    } catch (error: any) {
      return { error }
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, token, loading, signIn, signUp, signOut, requestPasswordReset }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
