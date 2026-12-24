# Model proxy

A [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH) plugin that adds **Settings → Model proxy**, so DSH's outbound HTTP(S) traffic can go through a proxy configured in the app instead of launch environment variables.

[中文](#模型代理)

## What it does

- Adds a per-profile proxy setting to DSH Settings. Saving applies immediately; no restart is required.
- Routes every request that uses Node's `fetch()` and undici's global dispatcher: model calls (including subagents and session title generation), web search and page fetch, and HTTP MCP servers.
- Supports a `NO_PROXY`-style bypass list and always bypasses loopback addresses.

DSH already honors the standard proxy environment variables at launch. This plugin adds a live, in-app control; when its switch is off or the plugin is disabled, DSH falls back to the launch policy.

## Requirements

- DeepSeek Harness **0.2.2-rc.2** with the Web UI.
- The plugin imports DSH's shipped `@deepseek-ai/dsh-http-proxy` and `@deepseek-ai/schemastery` packages and pins those versions as peers. A different DSH release may be rejected by the plugin manager until the peer range is updated and retested.
- No build step or extra dependency installation; the peer packages are supplied by DSH.

## Install

1. In DSH, open **Plugins**.
2. Choose **Add plugin**.
3. Enter this repository's address: `https://github.com/vibe-agi/dsh-proxy`
4. Install the plugin and keep the bundle enabled.
5. Open **Settings → Model proxy**.

If **Model proxy** does not appear under Settings immediately, refresh or reopen the DSH window.

To update, reinstall the plugin from the same address in the Plugins page.

For local development, use **Add plugin** with this repository's local directory path instead. DSH links the directory; Host changes apply at the next profile recomposition (toggling the bundle is a simple trigger), and if the Settings page was already open, refresh the Web UI to load changed client files.

## Use

1. Open **Settings → Model proxy**.
2. Turn on **Use proxy** and enter an `http://` or `https://` proxy URL, for example `http://127.0.0.1:7890`.
3. Optionally enter hosts that should connect directly, for example `internal.example.com,.corp.example.com`.
4. Choose **Save**. The change applies immediately; no restart is needed.

The switch is off by default. Turning it off and saving restores DSH's launch-environment proxy policy, if one was set. Disabling the plugin does the same.

If the proxy needs credentials, put them in the URL: `http://user:password@proxy.example:8080`.

## Coverage

| Traffic | Through the proxy? |
| --- | --- |
| Model calls, including subagents and session titles | Yes |
| Web search and page fetch | Yes |
| HTTP MCP servers | Yes |
| Commands and child processes started by DSH | Yes, through the standard proxy environment variables |
| Usage telemetry | No — connects directly |
| Model-authored worker processes (workflow and PTC runtimes) | No |

Enabling the plugin installs a process-wide policy. It affects every request that uses Node's `fetch()`, not only model calls.

## Limits and security

- Only `http://` and `https://` proxy URLs are supported. SOCKS and PAC are not. If your proxy application offers both, use its HTTP proxy port.
- Loopback addresses (`localhost`, `127.0.0.0/8`, `::1`) always connect directly.
- The bypass list is comma- or newline-separated. Entries match host suffixes and may include a port. `*` bypasses everything; CIDR ranges are not matched.
- Proxy credentials are stored in plain text in the active profile's `cordis.patch.yml` and are also published to child processes through the standard proxy environment variables.
- A child Node process follows those environment variables only on Node 22.21+ or 24+.
- A TLS-intercepting proxy needs its CA in `NODE_EXTRA_CA_CERTS` before DSH starts.

## Development

The plugin is plain ESM; there is no build step.

| File | Purpose |
| --- | --- |
| `index.js` | Host half: volatile config and applying the process-wide proxy policy |
| `client.js` | Browser half: the Settings page and English/Chinese dictionaries |
| `cordis.patch.yml` | Bundle patch |
| `locale/` | Plugin Manager display metadata |
| `icon.svg` | Plugin icon |

The Host half uses DSH's shipped `@deepseek-ai/dsh-http-proxy` policy implementation. The Settings page reads and writes the plugin's volatile config through DSH's `configForms` service, so it needs no custom Host RPC.

---

# 模型代理

一个 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）插件，在 **设置 → 模型代理** 中增加代理配置，让 DSH 的出站 HTTP(S) 流量通过代理，而不必修改启动环境变量。

[English](#model-proxy)

## 功能

- 在 DSH 设置中提供按 profile 生效的代理配置；保存后立即生效，无需重启。
- 让所有使用 Node `fetch()` 和 undici 全局 dispatcher 的请求经过代理：大模型调用（包括子代理和会话标题生成）、网页搜索与抓取、HTTP MCP 服务。
- 支持 `NO_PROXY` 风格的不使用代理列表，并始终跳过本机回环地址。

DSH 在启动时已经会读取标准代理环境变量。本插件在应用内提供可实时修改的配置；关闭插件开关或停用插件时，DSH 会回退到启动时的代理策略。

## 环境要求

- DeepSeek Harness **0.2.2-rc.2**，包含 Web 界面。
- 插件依赖 DSH 自带的 `@deepseek-ai/dsh-http-proxy` 和 `@deepseek-ai/schemastery`，并把对应版本固定为 peer 依赖。其他 DSH 版本可能暂时被插件管理器拒绝，需要先更新 peer 范围并重新验证。
- 无需构建，也无需额外安装依赖；peer 包由 DSH 提供。

## 安装

1. 在 DSH 中打开 **插件**。
2. 点击 **添加插件**。
3. 填写本仓库地址：`https://github.com/vibe-agi/dsh-proxy`
4. 安装并保持插件启用。
5. 打开 **设置 → 模型代理**。

如果安装后“模型代理”没有立即出现在设置中，刷新或重新打开 DSH 窗口。

更新时，在插件页用同一地址重新安装。

本地开发时，可以在 **添加插件** 中填写本仓库的本地目录路径。DSH 会链接这个目录；Host 改动在下一次 profile 重组时生效（切换插件开关即可触发），如果设置页已经打开，刷新 Web 界面以加载新的客户端文件。

## 使用

1. 打开 **设置 → 模型代理**。
2. 打开 **启用代理**，填写 `http://` 或 `https://` 代理地址，例如 `http://127.0.0.1:7890`。
3. 按需填写不使用代理的地址，例如 `internal.example.com,.corp.example.com`。
4. 点击 **保存**。设置立即生效，无需重启。

开关默认关闭。关闭开关并保存后，DSH 会恢复为启动环境变量中配置的代理策略（如果有）。停用插件也会恢复。

代理需要认证时，把凭据写在地址中：`http://user:password@proxy.example:8080`。

## 覆盖范围

| 流量 | 是否经过代理 |
| --- | --- |
| 大模型调用（包括子代理和会话标题生成） | 是 |
| 网页搜索与抓取 | 是 |
| HTTP MCP 服务器 | 是 |
| DSH 启动的命令和子进程 | 是，通过标准代理环境变量 |
| 用量遥测 | 否，直接连接 |
| 模型自行编写的 worker 进程（workflow 和 PTC 运行时） | 否 |

启用插件会安装进程级代理策略，影响所有使用 Node `fetch()` 的请求，而不只是模型调用。

## 限制与安全

- 仅支持 `http://` 和 `https://` 代理地址，不支持 SOCKS 和 PAC。如果代理应用同时提供 HTTP 和 SOCKS 端口，请使用它的 HTTP 代理端口。
- `localhost`、`127.0.0.0/8`、`::1` 等回环地址始终直连。
- 不使用代理的地址用逗号或换行分隔；匹配域名后缀，可带端口；`*` 表示全部直连；不支持 CIDR 网段。
- 代理 URL 中的凭据会以明文保存在当前 profile 的 `cordis.patch.yml` 中，也会通过标准代理环境变量传给子进程。
- 子进程中的 Node 需要 22.21+ 或 24+ 才会遵循这些环境变量。
- 如果代理会拦截 TLS，需要在启动 DSH 前通过 `NODE_EXTRA_CA_CERTS` 提供 CA 证书。

## 开发

插件是纯 ESM，没有构建步骤。

| 文件 | 用途 |
| --- | --- |
| `index.js` | Host 部分：volatile 配置与应用进程级代理策略 |
| `client.js` | 浏览器部分：设置页与中英文字典 |
| `cordis.patch.yml` | Bundle patch |
| `locale/` | 插件管理器显示元数据 |
| `icon.svg` | 插件图标 |

Host 部分使用 DSH 自带的 `@deepseek-ai/dsh-http-proxy` 策略实现；设置页通过 DSH 的 `configForms` 服务读写插件的 volatile 配置，不需要自定义 Host RPC。
