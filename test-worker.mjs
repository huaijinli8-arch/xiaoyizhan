// 本地冒烟测试：用 node:sqlite 模拟 D1，验证 Worker 的 SQL 与路由
import fs from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import worker from './worker.js'

const sqlite = new DatabaseSync(':memory:')
sqlite.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
sqlite.exec(fs.readFileSync(new URL('./seed.sql', import.meta.url), 'utf8'))

function makeD1() {
  return {
    prepare(sql) {
      const stmt = sqlite.prepare(sql)
      let args = []
      return {
        bind(...values) {
          args = values
          return this
        },
        all() {
          return { results: stmt.all(...args) }
        },
        run() {
          stmt.run(...args)
          return { success: true }
        },
        first() {
          return stmt.get(...args) || null
        },
      }
    },
  }
}

const env = {
  DB: makeD1(),
  ASSETS: { fetch: () => new Response('static-ok') },
}

async function call(path, options) {
  const request = new Request('http://localhost' + path, options)
  const response = await worker.fetch(request, env, {})
  const text = await response.text()
  let body
  try { body = JSON.parse(text) } catch { body = text }
  return { status: response.status, body }
}

const post = (path, data) => call(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})
const patch = (path, data) => call(path, {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

const checks = []
const check = (name, condition, detail) => {
  checks.push({ name, ok: !!condition, detail })
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ${detail}` : ''}`)
}

const boot = await call('/api/bootstrap')
check('bootstrap 返回完整数据', boot.body.ok === true && boot.body.items.length === 8 && boot.body.services.length === 6,
  `items=${boot.body.items?.length} services=${boot.body.services?.length}`)
check('bootstrap 字段映射正确', boot.body.items?.[0]?.originalPrice === 4799 && boot.body.items?.[0]?.sellerName === '林小满')

const filtered = await call('/api/items?category=' + encodeURIComponent('数码电子'))
check('商品分类筛选', filtered.body.length === 3, `count=${filtered.body.length}`)

const login = await post('/api/auth/login', { studentId: '2023110201' })
check('登录接口', login.body.name === '林小满' && login.body.studentId === '2023110201')

const created = await post('/api/items', { title: '测试商品', price: 12, sellerName: '测试' })
check('发布商品', created.status === 201)

const afterCreate = await call('/api/items')
check('发布后数据增加', afterCreate.body.length === 9, `count=${afterCreate.body.length}`)

const accepted = await patch('/api/tasks/t1', { status: '接单', acceptorName: '测试员' })
check('接单接口', accepted.status === 200)

const orders = await call('/api/orders')
check('接单生成订单', orders.body.some((o) => o.taskId === 't1' && o.acceptor === '测试员'))

const conflict = await patch('/api/tasks/t1', { status: '接单', acceptorName: '另一个人' })
check('重复接单被拦截', conflict.status === 409)

const asset = await call('/')
check('静态资源回退', asset.body === 'static-ok')

const failed = checks.filter((c) => !c.ok)
console.log(`\n${checks.length - failed.length}/${checks.length} 项通过`)
if (failed.length) process.exit(1)
