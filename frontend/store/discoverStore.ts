import { create } from 'zustand'
import { Candidate, Match } from '@/types'

interface SwipeAction {
  candidateId: string
  action: 'like' | 'skip'
  timestamp: string
}

interface DiscoverStore {
  candidates: Candidate[]
  currentIndex: number
  isLoading: boolean
  hasMore: boolean
  likedProfiles: string[]
  skippedProfiles: string[]
  swipeHistory: SwipeAction[]
  
  // Discovery actions
  fetchCandidates: () => Promise<void>
  swipeLeft: (candidateId: string) => void
  swipeRight: (candidateId: string) => void
  undoSwipe: () => void
  
  // Query
  getCurrentCandidate: () => Candidate | null
  goToNextCandidate: () => void
  canUndo: () => boolean
  getStats: () => { likes: number; skips: number; remaining: number }
}

export const useDiscoverStore = create<DiscoverStore>((set, get) => ({
  candidates: [],
  currentIndex: 0,
  isLoading: false,
  hasMore: true,
  likedProfiles: [],
  skippedProfiles: [],
  swipeHistory: [],

  fetchCandidates: async () => {
    try {
      set({ isLoading: true })
      // TODO: Replace with actual API call
      // const response = await fetch('/api/discovery/candidates')
      // const data = await response.json()
      // set({ candidates: data.profiles, hasMore: data.hasMore })
    } catch (error) {
      console.error('Fetch candidates error:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  swipeLeft: (candidateId: string) => {
    const state = get()
    set({
      skippedProfiles: [...state.skippedProfiles, candidateId],
      swipeHistory: [
        ...state.swipeHistory,
        {
          candidateId,
          action: 'skip',
          timestamp: new Date().toISOString(),
        },
      ],
    })
  },

  swipeRight: (candidateId: string) => {
    const state = get()
    set({
      likedProfiles: [...state.likedProfiles, candidateId],
      swipeHistory: [
        ...state.swipeHistory,
        {
          candidateId,
          action: 'like',
          timestamp: new Date().toISOString(),
        },
      ],
    })
    
    // TODO: Check for mutual like and create match
    // TODO: Emit match notification if match found
  },

  undoSwipe: () => {
    const state = get()
    if (state.swipeHistory.length === 0) return

    const lastSwipe = state.swipeHistory[state.swipeHistory.length - 1]

    if (lastSwipe.action === 'like') {
      set({
        likedProfiles: state.likedProfiles.filter((id) => id !== lastSwipe.candidateId),
      })
    } else {
      set({
        skippedProfiles: state.skippedProfiles.filter((id) => id !== lastSwipe.candidateId),
      })
    }

    set({
      swipeHistory: state.swipeHistory.slice(0, -1),
      currentIndex: Math.max(0, state.currentIndex - 1),
    })
  },

  getCurrentCandidate: () => {
    const { candidates, currentIndex } = get()
    return candidates[currentIndex] || null
  },

  goToNextCandidate: () => {
    set((state) => ({
      currentIndex: state.currentIndex + 1,
    }))
  },

  canUndo: () => {
    return get().swipeHistory.length > 0
  },

  getStats: () => {
    const state = get()
    return {
      likes: state.likedProfiles.length,
      skips: state.skippedProfiles.length,
      remaining: Math.max(0, state.candidates.length - state.currentIndex),
    }
  },
}))
