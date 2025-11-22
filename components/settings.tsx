"use client"

import type React from "react"

import { useState } from "react"
import { useInventoryStore } from "@/lib/store"

export default function Settings() {
  const { items, transactions, exportData, importData } = useInventoryStore()
  const [importMessage, setImportMessage] = useState("")

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        if (importData(content)) {
          setImportMessage("Data imported successfully!")
          setTimeout(() => setImportMessage(""), 3000)
        } else {
          setImportMessage("Error importing data. Please check the file format.")
        }
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold">Settings</h2>
        <p className="text-muted-foreground mt-1">Manage your inventory data and system preferences</p>
      </div>

      {/* Data Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Export Section */}
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <span>📥</span>
            Export Data
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Download your inventory data as a JSON file for backup or migration purposes.
          </p>
          <button
            onClick={handleExport}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition font-medium"
          >
            Export Backup
          </button>
          <p className="text-xs text-muted-foreground mt-3">
            Current: {items.length} items, {transactions.length} transactions
          </p>
        </div>

        {/* Import Section */}
        <div className="bg-card rounded-lg shadow border border-border p-6">
          <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
            <span>📤</span>
            Import Data
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Import a previously exported inventory file to restore or migrate data.
          </p>
          <label className="w-full px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition font-medium cursor-pointer inline-block text-center">
            Choose File
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {importMessage && (
            <p
              className={`text-xs mt-3 ${importMessage.includes("successfully") ? "text-chart-2" : "text-destructive"}`}
            >
              {importMessage}
            </p>
          )}
        </div>
      </div>

      {/* System Info */}
      <div className="bg-card rounded-lg shadow border border-border p-6 mt-8">
        <h3 className="font-semibold text-lg mb-4">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Total Items</p>
            <p className="text-2xl font-bold mt-2">{items.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Transactions</p>
            <p className="text-2xl font-bold mt-2">{transactions.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Inventory Value</p>
            <p className="text-2xl font-bold mt-2">
              ${items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0).toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-6 mt-8">
        <h3 className="font-semibold text-lg text-destructive mb-2 flex items-center gap-2">
          <span>🗑️</span>
          Danger Zone
        </h3>
        <p className="text-sm text-destructive/70 mb-4">
          These actions are irreversible. Please export your data before proceeding.
        </p>
        <button
          disabled
          className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg opacity-50 cursor-not-allowed font-medium"
        >
          Clear All Data
        </button>
        <p className="text-xs text-destructive/60 mt-2">Feature disabled as safety measure. Export data first.</p>
      </div>
    </div>
  )
}
