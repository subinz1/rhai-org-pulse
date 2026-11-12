<script setup>
import { computed } from 'vue'
import MetricTile from './MetricTile.vue'
import PulseStatus from './PulseStatus.vue'
import { usePyTorchPulse } from '../composables/usePyTorchPulse.js'

const props = defineProps({
  domainId: { type: String, required: true },
})

const { domain, error, loading, loadSnapshot, meta } = usePyTorchPulse()
const entry = domain(props.domainId)
const sourceLabel = computed(() => meta.value.demo ? 'Demo workspace' : 'Connected workspace')
</script>

<template>
  <div class="mx-auto max-w-6xl space-y-6">
    <div v-if="loading && !entry" class="py-20 text-center text-sm text-slate-500 dark:text-slate-400">Loading PyTorch operational signals…</div>

    <div v-else-if="error" class="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/30 dark:text-red-200">
      {{ error }}
      <button type="button" class="ml-2 font-medium underline" @click="loadSnapshot">Retry</button>
    </div>

    <template v-else-if="entry">
      <header class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/70 sm:p-8">
        <div class="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div class="max-w-3xl">
            <p class="text-xs font-semibold uppercase tracking-[0.18em] text-primary-700 dark:text-primary-300">PyTorch workspace / {{ sourceLabel }}</p>
            <h1 class="mt-3 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">{{ entry.name }}</h1>
            <p class="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{{ entry.description }}</p>
          </div>
          <PulseStatus :status="entry.status" />
        </div>
      </header>

      <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricTile v-for="metric in entry.metrics" :key="metric.label" :metric="metric" />
      </section>

      <div class="grid gap-6 lg:grid-cols-5">
        <section class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/70 lg:col-span-3">
          <h2 class="text-base font-semibold text-slate-950 dark:text-white">What this workspace will show</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="highlight in entry.highlights" :key="highlight" class="flex gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600 dark:bg-primary-400" />
              <span>{{ highlight }}</span>
            </li>
          </ul>
        </section>

        <aside class="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/40 lg:col-span-2">
          <h2 class="text-base font-semibold text-slate-950 dark:text-white">Data contract</h2>
          <dl class="mt-4 space-y-4 text-sm">
            <div>
              <dt class="font-medium text-slate-700 dark:text-slate-200">Authoritative source</dt>
              <dd class="mt-1 text-slate-600 dark:text-slate-400">{{ entry.source }}</dd>
            </div>
            <div>
              <dt class="font-medium text-slate-700 dark:text-slate-200">Refresh target</dt>
              <dd class="mt-1 text-slate-600 dark:text-slate-400">{{ entry.refresh }}</dd>
            </div>
            <div>
              <dt class="font-medium text-slate-700 dark:text-slate-200">Initial integration boundary</dt>
              <dd class="mt-1 text-slate-600 dark:text-slate-400">Read-only summary and deep links; this module will not trigger CI, alter release state, or own source-of-truth data.</dd>
            </div>
          </dl>
        </aside>
      </div>

      <section v-if="entry.surfaces?.length" class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/70">
        <div class="max-w-3xl">
          <h2 class="text-base font-semibold text-slate-950 dark:text-white">Dashboard coverage</h2>
          <p class="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">The source views and read-only data contracts this workspace will preserve. A contract describes the producer interface; it is not a direct credential or database connection.</p>
        </div>
        <div class="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <article v-for="surface in entry.surfaces" :key="surface.name" class="rounded-xl border border-slate-200 p-4 dark:border-slate-700 dark:bg-slate-900/20">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">{{ surface.name }}</h3>
            <code class="mt-2 block break-words rounded bg-slate-100 px-2 py-1.5 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">{{ surface.contract }}</code>
            <p class="mt-3 text-sm leading-5 text-slate-600 dark:text-slate-400">{{ surface.detail }}</p>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>
