import type { FieldAccess } from 'payload'

export const adminOnlyFieldAccess: FieldAccess = ({ req: { user } }) => {
  // Check if user is from 'admins' collection
  if (user && 'collection' in user && user.collection === 'admins') {
    return true
  }

  return false
}
