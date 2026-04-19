'use client'

import { create } from 'zustand'
import * as Types from '../types'
import { apiClient } from '../lib/api'

interface AuthStore {
  user: Types.User | null
  profile: Types.UserProfile | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  
  // Actions
  register: (data: Types.RegisterData) => Promise<void>
  verifyOTP: (data: Types.OTPVerifyData) => Promise<void>
  login: (data: Types.LoginData) => Promise<void>
  logout: () => Promise<void>
  fetchCurrentUser: () => Promise<void>
  fetchMyProfile: () => Promise<void>
  createProfile: (data: Partial<Types.UserProfile>) => Promise<void>
  updateProfile: (data: Partial<Types.UserProfile>) => Promise<void>
  updateAvatar: (config: Types.AvatarConfig) => Promise<void>
  changeInteractionMode: (mode: Types.InteractionMode) => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  profile: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  register: async (data) => {
    set({ isLoading: true, error: null })
    try {
      await apiClient.register(data)
      set({ isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Registration failed' })
      throw error
    }
  },

  verifyOTP: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const response = await apiClient.verifyOTP(data)
      set({ user: response.user, isAuthenticated: true, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'OTP verification failed' })
      throw error
    }
  },

  login: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const response = await apiClient.login(data)
      set({ user: response.user, isAuthenticated: true, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Login failed' })
      throw error
    }
  },

  logout: async () => {
    set({ isLoading: true, error: null })
    try {
      await apiClient.logout()
      set({ user: null, profile: null, isAuthenticated: false, isLoading: false })
    } catch (error: any) {
      set({ error: error.response?.data?.detail || 'Logout failed' })
      throw error
    }
  },

  fetchCurrentUser: async () => {
    set({ isLoading: true })
    try {
      const user = await apiClient.getCurrentUser()
      set({ user, isAuthenticated: true, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to fetch user' })
    }
  },

  fetchMyProfile: async () => {
    set({ isLoading: true })
    try {
      const profile = await apiClient.getMyProfile()
      set({ profile, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to fetch profile' })
    }
  },

  createProfile: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const profile = await apiClient.createProfile(data)
      set({ profile, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to create profile' })
      throw error
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null })
    try {
      const profile = await apiClient.updateProfile(data)
      set({ profile, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to update profile' })
      throw error
    }
  },

  updateAvatar: async (config) => {
    set({ isLoading: true, error: null })
    try {
      const profile = await apiClient.updateAvatar(config)
      set({ profile, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to update avatar' })
      throw error
    }
  },

  changeInteractionMode: async (mode) => {
    set({ isLoading: true, error: null })
    try {
      const user = await apiClient.changeInteractionMode(mode)
      set({ user, isLoading: false })
    } catch (error: any) {
      set({ isLoading: false, error: error.response?.data?.detail || 'Failed to change mode' })
      throw error
    }
  },

  clearError: () => set({ error: null }),
}))

      // Check if token exists and fetch user data
    } catch (error) {
      console.error('Auth check error:', error)
    } finally {
      set({ isLoading: false })
    }
  },
}))
