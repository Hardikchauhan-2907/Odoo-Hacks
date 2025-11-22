"use client"

import { useInventoryStore } from "@/lib/store"
import { Button } from "@/components/ui/button"

export default function OrderManagement() {
  const { orders, items, completeOrder } = useInventoryStore()

  const pendingOrders = orders.filter((o) => o.status === "pending")
  const completedOrders = orders.filter((o) => o.status === "completed")

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Order Management</h2>
        <p className="text-muted-foreground mt-1">Track and manage restock orders</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Pending Orders</div>
          <div className="text-3xl font-bold text-amber-600">{pendingOrders.length}</div>
        </div>
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Completed Orders</div>
          <div className="text-3xl font-bold text-chart-2">{completedOrders.length}</div>
        </div>
      </div>

      {/* Pending Orders */}
      <div className="bg-card rounded-lg shadow border border-border mb-8">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Pending Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Order ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Product</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Order Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Notes</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingOrders.length > 0 ? (
                pendingOrders.map((order) => {
                  const item = items.find((i) => i.id === order.itemId)
                  return (
                    <tr key={order.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-mono text-muted-foreground">
                        {order.id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">{item?.name || "Unknown"}</td>
                      <td className="px-6 py-4 text-sm">{order.quantity}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{order.supplierNotes || "-"}</td>
                      <td className="px-6 py-4 text-sm">
                        <Button size="sm" onClick={() => completeOrder(order.id)} variant="default">
                          Mark Complete
                        </Button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    No pending orders
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Completed Orders */}
      <div className="bg-card rounded-lg shadow border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Completed Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Order ID</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Product</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Order Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {completedOrders.length > 0 ? (
                completedOrders.map((order) => {
                  const item = items.find((i) => i.id === order.itemId)
                  return (
                    <tr key={order.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-mono text-muted-foreground">
                        {order.id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium">{item?.name || "Unknown"}</td>
                      <td className="px-6 py-4 text-sm">{order.quantity}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="inline-block px-2 py-1 rounded text-xs font-semibold bg-chart-2/30 text-chart-2">
                          COMPLETED
                        </span>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No completed orders yet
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
