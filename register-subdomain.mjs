// 用 Wrangler 已授权的 OAuth token 注册 workers.dev 子域名（不打印 token）
import fs from 'node:fs'
import path from 'node:path'

const configPath = path.join(process.env.APPDATA || '', 'xdg.config/.wrangler/config/default.toml')
const config = fs.readFileSync(configPath, 'utf8')
const token = config.match(/oauth_token\s*=\s*"([^"]+)"/)?.[1]
if (!token) throw new Error('未找到 Wrangler OAuth token，请先运行 wrangler login')

const accountId = '0cec1ab1a78b86a8d5867c3eb1f180ee'
const candidates = ['xiaoyizhan', 'xiaoyizhan-site', 'xiaoyizhan-campus']

for (const subdomain of candidates) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/subdomain`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ subdomain }),
  })
  const result = await response.json().catch(() => ({}))
  const message = result.errors?.[0]?.message || ''
  console.log(`${subdomain}: HTTP ${response.status} success=${result.success} ${message}`)
  if (result.success) {
    console.log('已注册子域名:', result.result?.subdomain || subdomain)
    process.exit(0)
  }
}
process.exit(1)
