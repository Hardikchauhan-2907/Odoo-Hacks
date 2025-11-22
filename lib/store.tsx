"use client"

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"

export interface InventoryItem {
  id: string
  name: string
  sku: string
  quantity: number
  unitPrice: number
  reorderLevel: number
  category: string
  lastUpdated: string
}

export interface Transaction {
  id: string
  itemId: string
  type: "inbound" | "outbound" | "sale"
  quantity: number
  date: string
  notes?: string
}

export interface Order {
  id: string
  itemId: string
  quantity: number
  orderDate: string
  status: "pending" | "completed"
  supplierNotes?: string
}

export interface Receipt {
  id: string
  items: Array<{
    itemId: string
    name: string
    quantity: number
    unitPrice: number
    total: number
  }>
  totalAmount: number
  date: string
  receiptNumber: string
}

export interface UserProfile {
  name: string
  email: string
  role: string
  joinDate: string
  password: string
}

interface InventoryStore {
  items: InventoryItem[]
  transactions: Transaction[]
  orders: Order[]
  receipts: Receipt[]
  userProfile: UserProfile
  addItem: (item: Omit<InventoryItem, "id" | "lastUpdated">) => void
  updateItem: (id: string, updates: Partial<InventoryItem>) => void
  deleteItem: (id: string) => void
  addTransaction: (transaction: Omit<Transaction, "id" | "date">) => void
  addOrder: (order: Omit<Order, "id" | "orderDate">) => void
  completeOrder: (orderId: string) => void
  addReceipt: (receipt: Omit<Receipt, "id" | "date" | "receiptNumber">) => Receipt
  getItemById: (id: string) => InventoryItem | undefined
  exportData: () => string
  importData: (data: string) => boolean
  updateUserProfile: (updates: Partial<UserProfile>) => void
  updatePassword: (newPassword: string) => void
}

const InventoryContext = createContext<InventoryStore | undefined>(undefined)

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InventoryItem[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("inventory_items")
      return stored ? JSON.parse(stored) : []
    }
    return []
  })

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("inventory_transactions")
      return stored ? JSON.parse(stored) : []
    }
    return []
  })

  const [orders, setOrders] = useState<Order[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("inventory_orders")
      return stored ? JSON.parse(stored) : []
    }
    return []
  })

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("inventory_receipts")
      return stored ? JSON.parse(stored) : []
    }
    return []
  })

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("user_profile")
      return stored
        ? JSON.parse(stored)
        : {
            name: "Admin User",
            email: "admin@company.com",
            role: "Inventory Manager",
            joinDate: "January 2024",
            password: "admin123",
          }
    }
    return {
      name: "Admin User",
      email: "admin@company.com",
      role: "Inventory Manager",
      joinDate: "January 2024",
      password: "admin123",
    }
  })

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("inventory_items", JSON.stringify(items))
    }
  }, [items])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("inventory_transactions", JSON.stringify(transactions))
    }
  }, [transactions])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("inventory_orders", JSON.stringify(orders))
    }
  }, [orders])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("inventory_receipts", JSON.stringify(receipts))
    }
  }, [receipts])

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("user_profile", JSON.stringify(userProfile))
    }
  }, [userProfile])

  const addItem = useCallback((item: Omit<InventoryItem, "id" | "lastUpdated">) => {
    const id = `item-${Date.now()}`
    const newItem = { ...item, id, lastUpdated: new Date().toISOString() }
    setItems((prev) => [...prev, newItem])
  }, [])

  const updateItem = useCallback((id: string, updates: Partial<InventoryItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates, lastUpdated: new Date().toISOString() } : item)),
    )
  }, [])

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    setTransactions((prev) => prev.filter((tx) => tx.itemId !== id))
  }, [])

  const addTransaction = useCallback(
    (transaction: Omit<Transaction, "id" | "date">) => {
      const id = `tx-${Date.now()}`
      const currentItem = items.find((i) => i.id === transaction.itemId)

      if (!currentItem) return

      const newQuantity =
        transaction.type === "inbound"
          ? currentItem.quantity + transaction.quantity
          : currentItem.quantity - transaction.quantity

      setTransactions((prev) => [...prev, { ...transaction, id, date: new Date().toISOString() }])

      updateItem(transaction.itemId, { quantity: Math.max(0, newQuantity) })
    },
    [items, updateItem],
  )

  const addOrder = useCallback((order: Omit<Order, "id" | "orderDate">) => {
    const id = `order-${Date.now()}`
    const newOrder = { ...order, id, orderDate: new Date().toISOString() }
    setOrders((prev) => [...prev, newOrder])
  }, [])

  const completeOrder = useCallback(
    (orderId: string) => {
      const order = orders.find((o) => o.id === orderId)
      if (!order) return

      addTransaction({
        itemId: order.itemId,
        type: "inbound",
        quantity: order.quantity,
        notes: `Order fulfilled: ${orderId}`,
      })

      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: "completed" as const } : o)))
    },
    [orders, addTransaction],
  )

  const addReceipt = useCallback((receipt: Omit<Receipt, "id" | "date" | "receiptNumber">) => {
    const id = `receipt-${Date.now()}`
    const receiptNumber = `RCP-${Date.now().toString().slice(-8)}`
    const newReceipt = {
      ...receipt,
      id,
      date: new Date().toISOString(),
      receiptNumber,
    }
    setReceipts((prev) => [...prev, newReceipt])
    return newReceipt
  }, [])

  const getItemById = useCallback(
    (id: string) => {
      return items.find((item) => item.id === id)
    },
    [items],
  )

  const exportData = useCallback(() => {
    return JSON.stringify({ items, transactions, orders, receipts }, null, 2)
  }, [items, transactions, orders, receipts])

  const importData = useCallback((data: string) => {
    try {
      const parsed = JSON.parse(data)
      if (Array.isArray(parsed.items)) setItems(parsed.items)
      if (Array.isArray(parsed.transactions)) setTransactions(parsed.transactions)
      if (Array.isArray(parsed.orders)) setOrders(parsed.orders)
      if (Array.isArray(parsed.receipts)) setReceipts(parsed.receipts)
      return true
    } catch {
      return false
    }
  }, [])

  const updateUserProfile = useCallback((updates: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...updates }))
  }, [])

  const updatePassword = useCallback((newPassword: string) => {
    setUserProfile((prev) => ({ ...prev, password: newPassword }))
  }, [])

  const value: InventoryStore = {
    items,
    transactions,
    orders,
    receipts,
    userProfile,
    addItem,
    updateItem,
    deleteItem,
    addTransaction,
    addOrder,
    completeOrder,
    addReceipt,
    getItemById,
    exportData,
    importData,
    updateUserProfile,
    updatePassword,
  }

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

export function useInventoryStore() {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error("useInventoryStore must be used within InventoryProvider")
  }
  return context
}
