"use client"

import type React from "react"

import { useState, useMemo } from "react"
import { useInventoryStore } from "@/lib/store"

export default function StockTracking() {
  const { items, transactions, addTransaction } = useInventoryStore()
  const [isCreating, setIsCreating] = useState(false)
  const [formData, setFormData] = useState({
    itemId: "",
    type: "inbound" as "inbound" | "outbound",
    quantity: "",
    notes: "",
  })

  const stockAvailability = useMemo(() => {
    return items.map((item) => {
      const isLowStock = item.quantity < item.reorderLevel
      const isOutOfStock = item.quantity === 0
      let status: "In Stock" | "Low Stock" | "Out of Stock" = "In Stock"
      let statusColor = "bg-chart-2/30 text-chart-2"

      if (isOutOfStock) {
        status = "Out of Stock"
        statusColor = "bg-destructive/30 text-destructive"
      } else if (isLowStock) {
        status = "Low Stock"
        statusColor = "bg-amber-500/30 text-amber-600"
      }

      return {
        ...item,
        status,
        statusColor,
        totalValue: item.quantity * item.unitPrice,
        stockPercentage: item.reorderLevel > 0 ? Math.min((item.quantity / (item.reorderLevel * 2)) * 100, 100) : 100,
      }
    })
  }, [items])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.itemId && formData.quantity) {
      addTransaction({
        itemId: formData.itemId,
        type: formData.type,
        quantity: Number.parseInt(formData.quantity),
        notes: formData.notes,
      })
      setFormData({ itemId: "", type: "inbound", quantity: "", notes: "" })
      setIsCreating(false)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Stock Tracking</h2>
          <p className="text-muted-foreground mt-1">Monitor stock levels and record transactions</p>
        </div>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
        >
          ➕ New Transaction
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Total Products</div>
          <div className="text-3xl font-bold">{items.length}</div>
        </div>
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Low Stock Items</div>
          <div className="text-3xl font-bold text-amber-600">
            {stockAvailability.filter((item) => item.status === "Low Stock").length}
          </div>
        </div>
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Out of Stock</div>
          <div className="text-3xl font-bold text-destructive">
            {stockAvailability.filter((item) => item.status === "Out of Stock").length}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-lg shadow border border-border mb-8">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Current Stock Availability</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Product Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">SKU</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Current Stock</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Reorder Level</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Stock Level</th>
              </tr>
            </thead>
            <tbody>
              {stockAvailability.length > 0 ? (
                stockAvailability.map((item) => (
                  <tr key={item.id} className="border-t border-border hover:bg-muted/20">
                    <td className="px-6 py-4 text-sm font-medium">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{item.sku}</td>
                    <td className="px-6 py-4 text-sm">{item.category || "-"}</td>
                    <td className="px-6 py-4 text-sm font-semibold">{item.quantity}</td>
                    <td className="px-6 py-4 text-sm">{item.reorderLevel}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${item.statusColor}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            item.status === "Out of Stock"
                              ? "bg-destructive"
                              : item.status === "Low Stock"
                                ? "bg-amber-500"
                                : "bg-chart-2"
                          }`}
                          style={{ width: `${item.stockPercentage}%` }}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                    No products in inventory yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Form */}
      {isCreating && (
        <div className="bg-card rounded-lg shadow border border-border p-6 mb-8">
          <h3 className="font-semibold text-lg mb-4">Record Transaction</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Item</label>
              <select
                required
                value={formData.itemId}
                onChange={(e) => setFormData({ ...formData, itemId: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Select an item</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (SKU: {item.sku}) - Current: {item.quantity}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as "inbound" | "outbound" })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="inbound">Inbound (Receive)</option>
                <option value="outbound">Outbound (Ship)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Quantity</label>
              <input
                type="number"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <input
                type="text"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Optional notes..."
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
              >
                Record Transaction
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false)
                  setFormData({ itemId: "", type: "inbound", quantity: "", notes: "" })
                }}
                className="px-4 py-2 bg-muted text-foreground rounded-lg hover:opacity-90 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* All Transactions */}
      <div className="bg-card rounded-lg shadow border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Transaction History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Item</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Type</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? (
                [...transactions].reverse().map((tx) => {
                  const item = items.find((i) => i.id === tx.itemId)
                  return (
                    <tr key={tx.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-medium">{item?.name || "Unknown"}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                            tx.type === "inbound" ? "bg-chart-2/30 text-chart-2" : "bg-destructive/30 text-destructive"
                          }`}
                        >
                          {tx.type === "inbound" ? "INBOUND" : "OUTBOUND"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">{tx.quantity}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{new Date(tx.date).toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{tx.notes || "-"}</td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No transactions recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
