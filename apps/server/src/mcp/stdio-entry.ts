import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { buildMcpServer } from './server.js'
import { logError } from '../logging/logger.js'

async function main() {
  const server = buildMcpServer()
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch((err) => {
  logError('MCP stdio server failed', err)
  process.exit(1)
})
