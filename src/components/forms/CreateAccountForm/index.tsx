'use client'

import { SignupFormFields } from '@/components/forms/SignupFormFields'
import { Message } from '@/components/Message'
import { Button } from '@/components/ui/button'
import { useSignupForm } from '@/hooks/useSignupForm'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

export const CreateAccountForm: React.FC = () => {
  const searchParams = useSearchParams()
  const allParams = searchParams.toString() ? `?${searchParams.toString()}` : ''

  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    error,
    onSubmit,
  } = useSignupForm({
    showToast: false,
  })

  return (
    <form className="max-w-lg py-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="prose dark:prose-invert mb-6">
        <p>
          {`This is where new customers can signup and create a new account. To manage all users, `}
          <Link href="/admin">login to the admin dashboard</Link>.
        </p>
      </div>

      <Message error={error} />

      <div className="mb-8">
        <SignupFormFields
          register={register}
          errors={errors}
        />
      </div>

      <Button disabled={isSubmitting} type="submit" variant="default">
        {isSubmitting ? 'Processing' : 'Create Account'}
      </Button>

      <div className="prose dark:prose-invert mt-8">
        <p>
          {'Already have an account? '}
          <Link href={`/login${allParams}`}>Login</Link>
        </p>
      </div>
    </form>
  )
}
