import { Router, type Request, type Response } from 'express'
import { RefundService } from '../services/RefundService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { role, status } = req.query
    const refunds = RefundService.getRefunds(
      role as string | undefined,
      status as string | undefined,
    )
    res.json({ success: true, data: refunds })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const refund = RefundService.createRefund(req.body)
    res.json({ success: true, data: refund })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.patch('/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const { note } = req.body
    const refund = RefundService.approveRefund(req.params.id, note as string | undefined)
    if (!refund) {
      res.status(404).json({ success: false, error: 'Refund not found' })
      return
    }
    res.json({ success: true, data: refund })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.patch('/:id/reject', async (req: Request, res: Response): Promise<void> => {
  try {
    const { note } = req.body
    if (!note) {
      res.status(400).json({ success: false, error: 'Rejection note is required' })
      return
    }
    const refund = RefundService.rejectRefund(req.params.id, note as string)
    if (!refund) {
      res.status(404).json({ success: false, error: 'Refund not found' })
      return
    }
    res.json({ success: true, data: refund })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
