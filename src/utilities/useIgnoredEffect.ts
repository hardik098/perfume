'use client'
import { useEffect, useRef } from 'react'

/**
 * useIgnoredEffect
 * @param effect - The effect callback function
 * @param triggerDeps - Dependencies that will trigger the effect when changed
 * @param ignoredDeps - Dependencies that will update their references but not trigger the effect
 */
export function useIgnoredEffect(
  effect: () => void | (() => void),
  triggerDeps: ReadonlyArray<unknown>,
  ignoredDeps: ReadonlyArray<unknown>,
) {
  const ignoredDepsRef = useRef(ignoredDeps)
  const effectRef = useRef(effect)

  // Update refs when dependencies change
  useEffect(() => {
    ignoredDepsRef.current = ignoredDeps
    effectRef.current = effect
  }, [ignoredDeps, effect])

  // Effect that runs only when triggerDeps change
  useEffect(() => {
    effectRef.current()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, triggerDeps)
}
