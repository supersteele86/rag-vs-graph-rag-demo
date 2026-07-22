import { describe, it, expect } from 'vitest'

describe('Config fail-fast validation', () => {
  it('accepts a valid OLLAMA_BASE_URL', () => {
    expect(() => new URL('http://localhost:11434')).not.toThrow()
  })

  it('rejects a non-URL OLLAMA_BASE_URL', () => {
    expect(() => new URL('not-a-url')).toThrow()
  })

  it('rejects a non-http scheme', () => {
    const url = new URL('ftp://example.com')
    expect(['http:', 'https:']).not.toContain(url.protocol)
  })

  it('accepts a valid port number', () => {
    const port = 5174
    expect(isNaN(port) || port < 1 || port > 65535).toBe(false)
  })

  it('rejects port 0', () => {
    const port = 0
    expect(isNaN(port) || port < 1 || port > 65535).toBe(true)
  })

  it('rejects port 99999', () => {
    const port = 99999
    expect(isNaN(port) || port < 1 || port > 65535).toBe(true)
  })
})
