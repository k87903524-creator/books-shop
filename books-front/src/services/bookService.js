import axiosInstance from '../apis/axiosInstance'

export async function getTopNBooks() {
  const response = await axiosInstance.get('/books/topn')
  return response.data.data
}

export async function getBooks({ category, page = 0, size = 10, keyword }) {
  const response = await axiosInstance.get('/books', {
    params: { category, page, size, keyword: keyword || undefined },
  })
  return response.data
}

export async function getBookDetail(bookId) {
  const response = await axiosInstance.get(`/books/${bookId}`)
  return response.data.data
}
