import { useEffect, useState } from 'react'
import { MapPin, Plus, Search, Star } from 'lucide-react'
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
import type { Service, PageProps } from '../types'

const categories = ['全部', '代排队', '文档服务', '代办跑腿', '数码服务', '生活代办', '其他服务']
const emojiOptions = ['🚶', '🖨️', '🎫', '💻', '👕', '📗', '🛎️', '📦']
const colorOptions = ['#e0e7ff', '#fef3c7', '#dcfce7', '#fce7f3', '#cffafe', '#ede9fe']

const emptyForm = {
  title: '',
  category: '代排队',
  description: '',
  price: '',
  unit: '起/次',
  campus: '望江校区',
  emoji: '🛎️',
}

export function Services({ notify, user, globalQuery, refresh, onRequireLogin }: PageProps) {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('全部')
  const [keyword, setKeyword] = useState(globalQuery)
  const [selected, setSelected] = useState<Service | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => setKeyword(globalQuery), [globalQuery])

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .getServices({ q: keyword, category })
      .then((data) => active && setServices(data))
      .catch((err: Error) => notify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [keyword, category, refresh, notify])

  const set = (key: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async () => {
    if (!form.title.trim() || !form.price) {
      notify('请填写服务名称和价格', 'error')
      return
    }
    try {
      await api.createService({
        ...form,
        price: Number(form.price),
        provider: user?.name || '匿名同学',
        color: colorOptions[Math.floor(Math.random() * colorOptions.length)],
      })
      notify('服务已上架，等待同学咨询', 'success')
      setOpen(false)
      setForm(emptyForm)
      await refresh()
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-600">LOCAL SERVICES</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">代办服务</h1>
          <p className="mt-2 text-sm text-slate-500">认证同学提供代排队、代打印、代取号等服务，明码标价</p>
        </div>
        <button
          onClick={() => (user ? setOpen(true) : onRequireLogin())}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white shadow-lg shadow-teal-200 transition-all hover:bg-teal-700 hover:shadow-xl"
        >
          <Plus className="h-4 w-4" /> 上架服务
        </button>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                category === c ? 'bg-teal-600 text-white shadow-sm shadow-teal-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="relative ml-auto">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索服务"
            className="h-9 w-48 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
          />
        </label>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-slate-100" />)}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl hover:shadow-teal-100/40"
            >
              <div className="flex items-start gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-3xl transition-transform group-hover:scale-110"
                  style={{ backgroundColor: service.color }}
                >
                  {service.emoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700">{service.category}</span>
                    <span className="flex items-center gap-0.5 text-xs font-semibold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />{service.rating.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-slate-800">{service.title}</h3>
                </div>
              </div>
              <p className="mt-4 line-clamp-2 flex-1 text-sm leading-6 text-slate-500">{service.description}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{service.campus}</span>
                <span>已服务 {service.orders} 单</span>
              </div>
              <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                <div>
                  <span className="text-2xl font-bold text-teal-600">¥{service.price}</span>
                  <span className="ml-1 text-xs text-slate-400">{service.unit}</span>
                </div>
                <button
                  onClick={() => setSelected(service)}
                  className="h-9 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition-all hover:bg-teal-600 hover:shadow-md"
                >
                  查看详情
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>由 {selected.provider} 提供服务 · {selected.campus}</DialogDescription>
              </DialogHeader>
              <div className="mt-2 flex h-36 items-center justify-center rounded-xl text-7xl" style={{ backgroundColor: selected.color }}>
                {selected.emoji}
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">{selected.description}</p>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-teal-50 px-4 py-3">
                <div>
                  <div className="text-xs text-teal-600">服务价格</div>
                  <div className="text-2xl font-bold text-teal-700">¥{selected.price}<span className="ml-1 text-xs font-normal">{selected.unit}</span></div>
                </div>
                <div className="text-right text-xs text-teal-600">
                  <div className="flex items-center justify-end gap-1"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />评分 {selected.rating.toFixed(1)}</div>
                  <div className="mt-1">累计服务 {selected.orders} 单</div>
                </div>
              </div>
              <DialogFooter className="mt-5">
                <button
                  onClick={() => { notify(`已为你转接 ${selected.provider}，请在校内私信联系`, 'success'); setSelected(null) }}
                  className="h-10 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700"
                >
                  联系服务者
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>上架代办服务</DialogTitle>
            <DialogDescription>分享你的时间和技能，帮助同学的同时赚点零花钱</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">服务名称</span>
              <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="例如：代打印装订" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">服务分类</span>
              <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
                {categories.slice(1).map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">服务价格（元）</span>
              <input type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0" className={inputCls} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">服务说明</span>
              <textarea rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="说明服务内容、范围和注意事项" className={inputCls} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">所在校区</span>
              <select value={form.campus} onChange={(e) => set('campus', e.target.value)} className={inputCls}>
                {['望江校区', '江安校区', '华西校区'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">计价单位</span>
              <input value={form.unit} onChange={(e) => set('unit', e.target.value)} className={inputCls} />
            </label>
            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-xs font-medium text-slate-500">服务图标</span>
              <div className="flex flex-wrap gap-1.5">
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => set('emoji', emoji)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-all ${form.emoji === emoji ? 'border-teal-400 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <button onClick={() => setOpen(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50">取消</button>
            <button onClick={submit} className="h-10 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700">上架服务</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
