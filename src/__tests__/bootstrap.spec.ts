import { defineComponent, h, render } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import { expect, it, vi } from 'vitest'

it('announces readiness while the first business page is still loading', async () => {
  const target = document.createElement('div')
  target.id = 'app'
  document.body.appendChild(target)
  const postMessage = vi.fn()
  vi.stubGlobal('parent', { postMessage })
  const page = defineComponent({ render: () => h('div') })
  let resolve!: (value: typeof page) => void
  const pending = new Promise<typeof page>((done) => { resolve = done })
  const load = vi.fn(() => pending)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: load }],
  })
  vi.doMock('../router', () => ({ default: router }))
  try {
    await import('../main')
    await flushPromises()
    expect(load).toHaveBeenCalledOnce()
    expect(router.currentRoute.value.matched).toHaveLength(0)
    expect(postMessage.mock.calls[0]?.[0]?.type).toBe('PLUGIN_READY')
    expect(target.querySelector('[role="status"]')).toBeTruthy()
  } finally {
    resolve(page)
    await router.isReady()
    await flushPromises()
    render(null, target)
    target.remove()
    vi.doUnmock('../router')
    vi.unstubAllGlobals()
  }
})
