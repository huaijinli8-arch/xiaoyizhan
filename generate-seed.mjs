// 从 server/data/db.json 生成 D1 种子数据 SQL
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const db = JSON.parse(fs.readFileSync(path.join(root, 'server/data/db.json'), 'utf8'))
const esc = (v) => `'${String(v ?? '').replace(/'/g, "''")}'`
const lines = ['-- 校易站初始数据：由 generate-seed.mjs 自动生成', 'PRAGMA foreign_keys = OFF;']

const insert = (table, cols, values) => {
  lines.push(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${values.map(esc).join(',')});`)
}

lines.push('DELETE FROM orders;', 'DELETE FROM tasks;', 'DELETE FROM items;', 'DELETE FROM services;', 'DELETE FROM users;')

for (const u of db.users) {
  insert('users', ['id', 'name', 'student_id', 'phone', 'campus', 'avatar', 'joined_at'],
    [u.id, u.name, u.studentId, u.phone, u.campus, u.avatar, u.joinedAt])
}
for (const i of db.items) {
  insert('items', ['id', 'title', 'category', 'price', 'original_price', 'condition', 'description', 'campus', 'location', 'seller_name', 'emoji', 'color', 'status', 'views', 'created_at'],
    [i.id, i.title, i.category, i.price, i.originalPrice, i.condition, i.description, i.campus, i.location, i.sellerName, i.emoji, i.color, i.status, i.views, i.createdAt])
}
for (const t of db.tasks) {
  insert('tasks', ['id', 'type', 'title', 'description', 'location', 'deadline', 'reward', 'publisher_name', 'status', 'acceptor_name', 'created_at'],
    [t.id, t.type, t.title, t.description, t.location, t.deadline, t.reward, t.publisherName, t.status, t.acceptorName, t.createdAt])
}
for (const s of db.services) {
  insert('services', ['id', 'title', 'category', 'description', 'price', 'unit', 'provider', 'rating', 'orders', 'campus', 'emoji', 'color'],
    [s.id, s.title, s.category, s.description, s.price, s.unit, s.provider, s.rating, s.orders, s.campus, s.emoji, s.color])
}

fs.writeFileSync(path.join(import.meta.dirname, 'seed.sql'), lines.join('\n') + '\n', 'utf8')
console.log(`seed.sql generated: ${db.users.length} users, ${db.items.length} items, ${db.tasks.length} tasks, ${db.services.length} services`)
