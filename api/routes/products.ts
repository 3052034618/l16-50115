import { Router, type Request, type Response } from 'express'
import { ProductService } from '../services/ProductService.ts'

const router = Router()

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { supplierId, category } = req.query
    const products = ProductService.getProducts(
      supplierId as string | undefined,
      category as string | undefined,
    )
    res.json({ success: true, data: products })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const product = ProductService.createProduct(req.body)
    res.json({ success: true, data: product })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const product = ProductService.getProduct(req.params.id)
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' })
      return
    }
    res.json({ success: true, data: product })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const product = ProductService.updateProduct(req.params.id, req.body)
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' })
      return
    }
    res.json({ success: true, data: product })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = ProductService.deleteProduct(req.params.id)
    if (!deleted) {
      res.status(404).json({ success: false, error: 'Product not found' })
      return
    }
    res.json({ success: true, data: null })
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message })
  }
})

export default router
