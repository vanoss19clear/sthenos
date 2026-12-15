export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type Locale = 'en' | 'fr' | 'ar'
export type Role = 'athlete' | 'coach' | 'admin'

export type Exercise = {
  id: string
  slug: string
  name: string
  category: string
  difficulty: Difficulty
  description: string
  cues: string[]
  mistakes: string[]
  progressions: string[]
  regressions: string[]
  target_muscles: string[]
  tags: string[]
  video_url: string
  image_url: string
}

export type WorkoutItem = {
  exercise: string
  sets: string
  reps: string
  rest: string
  notes?: string
}

export type WorkoutSession = {
  day: string
  title: string
  focus: string
  items: WorkoutItem[]
}

export type WorkoutBlock = {
  title: string
  weeks: string
  focus: string
  sessions: WorkoutSession[]
}

export type Program = {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  difficulty: Difficulty
  duration: string
  equipment: string[]
  prerequisites: string[]
  category: string
  tags: string[]
  image_url: string
  video_url: string
  pdf_url: string
  workout_blocks: WorkoutBlock[]
  premium: boolean
  featured: boolean
  price: number
}

export type ProgramSummary = Program & { total_sessions?: number }

export type Article = {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  category: string
  author: string
  image_url: string
  read_time: number
  featured: boolean
  premium: boolean
  published_at: string
}

export type EventItem = {
  id: string
  slug: string
  title: string
  description: string
  event_date: string
  end_date: string
  location: string
  category: 'meetup' | 'workshop' | 'competition' | 'camp' | 'online'
  image_url: string
  capacity: number
  price: number
  registration_link: string
  status: 'upcoming' | 'completed' | 'cancelled'
  organizer: string
}

export type CoachService = { name: string; price: number; duration: string }

export type CoachProfile = {
  id: string
  slug: string
  full_name: string
  email: string
  account_type: string
  social_media: { instagram?: string; youtube?: string; website?: string }
  video_url: string
  experience: string
  specialties: string[]
  bio: string
  image_url: string
  city: string
  verified: 'pending' | 'approved' | 'rejected'
  user_id: string | null
  rating: number
  review_count: number
  services: CoachService[]
  hourly_rate: number
  created_at: string
}

export type CoachPlan = {
  id: 'coach' | 'pro'
  name: string
  tagline: string
  monthly_price: number
  yearly_price: number
  service_limit: number
  pro: boolean
  features: string[]
}

export type SubscriptionPeriod = 'monthly' | 'yearly'
export type SubscriptionStatus = 'pending' | 'active' | 'expired' | 'rejected'

export type CoachSubscription = {
  id: string
  coach_id: string
  plan_id: string
  period: SubscriptionPeriod
  amount: number
  currency: string
  payment_method: 'ccp' | 'baridimob'
  receipt_url: string
  status: SubscriptionStatus
  started_at: string
  expires_at: string
  admin_notes: string
  founding: number
  created_at: string
}

export type CoachSubscriptionView = {
  subscription: CoachSubscription
  plan: CoachPlan
  is_active: boolean
  pro: boolean
  founding: boolean
  days_left: number
  service_limit: number
}

export type CoachWithSubscription = CoachProfile & {
  subscription: CoachSubscriptionView | null
  views: number
}

export type CoachReview = {
  id: string
  coach_id: string
  author_name: string
  author_id: string | null
  rating: number
  content: string
  created_at: string
}

export type Testimonial = {
  id: string
  name: string
  role: string
  content: string
  rating: number
  image_url: string
  achievement: string
}

export type Category = {
  id: string
  name: string
  slug: string
  type: 'exercise' | 'program' | 'article' | 'event'
  description: string
}

export type User = {
  id: string
  email: string
  name: string
  role: Role
  created_at: string
}

export type ProgressRecord = {
  id: string
  user_id: string
  body_weight: number | null
  planche_level: string
  front_lever_level: string
  pullup_max: number | null
  dip_max: number | null
  muscleup_max: number | null
  weighted_pullup_max: number | null
  weighted_dip_max: number | null
  notes: string
  record_date: string
}

export type CommunityPost = {
  id: string
  content: string
  author_name: string
  author_id: string
  post_type: 'question' | 'progress' | 'milestone' | 'technique'
  likes: number
  image_url: string
  created_at: string
  liked?: boolean
}

export type PaymentOrder = {
  id: string
  user_id: string | null
  program_id: string
  program_title: string
  amount: number
  currency: string
  payment_method: 'ccp' | 'baridimob' | 'chargily' | 'stripe' | 'paypal'
  status: 'pending' | 'paid' | 'rejected' | 'refunded'
  client_name: string
  client_email: string
  client_phone: string
  receipt_url: string
  notes: string
  admin_notes: string
  stripe_session_id: string
  created_at: string
}

export type PaymentSettings = {
  setting_key: string
  ccp_number: string
  rip_number: string
  account_holder_name: string
  bank_name: string
  baridi_phone: string
  paypal_email: string
  chargily_enabled: number
  stripe_enabled: number
  payment_notes: string
}

export type Enrollment = {
  id: string
  user_id: string
  program_id: string
  started_at: string
  completed_sessions: number
  last_session_at: string | null
}

export type CoachEnquiry = {
  id: string
  coach_id: string
  program_focus: string
  message: string
  client_name: string
  client_email: string
  status: 'new' | 'read' | 'replied'
  created_at: string
}

export type AuthUser = User & {
  coach_status?: 'pending' | 'approved' | 'rejected' | null
  coach_id?: string | null
  email_verified?: boolean
}

export type Notification = {
  id: string
  user_id: string
  kind: string
  title: string
  body: string
  link: string
  read: number
  created_at: string
}

export type Announcement = {
  id: string
  kind: string
  title: string
  body: string
  link: string
  audience: string
  sent_by: string
  recipients: number
  emails_sent: number
  emails_failed: number
  created_at: string
}
