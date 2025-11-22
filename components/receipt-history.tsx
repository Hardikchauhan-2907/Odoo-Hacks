"use client"

import { useState } from "react"
import { useInventoryStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Receipt } from "@/lib/store"

export default function ReceiptHistory() {
  const { receipts } = useInventoryStore()
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null)
  const [showReceiptDialog, setShowReceiptDialog] = useState(false)

  const handleViewReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt)
    setShowReceiptDialog(true)
  }

  const handlePrintReceipt = () => {
    window.print()
  }

  const sortedReceipts = [...receipts].reverse()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Receipt History</h2>
        <p className="text-muted-foreground mt-1">View and reprint past receipts</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Total Receipts</div>
          <div className="text-3xl font-bold">{receipts.length}</div>
        </div>
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Total Sales</div>
          <div className="text-3xl font-bold text-chart-2">
            ${receipts.reduce((sum, r) => sum + r.totalAmount, 0).toFixed(2)}
          </div>
        </div>
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <div className="text-sm text-muted-foreground mb-1">Items Sold</div>
          <div className="text-3xl font-bold text-primary">
            {receipts.reduce((sum, r) => sum + r.items.reduce((s, i) => s + i.quantity, 0), 0)}
          </div>
        </div>
      </div>

      {/* Receipt List */}
      <div className="bg-card rounded-lg shadow border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-lg">All Receipts</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Receipt No.</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Items</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Total Amount</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedReceipts.length > 0 ? (
                sortedReceipts.map((receipt) => (
                  <tr key={receipt.id} className="border-t border-border hover:bg-muted/20">
                    <td className="px-6 py-4 text-sm font-mono">{receipt.receiptNumber}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(receipt.date).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">{receipt.items.map((item) => item.name).join(", ")}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-chart-2">${receipt.totalAmount.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm">
                      <Button size="sm" variant="outline" onClick={() => handleViewReceipt(receipt)}>
                        View Receipt
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No receipts generated yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Dialog */}
      <Dialog open={showReceiptDialog} onOpenChange={setShowReceiptDialog}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Receipt Details</DialogTitle>
            <DialogDescription>Transaction receipt</DialogDescription>
          </DialogHeader>

          {selectedReceipt && (
            <div id="receipt-content" className="print:p-8">
              <div className="bg-card border border-border rounded-lg p-6 space-y-6">
                {/* Receipt Header */}
                <div className="text-center border-b border-border pb-4">
                  <h2 className="text-2xl font-bold">Inventory Management System</h2>
                  <p className="text-muted-foreground text-sm">Sales Receipt</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Receipt No: <strong>{selectedReceipt.receiptNumber}</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Date: {new Date(selectedReceipt.date).toLocaleString()}
                  </p>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  <h3 className="font-semibold">Items Purchased:</h3>
                  {selectedReceipt.items.map((item, index) => (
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
                    <span className="text-3xl font-bold text-primary">${selectedReceipt.totalAmount.toFixed(2)}</span>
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
