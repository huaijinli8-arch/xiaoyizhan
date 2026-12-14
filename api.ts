import type { BootstrapData, Item, Task, Service, User, Order } from './types'
import { seedData } from './localData'

const BASE = '/api'
const LOCAL = import.meta.env.VITE_LOCAL_MODE === 'true'
const STORAGE_KEY = 'xiaoyizhan_local_db_v1'

type LocalDB = BootstrapData & { orders: Order[] }

function readLocal(): LocalDB {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as LocalDB
  } catch {
    // 忽略损坏的本地数据，重新初始化
  }
  const initial = JSON.parse(JSON.stringify(seedData)) as LocalDB
  initial.orders = initial.orders || []
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial))
  return initial
}

function writeLocal(db: LocalDB) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

const uid = (prefix: string) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const now = () => new Date().toISOString()

function localRequest<T>(path: string, init?: RequestInit): T {
  const url = new URL(path, 'http://local')
  const route = url.pathname.replace(/^\//, '')
  const method = init?.method || 'GET'
  const body: Record<string, any> = init?.body ? JSON.parse(String(init.body)) : {}
  const db = readLocal()
  const q = url.searchParams

  const error = (message: string, status = 400): never => {
    throw Object.assign(new Error(message), { status })
  }
  const result = <D>(data: D) => ({ ok: true, data }) as unknown as T
  const match = (pattern: RegExp) => route.match(pattern)?.[1] || ''

  if (route === 'bootstrap') {
    return {
      ok: true,
      items: db.items,
      tasks: db.tasks,
      services: db.services,
      users: db.users,
      orders: db.orders,
      stats: {
        items: db.items.length,
        tasks: db.tasks.length,
        services: db.services.length,
        users: db.users.length + 1286,
        completed: db.orders.filter((o) => o.status === '已完成').length + 342,
      },
    } as T
  }

  if (route === 'items' && method === 'GET') {
    let list = [...db.items]
    const keyword = (q.get('q') || '').trim().toLowerCase()
    const category = q.get('category')
    if (keyword) list = list.filter((x) => (x.title + x.description + x.sellerName).toLowerCase().includes(keyword))
    if (category && category !== '全部') list = list.filter((x) => x.category === category)
    return list as T
  }
  if (route === 'items' && method === 'POST') {
    if (!body.title || !body.price) error('请填写商品标题和价格')
    const item: Item = {
      id: uid('i'), title: String(body.title), category: body.category || '其他',
      price: Number(body.price) || 0, originalPrice: Number(body.originalPrice) || 0,
      condition: body.condition || '九成新', description: body.description || '',
      campus: body.campus || '望江校区', location: body.location || '校内',
      sellerName: body.sellerName || '匿名同学', emoji: body.emoji || '📦',
      color: body.color || '#e0e7ff', status: '在售', views: 0, createdAt: now(),
    }
    db.items.unshift(item)
    writeLocal(db)
    return result(item)
  }
  if (match(/^items\/([^/]+)$/) && method === 'PATCH') {
    const id = match(/^items\/([^/]+)$/)
    const item = db.items.find((x) => x.id === id)
    if (!item) error('商品不存在', 404)
    if (body.status) item!.status = body.status
    writeLocal(db)
    return result(item)
  }
  if (match(/^items\/([^/]+)$/) && method === 'DELETE') {
    const id = match(/^items\/([^/]+)$/)
    db.items = db.items.filter((x) => x.id !== id)
    writeLocal(db)
    return { ok: true, message: '已删除' } as T
  }

  if (route === 'tasks' && method === 'GET') {
    let list = [...db.tasks]
    const keyword = (q.get('q') || '').trim().toLowerCase()
    const type = q.get('type')
    const status = q.get('status')
    if (keyword) list = list.filter((x) => (x.title + x.description + x.location).toLowerCase().includes(keyword))
    if (type && type !== '全部') list = list.filter((x) => x.type === type)
    if (status) list = list.filter((x) => x.status === status)
    return list as T
  }
  if (route === 'tasks' && method === 'POST') {
    if (!body.title || !body.reward) error('请填写任务标题和酬劳')
    const task: Task = {
      id: uid('t'), type: body.type || '其他', title: String(body.title),
      description: body.description || '', location: body.location || '校内',
      deadline: body.deadline || '今天内', reward: Number(body.reward) || 0,
      publisherName: body.publisherName || '匿名同学', status: '待接单',
      acceptorName: '', createdAt: now(),
    }
    db.tasks.unshift(task)
    writeLocal(db)
    return result(task)
  }
  if (match(/^tasks\/([^/]+)$/) && method === 'PATCH') {
    const id = match(/^tasks\/([^/]+)$/)
    const task = db.tasks.find((x) => x.id === id)
    if (!task) error('任务不存在', 404)
    if (body.status === '接单') {
      if (task!.status !== '待接单') error('该任务已被接单', 409)
      task!.status = '进行中'
      task!.acceptorName = body.acceptorName || '我'
      db.orders.unshift({
        id: uid('o'), taskId: task!.id, title: task!.title, reward: task!.reward,
        acceptor: task!.acceptorName, status: '进行中', createdAt: now(),
      })
    } else if (body.status) {
      task!.status = body.status
      const order = db.orders.find((o) => o.taskId === task!.id)
      if (order) order.status = body.status
    }
    writeLocal(db)
    return result(task)
  }
  if (match(/^tasks\/([^/]+)$/) && method === 'DELETE') {
    const id = match(/^tasks\/([^/]+)$/)
    db.tasks = db.tasks.filter((x) => x.id !== id)
    db.orders = db.orders.filter((o) => o.taskId !== id)
    writeLocal(db)
    return { ok: true, message: '已删除' } as T
  }

  if (route === 'services' && method === 'GET') {
    let list = [...db.services]
    const keyword = (q.get('q') || '').trim().toLowerCase()
    const category = q.get('category')
    if (keyword) list = list.filter((x) => (x.title + x.description + x.provider).toLowerCase().includes(keyword))
    if (category && category !== '全部') list = list.filter((x) => x.category === category)
    return list as T
  }
  if (route === 'services' && method === 'POST') {
    if (!body.title) error('请填写服务名称')
    const service: Service = {
      id: uid('s'), title: String(body.title), category: body.category || '其他服务',
      description: body.description || '', price: Number(body.price) || 0,
      unit: body.unit || '起/次', provider: body.provider || '匿名同学',
      rating: 5, orders: 0, campus: body.campus || '望江校区',
      emoji: body.emoji || '🛎️', color: body.color || '#e0e7ff',
    }
    db.services.unshift(service)
    writeLocal(db)
    return result(service)
  }

  if (route === 'auth/login' && method === 'POST') {
    const user = db.users.find((u) => u.studentId === String(body.studentId || '').trim())
    if (!user) error('未找到该学号，请先注册', 404)
    return result(user)
  }
  if (route === 'auth/register' && method === 'POST') {
    if (!body.name || !body.studentId) error('请填写姓名和学号')
    if (db.users.some((u) => u.studentId === String(body.studentId))) error('该学号已注册', 409)
    const user: User = {
      id: uid('u'), name: String(body.name).slice(0, 20),
      studentId: String(body.studentId).slice(0, 20),
      phone: body.phone ? String(body.phone).replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '',
      campus: body.campus || '望江校区', avatar: String(body.name).slice(0, 1),
      joinedAt: now().slice(0, 10),
    }
    db.users.push(user)
    writeLocal(db)
    return result(user)
  }

  if (route === 'orders' && method === 'GET') return db.orders as T
  if (route === 'health') return { ok: true, service: 'local-mode' } as T

  error('接口不存在: ' + path, 404)
  throw new Error('unreachable')
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (LOCAL) return localRequest<T>(path, init)

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  })
  let json: { ok?: boolean; error?: string; data?: T } & T
  try {
    json = await response.json()
  } catch {
    throw new Error('服务暂时不可用，请稍后重试')
  }
  if (!response.ok || json.ok === false) {
    throw new Error(json.error || `请求失败 (${response.status})`)
  }
  return (json.data ?? json) as T
}

const post = <T>(path: string, body: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(body) })

export const api = {
  bootstrap: () => request<BootstrapData>('/bootstrap'),

  getItems: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString()
    return request<Item[]>(`/items${query ? `?${query}` : ''}`)
  },
  createItem: (body: Partial<Item>) => post<Item>('/items', body),
  updateItem: (id: string, status: string) =>
    request<Item>(`/items/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteItem: (id: string) =>
    request<{ message: string }>(`/items/${id}`, { method: 'DELETE' }),

  getTasks: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString()
    return request<Task[]>(`/tasks${query ? `?${query}` : ''}`)
  },
  createTask: (body: Partial<Task>) => post<Task>('/tasks', body),
  acceptTask: (id: string, acceptorName: string) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: '接单', acceptorName }),
    }),
  finishTask: (id: string, status: string) =>
    request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteTask: (id: string) =>
    request<{ message: string }>(`/tasks/${id}`, { method: 'DELETE' }),

  getServices: (params: Record<string, string> = {}) => {
    const query = new URLSearchParams(params).toString()
    return request<Service[]>(`/services${query ? `?${query}` : ''}`)
  },
  createService: (body: Partial<Service>) => post<Service>('/services', body),

  getOrders: () => request<Order[]>('/orders'),
  login: (studentId: string) => post<User>('/auth/login', { studentId }),
  register: (body: Partial<User>) => post<User>('/auth/register', body),
}
