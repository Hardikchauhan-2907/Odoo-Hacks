"use client"

import { useState } from "react"

interface NavigationProps {
  activeModule: string
  setActiveModule: (module: string) => void
  onLogout?: () => void
}

export default function Navigation({ activeModule, setActiveModule, onLogout }: NavigationProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>("products")
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const categories = [
    {
      id: "products",
      label: "Products",
      icon: "📦",
      items: [
        { id: "product-management", label: "Manage Inventory" },
        { id: "stock-locations", label: "Stock Tracking" },
      ],
    },
    {
      id: "operations",
      label: "Operations",
      icon: "🔄",
      items: [
        { id: "operations", label: "Sales & Operations" },
        { id: "order-management", label: "Order Management" },
        { id: "receipt-history", label: "Receipt History" },
      ],
    },
  ]

  const mainModules = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "reports", label: "Reports", icon: "📋" },
    { id: "settings", label: "Settings", icon: "⚙️" },
  ]

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(expandedCategory === categoryId ? null : categoryId)
  }

  const handleLogout = () => {
    setShowProfileMenu(false)
    onLogout?.()
  }

  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground shadow-lg border-r border-sidebar-border flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold text-balance">IMS</h1>
        <p className="text-sm text-sidebar-foreground/60 mt-1">Inventory Management</p>
      </div>

      <nav className="mt-8 space-y-2 px-4 flex-1 overflow-y-auto">
        <div className="space-y-2 mb-6">
          {mainModules.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setActiveModule(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                activeModule === id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/20"
              }`}
            >
              <span className="text-xl">{icon}</span>
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>

        <div className="border-t border-sidebar-border pt-4 space-y-2">
          {categories.map(({ id, label, icon, items }) => (
            <div key={id}>
              <button
                onClick={() => toggleCategory(id)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left text-sidebar-foreground/70 hover:bg-sidebar-accent/20"
              >
                <span className="text-xl">{icon}</span>
                <span className="font-medium flex-1">{label}</span>
                <span className="text-xs transition-transform">{expandedCategory === id ? "▼" : "▶"}</span>
              </button>

              {expandedCategory === id && (
                <div className="space-y-1 pl-2 mt-1">
                  {items.map(({ id: itemId, label: itemLabel }) => (
                    <button
                      key={itemId}
                      onClick={() => setActiveModule(itemId)}
                      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm ${
                        activeModule === itemId
                          ? "bg-sidebar-primary/80 text-sidebar-primary-foreground font-medium"
                          : "text-sidebar-foreground/60 hover:bg-sidebar-accent/20"
                      }`}
                    >
                      <span className="text-xs ml-1">●</span>
                      <span>{itemLabel}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-sidebar-border space-y-3 p-4">
        <button
          onClick={() => {
            setActiveModule("profile")
            setShowProfileMenu(false)
          }}
          className="w-full bg-sidebar-accent/20 hover:bg-sidebar-accent/40 rounded-lg p-3 transition-colors text-left"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-sidebar-primary flex items-center justify-center text-sm font-bold text-sidebar-primary-foreground">
              👤
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">Admin User</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">admin@company.com</p>
            </div>
          </div>
          <span className="text-xs text-sidebar-primary">View Profile →</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-left text-sm text-sidebar-foreground/70 hover:bg-destructive/20 hover:text-destructive font-medium"
        >
          <span className="text-lg">🚪</span>
          <span>Logout</span>
        </button>
      </div>

      <div className="border-t border-sidebar-border bg-sidebar p-4">
        <p className="text-xs text-sidebar-foreground/50">v1.0 • Real-time Stock Management</p>
      </div>
    </aside>
  )
}
