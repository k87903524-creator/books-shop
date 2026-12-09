import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ShoppingCart, BookOpen, ChevronDown } from 'lucide-react'
import { getBooks } from '../services/bookService'

const CATEGORY_LABELS = {
  bestseller: '베스트 셀러',
  new: '새로운 책',
  basic: '기본서',
  mobile: '모바일',
  web: '웹프로그래밍',
}

const SIZE_OPTIONS = [
  { value: 10, label: '10개씩 보기' },
  { value: 30, label: '30개씩 보기' },
  { value: 50, label: '50개씩 보기' },
]

const PLACEHOLDER_COLORS = [
  '#E8D5C4', '#C4D8E8', '#D5E8C4', '#E8C4D5', '#D5C4E8',
]

const PAGE_GROUP_SIZE = 5

function BookRow({ book, index, rank, onNavigate }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className="flex items-center gap-5 py-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors px-4">
      {/* 순번 */}
      <span className="w-5 text-center text-sm text-gray-400 font-medium shrink-0">{rank}</span>

      {/* 책 표지 */}
      <div
        className="w-12 h-16 rounded shrink-0 overflow-hidden cursor-pointer"
        onClick={() => onNavigate(book.id)}
      >
        {book.imageUrl && !imgError ? (
          <img
            src={book.imageUrl}
            alt={book.title}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ background: PLACEHOLDER_COLORS[index % PLACEHOLDER_COLORS.length] }}
          />
        )}
      </div>

      {/* 책 정보 */}
      <div
        className="flex flex-col gap-0.5 flex-1 min-w-0 cursor-pointer"
        onClick={() => onNavigate(book.id)}
      >
        <p className="text-sm font-semibold text-gray-800 hover:text-blue-600 transition-colors truncate">
          {book.title}
        </p>
        {book.subtitle && (
          <p className="text-xs text-gray-400 truncate">{book.subtitle}</p>
        )}
        <p className="text-xs text-gray-500 mt-0.5">{book.author}</p>
        <p className="text-sm font-bold text-gray-800 mt-1">
          {book.price?.toLocaleString()}원
        </p>
      </div>

      {/* 버튼 영역 */}
      <div className="flex items-center gap-2 shrink-0">
        <button className="bg-blue-600 text-white text-sm font-semibold rounded-lg px-4 py-2 hover:bg-blue-700 transition-colors">
          구매하기
        </button>
        <button className="flex items-center gap-1.5 border border-gray-300 text-gray-600 text-sm font-medium rounded-lg px-3 py-2 hover:bg-gray-50 transition-colors">
          <ShoppingCart size={14} />
          장바구니
        </button>
      </div>
    </div>
  )
}

function Pagination({ currentPage, totalRow, pageSize, onPageChange }) {
  const totalPages = Math.ceil(totalRow / pageSize)
  const groupStart = Math.floor(currentPage / PAGE_GROUP_SIZE) * PAGE_GROUP_SIZE
  const groupEnd = Math.min(groupStart + PAGE_GROUP_SIZE, totalPages)
  const pages = Array.from({ length: groupEnd - groupStart }, (_, i) => groupStart + i)

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        className="px-2 py-1.5 text-sm text-gray-500 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        &lt;
      </button>
      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-8 h-8 text-sm rounded-md font-medium transition-colors ${
            currentPage === page
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          {page + 1}
        </button>
      ))}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
        className="px-2 py-1.5 text-sm text-gray-500 hover:text-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        &gt;
      </button>
    </div>
  )
}

export default function BooksPage() {
  const { category } = useParams()
  const navigate = useNavigate()

  const [books, setBooks] = useState([])
  const [totalRow, setTotalRow] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchInput, setSearchInput] = useState('')
  const [keyword, setKeyword] = useState('')

  // 카테고리 변경 시 검색·페이지 초기화
  useEffect(() => {
    setCurrentPage(0)
    setSearchInput('')
    setKeyword('')
  }, [category])

  useEffect(() => {
    setLoading(true)
    setError(null)
    getBooks({ category, page: currentPage, size: pageSize, keyword })
      .then((res) => {
        setBooks(res.data ?? [])
        const pageInfo = res.pageInfo ?? {}
        setTotalRow(pageInfo.totalRow ?? 0)
        if (pageInfo.nowPageNum !== undefined && pageInfo.nowPageNum !== currentPage) {
          setCurrentPage(pageInfo.nowPageNum)
        }
      })
      .catch(setError)
      .finally(() => setLoading(false))
  }, [category, currentPage, keyword, pageSize])

  const handleSearch = () => {
    setKeyword(searchInput)
    setCurrentPage(0)
  }

  const handleSizeChange = (e) => {
    setPageSize(Number(e.target.value))
    setCurrentPage(0)
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleNavigateDetail = (bookId) => {
    navigate(`/books/${category}/${bookId}`)
  }

  const categoryLabel = CATEGORY_LABELS[category] ?? category

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-[860px] mx-auto px-6 flex flex-col gap-5">

        {/* 카테고리 제목 */}
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-blue-600" />
          <h1 className="text-lg font-bold text-gray-800">{categoryLabel}</h1>
          <span className="text-sm text-gray-500">
            (총 {totalRow.toLocaleString()}개)
          </span>
        </div>

        {/* 검색 */}
        <div className="flex justify-center">
          <div className="flex">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="도서명, 저자명으로 검색"
              className="w-[400px] border border-gray-300 rounded-l-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 bg-white"
            />
            <button
              onClick={handleSearch}
              className="bg-blue-600 text-white text-sm font-semibold rounded-r-lg px-5 py-2.5 hover:bg-blue-700 transition-colors"
            >
              검색
            </button>
          </div>
        </div>

        {/* 페이지당 보기 개수 */}
        <div className="flex justify-end">
          <div className="relative">
            <select
              value={pageSize}
              onChange={handleSizeChange}
              className="appearance-none border border-gray-300 rounded-lg pl-3.5 pr-8 py-2 text-sm text-gray-700 focus:outline-none focus:border-blue-500 bg-white cursor-pointer"
            >
              {SIZE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>
        </div>

        {/* 책 목록 */}
        <div className="bg-white rounded-xl" style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          {loading ? (
            <div className="py-24 text-center text-gray-400 text-sm">로딩 중...</div>
          ) : error ? (
            <div className="py-24 text-center text-red-400 text-sm">
              데이터를 불러올 수 없습니다.
            </div>
          ) : books.length === 0 ? (
            <div className="py-24 text-center text-gray-400 text-sm">
              검색 결과가 없습니다.
            </div>
          ) : (
            books.map((book, idx) => (
              <BookRow
                key={book.id}
                book={book}
                index={idx}
                rank={currentPage * pageSize + idx + 1}
                onNavigate={handleNavigateDetail}
              />
            ))
          )}
        </div>

        {/* 페이지네이션 */}
        {!loading && !error && (
          <Pagination
            currentPage={currentPage}
            totalRow={totalRow}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  )
}
