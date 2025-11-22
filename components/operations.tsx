"use client"

import type React from "react"
import { useState } from "react"
import { useInventoryStore } from "@/lib/store"
import type { InventoryItem, Receipt } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function Operations() {
  const { items, addTransaction, addOrder, addReceipt } = useInventoryStore()
  const [saleFormData, setSaleFormData] = useState({
    itemId: "",
    quantity: "",
  })
  const [showReorderAlert, setShowReorderAlert] = useState(false)
  const [reorderItem, setReorderItem] = useState<InventoryItem | null>(null)
  const [orderFormData, setOrderFormData] = useState({
    quantity: "",
    supplierNotes: "",
  })
  const [currentReceipt, setCurrentReceipt] = useState<Receipt | null>(null)
  const [showReceiptDialog, setShowReceiptDialog] = useState(false)

  const handleSaleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!saleFormData.itemId || !saleFormData.quantity) return

    const item = items.find((i) => i.id === saleFormData.itemId)
    if (!item) return

    const saleQuantity = Number.parseInt(saleFormData.quantity)

    if (saleQuantity > item.quantity) {
      alert("Not enough stock available!")
      return
    }

    // Record the sale transaction
    addTransaction({
      itemId: saleFormData.itemId,
      type: "sale",
      quantity: saleQuantity,
      notes: "Sale transaction",
    })

    // Generate receipt
    const receipt = addReceipt({
      items: [
        {
          itemId: item.id,
          name: item.name,
          quantity: saleQuantity,
          unitPrice: item.unitPrice,
          total: saleQuantity * item.unitPrice,
        },
      ],
      totalAmount: saleQuantity * item.unitPrice,
    })

    setCurrentReceipt(receipt)

    // Check if item reaches reorder level after sale
    const newQuantity = item.quantity - saleQuantity
    if (newQuantity <= item.reorderLevel && newQuantity > 0) {
      setReorderItem(item)
      setShowReorderAlert(true)
    } else if (newQuantity === 0) {
      setReorderItem(item)
      setShowReorderAlert(true)
    }

    setSaleFormData({ itemId: "", quantity: "" })
  }

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!reorderItem || !orderFormData.quantity) return

    addOrder({
      itemId: reorderItem.id,
      quantity: Number.parseInt(orderFormData.quantity),
      status: "pending",
      supplierNotes: orderFormData.supplierNotes,
    })

    setShowReorderAlert(false)
    setOrderFormData({ quantity: "", supplierNotes: "" })
    setReorderItem(null)

    alert("Reorder placed successfully!")

    // Show receipt dialog after order is placed
    setShowReceiptDialog(true)
  }

  const handlePrintReceipt = () => {
    window.print()
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Operations</h2>
        <p className="text-muted-foreground mt-1">Process sales and manage stock operations</p>
      </div>

      {/* Sales Form */}
      <div className="bg-card rounded-lg shadow border border-border p-6 mb-8">
        <h3 className="font-semibold text-lg mb-4">Process Sale</h3>
        <form onSubmit={handleSaleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Select Product</label>
            <select
              required
              value={saleFormData.itemId}
              onChange={(e) => setSaleFormData({ ...saleFormData, itemId: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
            >
              <option value="">Choose a product...</option>
              {items
                .filter((item) => item.quantity > 0)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - Stock: {item.quantity} - ${item.unitPrice.toFixed(2)}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Quantity</label>
            <input
              type="number"
              min="1"
              required
              value={saleFormData.quantity}
              onChange={(e) => setSaleFormData({ ...saleFormData, quantity: e.target.value })}
              className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
              placeholder="Enter quantity"
            />
          </div>
          <div className="col-span-full">
            {saleFormData.itemId && saleFormData.quantity && (
              <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Total Amount:</span>
                  <span className="text-2xl font-bold text-primary">
                    $
                    {(
                      (items.find((i) => i.id === saleFormData.itemId)?.unitPrice || 0) *
                      Number.parseInt(saleFormData.quantity || "0")
                    ).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
          <div className="col-span-full">
            <Button type="submit" className="w-full md:w-auto">
              Complete Sale
            </Button>
          </div>
        </form>
      </div>

      {/* Reorder Alert Dialog */}
      <Dialog open={showReorderAlert} onOpenChange={setShowReorderAlert}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-destructive">⚠️ Low Stock Alert!</DialogTitle>
            <DialogDescription>
              {reorderItem && (
                <div className="mt-4">
                  <p className="mb-2">
                    <strong>{reorderItem.name}</strong> has reached its reorder level.
                  </p>
                  <div className="bg-muted p-3 rounded-lg space-y-1 text-sm">
                    <p>
                      Current Stock: <strong>{reorderItem.quantity}</strong>
                    </p>
                    <p>
                      Reorder Level: <strong>{reorderItem.reorderLevel}</strong>
                    </p>
                    <p>
                      SKU: <strong>{reorderItem.sku}</strong>
                    </p>
                  </div>
                  <p className="mt-4 text-foreground">Would you like to place a reorder?</p>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleOrderSubmit}>
            <div className="space-y-4 py-4">
              <div>
                <label className="block text-sm font-medium mb-1">Order Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={orderFormData.quantity}
                  onChange={(e) => setOrderFormData({ ...orderFormData, quantity: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  placeholder="Enter quantity to order"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Supplier Notes (Optional)</label>
                <textarea
                  value={orderFormData.supplierNotes}
                  onChange={(e) => setOrderFormData({ ...orderFormData, supplierNotes: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-background"
                  placeholder="Add notes for supplier..."
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowReorderAlert(false)
                  setOrderFormData({ quantity: "", supplierNotes: "" })
                  setReorderItem(null)
                }}
              >
                Skip
              </Button>
              <Button type="submit">Place Order</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={showReceiptDialog} onOpenChange={setShowReceiptDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Sale Receipt</DialogTitle>
            <DialogDescription>Transaction completed successfully</DialogDescription>
          </DialogHeader>

          {currentReceipt && (
            <div id="receipt-content" className="print:p-8">
              <div className="bg-card border border-border rounded-lg p-6 space-y-6">
                {/* Receipt Header */}
                <div className="text-center border-b border-border pb-4">
                  <h2 className="text-2xl font-bold">Inventory Management System</h2>
                  <p className="text-muted-foreground text-sm">Sales Receipt</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Receipt No: <strong>{currentReceipt.receiptNumber}</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Date: {new Date(currentReceipt.date).toLocaleString()}
                  </p>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  <h3 className="font-semibold">Items Purchased:</h3>
                  {currentReceipt.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2 border-b border-border">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-semibold">${item.total.toFixed(2)}</p>
                    </div>
                  ))}
                </div>

                {/* Total */}
                <div className="border-t-2 border-primary pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold">Total Amount:</span>
                    <span className="text-3xl font-bold text-primary">${currentReceipt.totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center text-sm text-muted-foreground border-t border-border pt-4">
                  <p>Thank you for your business!</p>
                  <p className="text-xs mt-2">This is a computer-generated receipt</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="print:hidden">
            <Button variant="outline" onClick={() => setShowReceiptDialog(false)}>
              Close
            </Button>
            <Button onClick={handlePrintReceipt}>🖨️ Print Receipt</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Recent Sales */}
      <div className="bg-card rounded-lg shadow border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">Quick Stats</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-primary/10 rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Total Products</p>
              <p className="text-2xl font-bold text-primary">{items.length}</p>
            </div>
            <div className="bg-chart-2/10 rounded-lg p-4">
              <p className="text-sm text-muted-foreground">In Stock</p>
              <p className="text-2xl font-bold text-chart-2">
                {items.filter((i) => i.quantity > i.reorderLevel).length}
              </p>
            </div>
            <div className="bg-destructive/10 rounded-lg p-4">
              <p className="text-sm text-muted-foreground">Low Stock</p>
              <p className="text-2xl font-bold text-destructive">
                {items.filter((i) => i.quantity <= i.reorderLevel).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #receipt-content,
          #receipt-content * {
            visibility: visible;
          }
          #receipt-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </div>
  )
}
