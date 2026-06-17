import { Router, type Request, type Response } from 'express'
import { UserService } from '../services/UserService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { role } = req.query
    const users = UserService.getUsers(role as string | undefined)
    res.json({ success: true, data: users })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const user = UserService.getUser(req.params.id)
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' })
      return
    }
    res.json({ success: true, data: user })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
