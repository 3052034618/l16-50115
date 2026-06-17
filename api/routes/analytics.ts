import { Router, type Request, type Response } from 'express'
import { AnalyticsService } from '../services/AnalyticsService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const analytics = AnalyticsService.getAnalytics()
    res.json({ success: true, data: analytics })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
