import axiosInstance from '../apis/axiosInstance'

export const login = async (userId, passd) => {
  const params = new URLSearchParams()
  params.append('userId', userId)
  params.append('passwd', passd)

  const response = await axiosInstance.post('/login', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return response.data
}
