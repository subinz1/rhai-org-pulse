import { defineAsyncComponent } from 'vue'

export const routes = {
  overview: defineAsyncComponent(() => import('./views/OverviewView.vue')),
  'ci-quality': defineAsyncComponent(() => import('./views/CiQualityView.vue')),
  performance: defineAsyncComponent(() => import('./views/PerformanceView.vue')),
  releases: defineAsyncComponent(() => import('./views/ReleasesView.vue')),
  crcr: defineAsyncComponent(() => import('./views/CrcrView.vue')),
  delivery: defineAsyncComponent(() => import('./views/DeliveryView.vue')),
}
