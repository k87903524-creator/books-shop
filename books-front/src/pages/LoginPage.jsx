import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen } from 'lucide-react'
import { login } from '../services/authService'
import useAuthStore from '../stores/authStore'

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [form, setForm] = useState({ userId: '', passd: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(form.userId, form.passd)
      setAuth(data)
      const saved = sessionStorage.getItem('redirectAfterLogin')
      if (saved) {
        sessionStorage.removeItem('redirectAfterLogin')
        const { path, state } = JSON.parse(saved)
        navigate(path, { state })
      } else {
        navigate('/')
      }
    } catch (err) {
      const message = '아이디 또는 비밀번호가 올바르지 않습니다.'
      alert(message)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 px-10 py-12">

        {/* 로고 */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <BookOpen size={28} className="text-blue-600" />
          <span className="text-xl font-bold text-gray-800">북스토어</span>
        </div>

        <h2 className="text-2xl font-bold text-center text-slate-800 mb-1">로그인</h2>
        <p className="text-sm text-center text-slate-400 mb-8">계정에 로그인하여 서비스를 이용하세요</p>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {/* 아이디 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-600">아이디</label>
            <input
              type="text"
              name="userId"
              value={form.userId}
              onChange={handleChange}
              placeholder="아이디를 입력하세요"
              className="w-full h-11 px-4 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:bg-white transition"
            />
          </div>

          {/* 비밀번호 */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-600">비밀번호</label>
            <input
              type="password"
              name="passd"
              value={form.passd}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              className="w-full h-11 px-4 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:bg-white transition"
            />
          </div>

          {/* 에러 메시지 */}
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          {/* 로그인 버튼 */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full h-11 rounded-lg bg-violet-500 hover:bg-violet-600 disabled:opacity-50 text-white font-semibold text-sm transition"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        {/* 구분선 */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-100" />
          <span className="text-xs text-slate-300">또는</span>
          <div className="flex-1 h-px bg-slate-100" />
        </div>

        {/* 회원가입 버튼 */}
        <Link to="/register">
          <button className="w-full h-11 rounded-lg bg-yellow-100 hover:bg-yellow-200 text-yellow-700 font-semibold text-sm transition">
            회원가입
          </button>
        </Link>

      </div>
    </div>
  )
}
