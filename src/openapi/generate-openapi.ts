import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import type { OpenAPIV3 } from 'openapi-types'
import type { SanitizedConfig } from 'payload'
import configMaybePromise from '../payload.config'
import { getCustomOpenApiExtensions } from './customendpoints'


const appUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

function ref(name: string): OpenAPIV3.ReferenceObject {
  return { $ref: `#/components/schemas/${name}` }
}

function paginated(name: string): OpenAPIV3.SchemaObject {
  return {
    type: 'object',
    properties: {
      docs: { type: 'array', items: ref(name) },
      totalDocs: { type: 'integer' },
      limit: { type: 'integer' },
      page: { type: 'integer' },
      totalPages: { type: 'integer' },
      hasNextPage: { type: 'boolean' },
      hasPrevPage: { type: 'boolean' },
    },
  }
}

// Fallback generic schema since sanitizing Payload config at build-time is non-trivial
const genericEntitySchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  additionalProperties: true,
}

function buildDocument(cfg: SanitizedConfig): OpenAPIV3.Document {
  const doc: OpenAPIV3.Document = {
    openapi: '3.0.3',
    info: {
      title: 'JI Perfumes API',
      version: '1.0.0',
      description: 'Auto-generated from Payload collections',
    },
    servers: [{ url: appUrl }],
    tags: [],
    paths: {},
    components: { schemas: {}, responses: {}, securitySchemes: {} },
  }

  // Basic bearer auth if enabled in Payload auth
  doc.components!.securitySchemes = {
    bearerAuth: { type: 'http', scheme: 'bearer' },
  }

  for (const collection of cfg.collections ?? []) {
    const name = collection.slug
    doc.tags!.push({ name })

    doc.components!.schemas![name] = genericEntitySchema

    // List + Create
    doc.paths[`/api/${name}`] = {
      get: {
        tags: [name],
        summary: `List ${name}`,
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1 } },
        ],
        responses: {
          '200': {
            description: 'Ok',
            content: { 'application/json': { schema: paginated(name) } },
          },
        },
      },
      post: {
        tags: [name],
        summary: `Create ${name}`,
        requestBody: {
          required: true,
          content: { 'application/json': { schema: ref(name) } },
        },
        responses: {
          '201': {
            description: 'Created',
            content: { 'application/json': { schema: ref(name) } },
          },
        },
      },
    }

    // Read/Update/Delete by id
    doc.paths[`/api/${name}/{id}`] = {
      get: {
        tags: [name],
        summary: `Get ${name} by id`,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Ok', content: { 'application/json': { schema: ref(name) } } } },
      },
      patch: {
        tags: [name],
        summary: `Update ${name}`,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: { 'application/json': { schema: ref(name) } } },
        responses: { '200': { description: 'Ok', content: { 'application/json': { schema: ref(name) } } } },
      },
      delete: {
        tags: [name],
        summary: `Delete ${name}`,
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '204': { description: 'No Content' } },
      },
    }
  }

  // Merge custom endpoints (paths/tags/components)
  const ext = getCustomOpenApiExtensions()
  if (ext.tags) {
    for (const t of ext.tags) {
      if (!doc.tags!.some((x) => x.name === t.name)) doc.tags!.push(t)
    }
  }
  if (ext.components) {
    doc.components = {
      ...doc.components,
      ...ext.components,
      schemas: { ...(doc.components?.schemas || {}), ...(ext.components.schemas || {}) },
      responses: { ...(doc.components?.responses || {}), ...(ext.components.responses || {}) },
      securitySchemes: { ...(doc.components?.securitySchemes || {}), ...(ext.components.securitySchemes || {}) },
      parameters: { ...(doc.components?.parameters || {}), ...(ext.components.parameters || {}) },
      requestBodies: { ...(doc.components?.requestBodies || {}), ...(ext.components.requestBodies || {}) },
    }
  }
  doc.paths = { ...(doc.paths || {}), ...(ext.paths || {}) }

  return doc
}

async function main() {
  const cfg = await (configMaybePromise as unknown as SanitizedConfig | Promise<SanitizedConfig>)
  const doc = buildDocument(cfg)
  const outPath = resolve(process.cwd(), 'public', 'openapi.json')
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, JSON.stringify(doc, null, 2) + '\n', 'utf8')
  // OpenAPI spec written successfully
}

main().catch((_err) => {
  // Error generating OpenAPI spec - exit with error code
  process.exit(1)
})


