import { useEffect, useMemo, useState } from 'react'
import { ArrowUpDown, Box, MapPin, Plus, Search, SlidersHorizontal } from 'lucide-react'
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
import type { Item, PageProps } from '../types'

const categories = ['全部', '数码电子', '书籍教材', '生活用品', '运动户外', '服饰鞋包', '其他']
const emojiOptions = ['📱', '💻', '📚', '📖', '🎧', '🚲', '🧊', '⌨️', '🪑', '👕', '🎮', '📦']
const colorOptions = ['#e0e7ff', '#fef3c7', '#dcfce7', '#fce7f3', '#cffafe', '#ede9fe', '#ffedd5', '#f1f5f9']

const emptyForm = {
  title: '',
  category: '数码电子',
  price: '',
  originalPrice: '',
  condition: '九成新',
  description: '',
  campus: '望江校区',
  location: '',
  emoji: '📱',
}

export function Market({ notify, user, globalQuery, refresh, onRequireLogin }: PageProps) {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('全部')
  const [keyword, setKeyword] = useState(globalQuery)
  const [sort, setSort] = useState('new')
  const [selected, setSelected] = useState<Item | null>(null)
  const [publishOpen, setPublishOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => setKeyword(globalQuery), [globalQuery])

  useEffect(() => {
    let active = true
    setLoading(true)
    api
      .getItems({ q: keyword, category })
      .then((data) => {
        if (!active) return
        const sorted = [...data]
        if (sort === 'priceAsc') sorted.sort((a, b) => a.price - b.price)
        if (sort === 'priceDesc') sorted.sort((a, b) => b.price - a.price)
        setItems(sorted)
      })
      .catch((err: Error) => notify(err.message, 'error'))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [keyword, category, sort, refresh, notify])

  const set = (key: keyof typeof emptyForm, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async () => {
    if (!form.title.trim() || !form.price) {
      notify('请填写商品标题和价格', 'error')
      return
    }
    try {
      await api.createItem({
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || 0,
        sellerName: user?.name || '匿名同学',
        color: colorOptions[Math.floor(Math.random() * colorOptions.length)],
      })
      notify('发布成功！你的闲置已经上架啦', 'success')
      setPublishOpen(false)
      setForm(emptyForm)
      await refresh()
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }

  const stats = useMemo(
    () => ({ count: items.length, avg: items.length ? Math.round(items.reduce((s, i) => s + i.price, 0) / items.length) : 0 }),
    [items],
  )

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">SECOND HAND MARKET</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">二手市场</h1>
          <p className="mt-2 text-sm text-slate-500">同校同学自营闲置好物，当面验货，交易更放心</p>
        </div>
        <button
          onClick={() => (user ? setPublishOpen(true) : onRequireLogin())}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-xl"
        >
          <Plus className="h-4 w-4" /> 发布闲置
        </button>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <SlidersHorizontal className="h-4 w-4" /> 分类
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  category === c
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索闲置好物"
                className="h-9 w-48 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
              />
            </label>
            <label className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-9 appearance-none rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-6 text-sm text-slate-600 outline-none focus:border-indigo-300"
              >
                <option value="new">最新发布</option>
                <option value="priceAsc">价格从低到高</option>
                <option value="priceDesc">价格从高到低</option>
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
        <span>共找到 <b className="text-slate-700">{stats.count}</b> 件好物</span>
        <span>平均价格 ¥{stats.avg}</span>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-20">
          <Box className="h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm text-slate-500">没有找到相关闲置，换个关键词试试？</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setSelected(item)}
              className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
            >
              <div
                className="relative flex h-44 items-center justify-center text-7xl transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: item.color }}
              >
                {item.emoji}
                <span className="absolute left-3 top-3 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-medium text-slate-600 backdrop-blur">
                  {item.condition}
                </span>
                <span className="absolute right-3 top-3 rounded-lg bg-white/85 px-2 py-1 text-[11px] font-medium text-slate-600 backdrop-blur">
                  {item.category}
                </span>
              </div>
              <div className="p-4">
                <div className="line-clamp-1 text-sm font-semibold text-slate-800">{item.title}</div>
                <p className="mt-1.5 line-clamp-1 text-xs text-slate-400">{item.description}</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-xl font-bold text-rose-500">¥{item.price}</span>
                  {item.originalPrice > item.price && (
                    <span className="text-xs text-slate-400 line-through">¥{item.originalPrice}</span>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.campus}</span>
                  <span>{item.sellerName}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail */}
      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-left text-xl">{selected.title}</DialogTitle>
                <DialogDescription className="text-left">商品详情 · 由校内同学发布</DialogDescription>
              </DialogHeader>
              <div
                className="mt-2 flex h-48 items-center justify-center rounded-xl text-8xl"
                style={{ backgroundColor: selected.color }}
              >
                {selected.emoji}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-rose-500">¥{selected.price}</span>
                  {selected.originalPrice > selected.price && (
                    <span className="text-sm text-slate-400 line-through">原价 ¥{selected.originalPrice}</span>
                  )}
                </div>
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600">
                  {selected.condition}
                </span>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">{selected.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-xs">
                <div><span className="text-slate-400">所在校区</span><div className="mt-1 font-medium text-slate-700">{selected.campus}</div></div>
                <div><span className="text-slate-400">交易地点</span><div className="mt-1 font-medium text-slate-700">{selected.location}</div></div>
                <div><span className="text-slate-400">卖家</span><div className="mt-1 font-medium text-slate-700">{selected.sellerName}</div></div>
                <div><span className="text-slate-400">浏览量</span><div className="mt-1 font-medium text-slate-700">{selected.views} 次</div></div>
              </div>
              <DialogFooter className="mt-5">
                <button
                  onClick={() => notify('已收藏，可在个人中心查看', 'success')}
                  className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  收藏
                </button>
                <button
                  onClick={() => {
                    notify(`已复制卖家信息：${selected.sellerName}（${selected.campus}）`, 'success')
                    setSelected(null)
                  }}
                  className="h-10 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  联系卖家
                </button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Publish */}
      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>发布闲置好物</DialogTitle>
            <DialogDescription>填写基本信息，让同学更快找到你的宝贝</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <Field label="商品标题" className="sm:col-span-2">
              <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="例如：九成新 iPad Air" className={inputCls} />
            </Field>
            <Field label="分类">
              <select value={form.category} onChange={(e) => set('category', e.target.value)} className={inputCls}>
                {categories.slice(1).map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="成色">
              <select value={form.condition} onChange={(e) => set('condition', e.target.value)} className={inputCls}>
                {['全新', '九成新', '八成新', '七成新'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="售价（元）">
              <input type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="0" className={inputCls} />
            </Field>
            <Field label="原价（元，选填）">
              <input type="number" min="0" value={form.originalPrice} onChange={(e) => set('originalPrice', e.target.value)} placeholder="0" className={inputCls} />
            </Field>
            <Field label="所在校区">
              <select value={form.campus} onChange={(e) => set('campus', e.target.value)} className={inputCls}>
                {['望江校区', '江安校区', '华西校区'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="交易地点">
              <input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="例如：东区 8 栋楼下" className={inputCls} />
            </Field>
            <Field label="商品描述" className="sm:col-span-2">
              <textarea value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="介绍一下使用情况和转手原因..." rows={3} className={inputCls} />
            </Field>
            <Field label="商品图标" className="sm:col-span-2">
              <div className="flex flex-wrap gap-1.5">
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => set('emoji', emoji)}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-all ${
                      form.emoji === emoji ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100' : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <DialogFooter>
            <button onClick={() => setPublishOpen(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50">取消</button>
            <button onClick={submit} className="h-10 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700">确认发布</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Field({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  )
}
