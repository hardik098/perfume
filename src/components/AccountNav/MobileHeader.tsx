'use client'

import { useRouter } from 'next/navigation'

type MobileHeaderProps = {
  title: string
  backHref?: string
}

export function MobileHeader({ title, backHref = '/account' }: MobileHeaderProps) {
  const router = useRouter()

  return (
    <div className="block md:!hidden !bg-[rgb(32,2,100)] !rounded-lg !px-2 !py-2.5 !mb-3 !flex !items-center !justify-between">
      <button
        type="button"
        onClick={() => router.push(backHref)}
        className="!flex !items-center !gap-2 !text-white !bg-transparent !border-0 !cursor-pointer !p-0"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="!text-white"
        >
          <path
            d="M12.5 15L7.5 10L12.5 5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="!text-white !font-medium">Back</span>
      </button>
      <span className="!text-white !font-medium">{title}</span>
    </div>
  )
}

