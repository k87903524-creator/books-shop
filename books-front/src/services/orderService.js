import axiosInstance from '../apis/axiosInstance'

export async function getOrderBooks(bookIds) {
  const response = await axiosInstance.get('/books', {
    params: { 'order-books': bookIds.join(',') },
  })
  return response.data.data
}
