/**
 * Community GroupBuy API Server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.ts'
import productsRoutes from './routes/products.ts'
import groupBuysRoutes from './routes/groupBuys.ts'
import ordersRoutes from './routes/orders.ts'
import refundsRoutes from './routes/refunds.ts'
import analyticsRoutes from './routes/analytics.ts'
import usersRoutes from './routes/users.ts'
import financeRoutes from './routes/finance.ts'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/group-buys', groupBuysRoutes)
app.use('/api/orders', ordersRoutes)
app.use('/api/refunds', refundsRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/leader/finance', financeRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
