import axiosInstance from '../apis/axiosInstance'

export const createOrder = async (req) => {
  const { data } = await axiosInstance.post('/orders', req)
  return data
}

export const completePayment = async ({ paymentId, orderId }) => {
  const { data } = await axiosInstance.post('/payments/complete', { paymentId, orderId })
  return data
}
