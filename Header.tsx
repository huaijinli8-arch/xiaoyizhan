import { Search, UserRound, Menu, X } from 'lucide-react'
import type { Page, User } from '../types'

interface HeaderProps {
  page: Page
  onNavigate: (page: Page) => void
  query: string
  onQueryChange: (value: string) => void
  user: User | null
  onAuth: () => void
  onLogout: () => void
}

const navItems: { key: Page; label: string }[] = [
  { key: 'home', label: '首页' },
  { key: 'market', label: '二手市场' },
  { key: 'errands', label: '跑腿需求' },
  { key: 'services', label: '代办服务' },
  { key: 'profile', label: '个人中心' },
]

export function Header({
  page,
  onNavigate,
  query,
  onQueryChange,
  user,
  onAuth,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-5 lg:px-8">
        <button
          onClick={() => onNavigate('home')}
          className="group flex shrink-0 items-center gap-2.5"
          aria-label="返回首页"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-lg font-bold text-white shadow-md shadow-indigo-200 transition-transform group-hover:-rotate-6">
            校
          </span>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            校易<span className="text-indigo-600">站</span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                page === item.key
                  ? 'text-indigo-600'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
              {page === item.key && (
                <span className="absolute inset-x-3 -bottom-[9px] h-0.5 rounded-full bg-indigo-600" />
              )}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <label className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="搜索商品、跑腿、服务"
              className="h-9 w-52 rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-700 outline-none transition-all placeholder:text-slate-400 focus:w-64 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
            />
          </label>

          {user ? (
            <div className="group relative">
              <button
                onClick={() => onNavigate('profile')}
                className="flex items-center gap-2 rounded-xl border border-slate-200 py-1 pl-1 pr-2.5 transition-colors hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-teal-400 text-xs font-semibold text-white">
                  {user.avatar}
                </span>
                <span className="hidden text-sm font-medium text-slate-700 lg:inline">{user.name}</span>
              </button>
              <div className="invisible absolute right-0 top-full z-50 w-40 translate-y-1 rounded-xl border border-slate-200 bg-white p-1.5 opacity-0 shadow-xl shadow-slate-200/60 transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                <button
                  onClick={() => onNavigate('profile')}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"
                >
                  个人中心
                </button>
                <button
                  onClick={onLogout}
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-rose-500 hover:bg-rose-50"
                >
                  退出登录
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={onAuth}
              className="flex h-9 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white transition-all hover:bg-indigo-600 hover:shadow-md hover:shadow-indigo-200"
            >
              <UserRound className="h-4 w-4" />
              登录 / 注册
            </button>
          )}

          <button
            onClick={() => onNavigate('profile')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 md:hidden"
            aria-label="个人中心"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>
      {query && (
        <div className="border-t border-slate-100 bg-indigo-50/40 px-5 py-2 text-center text-xs text-indigo-600 sm:hidden">
          <Search className="mr-1 inline h-3 w-3" />
          搜索：{query}
          <button onClick={() => onQueryChange('')} className="ml-2 inline-flex align-middle">
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </header>
  )
}
