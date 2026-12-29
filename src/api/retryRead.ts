import type { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios'
import { getToken, getTokenGeneration } from '../utils/token'

// A single delayed retry is allowed only while the original read still owns
// the result. Authentication failures remain with the auth interceptor.
export async function retryTransientRead<T>(read: () => Promise<T>, current: () => boolean): Promise<T> {
  try {
    return await read()
  } catch (error) {
    const { response, code, config } = (error ?? {}) as AxiosError
    if (config?.method && config.method.toLowerCase() !== 'get') throw error
    const transient = response
      ? [408, 502, 503, 504].includes(response.status)
      : ['ERR_NETWORK', 'ECONNABORTED', 'ETIMEDOUT'].includes(code ?? '')
    if (!transient || !current()) throw error
    await new Promise((resolve) => setTimeout(resolve, 350))
    if (!current()) throw error
    return read()
  }
}

// Use an explicit GET instead of a response interceptor. A failed mutation or
// permission decision is never replayed by this path.
export function getPageData<T = unknown>(
  client: Pick<AxiosInstance, 'get'>,
  url: string,
  config: AxiosRequestConfig,
) {
  const revision = getTokenGeneration()
  const credential = getToken()
  return retryTransientRead(
    () => client.get<T>(url, config),
    () =>
      !!credential &&
      revision === getTokenGeneration() &&
      getToken() === credential &&
      !config.signal?.aborted,
  )
}
