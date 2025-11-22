"use client"

import { useInventoryStore } from "@/lib/store"
import { useMemo } from "react"

export default function Dashboard() {
  const { items, transactions, orders, receipts } = useInventoryStore()

  const stats = useMemo(() => {
    const totalItems = items.length
    const lowStockItems = items.filter((item) => item.quantity <= item.reorderLevel && item.quantity > 0).length
    const outOfStockItems = items.filter((item) => item.quantity === 0).length
    const totalValue = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
    const totalSales = receipts.reduce((sum, receipt) => sum + receipt.totalAmount, 0)
    const pendingOrders = orders.filter((o) => o.status === "pending").length

    return {
      totalItems,
      lowStockItems,
      outOfStockItems,
      totalValue,
      totalSales,
      pendingOrders,
    }
  }, [items, receipts, orders])

  const recentTransactions = transactions.slice(-5).reverse()
  const recentReceipts = receipts.slice(-5).reverse()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Dashboard</h2>
        <p className="text-muted-foreground mt-1">Real-time inventory overview and analytics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard label="Total Products" value={stats.totalItems} icon="📦" color="bg-primary/10" />
        <KPICard label="Low Stock Alerts" value={stats.lowStockItems} icon="⚠️" color="bg-amber-500/10" />
        <KPICard label="Out of Stock" value={stats.outOfStockItems} icon="❌" color="bg-destructive/10" />
        <KPICard label="Pending Orders" value={stats.pendingOrders} icon="📋" color="bg-chart-3/10" />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Inventory Value</h3>
            <span className="text-2xl">💰</span>
          </div>
          <p className="text-4xl font-bold text-primary">${stats.totalValue.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground mt-2">Total value of all products in stock</p>
        </div>

        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Total Sales</h3>
            <span className="text-2xl">💵</span>
          </div>
          <p className="text-4xl font-bold text-chart-2">${stats.totalSales.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground mt-2">Revenue from {receipts.length} sales</p>
        </div>
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-card rounded-lg shadow border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="font-semibold text-lg">Recent Transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Item</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Qty</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((tx) => {
                    const item = items.find((i) => i.id === tx.itemId)
                    return (
                      <tr key={tx.id} className="border-t border-border hover:bg-muted/20">
                        <td className="px-6 py-4 text-sm">{item?.name || "Unknown"}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                              tx.type === "inbound"
                                ? "bg-chart-2/30 text-chart-2"
                                : tx.type === "sale"
                                  ? "bg-primary/30 text-primary"
                                  : "bg-destructive/30 text-destructive"
                            }`}
                          >
                            {tx.type === "inbound" ? "IN" : tx.type === "sale" ? "SALE" : "OUT"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm">{tx.quantity}</td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">
                      No transactions yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-card rounded-lg shadow border border-border">
          <div className="p-6 border-b border-border">
            <h3 className="font-semibold text-lg">Recent Sales</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Receipt No.</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Items</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentReceipts.length > 0 ? (
                  recentReceipts.map((receipt) => (
                    <tr key={receipt.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-mono">{receipt.receiptNumber}</td>
                      <td className="px-6 py-4 text-sm">
                        {receipt.items.reduce((sum, item) => sum + item.quantity, 0)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-chart-2">
                        ${receipt.totalAmount.toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">
                      No sales yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockItems > 0 && (
        <div className="mt-6 bg-amber-500/10 border border-amber-500/30 rounded-lg p-6">
          <div className="flex items-start gap-4">
            <span className="text-3xl">⚠️</span>
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-amber-600">Low Stock Alert</h3>
              <p className="text-sm text-muted-foreground mt-1">
                You have {stats.lowStockItems} product{stats.lowStockItems > 1 ? "s" : ""} running low on stock.
                Consider placing reorders to maintain adequate inventory levels.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function KPICard({ label, value, icon, color }: { label: string; value: any; icon: string; color: string }) {
  return (
    <div className={`${color} rounded-lg p-6 border border-border`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )
}
