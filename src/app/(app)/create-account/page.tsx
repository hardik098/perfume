import type { Metadata } from 'next'

import { RenderParams } from '@/components/RenderParams'
import { getCustomerFromRequest } from '@/lib/auth/jwt-utils'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { headers as getHeaders } from 'next/headers'
import { redirect } from 'next/navigation'

import { CreateAccountForm } from '@/components/forms/CreateAccountForm'

export default async function CreateAccount() {
  const headers = await getHeaders()
  const customerUser = await getCustomerFromRequest(headers)

  if (customerUser) {
    redirect(`/account?warning=${encodeURIComponent('You are already logged in.')}`)
  }

  return (
    <div className="container py-16">
      <h1 className="text-xl mb-4">Create Account</h1>
      <RenderParams />
      <CreateAccountForm />
    </div>
  )
}

export const metadata: Metadata = {
  description: 'Create an account or log in to your existing account.',
  openGraph: mergeOpenGraph({
    title: 'Account',
    url: '/account',
  }),
  title: 'Account',
}
