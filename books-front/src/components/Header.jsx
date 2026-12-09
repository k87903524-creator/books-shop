import { NavLink, Link, useNavigate } from 'react-router-dom'
import { BookOpen, ShoppingCart } from 'lucide-react'
import useAuthStore from '../stores/authStore'

const menuItems = [
  { label: 'Home', to: '/' },
  { label: '베스트 셀러', to: '/books/bestseller' },
  { label: '새로운책', to: '/books/new' },
  { label: '기본서', to: '/books/basic' },
  { label: '모바일', to: '/books/mobile' },
  { label: '웹프로그래밍', to: '/books/web' },
]

export default function Header() {
  const navigate = useNavigate()
  const { name, clearAuth } = useAuthStore()

  const handleLogout = () => {
    clearAuth()
    navigate('/')
  }

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-10">
      {/* 왼쪽: 로고 + 메뉴 */}
      <div className="flex items-center gap-8">
        {/* 로고 */}
        <NavLink to="/" className="flex items-center gap-2.5">
          <BookOpen size={28} className="text-blue-600" />
          <span className="text-xl font-bold text-gray-800">북스토어</span>
        </NavLink>

        {/* 네비게이션 메뉴 */}
        <nav className="flex items-center gap-7">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                isActive
                  ? 'text-[15px] font-medium text-blue-600'
                  : 'text-[15px] font-medium text-gray-700 hover:text-blue-600 transition-colors'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* 오른쪽: 로그인/로그아웃 */}
      <div className="flex items-center gap-3">
        {name ? (
          <>
            <span className="text-sm text-gray-600 font-medium">{name}님</span>
            <Link to="/cart" className="flex items-center text-gray-600 hover:text-blue-600 transition-colors">
              <ShoppingCart size={22} />
            </Link>
            <button
              onClick={handleLogout}
              className="bg-gray-100 text-gray-700 text-[15px] font-semibold rounded-lg py-2.5 px-6 hover:bg-gray-200 transition-colors"
            >
              로그아웃
            </button>
          </>
        ) : (
          <Link to="/login">
            <button className="bg-blue-600 text-white text-[15px] font-semibold rounded-lg py-2.5 px-6 hover:bg-blue-700 transition-colors">
              로그인
            </button>
          </Link>
        )}
      </div>
    </header>
  )
}
