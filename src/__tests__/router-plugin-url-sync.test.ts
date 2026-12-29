import { describe, expect, it, vi } from 'vitest'
import router from '../router'

describe('plugin URL sync', () => {
  it('does not tell the host about a cancelled navigation', async () => {
    const post = vi.spyOn(window.parent, 'postMessage').mockImplementation(() => undefined)
    post.mockClear()
    const remove = router.beforeEach(() => false)
    try {
      const failure = await router.push('/codes?tab=cancelled')
      expect(failure).toBeTruthy()
      expect(post).not.toHaveBeenCalledWith(
        expect.objectContaining({ payload: expect.objectContaining({ event: 'plugin-url-changed' }) }),
        expect.anything(),
      )
    } finally {
      remove()
      post.mockRestore()
    }
  })
})
