import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle2, LogOut, MapPin, PackageOpen, UserRound, Wallet } from 'lucide-react'
import { api } from '../api'
import type { Item, Order, Task, User, Notify } from '../types'

interface ProfileProps {
  user: User | null
  notify: Notify
  refresh: () => Promise<void>
  onAuth: () => void
  onLogout: () => void
  onNavigate: (page: 'market' | 'errands' | 'services') => void
}

type Tab = 'items' | 'tasks' | 'orders'

export function Profile({ user, notify, refresh, onAuth, onLogout, onNavigate }: ProfileProps) {
  const [tab, setTab] = useState<Tab>('items')
  const [myItems, setMyItems] = useState<Item[]>([])
  const [myTasks, setMyTasks] = useState<Task[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    if (!user) return
    Promise.all([api.getItems(), api.getTasks(), api.getOrders()])
      .then(([items, tasks, allOrders]) => {
        setMyItems(items.filter((i) => i.sellerName === user.name))
        setMyTasks(tasks.filter((t) => t.acceptorName === user.name || t.publisherName === user.name))
        setOrders(allOrders.filter((o) => o.acceptor === user.name))
      })
      .catch((err: Error) => notify(err.message, 'error'))
  }, [user, refresh, notify])

  if (!user) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl">👤</div>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">登录后查看个人中心</h1>
        <p className="mt-2 text-sm text-slate-500">登录即可管理你的发布、接单记录和订单信息</p>
        <button
          onClick={onAuth}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700"
        >
          <UserRound className="h-4 w-4" /> 立即登录 / 注册
        </button>
      </div>
    )
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'items', label: '我的发布', count: myItems.length },
    { key: 'tasks', label: '我的任务', count: myTasks.length },
    { key: 'orders', label: '我的订单', count: orders.length },
  ]

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Profile card */}
        <div className="space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <div className="h-24 bg-gradient-to-br from-indigo-600 to-teal-500" />
            <div className="relative px-5 pb-6">
              <div className="-mt-10 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-indigo-500 to-teal-400 text-2xl font-bold text-white shadow-lg">
                {user.avatar}
              </div>
              <h2 className="mt-3 text-xl font-bold text-slate-900">{user.name}</h2>
              <p className="mt-1 text-xs text-slate-400">学号 {user.studentId}</p>
              <div className="mt-4 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-indigo-400" />{user.campus}</div>
                <div className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-indigo-400" />加入于 {user.joinedAt}</div>
                <div className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />已通过校内身份认证</div>
              </div>
              <button
                onClick={onLogout}
                className="mt-5 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500"
              >
                <LogOut className="h-4 w-4" /> 退出登录
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: PackageOpen, value: myItems.length, label: '发布' },
              { icon: CheckCircle2, value: myTasks.filter((t) => t.status === '已完成').length, label: '完成' },
              { icon: Wallet, value: orders.reduce((s, o) => s + o.reward, 0), label: '收入' },
            ].map((s) => {
              const Icon = s.icon
              return (
                <div key={s.label} className="rounded-xl border border-slate-200/80 bg-white p-3 text-center">
                  <Icon className="mx-auto h-4 w-4 text-indigo-500" />
                  <div className="mt-1.5 text-lg font-bold text-slate-900">{s.value}</div>
                  <div className="text-[11px] text-slate-400">{s.label}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:p-6">
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                  tab === t.key ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-50'
                }`}
              >
                {t.label} <span className="ml-1 text-xs opacity-60">{t.count}</span>
              </button>
            ))}
          </div>

          <div className="mt-5 min-h-[260px]">
            {tab === 'items' && (
              myItems.length ? (
                <div className="space-y-3">
                  {myItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 rounded-xl border border-slate-100 p-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg text-2xl" style={{ backgroundColor: item.color }}>{item.emoji}</div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-800">{item.title}</div>
                        <div className="mt-1 text-xs text-slate-400">{item.category} · {item.condition} · {item.views} 次浏览</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-rose-500">¥{item.price}</div>
                        <button
                          onClick={async () => {
                            try {
                              await api.updateItem(item.id, item.status === '在售' ? '已售' : '在售')
                              notify('状态已更新', 'success')
                              await refresh()
                            } catch (err) {
                              notify((err as Error).message, 'error')
                            }
                          }}
                          className="mt-1 text-xs text-indigo-600 hover:underline"
                        >
                          {item.status === '在售' ? '标记已售' : '重新上架'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="还没有发布闲置" action="去二手市场" onClick={() => onNavigate('market')} />
              )
            )}

            {tab === 'tasks' && (
              myTasks.length ? (
                <div className="space-y-3">
                  {myTasks.map((task) => (
                    <div key={task.id} className="rounded-xl border border-slate-100 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">{task.type}</span>
                            <span className="truncate text-sm font-semibold text-slate-800">{task.title}</span>
                          </div>
                          <div className="mt-1.5 text-xs text-slate-400">{task.location} · {task.deadline}</div>
                          <div className="mt-1 text-xs text-slate-400">
                            {task.publisherName === user.name ? '我发布的' : `我接的 · 发布者 ${task.publisherName}`} · {task.status}
                          </div>
                        </div>
                        <span className="shrink-0 font-bold text-rose-500">¥{task.reward}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="还没有相关任务" action="去看看跑腿" onClick={() => onNavigate('errands')} />
              )
            )}

            {tab === 'orders' && (
              orders.length ? (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                      <div>
                        <div className="text-sm font-semibold text-slate-800">{order.title}</div>
                        <div className="mt-1 text-xs text-slate-400">订单号 {order.id} · {order.status}</div>
                      </div>
                      <span className="font-bold text-emerald-600">+¥{order.reward}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty text="还没有接单记录" action="去找跑腿单" onClick={() => onNavigate('errands')} />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Empty({ text, action, onClick }: { text: string; action: string; onClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <span className="text-4xl">📭</span>
      <p className="mt-3 text-sm text-slate-500">{text}</p>
      <button onClick={onClick} className="mt-3 text-sm font-medium text-indigo-600 hover:underline">{action} →</button>
    </div>
  )
}
