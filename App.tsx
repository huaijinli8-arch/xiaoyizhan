import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, Github, Mail, X } from 'lucide-react'
import { api } from './api'
import { Header } from './sections/Header'
import { Home } from './sections/Home'
import { Market } from './sections/Market'
import { Errands } from './sections/Errands'
import { Services } from './sections/Services'
import { Profile } from './sections/Profile'
import { AuthDialog } from './sections/AuthDialog'
import type { BootstrapData, Notify, Page, User } from './types'

const USER_KEY = 'xiaoyizhan_user'

interface ToastState {
  message: string
  type: 'success' | 'error'
  id: number
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [query, setQuery] = useState('')
  const [data, setData] = useState<BootstrapData | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [loadError, setLoadError] = useState('')

  const notify = useCallback<Notify>((message, type = 'success') => {
    setToast({ message, type, id: Date.now() })
    window.setTimeout(() => setToast(null), 3200)
  }, [])

  const refresh = useCallback(async () => {
    try {
      const result = await api.bootstrap()
      setData(result)
      setLoadError('')
    } catch (err) {
      notify((err as Error).message, 'error')
    }
  }, [notify])

  useEffect(() => {
    refresh()
    try {
      const stored = localStorage.getItem(USER_KEY)
      if (stored) setUser(JSON.parse(stored) as User)
    } catch {
      localStorage.removeItem(USER_KEY)
    }
  }, [refresh])

  const handleLogin = (nextUser: User) => {
    setUser(nextUser)
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem(USER_KEY)
    notify('已退出登录', 'success')
    setPage('home')
  }

  const navigate = (next: Page) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const pageProps = {
    notify,
    user,
    globalQuery: query,
    refresh,
    onRequireLogin: () => setAuthOpen(true),
  }

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900">
      <Header
        page={page}
        onNavigate={navigate}
        query={query}
        onQueryChange={setQuery}
        user={user}
        onAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
      />

      {loadError ? (
        <div className="mx-auto max-w-3xl px-5 py-24 text-center">
          <CircleAlert className="mx-auto h-10 w-10 text-rose-400" />
          <p className="mt-4 text-sm text-slate-600">{loadError}</p>
          <button onClick={refresh} className="mt-4 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white">重试</button>
        </div>
      ) : (
        <main>
          {page === 'home' && <Home data={data} onNavigate={navigate} />}
          {page === 'market' && <Market {...pageProps} />}
          {page === 'errands' && <Errands {...pageProps} />}
          {page === 'services' && <Services {...pageProps} />}
          {page === 'profile' && (
            <Profile
              user={user}
              notify={notify}
              refresh={refresh}
              onAuth={() => setAuthOpen(true)}
              onLogout={handleLogout}
              onNavigate={navigate}
            />
          )}
        </main>
      )}

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-xs text-slate-400 sm:flex-row lg:px-8">
          <div>
            <div className="text-sm font-bold text-slate-700">校易站 <span className="text-indigo-500">·</span> 校园生活更轻松</div>
            <p className="mt-1">二手交易 · 跑腿互助 · 代办服务 —— 专为校内同学打造</p>
          </div>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />hello@xiaoyizhan.cn</span>
            <span className="flex items-center gap-1.5"><Github className="h-3.5 w-3.5" />Campus Open Source</span>
          </div>
        </div>
      </footer>

      <AuthDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        onSuccess={handleLogin}
        notify={notify}
      />

      {toast && (
        <div
          key={toast.id}
          className={`fixed bottom-6 right-6 z-[100] flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-2xl animate-in slide-in-from-bottom-4 ${
            toast.type === 'success'
              ? 'border-emerald-200 bg-white text-slate-700'
              : 'border-rose-200 bg-white text-slate-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
          ) : (
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          )}
          <span className="flex-1 leading-5">{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-slate-300 hover:text-slate-500">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
