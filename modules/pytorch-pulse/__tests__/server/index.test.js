import { afterEach, describe, expect, it, vi } from 'vitest'

const registerRoutes = require('../../server')
const fixture = require('../../server/fixture')
const initialDemoMode = process.env.DEMO_MODE

afterEach(() => {
  if (initialDemoMode === undefined) delete process.env.DEMO_MODE
  else process.env.DEMO_MODE = initialDemoMode
})

function createRouter() {
  const handlers = {}
  return {
    get(path, handler) {
      handlers[path] = handler
    },
    handlers,
  }
}

function createResponse() {
  return {
    status: vi.fn(function status() { return this }),
    json: vi.fn(),
  }
}

describe('pytorch-pulse overview endpoint', () => {
  it('renders the published snapshot when one is available', async () => {
    const router = createRouter()
    registerRoutes(router, { storage: { readFromStorage: vi.fn().mockResolvedValue({ domains: [{ id: 'crcr' }] }) } })
    const response = createResponse()

    await router.handlers['/overview']({}, response)

    expect(response.json).toHaveBeenCalledWith({ domains: [{ id: 'crcr' }], meta: { demo: false } })
  })

  it('returns a clear configuration error outside demo mode', async () => {
    delete process.env.DEMO_MODE
    const router = createRouter()
    registerRoutes(router, { storage: { readFromStorage: vi.fn().mockResolvedValue(null) } })
    const response = createResponse()

    await router.handlers['/overview']({}, response)

    expect(response.status).toHaveBeenCalledWith(404)
    expect(response.json).toHaveBeenCalledWith(expect.objectContaining({ storageKey: 'pytorch-pulse/overview.json' }))
  })

  it('uses the explicit local fixture only in demo mode', async () => {
    process.env.DEMO_MODE = 'true'
    const router = createRouter()
    registerRoutes(router, { storage: { readFromStorage: vi.fn().mockResolvedValue(null) } })
    const response = createResponse()

    await router.handlers['/overview']({}, response)

    expect(response.json).toHaveBeenCalledWith(fixture)
    expect(fixture.domains.find((domain) => domain.id === 'ci-quality').surfaces)
      .toEqual(expect.arrayContaining([expect.objectContaining({ contract: 'GET /index.json' })]))
  })
})
