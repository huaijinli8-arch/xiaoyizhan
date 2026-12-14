/**
 * 校易站 Cloudflare Worker
 * - /api/* 由 Worker + D1 处理
 * - 其余请求交给 Workers Static Assets 托管 app/dist
 */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

function fail(status, message) {
  return json({ ok: false, error: message }, status)
}

const uid = (prefix) => prefix + crypto.randomUUID().replace(/-/g, '').slice(0, 12)
const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19)

const rows = async (stmt) => (await stmt.all()).results || []

const itemRow = (r) => ({
  id: r.id, title: r.title, category: r.category, price: r.price,
  originalPrice: r.original_price, condition: r.condition, description: r.description,
  campus: r.campus, location: r.location, sellerName: r.seller_name,
  emoji: r.emoji, color: r.color, status: r.status, views: r.views, createdAt: r.created_at,
})

const taskRow = (r) => ({
  id: r.id, type: r.type, title: r.title, description: r.description,
  location: r.location, deadline: r.deadline, reward: r.reward,
  publisherName: r.publisher_name, status: r.status, acceptorName: r.acceptor_name,
  createdAt: r.created_at,
})

const serviceRow = (r) => ({
  id: r.id, title: r.title, category: r.category, description: r.description,
  price: r.price, unit: r.unit, provider: r.provider, rating: r.rating,
  orders: r.orders, campus: r.campus, emoji: r.emoji, color: r.color,
})

const orderRow = (r) => ({
  id: r.id, taskId: r.task_id, title: r.title, reward: r.reward,
  acceptor: r.acceptor, status: r.status, createdAt: r.created_at,
})

const userRow = (r) => ({
  id: r.id, name: r.name, studentId: r.student_id, phone: r.phone,
  campus: r.campus, avatar: r.avatar, joinedAt: r.joined_at,
})

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request)
    }
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }
    try {
      return await handleApi(request, url, env)
    } catch (err) {
      return fail(500, err?.message || '服务器内部错误')
    }
  },
}

async function handleApi(request, url, env) {
  const db = env.DB
  const path = url.pathname
  const method = request.method
  const q = url.searchParams
  const body = method === 'GET' || method === 'DELETE' ? {} : await request.json().catch(() => ({}))

  /* ------------------------------ bootstrap ----------------------------- */
  if (path === '/api/bootstrap' && method === 'GET') {
    const [itemRows, taskRows, serviceRows, userRows, orderRows] = await Promise.all([
      rows(db.prepare('SELECT * FROM items ORDER BY created_at DESC')),
      rows(db.prepare('SELECT * FROM tasks ORDER BY created_at DESC')),
      rows(db.prepare('SELECT * FROM services')),
      rows(db.prepare('SELECT * FROM users')),
      rows(db.prepare('SELECT * FROM orders ORDER BY created_at DESC')),
    ])
    return json({
      ok: true,
      items: itemRows.map(itemRow),
      tasks: taskRows.map(taskRow),
      services: serviceRows.map(serviceRow),
      users: userRows.map(userRow),
      orders: orderRows.map(orderRow),
      stats: { items: itemRows.length, tasks: taskRows.length, services: serviceRows.length, users: userRows.length },
    })
  }

  /* -------------------------------- items -------------------------------- */
  if (path === '/api/items') {
    if (method === 'GET') {
      let sql = 'SELECT * FROM items WHERE 1=1'
      const binds = []
      if (q.get('q')) {
        sql += ' AND (title LIKE ? OR description LIKE ?)'
        const kw = `%${q.get('q')}%`
        binds.push(kw, kw)
      }
      if (q.get('category') && q.get('category') !== '全部') {
        sql += ' AND category = ?'
        binds.push(q.get('category'))
      }
      sql += ' ORDER BY created_at DESC'
      const result = (await db.prepare(sql).bind(...binds).all()).results || []
      return json(result.map(itemRow))
    }
    if (method === 'POST') {
      if (!body.title || !body.price) return fail(400, '请填写商品标题和价格')
      await db.prepare(`INSERT INTO items
        (id,title,category,price,original_price,condition,description,campus,location,seller_name,emoji,color,status,views,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(
          uid('i'), String(body.title), body.category || '其他', Number(body.price) || 0,
          Number(body.originalPrice) || 0, body.condition || '九成新', body.description || '',
          body.campus || '望江校区', body.location || '校内', body.sellerName || '匿名同学',
          body.emoji || '📦', body.color || '#e0e7ff', '在售', 0, now()
        ).run()
      return json({ ok: true }, 201)
    }
  }

  const itemMatch = path.match(/^\/api\/items\/([^/]+)$/)
  if (itemMatch) {
    const id = itemMatch[1]
    if (method === 'PATCH') {
      await db.prepare('UPDATE items SET status = ? WHERE id = ?').bind(body.status, id).run()
      return json({ ok: true })
    }
    if (method === 'DELETE') {
      await db.prepare('DELETE FROM items WHERE id = ?').bind(id).run()
      return json({ ok: true })
    }
  }

  /* -------------------------------- tasks -------------------------------- */
  if (path === '/api/tasks') {
    if (method === 'GET') {
      let sql = 'SELECT * FROM tasks WHERE 1=1'
      const binds = []
      if (q.get('q')) {
        sql += ' AND (title LIKE ? OR description LIKE ? OR location LIKE ?)'
        const kw = `%${q.get('q')}%`
        binds.push(kw, kw, kw)
      }
      if (q.get('type') && q.get('type') !== '全部') {
        sql += ' AND type = ?'
        binds.push(q.get('type'))
      }
      if (q.get('status')) {
        sql += ' AND status = ?'
        binds.push(q.get('status'))
      }
      sql += ' ORDER BY created_at DESC'
      const result = (await db.prepare(sql).bind(...binds).all()).results || []
      return json(result.map(taskRow))
    }
    if (method === 'POST') {
      if (!body.title || !body.reward) return fail(400, '请填写任务标题和酬劳')
      await db.prepare(`INSERT INTO tasks
        (id,type,title,description,location,deadline,reward,publisher_name,status,acceptor_name,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(
          uid('t'), body.type || '其他', String(body.title), body.description || '',
          body.location || '校内', body.deadline || '今天内', Number(body.reward) || 0,
          body.publisherName || '匿名同学', '待接单', '', now()
        ).run()
      return json({ ok: true }, 201)
    }
  }

  const taskMatch = path.match(/^\/api\/tasks\/([^/]+)$/)
  if (taskMatch && method === 'PATCH') {
    const id = taskMatch[1]
    const task = await db.prepare('SELECT * FROM tasks WHERE id = ?').bind(id).first()
    if (!task) return fail(404, '任务不存在')
    if (body.status === '接单') {
      if (task.status !== '待接单') return fail(409, '该任务已被接单')
      const acceptor = body.acceptorName || '我'
      await db.prepare("UPDATE tasks SET status = '进行中', acceptor_name = ? WHERE id = ?").bind(acceptor, id).run()
      await db.prepare(`INSERT INTO orders (id,task_id,title,reward,acceptor,status,created_at) VALUES (?,?,?,?,?,?,?)`)
        .bind(uid('o'), id, task.title, task.reward, acceptor, '进行中', now()).run()
    } else if (body.status) {
      await db.prepare('UPDATE tasks SET status = ? WHERE id = ?').bind(body.status, id).run()
      await db.prepare('UPDATE orders SET status = ? WHERE task_id = ?').bind(body.status, id).run()
    }
    return json({ ok: true })
  }

  if (taskMatch && method === 'DELETE') {
    await db.prepare('DELETE FROM tasks WHERE id = ?').bind(taskMatch[1]).run()
    await db.prepare('DELETE FROM orders WHERE task_id = ?').bind(taskMatch[1]).run()
    return json({ ok: true })
  }

  /* ------------------------------- services ------------------------------- */
  if (path === '/api/services') {
    if (method === 'GET') {
      let sql = 'SELECT * FROM services WHERE 1=1'
      const binds = []
      if (q.get('q')) {
        sql += ' AND (title LIKE ? OR description LIKE ? OR provider LIKE ?)'
        const kw = `%${q.get('q')}%`
        binds.push(kw, kw, kw)
      }
      if (q.get('category') && q.get('category') !== '全部') {
        sql += ' AND category = ?'
        binds.push(q.get('category'))
      }
      const result = (await db.prepare(sql).bind(...binds).all()).results || []
      return json(result.map(serviceRow))
    }
    if (method === 'POST') {
      if (!body.title) return fail(400, '请填写服务名称')
      await db.prepare(`INSERT INTO services
        (id,title,category,description,price,unit,provider,rating,orders,campus,emoji,color)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(
          uid('s'), String(body.title), body.category || '其他服务', body.description || '',
          Number(body.price) || 0, body.unit || '起/次', body.provider || '匿名同学',
          5, 0, body.campus || '望江校区', body.emoji || '🛎️', body.color || '#e0e7ff'
        ).run()
      return json({ ok: true }, 201)
    }
  }

  /* --------------------------------- auth --------------------------------- */
  if (path === '/api/auth/login' && method === 'POST') {
    const user = await db.prepare('SELECT * FROM users WHERE student_id = ?').bind(String(body.studentId || '').trim()).first()
    if (!user) return fail(404, '未找到该学号，请先注册')
    return json(userRow(user))
  }

  if (path === '/api/auth/register' && method === 'POST') {
    if (!body.name || !body.studentId) return fail(400, '请填写姓名和学号')
    const exists = await db.prepare('SELECT id FROM users WHERE student_id = ?').bind(String(body.studentId)).first()
    if (exists) return fail(409, '该学号已注册')
    const phone = body.phone ? String(body.phone).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : ''
    await db.prepare('INSERT INTO users (id,name,student_id,phone,campus,avatar,joined_at) VALUES (?,?,?,?,?,?,?)')
      .bind(uid('u'), String(body.name).slice(0, 20), String(body.studentId).slice(0, 20), phone,
        body.campus || '望江校区', String(body.name).slice(0, 1), now().slice(0, 10)).run()
    const user = await db.prepare('SELECT * FROM users WHERE student_id = ?').bind(String(body.studentId)).first()
    return json(userRow(user), 201)
  }

  /* -------------------------------- orders -------------------------------- */
  if (path === '/api/orders' && method === 'GET') {
    const result = await rows(db.prepare('SELECT * FROM orders ORDER BY created_at DESC'))
    return json(result.map(orderRow))
  }

  if (path === '/api/health' && method === 'GET') {
    return json({ ok: true, service: 'xiaoyizhan-worker', runtime: 'cloudflare' })
  }

  return fail(404, '接口不存在: ' + path)
}
