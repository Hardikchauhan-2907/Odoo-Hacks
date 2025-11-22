"use client"

import type React from "react"

import { useState } from "react"

interface LoginProps {
  onLogin: (username: string, password: string) => boolean
  loginError?: string
}

export default function Login({ onLogin, loginError }: LoginProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(loginError || "")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!username.trim()) {
      setError("Username is required")
      return
    }
    if (!password.trim()) {
      setError("Password is required")
      return
    }

    const isValid = onLogin(username, password)
    if (!isValid) {
      setError("Invalid username or password")
      setPassword("")
    }
  }

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-background to-background/80">
      <div className="w-full max-w-md">
        <div className="bg-card rounded-lg border border-border shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">📦</div>
            <h1 className="text-3xl font-bold text-foreground">IMS</h1>
            <p className="text-muted-foreground mt-2">Inventory Management System</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Username</label>
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-background border border-border focus-within:border-primary transition-colors">
                <span className="text-lg">👤</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Password</label>
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-background border border-border focus-within:border-primary transition-colors">
                <span className="text-lg">🔐</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      handleSubmit(e as any)
                    }
                  }}
                />
              </div>
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-6 px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-semibold flex items-center justify-center gap-2"
            >
              <span>🔓</span>
              <span>Login</span>
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-xs text-muted-foreground text-center">
              Demo credentials: Create an account with any username and password on first login
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
