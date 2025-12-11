import type { Metadata } from 'next'

import { RenderParams } from '@/components/RenderParams'
import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { headers as getHeaders } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { LoginForm } from '@/components/forms/LoginForm'

export default async function Login() {
  const headers = await getHeaders()
  const customerUser = await getCustomerFromRequest(headers)

  if (customerUser) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <div className="container">
      <div className="max-w-xl mx-auto my-12">
        <RenderParams />

        <h1 className="mb-4 text-[1.8rem]">Log in</h1>
        <p className="mb-8">
          {`This is where your customers will login to manage their account, review their order history, and more. To manage all users, `}
          <Link href="/admin">login to the admin dashboard</Link>.
        </p>
        <LoginForm />
      </div>
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Login or create an account to get started.',
  openGraph: {
    title: 'Login',
    url: '/login',
  },
  title: 'Login',
}
