import { useSearchParams, useNavigate } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const orderId = searchParams.get('orderId')
  const isVirtualAccount = searchParams.get('virtualAccount') === 'true'

  return (
    <div className="min-h-screen bg-[#F5F5F8] flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-sm w-full max-w-md p-10 flex flex-col items-center gap-6">
        <CheckCircle size={64} className="text-blue-500" />

        <div className="text-center flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-gray-900">
            {isVirtualAccount ? '가상계좌 발급 완료' : '결제 완료'}
          </h1>
          {isVirtualAccount ? (
            <p className="text-sm text-gray-500 leading-relaxed">
              가상계좌가 발급되었습니다.<br />
              입금 기한 내 이체하시면 주문이 확정됩니다.
            </p>
          ) : (
            <p className="text-sm text-gray-500">주문이 성공적으로 완료되었습니다.</p>
          )}
          {orderId && (
            <p className="text-xs text-gray-400 mt-1">주문번호: {orderId}</p>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full mt-2">
          <button
            onClick={() => navigate('/')}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition"
          >
            메인화면으로
          </button>
        </div>
      </div>
    </div>
  )
}
