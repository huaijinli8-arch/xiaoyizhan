import { useEffect, useState } from 'react'
import { CheckCircle2, Clock3, HandCoins, MapPin, Plus, Search, UserRound } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { api } from '../api'
import { inputCls } from './formStyles'
import type { PageProps, Task } from '../types'

const types = ['全部', '取快递', '代买饭', '送文件', '取外卖', '其他']
const emptyForm = {
  type: '取快递',
  title: '',
  description: '',
  location: '',
  deadline: '',
  reward: '',
}

export function Errands({ notify, user, globalQuery, refresh, onRequireLogin }: PageProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [type, setType] = useState('全部')
  const [status, setStatus] = useState('全部')
  const [keyword, setKeyword] = useState(globalQuery)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => setKeyword(globalQuery), [globalQuery])

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .getTasks({ q: keyword, type, status: status === '全部' ? '' : status })
      .then((data) => active && setTasks(data))
      .catch((err: Error) => notify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [keyword, type, status, refresh, notify])

  const set = (key: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async () => {
    if (!form.title.trim() || !form.reward) {
      notify('请填写任务标题和酬劳', 'error')
      return
    }
    try {
      await api.createTask({
        ...form,
        reward: Number(form.reward),
        deadline: form.deadline || '今天内',
        publisherName: user?.name || '匿名同学',
      })
      notify('需求发布成功，等待顺路同学接单', 'success')
      setOpen(false)
      setForm(emptyForm)
      await refresh()
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }

  const accept = async (task: Task) => {
    if (!user) return onRequireLogin()
    try {
      await api.acceptTask(task.id, user.name)
      notify(`接单成功！酬劳 ¥${task.reward}，记得按时完成哦`, 'success')
      await refresh()
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }

  const finish = async (task: Task) => {
    try {
      await api.finishTask(task.id, '已完成')
      notify('已标记为完成，感谢你的帮忙！', 'success')
      await refresh()
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-500">ERRAND TASKS</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">跑腿需求</h1>
          <p className="mt-2 text-sm text-slate-500">发个需求，顺路的同学顺手帮忙；接一单，赚点零花钱</p>
        </div>
        <button
          onClick={() => (user ? setOpen(true) : onRequireLogin())}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-lg shadow-amber-200 transition-all hover:bg-amber-600 hover:shadow-xl"
        >
          <Plus className="h-4 w-4" /> 发布需求
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                type === t ? 'bg-amber-500 text-white shadow-sm shadow-amber-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {['全部', '待接单', '进行中', '已完成'].map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s === '全部' ? '全部' : s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                status === s ? 'border border-amber-300 bg-amber-50 text-amber-700' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {s}
            </button>
          ))}
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索需求"
              className="h-9 w-40 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-500/10"
            />
          </label>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20">
          <HandshakeIcon />
          <p className="mt-3 text-sm text-slate-500">暂时没有符合条件的跑腿需求</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {tasks.map((task) => (
            <div key={task.id} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-amber-200 hover:shadow-lg hover:shadow-amber-100/40">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-700">{task.type}</span>
                  <span className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                    task.status === '待接单' ? 'bg-emerald-50 text-emerald-600' : task.status === '已完成' ? 'bg-slate-100 text-slate-500' : 'bg-blue-50 text-blue-600'
                  }`}>{task.status}</span>
                </div>
                <span className="text-xl font-bold text-rose-500">¥{task.reward}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-800">{task.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-500">{task.description}</p>
              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <div className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-slate-400" />{task.location}</div>
                <div className="flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 text-slate-400" />{task.deadline}</div>
                <div className="flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5 text-slate-400" />发布者：{task.publisherName}{task.acceptorName && ` · 接单：${task.acceptorName}`}</div>
              </div>
              <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
                {task.status === '待接单' ? (
                  <button
                    onClick={() => accept(task)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-amber-500 px-4 text-sm font-semibold text-white transition-all hover:bg-amber-600 hover:shadow-md hover:shadow-amber-200"
                  >
                    <HandCoins className="h-4 w-4" /> 立即接单
                  </button>
                ) : task.status === '进行中' && task.acceptorName === user?.name ? (
                  <button
                    onClick={() => finish(task)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-white hover:bg-emerald-600"
                  >
                    <CheckCircle2 className="h-4 w-4" /> 标记完成
                  </button>
                ) : (
                  <span className="text-xs text-slate-400">{task.status === '已完成' ? '任务已完成' : '已被同学接单'}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>发布跑腿需求</DialogTitle>
            <DialogDescription>说清楚地点和酬劳，同学更容易接单</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">任务类型</span>
              <select value={form.type} onChange={(e) => set('type', e.target.value)} className={inputCls}>
                {types.slice(1).map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">酬劳（元）</span>
              <input type="number" min="0" value={form.reward} onChange={(e) => set('reward', e.target.value)} placeholder="例如：10" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">任务标题</span>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="例如：帮取 3 个快递" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">详细说明</span>
              <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="包裹大小、注意事项等" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">取送地点</span>
              <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="例如：望江校区 · 菜鸟驿站 → 东区 8 栋" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">截止时间</span>
              <input value={form.deadline} onChange={(e) => set('deadline', e.target.value)} placeholder="例如：今天 18:00 前" className={inputCls} />
            </label>
          </div>
          <DialogFooter>
            <button onClick={() => setOpen(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50">取消</button>
            <button onClick={submit} className="h-10 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white hover:bg-amber-600">发布需求</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function HandshakeIcon() {
  return <span className="text-5xl">🤝</span>
}
