import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

const useAuthStore = create(
  persist(
    immer((set) => ({
      accessToken: null,
      userId: null,
      name: null,
      points: 0,

      setAuth: (data) =>
        set((state) => {
          state.accessToken = data.accessToken
          state.userId = data.userId
          state.name = data.name
          state.points = data.points ?? 0
        }),

      clearAuth: () =>
        set((state) => {
          state.accessToken = null
          state.userId = null
          state.name = null
          state.points = 0
        }),
    })),
    { name: 'auth-storage' },
  ),
)

export default useAuthStore
