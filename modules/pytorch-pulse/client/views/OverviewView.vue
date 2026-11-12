<script setup>
import { computed } from 'vue'
import MetricTile from '../components/MetricTile.vue'
import PulseStatus from '../components/PulseStatus.vue'
import { usePyTorchPulse } from '../composables/usePyTorchPulse.js'

const { domains, actions, sources, meta, error, loading, loadSnapshot } = usePyTorchPulse()
const demoDomainCount = computed(() => domains.value.filter((domain) => domain.status === 'demo').length)
const documentedSources = computed(() => sources.value.filter((source) => source.status === 'demo').length)

function cardClass(status) {
  if (status === 'attention') return 'border-amber-200 dark:border-amber-900/70'
  if (status === 'healthy') return 'border-emerald-200 dark:border-emerald-900/70'
  return 'border-slate-200 dark:border-slate-700'
}
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <header class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/70">
      <div class="border-b border-slate-100 px-6 py-7 dark:border-slate-700 sm:px-8">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-primary-700 dark:text-primary-300">PyTorch engineering workspace</p>
        <div class="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div class="max-w-3xl">
            <h1 class="text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">One operational picture for the PyTorch team.</h1>
            <p class="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">A read-only workspace that consolidates CI, QA, performance, release, CRCR, and delivery signals while preserving each system as the authority for its own data. The local prototype follows the PyTorch CI Dashboard’s FastAPI contract and keeps every value visibly marked as sample data.</p>
          </div>
          <span class="shrink-0 rounded-full bg-primary-50 px-3 py-1.5 text-xs font-medium text-primary-800 ring-1 ring-inset ring-primary-700/15 dark:bg-primary-950/30 dark:text-primary-200 dark:ring-primary-300/20">{{ meta.demo ? 'Fixture-backed local prototype' : 'Connected data' }}</span>
        </div>
      </div>
      <div class="grid border-slate-100 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/30 sm:grid-cols-3 sm:divide-x sm:divide-slate-100 dark:sm:divide-slate-700">
        <div class="px-6 py-4 sm:px-8"><p class="text-xs font-medium text-slate-500 dark:text-slate-400">Operational domains</p><p class="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{{ domains.length }}</p></div>
        <div class="px-6 py-4 sm:px-8"><p class="text-xs font-medium text-slate-500 dark:text-slate-400">Sampled in this demo</p><p class="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{{ demoDomainCount }}/{{ domains.length }}</p></div>
        <div class="px-6 py-4 sm:px-8"><p class="text-xs font-medium text-slate-500 dark:text-slate-400">Documented source contracts</p><p class="mt-1 text-xl font-semibold text-slate-900 dark:text-white">{{ documentedSources }}/{{ sources.length }}</p></div>
      </div>
    </header>

    <div v-if="loading && !domains.length" class="py-20 text-center text-sm text-slate-500 dark:text-slate-400">Loading the PyTorch workspace…</div>
    <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">{{ error }} <button type="button" class="ml-2 font-medium underline" @click="loadSnapshot">Retry</button></div>

    <template v-else>
      <section>
        <div class="mb-3 flex items-end justify-between gap-3">
          <div><h2 class="text-lg font-semibold text-slate-950 dark:text-white">Operational domains</h2><p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Each view has one clear purpose and keeps the source system visible.</p></div>
        </div>
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <a v-for="domain in domains" :key="domain.id" :href="`#/pytorch-pulse/${domain.id}`" class="group rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-800/70" :class="cardClass(domain.status)">
            <div class="flex items-start justify-between gap-3"><h3 class="text-base font-semibold text-slate-950 group-hover:text-primary-700 dark:text-white dark:group-hover:text-primary-300">{{ domain.name }}</h3><PulseStatus :status="domain.status" /></div>
            <p class="mt-3 min-h-12 text-sm leading-6 text-slate-600 dark:text-slate-300">{{ domain.description }}</p>
            <div class="mt-5 grid grid-cols-2 gap-2"><MetricTile v-for="metric in domain.metrics.slice(0, 2)" :key="metric.label" :metric="metric" /></div>
            <p class="mt-4 text-xs font-medium text-primary-700 dark:text-primary-300">Open {{ domain.name }} <span aria-hidden="true">→</span></p>
          </a>
        </div>
      </section>

      <div class="grid gap-6 lg:grid-cols-5">
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/70 lg:col-span-3">
          <div class="flex items-center justify-between gap-3"><div><h2 class="text-base font-semibold text-slate-950 dark:text-white">Cross-team action queue</h2><p class="mt-1 text-sm text-slate-500 dark:text-slate-400">Ownership-oriented work that crosses operational domains.</p></div><span class="text-xs font-medium text-slate-500 dark:text-slate-400">Demo only</span></div>
          <ul class="mt-4 divide-y divide-slate-100 dark:divide-slate-700">
            <li v-for="action in actions" :key="action.title" class="py-4 first:pt-0 last:pb-0"><div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between"><div><p class="text-sm font-medium text-slate-900 dark:text-white">{{ action.title }}</p><p class="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">{{ action.detail }}</p></div><span class="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">{{ action.domain }}</span></div></li>
          </ul>
        </section>
        <aside class="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/40 lg:col-span-2"><h2 class="text-base font-semibold text-slate-950 dark:text-white">Source map</h2><p class="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">The workspace summarizes rather than replaces these systems.</p><ul class="mt-5 space-y-4"><li v-for="source in sources" :key="source.name" class="flex items-start justify-between gap-3"><div><p class="text-sm font-medium text-slate-800 dark:text-slate-100">{{ source.name }}</p><p class="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{{ source.role }}</p></div><PulseStatus :status="source.status" /></li></ul></aside>
      </div>
    </template>
  </div>
</template>
