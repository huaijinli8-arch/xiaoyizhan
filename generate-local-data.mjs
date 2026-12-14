// 从 server/data/db.json 生成前端本地模式种子数据
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '../..')
const db = JSON.parse(fs.readFileSync(path.join(root, 'server/data/db.json'), 'utf8'))

const seed = {
  ok: true,
  ...db,
  stats: {
    items: db.items.length,
    tasks: db.tasks.length,
    services: db.services.length,
    users: db.users.length + 1286,
    completed: 342,
  },
}

const content = `// 自动生成：由 scripts/generate-local-data.mjs 从 server/data/db.json 导出
import type { BootstrapData } from './types'

export const seedData: BootstrapData = ${JSON.stringify(seed, null, 2)}
`

fs.mkdirSync(path.join(import.meta.dirname, '../src'), { recursive: true })
fs.writeFileSync(path.join(import.meta.dirname, '../src/localData.ts'), content, 'utf8')
console.log('localData.ts generated')
