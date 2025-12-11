'use client'

import { useEffect, useRef, useState, KeyboardEvent, ClipboardEvent } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/cn'

interface OTPInputProps {
  length?: number
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  disabled?: boolean
  error?: string
  className?: string
}

/**
 * OTP Input Component with WebOTP API support
 * 
 * Features:
 * - 6-digit input fields
 * - Auto-fill from SMS (WebOTP API)
 * - Auto-submit on complete
 * - Paste support
 * - Backspace navigation
 * - Visual feedback
 */
export function OTPInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled = false,
  error,
  className,
}: OTPInputProps) {
  const [otp, setOtp] = useState<string[]>(new Array(length).fill(''))
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Sync with external value prop
  useEffect(() => {
    if (value) {
      const otpArray = value.split('').slice(0, length)
      const newOtp = [...otpArray, ...new Array(length - otpArray.length).fill('')]
      setOtp(newOtp)
    } else {
      setOtp(new Array(length).fill(''))
    }
  }, [value, length])

  // WebOTP API support (auto-fill from SMS)
  useEffect(() => {
    if (typeof window === 'undefined' || !('OTPCredential' in window)) {
      return
    }

    const abortController = new AbortController()

    const handleOTP = async () => {
      try {
        // WebOTP API - TypeScript may not recognize this, so we cast
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const otpCredential = await (navigator.credentials.get as any)({
          otp: { transport: ['sms'] },
          signal: abortController.signal,
        }) as { code?: string } | null

        if (otpCredential?.code) {
          const code = otpCredential.code.replace(/\D/g, '').slice(0, length)
          if (code.length === length) {
            setOtp(code.split(''))
            onChange(code)
            onComplete?.(code)
          }
        }
      } catch (err) {
        // User cancelled or not supported
        if (err instanceof Error && err.name !== 'AbortError') {
          console.warn('WebOTP API error:', err)
        }
      }
    }

    // Only trigger if all fields are empty
    if (otp.every(digit => !digit)) {
      handleOTP()
    }

    return () => {
      abortController.abort()
    }
  }, [length, onChange, onComplete, otp])

  const handleChange = (index: number, newValue: string) => {
    if (disabled) return

    // Only allow digits
    const digit = newValue.replace(/\D/g, '').slice(0, 1)
    if (digit && !/^\d$/.test(digit)) return

    const newOtp = [...otp]
    newOtp[index] = digit
    setOtp(newOtp)

    const otpValue = newOtp.join('')
    onChange(otpValue)

    // Auto-submit when complete
    if (otpValue.length === length && otpValue.split('').every(d => d !== '')) {
      onComplete?.(otpValue)
    }

    // Auto-focus next input
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otp[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus()
      } else {
        // Clear current input
        const newOtp = [...otp]
        newOtp[index] = ''
        setOtp(newOtp)
        onChange(newOtp.join(''))
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    
    if (pastedData.length > 0) {
      const newOtp = pastedData.split('').concat(new Array(length - pastedData.length).fill(''))
      setOtp(newOtp)
      onChange(pastedData)
      
      if (pastedData.length === length) {
        onComplete?.(pastedData)
      }
      
      // Focus last filled input or last input
      const focusIndex = Math.min(pastedData.length, length - 1)
      inputRefs.current[focusIndex]?.focus()
    }
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex gap-2 justify-center">
        {otp.map((digit, index) => (
          <Input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={cn(
              'w-12 h-12 text-center text-lg font-semibold',
              error && 'border-destructive focus-visible:ring-destructive',
            )}
            autoComplete="one-time-code"
          />
        ))}
      </div>
      {error && (
        <p className="text-sm text-destructive text-center">{error}</p>
      )}
    </div>
  )
}

