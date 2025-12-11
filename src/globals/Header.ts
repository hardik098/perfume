import type { GlobalConfig } from 'payload'

import { link } from '@/fields/link'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      required: false,
      admin: {
        description: 'Logo image for the header',
      },
    },
    {
      name: 'companyName',
      type: 'text',
      required: false,
      admin: {
        description: 'Company/brand name to display next to the logo',
      },
    },
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
        {
          name: 'megaMenu',
          type: 'checkbox',
          label: 'Enable Mega Menu',
          defaultValue: false,
        },
        {
          name: 'subCategories',
          type: 'array',
          label: 'Sub Categories',
          admin: {
            condition: (data) => data?.megaMenu === true,
          },
          fields: [
            link({
              appearances: false,
            }),
          ],
        },
      ],
      maxRows: 6,
    },
  ],
}
