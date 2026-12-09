import { useState, useEffect, useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getOrderBooks } from '../services/orderService'
import { createOrder, completePayment } from '../services/paymentService'
import { requestPortOnePayment } from '../utils/portone'
import useAuthStore from '../stores/authStore'

function formatPrice(price) {
  return price.toLocaleString('ko-KR')
}

export default function OrderPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const routerBooks = location.state?.books || []
  const availablePoints = useAuthStore((state) => state.points)

  const [bookDetails, setBookDetails] = useState([])
  const [cartBooks, setCartBooks] = useState(routerBooks)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({
    recipient: '',
    phone: '',
    zipCode: '',
    address: '',
    detailAddress: '',
  })
  const [pointInput, setPointInput] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (routerBooks.length === 0) {
      navigate('/')
      return
    }
    const bookIds = routerBooks.map((b) => b.bookId)
    getOrderBooks(bookIds)
      .then(setBookDetails)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const visibleBooks = bookDetails.filter((book) =>
    cartBooks.some((b) => b.bookId === book.bookId)
  )

  const handleRemoveBook = (bookId) => {
    setCartBooks((prev) => prev.filter((b) => b.bookId !== bookId))
  }

  const originalTotal = visibleBooks.reduce((sum, book) => {
    const qty = cartBooks.find((b) => b.bookId === book.bookId)?.quantity || 1
    return sum + book.originalPrice * qty
  }, 0)

  const saleTotal = visibleBooks.reduce((sum, book) => {
    const qty = cartBooks.find((b) => b.bookId === book.bookId)?.quantity || 1
    return sum + book.salePrice * qty
  }, 0)

  const discount = originalTotal - saleTotal
  const pointDeduction = Math.min(parseInt(pointInput) || 0, availablePoints, saleTotal)
  const finalPrice = saleTotal - pointDeduction

  const handleAddressSearch = useCallback(() => {
    const openPostcode = () => {
      new window.daum.Postcode({
        oncomplete: (data) => {
          setForm((prev) => ({
            ...prev,
            zipCode: data.zonecode,
            address: data.address,
          }))
        },
      }).open()
    }

    if (window.daum) {
      openPostcode()
    } else {
      const script = document.createElement('script')
      script.src = '//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'
      script.onload = openPostcode
      document.body.appendChild(script)
    }
  }, [])

  const handleUseAllPoints = () => {
    setPointInput(String(Math.min(availablePoints, saleTotal)))
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handlePointChange = (e) => {
    const val = e.target.value
    if (val === '' || /^\d+$/.test(val)) {
      setPointInput(val)
    }
  }

  const handlePay = async () => {
    if (!form.recipient.trim()) return alert('수령인을 입력하세요.')
    if (!form.phone.trim()) return alert('연락처를 입력하세요.')
    if (!form.zipCode || !form.address) return alert('주소를 검색해 입력하세요.')
    if (!form.detailAddress.trim()) return alert('상세 주소를 입력하세요.')
    if (visibleBooks.length === 0) return alert('주문 상품이 없습니다.')
    if (isProcessing) return
    setIsProcessing(true)
    try {
      const orderRes = await createOrder({
        receiver: form.recipient,
        phone: form.phone,
        shippingAddress: `[${form.zipCode}] ${form.address}`,
        shippingDetailAddress: form.detailAddress,
        usedPoints: pointDeduction,
        items: visibleBooks.map((book) => ({
          bookId: book.bookId,
          quantity: cartBooks.find((b) => b.bookId === book.bookId)?.quantity || 1,
          priceAtPurchase: book.salePrice ?? book.originalPrice,
        })),
      })
      const { orderId, totalAmount, orderName } = orderRes.data ?? orderRes

      const payResult = await requestPortOnePayment({
        orderId,
        orderName,
        totalAmount,
        payMethod: 'CARD',
        customer: { fullName: form.recipient, phoneNumber: form.phone },
      })
      if (!payResult.success) {
        navigate(
          `/payment/fail?orderId=${orderId}&message=${encodeURIComponent(payResult.message ?? '결제가 취소되었습니다.')}`,
        )
        return
      }

      const completeRes = await completePayment({ paymentId: payResult.paymentId, orderId })
      const { status, message } = completeRes.data ?? completeRes
      if (status === 'PAID') {
        navigate(`/payment/success?orderId=${orderId}`)
      } else if (status === 'VIRTUAL_ACCOUNT_ISSUED') {
        navigate(`/payment/success?orderId=${orderId}&virtualAccount=true`)
      } else {
        navigate(
          `/payment/fail?orderId=${orderId}&message=${encodeURIComponent(message ?? '결제에 실패했습니다.')}`,
        )
      }
    } catch (e) {
      console.error(e)
      alert(e?.response?.data?.message ?? '결제 처리 중 오류가 발생했습니다.')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F5F8]">
      {/* 페이지 헤더 */}
      <div
        className="flex items-center justify-between bg-white border-b border-gray-200"
        style={{ height: 64, padding: '0 40px' }}
      >
        <span className="text-[22px] font-bold text-gray-800">주문하기</span>
        <button
          onClick={() => navigate(-1)}
          className="text-sm font-medium text-gray-400 hover:text-gray-600 transition"
        >
          ← 쇼핑 계속하기
        </button>
      </div>

      {/* 바디 */}
      <div className="flex gap-8" style={{ padding: '32px 40px 40px 40px' }}>
        {/* 왼쪽 열 */}
        <div className="flex flex-col gap-4 flex-1 min-w-0">
          {/* 배송지 정보 */}
          <div className="bg-white rounded-xl p-6 flex flex-col gap-5">
            <h2 className="text-lg font-bold text-gray-800">배송지 정보</h2>
            <hr className="border-gray-200" />

            {/* 수령인 */}
            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-medium" style={{ color: '#555555' }}>
                수령인
              </label>
              <input
                name="recipient"
                value={form.recipient}
                onChange={handleFormChange}
                placeholder="이름을 입력하세요"
                className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:bg-white transition"
              />
            </div>

            {/* 연락처 */}
            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-medium" style={{ color: '#555555' }}>
                연락처
              </label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleFormChange}
                placeholder="연락처를 입력하세요"
                className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:bg-white transition"
              />
            </div>

            {/* 주소 */}
            <div className="flex flex-col gap-2">
              <label className="text-[13px] font-medium" style={{ color: '#555555' }}>
                주소
              </label>
              {/* 우편번호 + 검색 */}
              <div className="flex gap-2">
                <input
                  name="zipCode"
                  value={form.zipCode}
                  readOnly
                  placeholder="우편번호"
                  className="flex-1 h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none"
                />
                <button
                  onClick={handleAddressSearch}
                  className="px-5 h-11 bg-gray-800 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition"
                >
                  검색
                </button>
              </div>
              {/* 선택된 주소 표시 */}
              <input
                name="address"
                value={form.address}
                readOnly
                placeholder="주소 검색을 이용해주세요"
                className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none"
              />
              {/* 상세 주소 */}
              <input
                name="detailAddress"
                value={form.detailAddress}
                onChange={handleFormChange}
                placeholder="상세 주소를 입력하세요"
                className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:bg-white transition"
              />
            </div>
          </div>

          {/* 포인트 사용 */}
          <div className="bg-white rounded-xl p-6 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-gray-800">포인트 사용</h2>
            <hr className="border-gray-200" />
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500">보유 포인트</span>
              <span className="text-[15px] font-bold text-blue-600">
                {formatPrice(availablePoints)} P
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={pointInput}
                onChange={handlePointChange}
                placeholder="사용할 포인트를 입력하세요"
                className="flex-1 h-11 px-4 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-blue-400 focus:bg-white transition"
              />
              <button
                onClick={handleUseAllPoints}
                className="w-[100px] h-11 bg-gray-800 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition"
              >
                전액사용
              </button>
            </div>
          </div>

          {/* 주문 상품 */}
          <div className="bg-white rounded-xl p-6 flex flex-col gap-4">
            <h2 className="text-lg font-bold text-gray-800">주문 상품</h2>
            <hr className="border-gray-200" />
            {loading ? (
              <p className="text-sm text-gray-400 py-4 text-center">로딩 중...</p>
            ) : visibleBooks.length === 0 ? (
              <p className="text-sm text-gray-400 py-4 text-center">주문 상품이 없습니다.</p>
            ) : (
              visibleBooks.map((book, idx) => {
                const qty = cartBooks.find((b) => b.bookId === book.bookId)?.quantity || 1
                return (
                  <div key={book.bookId}>
                    {idx > 0 && <hr className="border-gray-100 mb-4" />}
                    <div className="flex items-center gap-4">
                      <img
                        src={book.imageUrl}
                        alt={book.title}
                        className="w-[60px] h-20 object-cover rounded-md bg-gray-100 flex-shrink-0"
                      />
                      <div className="flex flex-col gap-1 flex-1 min-w-0">
                        <span className="text-sm font-semibold text-gray-800 truncate">
                          {book.title}
                        </span>
                        <span className="text-xs text-gray-400">{qty}권</span>
                        <span className="text-sm font-bold text-gray-800">
                          {formatPrice(book.salePrice * qty)}원
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveBook(book.bookId)}
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition"
                        title="삭제"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* 오른쪽 열 */}
        <div className="flex flex-col gap-4" style={{ width: 380, flexShrink: 0 }}>
          {/* 주문 요약 */}
          <div className="bg-white rounded-xl p-6 flex flex-col gap-5">
            <h2 className="text-lg font-bold text-gray-800">주문 요약</h2>
            <hr className="border-gray-200" />
            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">상품가격</span>
                <span className="text-sm font-medium text-gray-800">
                  {formatPrice(originalTotal)}원
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">배송비</span>
                <span className="text-sm font-medium text-gray-800">무료</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">할인금액</span>
                <span className="text-sm font-medium text-red-500">
                  -{formatPrice(discount)}원
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">포인트 차감</span>
                <span className="text-sm font-medium text-red-500">
                  -{formatPrice(pointDeduction)}원
                </span>
              </div>
            </div>
            <hr className="border-gray-200" />
            <div className="flex justify-between items-center">
              <span className="text-base font-bold text-gray-800">최종결제금액</span>
              <span className="text-[22px] font-bold text-gray-800">
                {formatPrice(finalPrice)}원
              </span>
            </div>
          </div>

          {/* 결제하기 버튼 */}
          <button
            onClick={handlePay}
            disabled={isProcessing}
            className="w-full h-14 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[17px] font-bold rounded-xl transition"
          >
            {isProcessing ? '결제 진행 중...' : '결제하기'}
          </button>
        </div>
      </div>
    </div>
  )
}
