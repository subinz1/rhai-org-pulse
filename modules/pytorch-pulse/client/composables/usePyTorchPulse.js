import { computed, ref } from 'vue'
import { apiRequest } from '@shared/client/services/api'

const snapshot = ref(null)
const error = ref(null)
const loading = ref(false)
let requested = false

async function loadSnapshot() {
  loading.value = true
  error.value = null
  try {
    snapshot.value = await apiRequest('/modules/pytorch-pulse/overview')
  } catch (err) {
    error.value = err.message || 'Unable to load the PyTorch workspace'
  } finally {
    loading.value = false
  }
}

export function usePyTorchPulse() {
  if (!requested) {
    requested = true
    loadSnapshot()
  }

  const domains = computed(() => snapshot.value?.domains || [])
  const actions = computed(() => snapshot.value?.actions || [])
  const sources = computed(() => snapshot.value?.sources || [])
  const meta = computed(() => snapshot.value?.meta || {})
  const domain = (id) => computed(() => domains.value.find((entry) => entry.id === id) || null)

  return { snapshot, domains, actions, sources, meta, error, loading, domain, loadSnapshot }
}

export function resetPyTorchPulseForTesting() {
  snapshot.value = null
  error.value = null
  loading.value = false
  requested = false
}
