import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { buildMcpServer } from '../src/mcp/server.js'

const EXPECTED_TOOLS = [
  'retrieve_classical',
  'retrieve_graph',
  'compare',
  'list_sample_queries',
  'corpus_status',
]

const MUTATING_VERBS = ['create', 'update', 'delete', 'write', 'ingest', 'insert', 'upsert', 'patch']

describe('MCP server tool listing', () => {
  let client: Client
  let serverTransport: InMemoryTransport
  let clientTransport: InMemoryTransport

  beforeAll(async () => {
    const mcpServer = buildMcpServer()
    ;[clientTransport, serverTransport] = InMemoryTransport.createLinkedPair()
    await mcpServer.connect(serverTransport)
    client = new Client({ name: 'test-client', version: '1.0.0' })
    await client.connect(clientTransport)
  })

  afterAll(async () => {
    await client.close()
  })

  it('advertises exactly the five required read-only tools', async () => {
    const { tools } = await client.listTools()
    const toolNames = tools.map((t) => t.name).sort()
    expect(toolNames).toEqual([...EXPECTED_TOOLS].sort())
  })

  it('does not expose any mutating tools', async () => {
    const { tools } = await client.listTools()
    for (const tool of tools) {
      for (const verb of MUTATING_VERBS) {
        expect(tool.name.toLowerCase()).not.toContain(verb)
      }
    }
  })
})
