/**
 * Host half of the model proxy bundle.
 *
 * The profile entry's volatile config is the source of truth. While the proxy
 * is enabled, this plugin installs the process-wide outbound dispatcher from
 * the shipped `dsh-http-proxy` package, which covers plain `fetch()` calls made
 * by the LLM adapters, web search/fetch, and HTTP MCP clients. Disabling the
 * plugin, or switching the proxy off, restores the dispatcher installed by the
 * launcher from the launch environment.
 */
import z from '@deepseek-ai/schemastery'
import { installProxyFromEnvironment } from '@deepseek-ai/dsh-http-proxy'

export const Config = z.object({
  /** Whether the plugin's proxy replaces the launch-environment policy. */
  enabled: z.boolean().default(false).volatile(),
  /** Proxy for both http: and https: traffic; empty when not configured. */
  proxyUrl: z.string().default('').volatile(),
  /** Additional hosts that should connect directly, like NO_PROXY. */
  noProxy: z.string().default('').volatile(),
})

/** @param {unknown} error */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/** @param {string} value */
function isSupportedProxyUrl(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return false
  }
  return url.protocol === 'http:' || url.protocol === 'https:'
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {unknown} config
 */
export function apply(ctx, config) {
  // The Settings page is owned by the client half; keep a schema form from
  // being generated as well.
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })

  let disposed = false
  let installDispose
  let queue = Promise.resolve()

  const snapshot = () => ({
    enabled: config.enabled.get() === true,
    proxyUrl: (config.proxyUrl.get() ?? '').trim(),
    noProxy: (config.noProxy.get() ?? '').trim(),
  })

  const reconcile = async () => {
    const previous = installDispose
    installDispose = undefined
    if (previous !== undefined) await previous()
    if (disposed) return

    const current = snapshot()
    if (!current.enabled) return
    if (current.proxyUrl === '') {
      ctx.logger.warn('dsh-proxy: proxy is enabled but the proxy URL is empty; outbound requests stay direct')
      return
    }
    if (!isSupportedProxyUrl(current.proxyUrl)) {
      ctx.logger.warn('dsh-proxy: proxy URL is not an http:// or https:// URL; outbound requests stay direct')
      return
    }

    const values = new Map([
      ['http_proxy', current.proxyUrl],
      ['https_proxy', current.proxyUrl],
      ['no_proxy', current.noProxy],
    ])
    const env = {
      get: (name) => {
        const value = values.get(name)
        return value === undefined ? undefined : { value }
      },
    }
    let next
    try {
      next = await installProxyFromEnvironment(env, (message) => {
        ctx.logger.warn(`dsh-proxy: ${message}`)
      })
    } catch (error) {
      ctx.logger.warn(`dsh-proxy: failed to apply the proxy settings: ${messageOf(error)}`)
      return
    }
    if (disposed) {
      await next()
      return
    }
    installDispose = next
  }

  const run = () => reconcile().catch((error) => {
    ctx.logger.warn(`dsh-proxy: failed to apply the proxy settings: ${messageOf(error)}`)
  })

  // Volatile-only config updates keep the entry alive and report changed
  // paths on the owning fiber. Serialize reconciliation so two rapid writes
  // never install dispatchers out of order.
  ctx.effect(() => {
    const off = ctx.on('loader/volatile-update', () => {
      queue = queue.then(run, run)
    })
    queue = queue.then(run, run)
    return async () => {
      disposed = true
      off()
      await queue
      const current = installDispose
      installDispose = undefined
      if (current !== undefined) await current()
    }
  }, 'dsh-proxy: outbound proxy')
}
