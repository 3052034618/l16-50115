import { Router, type Request, type Response } from 'express'
import { GroupBuyService } from '../services/GroupBuyService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { leaderId, status } = req.query
    const groupBuys = GroupBuyService.getGroupBuys(
      leaderId as string | undefined,
      status as string | undefined,
    )
    res.json({ success: true, data: groupBuys })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const groupBuy = GroupBuyService.createGroupBuy(req.body)
    res.json({ success: true, data: groupBuy })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const groupBuy = GroupBuyService.getGroupBuy(req.params.id)
    if (!groupBuy) {
      res.status(404).json({ success: false, error: 'GroupBuy not found' })
      return
    }
    res.json({ success: true, data: groupBuy })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/:id/orders', async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = GroupBuyService.getGroupBuyOrders(req.params.id)
    res.json({ success: true, data: orders })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/:id/summary', async (req: Request, res: Response): Promise<void> => {
  try {
    const summary = GroupBuyService.getGroupBuySummary(req.params.id)
    if (!summary) {
      res.status(404).json({ success: false, error: 'GroupBuy not found' })
      return
    }
    res.json({ success: true, data: summary })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.patch('/:id/status', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body
    const groupBuy = GroupBuyService.updateGroupBuyStatus(req.params.id, status)
    if (!groupBuy) {
      res.status(404).json({ success: false, error: 'GroupBuy not found' })
      return
    }
    res.json({ success: true, data: groupBuy })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.post('/:id/notify-pickup', async (req: Request, res: Response): Promise<void> => {
  try {
    const result = GroupBuyService.notifyPickup(req.params.id)
    res.json({ success: true, data: result })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
