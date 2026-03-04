import fs from 'fs'
import path from 'path'
import { Submission, Product, Order } from './types'

const DATA_DIR = path.join(process.cwd(), 'data')

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
}

function readFile<T>(name: string): T[] {
  ensureDir()
  const filePath = path.join(DATA_DIR, `${name}.json`)
  if (!fs.existsSync(filePath)) return []
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'))
  } catch {
    return []
  }
}

function writeFile<T>(name: string, data: T[]): void {
  ensureDir()
  fs.writeFileSync(
    path.join(DATA_DIR, `${name}.json`),
    JSON.stringify(data, null, 2)
  )
}

function nextId<T extends { id: number }>(items: T[]): number {
  if (items.length === 0) return 1
  return Math.max(...items.map((i) => i.id)) + 1
}

function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const code = Array.from(
    { length: 8 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('')
  return `UNB-${code}`
}

// --- Submissions ---

export const submissionsStore = {
  list(): Submission[] {
    return readFile<Submission>('submissions')
  },

  find(id: number): Submission | undefined {
    return readFile<Submission>('submissions').find((s) => s.id === id)
  },

  findByCode(code: string): Submission | undefined {
    return readFile<Submission>('submissions').find(
      (s) => s.tracking_code === code
    )
  },

  create(
    data: Omit<Submission, 'id' | 'tracking_code' | 'status' | 'created_at' | 'updated_at'>
  ): Submission {
    const items = readFile<Submission>('submissions')
    const now = new Date().toISOString()
    const submission: Submission = {
      id: nextId(items),
      tracking_code: generateTrackingCode(),
      status: 'pending',
      created_at: now,
      updated_at: now,
      ...data,
    }
    writeFile('submissions', [...items, submission])
    return submission
  },

  update(id: number, updates: Partial<Submission>): Submission | null {
    const items = readFile<Submission>('submissions')
    const idx = items.findIndex((s) => s.id === id)
    if (idx === -1) return null
    items[idx] = {
      ...items[idx],
      ...updates,
      updated_at: new Date().toISOString(),
    }
    writeFile('submissions', items)
    return items[idx]
  },
}

// --- Products ---

export const productsStore = {
  list(filters?: {
    category?: string
    min_price?: number
    max_price?: number
  }): Product[] {
    let items = readFile<Product>('products').filter((p) => p.is_available)
    if (filters?.category) {
      items = items.filter((p) => p.category === filters.category)
    }
    if (filters?.min_price !== undefined) {
      items = items.filter((p) => p.sell_price >= filters.min_price!)
    }
    if (filters?.max_price !== undefined) {
      items = items.filter((p) => p.sell_price <= filters.max_price!)
    }
    return items.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
  },

  find(id: number): Product | undefined {
    return readFile<Product>('products').find((p) => p.id === id)
  },

  create(data: Omit<Product, 'id' | 'created_at'>): Product {
    const items = readFile<Product>('products')
    const product: Product = {
      id: nextId(items),
      created_at: new Date().toISOString(),
      ...data,
    }
    writeFile('products', [...items, product])
    return product
  },

  update(id: number, updates: Partial<Product>): Product | null {
    const items = readFile<Product>('products')
    const idx = items.findIndex((p) => p.id === id)
    if (idx === -1) return null
    items[idx] = { ...items[idx], ...updates }
    writeFile('products', items)
    return items[idx]
  },
}

// --- Orders ---

export const ordersStore = {
  list(): Order[] {
    return readFile<Order>('orders')
  },

  create(data: Omit<Order, 'id' | 'created_at'>): Order {
    const items = readFile<Order>('orders')
    const order: Order = {
      id: nextId(items),
      created_at: new Date().toISOString(),
      ...data,
    }
    writeFile('orders', [...items, order])
    return order
  },
}
