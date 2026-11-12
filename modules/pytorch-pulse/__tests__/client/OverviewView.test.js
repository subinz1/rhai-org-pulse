import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import OverviewView from '../../client/views/OverviewView.vue'
import { apiRequest } from '@shared/client/services/api'
import { resetPyTorchPulseForTesting } from '../../client/composables/usePyTorchPulse.js'

vi.mock('@shared/client/services/api', () => ({ apiRequest: vi.fn() }))

const snapshot = {
  meta: { demo: true },
  domains: [{
    id: 'crcr', name: 'CRCR', status: 'planned', description: 'Cross-repository compatibility',
    metrics: [
      { label: 'Relay health', value: 'Pending', detail: 'Separate PR and nightly health', tone: 'neutral' },
      { label: 'Backends', value: 'Pending', detail: 'Configured level and participation', tone: 'neutral' },
    ],
  }],
  actions: [{ title: 'Publish a CRCR aggregation contract', domain: 'CRCR', detail: 'Keep PR and nightly semantics separate.' }],
  sources: [{ name: 'CRCR HUD', role: 'Relay health and evidence', status: 'planned' }],
}

describe('PyTorch Pulse overview', () => {
  beforeEach(() => {
    resetPyTorchPulseForTesting()
    apiRequest.mockResolvedValue(snapshot)
  })

  it('renders the team workspace without presenting fixture values as production health', async () => {
    const wrapper = mount(OverviewView)
    await flushPromises()

    expect(wrapper.text()).toContain('One operational picture for the PyTorch team.')
    expect(wrapper.text()).toContain('Fixture-backed local prototype')
    expect(wrapper.text()).toContain('CRCR')
    expect(wrapper.text()).toContain('Not connected')
    expect(wrapper.get('a[href="#/pytorch-pulse/crcr"]').text()).toContain('Open CRCR')
  })
})
