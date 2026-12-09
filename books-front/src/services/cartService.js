import axiosInstance from '../apis/axiosInstance'

export const addToCart = async (bookId, quantity = 1) => {
  const { data } = await axiosInstance.post('/carts', { bookId, quantity })
  return data
}

export const getCartList = async () => {
  const { data } = await axiosInstance.get('/carts')
  return data
}

export const removeFromCart = async (bookId) => {
  const { data } = await axiosInstance.delete(`/carts/${bookId}`)
  return data
}

export const updateCartQuantity = async (bookId, quantity) => {
  const { data } = await axiosInstance.patch('/carts', { bookId, quantity })
  return data
}
