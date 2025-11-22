"use client"

import { useInventoryStore } from "@/lib/store"

export default function Reports() {
  const { items, transactions } = useInventoryStore()

  const lowStockItems = items.filter((item) => item.quantity < item.reorderLevel)
  const highMovers = items
    .sort((a, b) => {
      const aTx = transactions.filter((t) => t.itemId === a.id).length
      const bTx = transactions.filter((t) => t.itemId === b.id).length
      return bTx - aTx
    })
    .slice(0, 5)

  const inboundCount = transactions.filter((t) => t.type === "inbound").reduce((sum, t) => sum + t.quantity, 0)
  const outboundCount = transactions.filter((t) => t.type === "outbound").reduce((sum, t) => sum + t.quantity, 0)
  const totalValue = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Reports & Analytics</h2>
        <p className="text-muted-foreground mt-1">Inventory insights and trends</p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <ReportCard label="Total Inventory Value" value={`$${totalValue.toFixed(2)}`} icon="💰" color="bg-chart-2/5" />
        <ReportCard label="Total Inbound" value={inboundCount} icon="📥" color="bg-primary/5" />
        <ReportCard label="Total Outbound" value={outboundCount} icon="📤" color="bg-chart-4/5" />
        <ReportCard label="Low Stock Items" value={lowStockItems.length} icon="⚠️" color="bg-destructive/5" />
      </div>

      {/* Low Stock Report */}
      <div className="bg-card rounded-lg shadow border border-border mb-8">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <span>⚠️</span>
            Low Stock Alert
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Item</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Current</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Reorder Level</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Deficit</th>
              </tr>
            </thead>
            <tbody>
              {lowStockItems.length > 0 ? (
                lowStockItems.map((item) => (
                  <tr key={item.id} className="border-t border-border hover:bg-muted/20">
                    <td className="px-6 py-4 text-sm font-medium">{item.name}</td>
                    <td className="px-6 py-4 text-sm">{item.quantity}</td>
                    <td className="px-6 py-4 text-sm">{item.reorderLevel}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-destructive">
                      {item.reorderLevel - item.quantity}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    All items are well stocked!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* High Movers */}
      <div className="bg-card rounded-lg shadow border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Top Movers (Most Transactions)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Item</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Transactions</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Current Stock</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Value</th>
              </tr>
            </thead>
            <tbody>
              {highMovers.length > 0 ? (
                highMovers.map((item) => {
                  const txCount = transactions.filter((t) => t.itemId === item.id).length
                  return (
                    <tr key={item.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-medium">{item.name}</td>
                      <td className="px-6 py-4 text-sm">{txCount}</td>
                      <td className="px-6 py-4 text-sm">{item.quantity}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        ${(item.quantity * item.unitPrice).toFixed(2)}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    No transaction data available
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

function ReportCard({ label, value, icon, color }: { label: string; value: any; icon: string; color: string }) {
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
