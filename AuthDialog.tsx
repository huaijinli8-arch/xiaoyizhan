import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { api } from '../api'
import { inputCls } from './formStyles'
import type { Notify, User } from '../types'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (user: User) => void
  notify: Notify
}

export function AuthDialog({ open, onOpenChange, onSuccess, notify }: AuthDialogProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [studentId, setStudentId] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [campus, setCampus] = useState('望江校区')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!studentId.trim()) {
      notify('请输入学号', 'error')
      return
    }
    if (mode === 'register' && !name.trim()) {
      notify('请输入姓名', 'error')
      return
    }
    setBusy(true)
    try {
      const user = mode === 'login' ? await api.login(studentId) : await api.register({ name, studentId, phone, campus })
      onSuccess(user)
      notify(mode === 'login' ? `欢迎回来，${user.name}！` : `注册成功，欢迎加入校易站，${user.name}！`, 'success')
      onOpenChange(false)
      setStudentId('')
      setName('')
      setPhone('')
    } catch (err) {
      notify((err as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            {mode === 'login' ? '欢迎回到校易站' : '加入校易站'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {mode === 'login' ? '输入学号即可登录，无需密码' : '填写校内信息，完成实名认证'}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 flex rounded-xl bg-slate-100 p-1">
          {(['login', 'register'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all ${
                mode === m ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
              }`}
            >
              {m === 'login' ? '登录' : '注册'}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">学号</span>
            <input value={studentId} onChange={(e) => setStudentId(e.target.value)} placeholder="请输入学号" className={inputCls} />
          </label>
          {mode === 'register' && (
            <>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">姓名 / 昵称</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：林小满" className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">手机号（选填）</span>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="用于联系交易" className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">所在校区</span>
                <select value={campus} onChange={(e) => setCampus(e.target.value)} className={inputCls}>
                  {['望江校区', '江安校区', '华西校区'].map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
            </>
          )}
          <button
            onClick={submit}
            disabled={busy}
            className="h-11 w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 disabled:opacity-60"
          >
            {busy ? '处理中...' : mode === 'login' ? '登录' : '注册并登录'}
          </button>
          <p className="text-center text-[11px] leading-5 text-slate-400">
            演示账号：学号 <button onClick={() => setStudentId('2023110201')} className="font-medium text-indigo-500 hover:underline">2023110201</button>
            <br />注册信息仅保存在本地演示数据中
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
