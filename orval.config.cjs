/** @type {import('orval').OrvalConfig} */
module.exports = {
  'ji-perfumes-sdk': {
    input: './public/openapi.json',
    output: {
      target: './src/sdk/index.ts',
      client: 'react-query',
      clean: true,
      mode: 'single',
      override: {
        mutator: {
          path: './src/lib/http-client.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
          useInfinite: false,
        },
        mutations: {
          useMutation: true,
        },
        header: {
          top: '// @ts-nocheck',
        },
      },
    },
  },
}


