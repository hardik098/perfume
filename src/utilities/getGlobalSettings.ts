import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const getGlobalSettings = async () => {
  const payload = await getPayload({ config: configPromise })
  
  const result = await payload.find({
    collection: 'global-settings',
    limit: 1,
  })

  return result.docs[0] || null
}
