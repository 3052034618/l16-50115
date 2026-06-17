import { Router, type Request, type Response } from 'express'
import { OrderService } from '../services/OrderService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId, groupBuyId, status } = req.query
    const orders = OrderService.getOrders(
      userId as string | undefined,
      groupBuyId as string | undefined,
      status as string | undefined,
    )
    res.json({ success: true, data: orders })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const order = OrderService.createOrder(req.body)
    res.json({ success: true, data: order })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.patch('/:id/verify', async (req: Request, res: Response): Promise<void> => {
  try {
    const order = OrderService.verifyOrder(req.params.id)
    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found or cannot be verified' })
      return
    }
    res.json({ success: true, data: order })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/pickup/:code', async (req: Request, res: Response): Promise<void> => {
  try {
    const order = OrderService.getOrderByPickupCode(req.params.code)
    if (!order) {
      res.status(404).json({ success: false, error: 'Order not found' })
      return
    }
    res.json({ success: true, data: order })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
