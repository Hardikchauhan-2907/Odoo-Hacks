"use client"

import { useState, useEffect } from "react"
import { InventoryProvider } from "@/lib/store"
import Dashboard from "@/components/dashboard"
import InventoryManagement from "@/components/inventory-management"
import StockTracking from "@/components/stock-tracking"
import Reports from "@/components/reports"
import Settings from "@/components/settings"
import Navigation from "@/components/navigation"
import Profile from "@/components/profile"
import Login from "@/components/login"
import Operations from "@/components/operations"
import OrderManagement from "@/components/order-management"
import ReceiptHistory from "@/components/receipt-history"

function HomeContent() {
  const [activeModule, setActiveModule] = useState<string>("dashboard")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ username: string; password: string } | null>(null)
  const [loginError, setLoginError] = useState("")

  useEffect(() => {
    const storedCredentials = localStorage.getItem("user_credentials")
    if (storedCredentials) {
      const parsed = JSON.parse(storedCredentials)
      setCurrentUser(parsed)
    }
  }, [])

  const handleLogin = (username: string, password: string): boolean => {
    // If user exists, verify credentials
    if (currentUser) {
      if (currentUser.username === username && currentUser.password === password) {
        setIsLoggedIn(true)
        setLoginError("")
        return true
      }
      return false
    }

    // First login - create new account
    if (username && password) {
      const newUser = { username, password }
      setCurrentUser(newUser)
      localStorage.setItem("user_credentials", JSON.stringify(newUser))
      setIsLoggedIn(true)
      setLoginError("")
      return true
    }

    return false
  }

  const renderModule = () => {
    switch (activeModule) {
      case "profile":
        return <Profile />
      case "product-management":
        return <InventoryManagement />
      case "stock-locations":
        return <StockTracking />
      case "operations":
        return <Operations />
      case "order-management":
        return <OrderManagement />
      case "receipt-history":
        return <ReceiptHistory />
      case "reports":
        return <Reports />
      case "settings":
        return <Settings />
      default:
        return <Dashboard />
    }
  }

  const handleLogout = () => {
    setIsLoggedIn(false)
    setActiveModule("dashboard")
    setLoginError("")
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} loginError={loginError} />
  }

  return (
    <div className="flex h-screen bg-background">
      <Navigation activeModule={activeModule} setActiveModule={setActiveModule} onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">{renderModule()}</main>
    </div>
  )
}

export default function Home() {
  return (
    <InventoryProvider>
      <HomeContent />
    </InventoryProvider>
  )
}
