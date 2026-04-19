// Authentication
export interface RegisterData {
  email: string
  password: string
  password_confirm: string
}

export interface OTPVerifyData {
  email: string
  otp: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthTokens {
  access: string
  refresh: string
}

export interface AuthResponse {
  access: string
  refresh: string
  user?: User
  user_id?: string
  email_verified?: boolean
  profile_created?: boolean
  has_profile?: boolean
}

// User
export type InteractionMode = 'relationship' | 'friendship' | 'campus_vibes'

export interface User {
  id: string
  email: string
  interaction_mode: InteractionMode
  last_mode_change: string
  is_verified: boolean
  is_suspended: boolean
  is_banned: boolean
  last_active: string
  created_at: string
  updated_at: string
}

// Profile
export interface AvatarConfig {
  skin_tone: string
  hair_style: string
  facial_features: string
  accessories: string[]
}

export interface UserProfile {
  id: string
  user_id: string
  display_alias: string
  avatar_config: AvatarConfig
  tagline: string
  faculty: string
  year_range: string
  mood: string
  profile_completeness: number
  interests?: ProfileInterest[]
  created_at: string
  updated_at: string
}

export interface UserProfileDetail extends UserProfile {}

// Interests
export interface Interest {
  id: string
  category: string
  name: string
}

export interface ProfileInterest {
  id: string
  interest: string
  interest_detail: Interest
  added_at: string
}

// Discovery
export interface DiscoveryProfile {
  id: string
  display_alias: string
  avatar_config: AvatarConfig
  tagline: string
  mood: string
  top_interests: string[]
  profile_completeness: number
  last_active: string
}

export interface DiscoveryBatch {
  total_count: number
  profiles: DiscoveryProfile[]
  has_more: boolean
}

// Matching
export interface Match {
  id: string
  user1: {
    id: string
    email: string
    profile: UserProfile | null
  }
  user2: {
    id: string
    email: string
    profile: UserProfile | null
  }
  other_user_alias: string
  other_user_avatar: AvatarConfig
  last_message_preview: string | null
  unread_count: number
  created_at: string
  created_at_formatted: string
  is_active: boolean
}

export interface Swipe {
  id: string
  swiper_id: string
  swiped_user_id: string
  action: 'like' | 'pass' | 'super_like'
  created_at: string
}

// Messaging
export type MessageStatus = 'pending' | 'delivered' | 'read'

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  status: MessageStatus
  created_at: string
  delivered_at: string | null
  read_at: string | null
  sender_alias: string
  sender_avatar: AvatarConfig
}

export interface Conversation {
  id: string
  match_id: string
  unread_count: number
  last_message: Message | null
  other_user: DiscoveryProfile
}

// Notifications
export type NotificationType = 'match_created' | 'new_message' | 'super_like'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  from_user_id: string
  from_user_alias: string
  title: string
  message: string
  is_read: boolean
  read_at: string | null
  was_push_sent: boolean
  created_at: string
}

// Blocks
export interface UserBlock {
  id: string
  blocker_id: string
  blocked_user_id: string
  blocked_user_alias: string
  created_at: string
}

// Reports
export type ReportReason = 'inappropriate_content' | 'harassment' | 'hate_speech' | 'spam' | 'suspicious_behavior'

export interface Report {
  id: string
  reporter_id: string
  reported_user_id: string
  reason: ReportReason
  description: string
  status: 'pending' | 'under_review' | 'confirmed' | 'dismissed'
  created_at: string
}

