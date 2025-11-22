"use client"

import { useState } from "react"
import { useInventoryStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function Profile() {
  const { userProfile, updateUserProfile, updatePassword } = useInventoryStore()

  // Edit Profile state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editName, setEditName] = useState(userProfile.name)

  // Change Password state
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [generatedOtp, setGeneratedOtp] = useState("")
  const [otpSent, setOtpSent] = useState(false)
  const [passwordError, setPasswordError] = useState("")
  const [otpError, setOtpError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")

  // Edit Profile handlers
  const handleEditProfile = () => {
    setEditName(userProfile.name)
    setIsEditDialogOpen(true)
  }

  const handleSaveProfile = () => {
    if (editName.trim()) {
      updateUserProfile({ name: editName.trim() })
      setIsEditDialogOpen(false)
      setSuccessMessage("Profile updated successfully!")
      setTimeout(() => setSuccessMessage(""), 3000)
    }
  }

  // Change Password handlers
  const handleChangePassword = () => {
    setIsPasswordDialogOpen(true)
    setNewPassword("")
    setConfirmPassword("")
    setOtp("")
    setOtpSent(false)
    setPasswordError("")
    setOtpError("")
  }

  const handleSendOtp = () => {
    if (!newPassword || newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters long")
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match")
      return
    }

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString()
    setGeneratedOtp(otp)
    setOtpSent(true)
    setPasswordError("")

    // Simulate sending OTP to email
    alert(`OTP sent to ${userProfile.email}: ${otp}\n\n(In production, this would be sent via email)`)
  }

  const handleVerifyAndChangePassword = () => {
    if (otp !== generatedOtp) {
      setOtpError("Invalid OTP. Please try again.")
      return
    }

    updatePassword(newPassword)
    setIsPasswordDialogOpen(false)
    setSuccessMessage("Password changed successfully!")
    setTimeout(() => setSuccessMessage(""), 3000)

    // Reset all states
    setNewPassword("")
    setConfirmPassword("")
    setOtp("")
    setGeneratedOtp("")
    setOtpSent(false)
    setOtpError("")
  }

  return (
    <div className="p-8 max-w-2xl">
      {successMessage && (
        <div className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-green-600 font-medium">
          {successMessage}
        </div>
      )}

      <div className="bg-card rounded-lg border border-border p-8">
        <div className="flex items-start gap-6 mb-8">
          <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-5xl">👤</div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">{userProfile.name}</h1>
            <p className="text-lg text-muted-foreground mt-2">{userProfile.email}</p>
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Role:</span>
                <span className="text-sm text-foreground">{userProfile.role}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-muted-foreground">Member Since:</span>
                <span className="text-sm text-foreground">{userProfile.joinDate}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6 mt-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Account Settings</h2>
          <div className="space-y-3">
            <button
              onClick={handleEditProfile}
              className="w-full text-left px-4 py-3 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors text-foreground font-medium"
            >
              Edit Profile
            </button>
            <button
              onClick={handleChangePassword}
              className="w-full text-left px-4 py-3 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors text-foreground font-medium"
            >
              Change Password
            </button>
          </div>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>Update your profile information</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Enter your name"
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={userProfile.email} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              {otpSent ? "Enter the OTP sent to your email" : "Enter your new password"}
            </DialogDescription>
          </DialogHeader>

          {!otpSent ? (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 characters)"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
              </div>
              {passwordError && <p className="text-sm text-red-500">{passwordError}</p>}
            </div>
          ) : (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <p className="text-sm text-blue-600">A 4-digit OTP has been sent to {userProfile.email}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="otp">Enter OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 4-digit OTP"
                  className="text-center text-2xl tracking-widest"
                />
              </div>
              {otpError && <p className="text-sm text-red-500">{otpError}</p>}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPasswordDialogOpen(false)}>
              Cancel
            </Button>
            {!otpSent ? (
              <Button onClick={handleSendOtp}>Send OTP</Button>
            ) : (
              <Button onClick={handleVerifyAndChangePassword} disabled={otp.length !== 4}>
                Verify & Change Password
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
