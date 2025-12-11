import type { Access } from 'payload'

export const adminOnly: Access = ({ req: { user } }) => {
  // Check if user is from 'admins' collection
  if (user && 'collection' in user && user.collection === 'admins') {
    return true
  }

  return false
}
