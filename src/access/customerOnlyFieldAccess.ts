import type { FieldAccess } from 'payload'

export const customerOnlyFieldAccess: FieldAccess = ({ req: { user } }) => {
  // Check if user is from 'users' collection
  // Since we use custom auth, user might be undefined or an Admin
  // We need to check if it's a user by checking the collection property
  if (user && 'collection' in user) {
    // Use type assertion to check if it's a user
    return (user as { collection: string }).collection === 'users'
  }

  return false
}
