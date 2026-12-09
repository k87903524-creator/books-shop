import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { getTopNBooks } from '../services/bookService'

const CATEGORY_TYPES = {
  bestSeller: 'bestseller',
  new: 'new',
  basic: 'basic',
}

const PLACEHOLDER_COLORS = [
  '#E8D5C4', '#C4D8E8', '#D5E8C4', '#E8C4D5', '#D5C4E8',
]

function BookCard({ book, index, category }) {
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/books/${category}/${book.bookId}`)}
      className="flex flex-col flex-1 min-w-0 rounded-xl bg-white cursor-pointer hover:shadow-xl transition-shadow duration-200"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
    >
      {/* 책 표지 */}
      <div className="w-full rounded-t-xl overflow-hidden" style={{ aspectRatio: '3/4' }}>
        {book.imageUrl && !imgError ? (
          <img
            src={book.imageUrl}
            alt={book.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-full h-full"
            style={{ background: PLACEHOLDER_COLORS[index % PLACEHOLDER_COLORS.length] }}
          />
        )}
      </div>

      {/* 텍스트 영역 */}
      <div className="flex flex-col gap-1.5 p-4 flex-1">
        <p
          className="text-sm font-semibold text-gray-800 leading-snug line-clamp-2 hover:text-blue-600 transition-colors"
          title={book.title}
        >
          {book.title}
        </p>
        <p className="text-xs text-gray-500 truncate" title={book.author}>
          {book.author}
        </p>
        <p className="text-sm font-bold text-blue-600 mt-auto pt-2">
          {book.price?.toLocaleString()}원
        </p>
      </div>
    </div>
  )
}

function BookSection({ title, books, categoryType }) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <button
          onClick={() => navigate(`/books/${categoryType}`)}
          className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
        >
          더보기
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="flex gap-5">
        {books.map((book, idx) => (
          <BookCard key={book.bookId ?? idx} book={book} index={idx} category={categoryType} />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getTopNBooks()
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40 text-gray-400 text-base">
        로딩 중...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-40 text-red-400 text-base">
        데이터를 불러올 수 없습니다.
      </div>
    )
  }

  const sections = [
    { title: '베스트셀러 Top 5', books: data?.bestTopN ?? [], categoryType: CATEGORY_TYPES.bestSeller },
    { title: '새로나온책 Top 5', books: data?.newTopN ?? [], categoryType: CATEGORY_TYPES.new },
    { title: '기본서 Top 5',    books: data?.basicTopN ?? [], categoryType: CATEGORY_TYPES.basic },
  ]

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-[1280px] mx-auto px-16 flex flex-col gap-14">
        {sections.map((section) => (
          <BookSection
            key={section.title}
            title={section.title}
            books={section.books}
            categoryType={section.categoryType}
          />
        ))}
      </div>
    </div>
  )
}
