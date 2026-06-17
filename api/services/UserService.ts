import { mockStore } from '../data/store.ts'
import type { User } from '../../shared/types.ts'

export const UserService = {
  getUser(id: string): User | undefined {
    return mockStore.users.find(u => u.id === id)
  },

  getUsers(role?: string): User[] {
    let users = [...mockStore.users]
    if (role) {
      users = users.filter(u => u.role === role)
    }
    return users
  },
}
