import { useSearchParams, useNavigate } from 'react-router-dom'
import { XCircle } from 'lucide-react'

export default function PaymentFailPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const orderId = searchParams.get('orderId')
  const message = searchParams.get('message') ?? '결제에 실패했습니다.'

  return (
    <div className="min-h-screen bg-[#F5F5F8] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm w-full max-w-md p-10 flex flex-col items-center gap-6">
        <XCircle size={64} className="text-red-400" />

        <div className="text-center flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-gray-900">결제 실패</h1>
          <p className="text-sm text-gray-500">{message}</p>
          {orderId && (
            <p className="text-xs text-gray-400 mt-1">주문번호: {orderId}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full mt-2">
          <button
            onClick={() => navigate(-1)}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition"
          >
            다시 시도하기
          </button>
          <button
            onClick={() => navigate('/')}
            className="w-full h-12 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition"
          >
            홈으로
          </button>
        </div>
      </div>
    </div>
  )
}
