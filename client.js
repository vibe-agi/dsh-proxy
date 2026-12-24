/**
 * Browser half of the model proxy bundle: a Settings page over the Host's
 * volatile `dsh-proxy` configuration entry. Keeping the page here (instead of
 * calling a Host Remote) means no generated transport is needed: the shared
 * configuration form already carries reads and revisioned writes.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-proxy',
  factory(require) {
    const React = require('react')
    const { useId, useState } = React
    const h = React.createElement

    const NS = 'settings.dshProxy'
    const ROW_ID = 'dsh-proxy'

    const zh = {
      title: '模型代理',
      intro: '让 DSH 的模型请求、网页搜索与抓取、HTTP MCP 连接通过你填写的代理出站。保存后立即生效，无需重启。',
      enabled: '启用代理',
      enabledHint: '关闭后，DSH 会恢复为启动时环境变量配置的代理策略（如有）。',
      proxyUrl: '代理地址',
      proxyUrlPlaceholder: 'http://127.0.0.1:7890',
      proxyUrlHint: '支持 http:// 或 https:// 地址。代理需要凭据时可写成 http://user:password@host:port，凭据会以明文保存在本机配置中。',
      noProxy: '不使用代理的地址',
      noProxyPlaceholder: 'internal.example.com,.corp.example.com',
      noProxyHint: '用逗号或换行分隔；支持域名后缀和端口，* 表示全部直连，不支持 CIDR 网段。localhost、127.0.0.1、::1 始终直连。',
      save: '保存',
      saving: '正在保存…',
      discard: '放弃更改',
      loading: '正在读取配置…',
      unavailable: '当前 profile 没有加载这项配置。',
      readonly: '当前部署以只读方式保存设置。',
      errorUrlRequired: '启用代理时必须填写代理地址。',
      errorUrlInvalid: '请输入以 http:// 或 https:// 开头的有效代理地址。',
      errorSave: '保存失败，请检查配置后重试。',
      saved: '已保存，代理设置正在应用。',
    }

    const en = {
      title: 'Model proxy',
      intro: 'Send DSH’s model requests, web search and fetch, and HTTP MCP connections through the proxy you enter. Changes take effect on save; no restart is needed.',
      enabled: 'Use proxy',
      enabledHint: 'When off, DSH falls back to the proxy policy from the launch environment, if any.',
      proxyUrl: 'Proxy URL',
      proxyUrlPlaceholder: 'http://127.0.0.1:7890',
      proxyUrlHint: 'Accepts an http:// or https:// URL. If the proxy needs credentials, write them as http://user:password@host:port; they are stored in plain text in this machine’s configuration.',
      noProxy: 'Bypass proxy for',
      noProxyPlaceholder: 'internal.example.com,.corp.example.com',
      noProxyHint: 'Separate hosts with commas or newlines. Host suffixes and ports are matched; * bypasses everything, and CIDR ranges are not supported. localhost, 127.0.0.1, and ::1 are always direct.',
      save: 'Save',
      saving: 'Saving…',
      discard: 'Discard',
      loading: 'Loading configuration…',
      unavailable: 'This configuration is not available in the current profile.',
      readonly: 'This deployment stores settings read-only.',
      errorUrlRequired: 'Enter a proxy URL to enable the proxy.',
      errorUrlInvalid: 'Enter a valid proxy URL starting with http:// or https://.',
      errorSave: 'Could not save the configuration. Check it and try again.',
      saved: 'Saved. The proxy setting is being applied.',
    }

    const STYLE = `
      .dshProxy_section { display: flex; flex-direction: column; gap: 12px; max-width: 720px; color: var(--dsw-alias-label-primary); }
      .dshProxy_title { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .dshProxy_intro { margin: 0; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-secondary); }
      .dshProxy_note, .dshProxy_hint { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
      .dshProxy_warning { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-warn-primary); }
      .dshProxy_card { display: flex; flex-direction: column; gap: 16px; padding: 14px 16px; border: 0.5px solid var(--dsw-alias-settings-card-stroke); border-radius: var(--dsw-radius-xl); background: var(--dsw-alias-settings-card-fill); }
      .dshProxy_toggleRow { display: flex; align-items: center; justify-content: space-between; gap: 24px; }
      .dshProxy_toggleText { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
      .dshProxy_field { display: flex; flex-direction: column; gap: 6px; }
      .dshProxy_fieldLabel { font-size: 13px; line-height: 20px; font-weight: 500; color: var(--dsw-alias-label-primary); }
      .dshProxy_input { box-sizing: border-box; width: 100%; height: 34px; padding: 0 10px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px; font: inherit; font-size: 13px; line-height: 20px; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
      .dshProxy_input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .7; }
      .dshProxy_input:focus { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; border-color: var(--dsw-alias-brand-primary); }
      .dshProxy_input:disabled { opacity: .6; cursor: default; }
      .dshProxy_input[aria-invalid="true"] { border-color: var(--dsw-alias-state-error-primary); }
      .dshProxy_switch { position: relative; flex: none; box-sizing: border-box; width: 38px; height: 22px; padding: 0; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 999px; background: var(--dsw-alias-border-l2); cursor: pointer; transition: background-color .15s, border-color .15s; }
      .dshProxy_switch[aria-checked="true"] { background: var(--dsw-alias-button-primary-fill); border-color: var(--dsw-alias-button-primary-fill); }
      .dshProxy_switch:disabled { opacity: .5; cursor: default; }
      .dshProxy_switch:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      .dshProxy_switchThumb { position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-bg-base); transition: transform .15s; }
      .dshProxy_switch[aria-checked="true"] .dshProxy_switchThumb { transform: translateX(16px); background: var(--dsw-alias-label-primary-foreground); }
      .dshProxy_error { margin: 0; font-size: 12px; line-height: 18px; color: var(--dsw-alias-state-error-primary); }
      .dshProxy_notice { margin: 0; font-size: 12px; line-height: 18px; }
      .dshProxy_noticeError { color: var(--dsw-alias-state-error-primary); }
      .dshProxy_noticeSuccess { color: var(--dsw-alias-state-success-primary); }
      .dshProxy_actions { display: flex; justify-content: flex-end; gap: 8px; }
      .dshProxy_button { box-sizing: border-box; height: 32px; padding: 0 14px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; cursor: pointer; }
      .dshProxy_button:disabled { opacity: .45; cursor: default; }
      .dshProxy_buttonPrimary { border-color: transparent; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); font-weight: 500; }
      .dshProxy_button:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
      @media (hover: hover) {
        .dshProxy_button:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
        .dshProxy_buttonPrimary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }
      }
      @media (prefers-reduced-motion: reduce) {
        .dshProxy_switch, .dshProxy_switchThumb { transition: none; }
      }
    `

    const supportsProxyUrl = (value) => {
      try {
        const url = new URL(value)
        return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname !== ''
      } catch {
        return false
      }
    }

    const valuesOf = (snapshot) => {
      const value = snapshot.value ?? {}
      return {
        enabled: value.enabled === true,
        proxyUrl: typeof value.proxyUrl === 'string' ? value.proxyUrl : '',
        noProxy: typeof value.noProxy === 'string' ? value.noProxy : '',
      }
    }

    const validationKey = (values) => {
      if (!values.enabled) return null
      const proxyUrl = values.proxyUrl.trim()
      if (proxyUrl === '') return 'errorUrlRequired'
      if (!supportsProxyUrl(proxyUrl)) return 'errorUrlInvalid'
      return null
    }

    function ProxySection(props) {
      const { t, useProxyForm, save } = props
      const snapshot = useProxyForm((state) => state)
      const [draft, setDraft] = useState(null)
      const [saving, setSaving] = useState(false)
      const [notice, setNotice] = useState(null)
      const baseId = useId()

      const ready = snapshot.status === 'ready'
      const writable = ready && snapshot.writable === true
      const saved = valuesOf(snapshot)
      const current = draft?.values ?? saved
      const dirty = draft !== null && (
        draft.values.enabled !== saved.enabled
        || draft.values.proxyUrl !== saved.proxyUrl
        || draft.values.noProxy !== saved.noProxy
      )
      const errorKey = validationKey(current)
      const proxyUrlInvalid = errorKey === 'errorUrlRequired' || errorKey === 'errorUrlInvalid'
      const disabled = !writable || saving
      const proxyUrlId = `${baseId}-proxy-url`
      const proxyUrlHintId = `${baseId}-proxy-url-hint`
      const proxyUrlErrorId = `${baseId}-proxy-url-error`
      const noProxyId = `${baseId}-no-proxy`
      const noProxyHintId = `${baseId}-no-proxy-hint`
      const enabledLabelId = `${baseId}-enabled-label`
      const enabledHintId = `${baseId}-enabled-hint`

      const style = h('style', null, STYLE)

      if (!ready) {
        return h(React.Fragment, null,
          style,
          h('section', { className: 'dshProxy_section', 'aria-busy': snapshot.status === 'loading' ? true : undefined },
            h('h2', { className: 'dshProxy_title' }, t('title')),
            h('p', { className: 'dshProxy_intro' }, t('intro')),
            h('p', { className: 'dshProxy_note' }, snapshot.status === 'unavailable' ? t('unavailable') : t('loading')),
          ),
        )
      }

      const edit = (patch) => {
        setNotice(null)
        setDraft((previous) => {
          const base = previous ?? { values: current, revision: snapshot.revision }
          return { values: { ...base.values, ...patch }, revision: base.revision }
        })
      }

      const toggle = () => {
        if (disabled) return
        edit({ enabled: !current.enabled })
      }

      const discard = () => {
        if (disabled) return
        setDraft(null)
        setNotice(null)
      }

      const submit = async () => {
        if (disabled || errorKey !== null) return
        setSaving(true)
        setNotice(null)
        try {
          const result = await save({
            enabled: current.enabled,
            proxyUrl: current.proxyUrl.trim(),
            noProxy: current.noProxy.trim(),
          }, draft?.revision ?? snapshot.revision)
          if (result.accepted) {
            setDraft(null)
            setNotice({ kind: 'success', key: 'saved' })
          } else {
            // The write was refused, most likely because the profile changed
            // elsewhere. Keep the draft but move its fence to the fresh
            // revision the form recovered so a deliberate retry can succeed.
            setDraft((previous) => previous === null ? null : {
              ...previous,
              revision: typeof result.revision === 'number' ? result.revision : previous.revision,
            })
            setNotice({ kind: 'error', key: 'errorSave' })
          }
        } catch {
          setNotice({ kind: 'error', key: 'errorSave' })
        } finally {
          setSaving(false)
        }
      }

      return h(React.Fragment, null,
        style,
        h('section', { className: 'dshProxy_section', 'aria-busy': saving ? true : undefined },
          h('h2', { className: 'dshProxy_title' }, t('title')),
          h('p', { className: 'dshProxy_intro' }, t('intro')),
          writable ? null : h('p', { className: 'dshProxy_warning' }, t('readonly')),
          h('div', { className: 'dshProxy_card' },
            h('div', { className: 'dshProxy_toggleRow' },
              h('div', { className: 'dshProxy_toggleText' },
                h('span', { id: enabledLabelId, className: 'dshProxy_fieldLabel' }, t('enabled')),
                h('span', { id: enabledHintId, className: 'dshProxy_hint' }, t('enabledHint')),
              ),
              h('button', {
                type: 'button',
                className: 'dshProxy_switch',
                role: 'switch',
                'aria-checked': current.enabled,
                'aria-labelledby': enabledLabelId,
                'aria-describedby': enabledHintId,
                disabled,
                onClick: toggle,
              }, h('span', { className: 'dshProxy_switchThumb', 'aria-hidden': true })),
            ),
            h('div', { className: 'dshProxy_field' },
              h('label', { htmlFor: proxyUrlId, className: 'dshProxy_fieldLabel' }, t('proxyUrl')),
              h('input', {
                id: proxyUrlId,
                className: 'dshProxy_input',
                type: 'text',
                value: current.proxyUrl,
                placeholder: t('proxyUrlPlaceholder'),
                autoComplete: 'off',
                spellCheck: false,
                inputMode: 'url',
                disabled,
                'aria-invalid': proxyUrlInvalid ? true : undefined,
                'aria-describedby': errorKey === null ? proxyUrlHintId : `${proxyUrlHintId} ${proxyUrlErrorId}`,
                onChange: (event) => { edit({ proxyUrl: event.target.value }) },
              }),
              h('p', { id: proxyUrlHintId, className: 'dshProxy_hint' }, t('proxyUrlHint')),
              errorKey === null ? null : h('p', { id: proxyUrlErrorId, className: 'dshProxy_error', role: 'alert' }, t(errorKey)),
            ),
            h('div', { className: 'dshProxy_field' },
              h('label', { htmlFor: noProxyId, className: 'dshProxy_fieldLabel' }, t('noProxy')),
              h('input', {
                id: noProxyId,
                className: 'dshProxy_input',
                type: 'text',
                value: current.noProxy,
                placeholder: t('noProxyPlaceholder'),
                autoComplete: 'off',
                spellCheck: false,
                disabled,
                'aria-describedby': noProxyHintId,
                onChange: (event) => { edit({ noProxy: event.target.value }) },
              }),
              h('p', { id: noProxyHintId, className: 'dshProxy_hint' }, t('noProxyHint')),
            ),
            notice === null ? null : h('p', {
              className: `dshProxy_notice ${notice.kind === 'error' ? 'dshProxy_noticeError' : 'dshProxy_noticeSuccess'}`,
              role: notice.kind === 'error' ? 'alert' : 'status',
            }, t(notice.key)),
            h('div', { className: 'dshProxy_actions' },
              h('button', {
                type: 'button',
                className: 'dshProxy_button',
                disabled: disabled || draft === null,
                onClick: discard,
              }, t('discard')),
              h('button', {
                type: 'button',
                className: 'dshProxy_button dshProxy_buttonPrimary',
                disabled: disabled || !dirty || errorKey !== null,
                'aria-busy': saving ? true : undefined,
                onClick: () => { void submit() },
              }, t(saving ? 'saving' : 'save')),
            ),
          ),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-proxy: dictionaries')
        const t = ctx.locale.bind(NS)
        const form = ctx.configForms.get(ROW_ID)
        const source = {
          getSnapshot: () => form.getSnapshot(),
          subscribe: (listener) => form.subscribe(listener),
        }
        const save = async (values, expectedRevision) => {
          const accepted = await form.mutate([
            { op: 'set', path: ['enabled'], value: values.enabled },
            { op: 'set', path: ['proxyUrl'], value: values.proxyUrl },
            { op: 'set', path: ['noProxy'], value: values.noProxy },
          ], expectedRevision)
          return { accepted, revision: form.getSnapshot().revision }
        }
        ctx.effect(() => ctx.configForms.whileServed([ROW_ID], () => ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: ROW_ID,
          order: 25,
          label: () => t('title'),
          locale: NS,
          inject: () => ({ hooks: { proxyForm: source }, save }),
        }, ProxySection))), 'dsh-proxy: settings page')
      },
    }
  },
})
