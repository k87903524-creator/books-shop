import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { getCartList, removeFromCart, updateCartQuantity } from '../services/cartService'

export default function CartPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState([])
  const [alertMsg, setAlertMsg] = useState('')

  // 수량 변경 / 삭제 중인 아이템 ID (로딩바용)
  const [processingId, setProcessingId] = useState(null)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    getCartList()
      .then((res) => {
        const list = res.data ?? []
        setItems(list)
        setSelected(list.map((i) => i.bookId))
      })
      .finally(() => setLoading(false))
  }, [])

  const allSelected = items.length > 0 && selected.length === items.length

  const toggleAll = () => {
    setSelected(allSelected ? [] : items.map((i) => i.bookId))
  }

  const toggleItem = (bookId) => {
    setSelected((prev) =>
      prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId],
    )
  }

  const handleQuantityChange = async (bookId, delta) => {
    const item = items.find((i) => i.bookId === bookId)
    const newQty = Math.max(1, item.quantity + delta)
    if (newQty === item.quantity) return

    setProcessingId(bookId)
    setApiError('')
    try {
      await updateCartQuantity(bookId, newQty)
      setItems((prev) => prev.map((i) => (i.bookId === bookId ? { ...i, quantity: newQty } : i)))
    } catch {
      setApiError('수량 변경에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setProcessingId(null)
    }
  }

  const handleDelete = async (bookId) => {
    setProcessingId(bookId)
    setApiError('')
    try {
      await removeFromCart(bookId)
      setItems((prev) => prev.filter((i) => i.bookId !== bookId))
      setSelected((prev) => prev.filter((id) => id !== bookId))
    } catch {
      setApiError('삭제에 실패했습니다. 다시 시도해주세요.')
    } finally {
      setProcessingId(null)
    }
  }

  const handleOrder = () => {
    if (selected.length === 0) {
      setAlertMsg('선택된 상품이 없습니다.')
      return
    }
    const orderItems = items
      .filter((i) => selected.includes(i.bookId))
      .map((i) => ({ bookId: i.bookId, quantity: i.quantity }))
    navigate('/order', { state: { books: orderItems } })
  }

  const selectedItems = items.filter((i) => selected.includes(i.bookId))
  const totalOriginal = selectedItems.reduce((sum, i) => sum + i.originalPrice * i.quantity, 0)
  const totalSale = selectedItems.reduce((sum, i) => sum + i.salePrice * i.quantity, 0)
  const discount = totalOriginal - totalSale

  if (loading) {
    return (
      <div className="flex justify-center items-center py-40 text-gray-400 text-base">
        로딩 중...
      </div>
    )
  }

  return (
    <div className="bg-gray-100 min-h-screen py-6">
      {/* 상단 로딩바 */}
      {processingId && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-blue-100">
          <div className="h-full bg-blue-500 animate-[loading_1s_ease-in-out_infinite]" style={{ width: '60%' }} />
        </div>
      )}

      {/* 알림 모달 */}
      {alertMsg && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-lg p-8 max-w-sm w-full mx-4">
            <p className="text-base text-gray-800 text-center mb-6">{alertMsg}</p>
            <button
              onClick={() => setAlertMsg('')}
              className="w-full bg-blue-600 text-white font-semibold rounded-xl py-3 hover:bg-blue-700 transition-colors"
            >
              확인
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1280px] mx-auto px-6">
        {/* 페이지 헤더 */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">장바구니</h1>
          <button
            onClick={() => navigate(-1)}
            className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
          >
            ← 쇼핑 계속하기
          </button>
        </div>

        {/* API 에러 메시지 */}
        {apiError && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600 flex items-center justify-between">
            <span>{apiError}</span>
            <button onClick={() => setApiError('')} className="text-red-400 hover:text-red-600 ml-4 text-lg leading-none">×</button>
          </div>
        )}

        <div className="flex gap-5 items-start">
          {/* 장바구니 아이템 목록 */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* 전체선택 */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                  className="w-4 h-4 rounded accent-blue-600 cursor-pointer"
                />
                <span className="text-sm font-medium text-gray-700">
                  전체선택 ({selected.length}/{items.length})
                </span>
              </div>

              {/* 아이템 목록 / 빈 상태 */}
              {items.length === 0 ? (
                <div className="py-20 text-center text-gray-400 text-[15px]">
                  장바구니에 담긴 상품이 없습니다.
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {items.map((item) => {
                    const isProcessing = processingId === item.bookId
                    return (
                      <li
                        key={item.bookId}
                        className={`px-6 py-5 flex items-center gap-4 transition-opacity ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(item.bookId)}
                          onChange={() => toggleItem(item.bookId)}
                          className="w-4 h-4 rounded accent-blue-600 cursor-pointer flex-shrink-0"
                        />

                        {/* 책 표지 플레이스홀더 */}
                        <div className="w-12 h-16 flex-shrink-0 rounded-lg bg-blue-50 flex items-center justify-center">
                          {isProcessing ? (
                            <div className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
                          ) : (
                            <span className="text-xs text-blue-300 font-medium">책</span>
                          )}
                        </div>

                        {/* 도서 정보 */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{item.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{item.author}</p>
                        </div>

                        {/* 수량 변경 */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => handleQuantityChange(item.bookId, -1)}
                            disabled={item.quantity <= 1}
                            className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-sm font-medium text-gray-800 w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(item.bookId, 1)}
                            className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* 가격 */}
                        <div className="text-right flex-shrink-0 w-28">
                          <p className="text-sm font-bold text-gray-900">
                            {(item.salePrice * item.quantity).toLocaleString()}원
                          </p>
                          {item.originalPrice !== item.salePrice && (
                            <p className="text-xs text-gray-400 line-through">
                              {(item.originalPrice * item.quantity).toLocaleString()}원
                            </p>
                          )}
                        </div>

                        {/* 삭제 */}
                        <button
                          onClick={() => handleDelete(item.bookId)}
                          className="flex-shrink-0 text-gray-300 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* 주문 요약 */}
          <div className="w-72 flex-shrink-0 sticky top-6">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-base font-bold text-gray-900 mb-4">주문 요약</h2>

              <div className="flex flex-col gap-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">선택 상품 ({selected.length}개)</span>
                  <span className="text-gray-800">{totalOriginal.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">할인금액</span>
                  <span className="text-red-500">-{discount.toLocaleString()}원</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">배송비</span>
                  <span className="text-gray-800">무료</span>
                </div>
                <hr className="border-gray-100 my-1" />
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-gray-900">총 결제금액</span>
                  <span className="text-lg font-extrabold text-blue-600">
                    {totalSale.toLocaleString()}원
                  </span>
                </div>
              </div>

              <button
                onClick={handleOrder}
                className="mt-5 w-full bg-blue-600 text-white font-semibold rounded-xl py-3.5 hover:bg-blue-700 transition-colors"
              >
                주문하기
              </button>

              <div className="mt-4 text-xs text-gray-400 leading-relaxed flex flex-col gap-1">
                <p>• 장바구니 상품은 최대 30일까지 보관됩니다.</p>
                <p>• 가격은 주문 시 기준이 적용됩니다.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
