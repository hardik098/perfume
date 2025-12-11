import type { Access } from 'payload'

/**
 * The ID of the document matches that of the user or the user is an admin.
 *
 * Useful to allow users to manage their own account, but not others.
 */
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (user) {
    // Check if user is from 'admins' collection
    if ('collection' in user && user.collection === 'admins') {
      return true
    }

    return {
      id: {
        equals: user.id,
      },
    }
  }

  return false
}
