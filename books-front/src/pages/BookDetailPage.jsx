import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom'
import { ShoppingCart, CreditCard, Star, User, ChevronDown, BookOpen } from 'lucide-react'
import { getBookDetail } from '../services/bookService'
import { addToCart } from '../services/cartService'
import useAuthStore from '../stores/authStore'

const REVIEWS_PER_PAGE = 10
const INNER = 'px-12 py-12'

function StarRating({ score = 0 }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={14}
          className={i < score ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 fill-gray-300'}
        />
      ))}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-gray-400 w-14 flex-shrink-0">{label}</span>
      <span className="text-sm text-gray-700">{value}</span>
    </div>
  )
}

export default function BookDetailPage() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)

  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(1)
  const [showFullAd, setShowFullAd] = useState(false)
  const [collapsedHeight, setCollapsedHeight] = useState(300)
  const adContainerRef = useRef(null)

  const [cartLoginModal, setCartLoginModal] = useState(false)
  const [cartSuccessModal, setCartSuccessModal] = useState(false)
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError(null)
    getBookDetail(bookId)
      .then(setBook)
      .catch(() => setError('도서 정보를 불러오지 못했습니다.'))
      .finally(() => setLoading(false))
  }, [bookId])

  // 로그인 후 복귀 시 pending 장바구니 자동 등록
  useEffect(() => {
    if (!accessToken) return
    const pending = sessionStorage.getItem('pendingCartItem')
    if (!pending) return
    const { bookId: pendingId, quantity } = JSON.parse(pending)
    if (pendingId !== bookId) return
    sessionStorage.removeItem('pendingCartItem')
    addToCart(pendingId, quantity)
      .then(() => setCartSuccessModal(true))
      .catch(() => {})
  }, [accessToken, bookId])

  const handleCartClick = async () => {
    if (!accessToken) {
      setCartLoginModal(true)
      return
    }
    try {
      await addToCart(book.bookId, 1)
      setCartSuccessModal(true)
    } catch (e) {
      setCartError('장바구니 등록에 실패했습니다. 다시 시도해주세요.')
    }
  }

  const handleCartLoginConfirm = () => {
    sessionStorage.setItem('pendingCartItem', JSON.stringify({ bookId: book.bookId, quantity: 1 }))
    sessionStorage.setItem(
      'redirectAfterLogin',
      JSON.stringify({ path: location.pathname, state: null }),
    )
    setCartLoginModal(false)
    navigate('/login')
  }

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
        {error}
      </div>
    )
  }

  if (!book) return null

  const discount = book.originalPrice > 0
    ? Math.round((1 - book.salePrice / book.originalPrice) * 100)
    : 0

  const reviews = book.reviewList ?? []
  const totalPages = Math.max(1, Math.ceil(reviews.length / REVIEWS_PER_PAGE))
  const pagedReviews = reviews.slice((page - 1) * REVIEWS_PER_PAGE, page * REVIEWS_PER_PAGE)
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      {/* 로그인 필요 모달 */}
      {cartLoginModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full mx-4">
            <p className="text-base text-gray-800 text-center mb-6">
              해당 기능은 로그인이 필요합니다.
              <br />
              로그인하시겠습니까?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCartLoginModal(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleCartLoginConfirm}
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
              >
                로그인하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 장바구니 에러 모달 */}
      {cartError && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full mx-4">
            <p className="text-base text-gray-800 text-center mb-6">{cartError}</p>
            <button
              onClick={() => setCartError('')}
              className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* 장바구니 등록 성공 모달 */}
      {cartSuccessModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full mx-4">
            <p className="text-base text-gray-800 text-center mb-6">
              장바구니에 등록되었습니다.
              <br />
              장바구니로 이동하시겠습니까?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCartSuccessModal(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
              >
                쇼핑 계속하기
              </button>
              <Link
                to="/cart"
                className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors text-center"
              >
                장바구니로 이동
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">

        {/* ── 도서 정보 ── */}
        <section className={`bg-white rounded-2xl shadow-sm ${INNER}`}>
          <div className="flex gap-14">

            {/* 책 표지 */}
            <div className="flex-shrink-0 w-64">
              {book.imageUrl ? (
                <img
                  src={book.imageUrl}
                  alt={book.title}
                  className="w-full rounded-2xl shadow-md object-cover"
                />
              ) : (
                <div className="w-full aspect-[3/4] rounded-2xl bg-gradient-to-b from-blue-100 to-blue-300 flex items-center justify-center shadow-md">
                  <BookOpen size={56} className="text-blue-500" />
                </div>
              )}
            </div>

            {/* 도서 메타 */}
            <div className="flex-1 flex flex-col justify-center gap-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 leading-tight">{book.title}</h1>
                {book.subtitle && (
                  <p className="text-base text-gray-500 mt-2">{book.subtitle}</p>
                )}
              </div>

              <hr className="border-gray-100" />

              <div className="flex flex-col gap-3">
                <InfoRow label="저자"  value={book.author} />
                <InfoRow label="출판사" value={book.publisher} />
                <InfoRow label="출판일" value={book.publishDate} />
                <InfoRow label="재고"  value={`${book.stock}권`} />
              </div>

              <hr className="border-gray-100" />

              {/* 가격 */}
              <div className="flex items-end gap-3">
                {discount > 0 && (
                  <span className="text-2xl font-extrabold text-red-500">{discount}%</span>
                )}
                <span className="text-3xl font-extrabold text-gray-900">
                  {book.salePrice.toLocaleString()}원
                </span>
                {book.originalPrice !== book.salePrice && (
                  <span className="text-base text-gray-400 line-through pb-0.5">
                    {book.originalPrice.toLocaleString()}원
                  </span>
                )}
              </div>

              {/* 버튼 */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={handleCartClick}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-blue-600 text-blue-600 font-semibold rounded-xl py-3.5 hover:bg-blue-50 transition-colors"
                >
                  <ShoppingCart size={18} />
                  장바구니
                </button>
                <button
                  onClick={() =>
                    navigate('/order', {
                      state: { books: [{ bookId: book.bookId, quantity: 1 }] },
                    })
                  }
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold rounded-xl py-3.5 hover:bg-blue-700 transition-colors"
                >
                  <CreditCard size={18} />
                  바로구매
                </button>
              </div>
            </div>

          </div>
        </section>

        {/* ── 책 소개 ── */}
        <section className={`bg-white rounded-2xl shadow-sm ${INNER}`}>
          <h2 className="text-xl font-bold text-gray-900 mb-5">책 소개</h2>
          <p className="text-[15px] text-gray-600 leading-[1.85]">{book.description}</p>
        </section>

        {/* ── 상품 상세정보 (contents 이미지) ── */}
        {book.contents && (
          <section className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-12 pt-12">
              <div
                ref={adContainerRef}
                className="overflow-hidden rounded-xl transition-[max-height] duration-500 ease-in-out"
                style={{ maxHeight: showFullAd ? 'none' : collapsedHeight }}
              >
                <img
                  src={book.contents}
                  alt="상품 상세정보"
                  className="w-full block"
                  onLoad={(e) => {
                    const { naturalWidth, naturalHeight } = e.target
                    const containerWidth = adContainerRef.current?.clientWidth ?? naturalWidth
                    const renderedHeight = (containerWidth / naturalWidth) * naturalHeight
                    setCollapsedHeight(renderedHeight * 0.2)
                  }}
                />
              </div>
            </div>
            {!showFullAd && (
              <div className="flex justify-center py-6">
                <button
                  onClick={() => setShowFullAd(true)}
                  className="flex items-center gap-2 border border-blue-500 text-blue-500 text-[15px] font-medium rounded-lg px-12 py-3.5 hover:bg-blue-50 transition-colors"
                >
                  상품정보 더보기
                  <ChevronDown size={16} />
                </button>
              </div>
            )}
            {showFullAd && <div className="pb-12" />}
          </section>
        )}

        {/* ── 리뷰 ── */}
        <section className={`bg-white rounded-2xl shadow-sm ${INNER} mb-6`}>

          {/* 헤더 */}
          <div className="flex items-center gap-3 mb-6">
            <Star size={20} className="text-yellow-400 fill-yellow-400" />
            <h2 className="text-xl font-bold text-gray-900">리뷰</h2>
            <span className="text-base text-gray-400">({reviews.length})</span>
          </div>

          <hr className="border-gray-100" />

          {/* 리뷰 목록 */}
          {pagedReviews.length === 0 ? (
            <div className="py-20 text-center text-gray-400 text-[15px]">
              리뷰가 없습니다.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pagedReviews.map((review, i) => (
                <li key={review.reviewId ?? i} className="py-6">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <User size={15} className="text-blue-400" />
                    </div>
                    <span className="text-sm font-semibold text-gray-800">
                      {review.userName ?? review.userId ?? '익명'}
                    </span>
                    {review.score != null && <StarRating score={review.score} />}
                    <span className="text-xs text-gray-400 ml-auto">
                      {review.createdAt ?? ''}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed pl-[42px]">
                    {review.content ?? review.comment ?? ''}
                  </p>
                </li>
              ))}
            </ul>
          )}

          {/* 페이지네이션 */}
          {reviews.length > REVIEWS_PER_PAGE && (
            <div className="flex justify-center items-center gap-1.5 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                &lt;
              </button>
              {pageNumbers.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                    p === page
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              >
                &gt;
              </button>
            </div>
          )}

        </section>

      </div>
    </div>
  )
}
