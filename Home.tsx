import { ArrowRight, BookOpen, CheckCircle2, Clock3, MapPin, PackageOpen, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import type { BootstrapData, Page } from '../types'

interface HomeProps {
  data: BootstrapData | null
  onNavigate: (page: Page) => void
}

const features = [
  {
    title: '二手市场',
    desc: '教材、数码、生活好物，校内当面交易，看得见摸得着。',
    icon: PackageOpen,
    page: 'market' as Page,
    color: 'from-indigo-500 to-violet-500',
    stat: '让闲置流转',
  },
  {
    title: '跑腿需求',
    desc: '取快递、代买饭、送文件，发个需求，顺路的同学就能接。',
    icon: Zap,
    page: 'errands' as Page,
    color: 'from-amber-500 to-orange-500',
    stat: '几分钟搞定',
  },
  {
    title: '代办服务',
    desc: '代排队、代打印、代取号，认证同学提供服务，明码标价。',
    icon: ShieldCheck,
    page: 'services' as Page,
    color: 'from-teal-500 to-emerald-500',
    stat: '靠谱又省心',
  },
]

const steps = [
  { n: '01', title: '发布需求', desc: '写下你要出的闲置或需要帮忙的事，30 秒搞定。' },
  { n: '02', title: '同学接单', desc: '校内实名认证，路线顺路、时间合适就能接。' },
  { n: '03', title: '当面完成', desc: '校内线下交接，一手交钱一手交货，安全放心。' },
]

export function Home({ data, onNavigate }: HomeProps) {
  const items = (data?.items || []).slice(0, 4)
  const tasks = (data?.tasks || []).filter((t) => t.status === '待接单').slice(0, 3)
  const stats = data?.stats

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-indigo-700 via-indigo-600 to-teal-600 px-5 pb-28 pt-16 text-white lg:px-8 lg:pt-20">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 top-10 h-2 w-2 rounded-full bg-yellow-300 shadow-[0_0_20px_6px_rgba(253,224,71,0.4)]" />
        <div className="relative mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
            专为校园打造的本地生活服务平台
          </div>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight lg:text-6xl">
            校园里的闲置与帮忙，
            <br />
            <span className="bg-gradient-to-r from-yellow-200 to-white bg-clip-text text-transparent">
              都能找到对的人
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-indigo-100 lg:text-lg">
            二手交易、跑腿代办、服务求助——同一所校园，同一个平台。
            <br className="hidden sm:block" />
            实名认证、当面交付，让每一次互助都简单又安心。
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('market')}
              className="group inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-indigo-700 shadow-lg shadow-indigo-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl"
            >
              逛逛二手市场
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => onNavigate('errands')}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur transition-all hover:bg-white/20"
            >
              发布跑腿需求
            </button>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs text-indigo-100/90">
            {['校内实名认证', '当面交易更安心', '学业互助零距离'].map((text) => (
              <span key={text} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-teal-200" />
                {text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="relative z-10 mx-auto -mt-20 max-w-7xl px-5 lg:px-8">
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xl shadow-slate-300/40 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-100 lg:p-0">
          {[
            { value: stats?.items ?? 0, label: '在售闲置好物', suffix: '件' },
            { value: stats?.tasks ?? 0, label: '进行中跑腿', suffix: '单' },
            { value: stats?.services ?? 0, label: '认证代办服务', suffix: '项' },
            { value: stats?.users ?? 0, label: '校内同学', suffix: '人' },
          ].map((s) => (
            <div key={s.label} className="px-4 py-3 text-center lg:py-6">
              <div className="text-2xl font-bold text-slate-900 lg:text-3xl">
                {s.value.toLocaleString()}
                <span className="ml-0.5 text-sm font-medium text-slate-400">{s.suffix}</span>
              </div>
              <div className="mt-1 text-xs text-slate-500 lg:text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="mb-9 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">WHAT WE DO</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900 lg:text-3xl">三大板块，覆盖校园日常</h2>
          <p className="mt-3 text-sm text-slate-500">一个平台，解决你的闲置、跑腿和代办需求</p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon
            return (
              <button
                key={f.title}
                onClick={() => onNavigate(f.page)}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/60"
              >
                <div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${f.color} text-white shadow-md`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 min-h-[44px] text-sm leading-6 text-slate-500">{f.desc}</p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-medium text-indigo-600">{f.stat}</span>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-indigo-600" />
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Featured items */}
      <section className="bg-slate-50/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">SECOND HAND</p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 lg:text-3xl">今日精选闲置</h2>
              <p className="mt-2 text-sm text-slate-500">同校同学自营，价格实在，支持当面验货</p>
            </div>
            <button
              onClick={() => onNavigate('market')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              查看全部 <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate('market')}
                className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className="flex h-36 items-center justify-center text-6xl transition-transform duration-300 group-hover:scale-110"
                  style={{ backgroundColor: item.color }}
                >
                  {item.emoji}
                </div>
                <div className="p-4">
                  <div className="truncate text-sm font-semibold text-slate-800">{item.title}</div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-rose-500">¥{item.price}</span>
                    {item.originalPrice > item.price && (
                      <span className="text-xs text-slate-400 line-through">¥{item.originalPrice}</span>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.campus}</span>
                    <span>{item.condition}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tasks */}
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">ERRANDS</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 lg:text-3xl">顺手帮个忙，赚点零花钱</h2>
            <p className="mt-4 text-sm leading-7 text-slate-500">
              取快递、带饭菜、送文件……这些小事占据了不少时间。在校易站发布需求，让顺路的同学顺手搞定；你也可以接单，校内有偿互助。
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {[
                { icon: Clock3, label: '平均接单', value: '8 分钟' },
                { icon: BookOpen, label: '服务覆盖', value: '3 个校区' },
              ].map((s) => {
                const Icon = s.icon
                return (
                  <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-4">
                    <Icon className="h-5 w-5 text-indigo-500" />
                    <div className="mt-2 text-lg font-bold text-slate-900">{s.value}</div>
                    <div className="text-xs text-slate-400">{s.label}</div>
                  </div>
                )
              })}
            </div>
            <button
              onClick={() => onNavigate('errands')}
              className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-xl"
            >
              去看看跑腿需求 <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-colors hover:border-indigo-200"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-lg">📮</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">{task.type}</span>
                    <span className="truncate text-sm font-semibold text-slate-800">{task.title}</span>
                  </div>
                  <div className="mt-1.5 truncate text-xs text-slate-400">{task.location} · {task.deadline}</div>
                </div>
                <span className="shrink-0 text-base font-bold text-rose-500">¥{task.reward}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-gradient-to-br from-slate-900 to-indigo-950 py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-300">HOW IT WORKS</p>
            <h2 className="mt-2 text-2xl font-bold lg:text-3xl">三步搞定，简单不折腾</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n} className="relative rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <span className="text-3xl font-bold text-white/15">{step.n}</span>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
