<script setup>
defineProps({
  metric: { type: Object, required: true },
})

const tones = {
  good: 'text-emerald-700 dark:text-emerald-300',
  warning: 'text-amber-700 dark:text-amber-300',
  neutral: 'text-slate-900 dark:text-slate-100',
}
</script>

<template>
  <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/70">
    <p class="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{{ metric.label }}</p>
    <p class="mt-2 text-xl font-semibold tracking-tight" :class="tones[metric.tone] || tones.neutral">{{ metric.value }}</p>
    <p class="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">{{ metric.detail }}</p>
  </div>
</template>
