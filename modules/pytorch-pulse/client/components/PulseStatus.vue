<script setup>
defineProps({
  status: { type: String, default: 'planned' },
})

const styles = {
  demo: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-950/40 dark:text-sky-300 dark:ring-sky-400/30',
  healthy: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-400/30',
  attention: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-400/30',
  planned: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/50 dark:text-slate-300 dark:ring-slate-400/30',
}

const labels = {
  demo: 'Sample contract',
  healthy: 'Available',
  attention: 'Needs attention',
  planned: 'Not connected',
}
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset"
    :class="styles[status] || styles.planned"
  >
    <span class="h-1.5 w-1.5 rounded-full bg-current" />
    {{ labels[status] || labels.planned }}
  </span>
</template>
