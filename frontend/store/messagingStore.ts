import { create } from 'zustand'
import { Message, Match } from '@/types'

interface MessagingStore {
  matches: Match[]
  currentMatch: Match | null
  messages: { [matchId: string]: Message[] }
  isLoading: boolean
  fetchMatches: () => Promise<void>
  selectMatch: (match: Match) => void
  fetchMessages: (matchId: string) => Promise<void>
  sendMessage: (matchId: string, content: string) => Promise<void>
  addMessage: (matchId: string, message: Message) => void
}

export const useMessagingStore = create<MessagingStore>((set, get) => ({
  matches: [],
  currentMatch: null,
  messages: {},
  isLoading: false,
  fetchMatches: async () => {
    try {
      set({ isLoading: true })
      // API call will be implemented
    } catch (error) {
      console.error('Fetch matches error:', error)
    } finally {
      set({ isLoading: false })
    }
  },
  selectMatch: (match: Match) => {
    set({ currentMatch: match })
  },
  fetchMessages: async (matchId: string) => {
    try {
      set({ isLoading: true })
      // API call will be implemented
    } catch (error) {
      console.error('Fetch messages error:', error)
    } finally {
      set({ isLoading: false })
    }
  },
  sendMessage: async (matchId: string, content: string) => {
    try {
      // API call will be implemented
    } catch (error) {
      console.error('Send message error:', error)
    }
  },
  addMessage: (matchId: string, message: Message) => {
    set((state) => ({
      messages: {
        ...state.messages,
        [matchId]: [...(state.messages[matchId] || []), message],
      },
    }))
  },
}))
