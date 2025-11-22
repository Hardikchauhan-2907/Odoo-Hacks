"use client"

import type React from "react"
import { useState } from "react"
import { useInventoryStore } from "@/lib/store"

export default function InventoryManagement() {
  const { items, addItem, updateItem, deleteItem } = useInventoryStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    quantity: "",
    unitPrice: "",
    reorderLevel: "",
    category: "",
  })

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingId) {
      updateItem(editingId, {
        name: formData.name,
        sku: formData.sku,
        quantity: Number.parseInt(formData.quantity),
        unitPrice: Number.parseFloat(formData.unitPrice),
        reorderLevel: Number.parseInt(formData.reorderLevel),
        category: formData.category,
      })
      setEditingId(null)
    } else {
      addItem({
        name: formData.name,
        sku: formData.sku,
        quantity: Number.parseInt(formData.quantity),
        unitPrice: Number.parseFloat(formData.unitPrice),
        reorderLevel: Number.parseInt(formData.reorderLevel),
        category: formData.category,
      })
    }

    setFormData({ name: "", sku: "", quantity: "", unitPrice: "", reorderLevel: "", category: "" })
    setIsAddingItem(false)
  }

  const startEdit = (item: any) => {
    setFormData({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity.toString(),
      unitPrice: item.unitPrice.toString(),
      reorderLevel: item.reorderLevel.toString(),
      category: item.category,
    })
    setEditingId(item.id)
    setIsAddingItem(true)
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Inventory Management</h2>
          <p className="text-muted-foreground mt-1">Add, edit, and manage inventory items</p>
        </div>
        <button
          onClick={() => {
            setIsAddingItem(!isAddingItem)
            setEditingId(null)
            setFormData({ name: "", sku: "", quantity: "", unitPrice: "", reorderLevel: "", category: "" })
          }}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition"
        >
          ➕ Add Item
        </button>
      </div>

      {/* Add/Edit Form */}
      {isAddingItem && (
        <div className="bg-card rounded-lg shadow border border-border p-6 mb-8">
          <h3 className="font-semibold text-lg mb-4">{editingId ? "Edit Item" : "Add New Item"}</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Item Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">SKU</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Category</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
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
              <label className="block text-sm font-medium mb-1">Unit Price</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Reorder Level</label>
              <input
                type="number"
                required
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition"
              >
                {editingId ? "Update Item" : "Add Item"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAddingItem(false)
                  setEditingId(null)
                  setFormData({ name: "", sku: "", quantity: "", unitPrice: "", reorderLevel: "", category: "" })
                }}
                className="px-4 py-2 bg-muted text-foreground rounded-lg hover:opacity-90 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6 relative">
        <span className="absolute left-3 top-3 text-muted-foreground">🔍</span>
        <input
          type="text"
          placeholder="Search by name or SKU..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Items Table */}
      <div className="bg-card rounded-lg shadow border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/30">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">SKU</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Category</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Quantity</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Unit Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Total Value</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => {
                  const isLowStock = item.quantity < item.reorderLevel
                  return (
                    <tr key={item.id} className="border-t border-border hover:bg-muted/20">
                      <td className="px-6 py-4 text-sm font-medium">{item.name}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{item.sku}</td>
                      <td className="px-6 py-4 text-sm">{item.category}</td>
                      <td className="px-6 py-4 text-sm">{item.quantity}</td>
                      <td className="px-6 py-4 text-sm">${item.unitPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        ${(item.quantity * item.unitPrice).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                            isLowStock ? "bg-destructive/30 text-destructive" : "bg-chart-2/30 text-chart-2"
                          }`}
                        >
                          {isLowStock ? "Low Stock" : "In Stock"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <button
                          onClick={() => startEdit(item)}
                          className="text-primary hover:text-primary/80 transition"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteItem(item.id)}
                          className="text-destructive hover:text-destructive/80 transition"
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-muted-foreground">
                    {searchTerm ? "No items found" : "No items yet. Add one to get started!"}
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
