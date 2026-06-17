import { Router, type Request, type Response } from 'express'
import { FinanceService } from '../services/FinanceService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { leaderId } = req.query
    if (!leaderId) {
      res.status(400).json({ success: false, error: 'leaderId is required' })
      return
    }
    const finance = FinanceService.getLeaderFinance(leaderId as string)
    res.json({ success: true, data: finance })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
