import { Suspense, lazy, useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { InstallPrompt } from './components/InstallPrompt'
import { LaunchSplash } from './components/LaunchSplash'
import { Footer, Header } from './components/Layout'
import { RouteSkeleton } from './components/ui'
import { AuthProvider, RequireAuth } from './lib/auth'
import { I18nProvider } from './lib/i18n'
import { Home } from './pages/Home'

const Programs = lazy(() => import('./pages/Programs').then((m) => ({ default: m.Programs })))
const Explore = lazy(() => import('./pages/Explore').then((m) => ({ default: m.Explore })))
const CustomizeToday = lazy(() => import('./pages/CustomizeToday').then((m) => ({ default: m.CustomizeToday })))
const ProgramDetail = lazy(() => import('./pages/ProgramDetail').then((m) => ({ default: m.ProgramDetail })))
const Checkout = lazy(() => import('./pages/Checkout').then((m) => ({ default: m.Checkout })))
const ExerciseLibrary = lazy(() => import('./pages/Exercises').then((m) => ({ default: m.ExerciseLibrary })))
const ExerciseDetail = lazy(() => import('./pages/Exercises').then((m) => ({ default: m.ExerciseDetail })))
const Coaches = lazy(() => import('./pages/Coaches').then((m) => ({ default: m.Coaches })))
const CoachProfilePage = lazy(() => import('./pages/Coaches').then((m) => ({ default: m.CoachProfilePage })))
const Events = lazy(() => import('./pages/Events').then((m) => ({ default: m.Events })))
const EventDetail = lazy(() => import('./pages/Events').then((m) => ({ default: m.EventDetail })))
const Blog = lazy(() => import('./pages/Blog').then((m) => ({ default: m.Blog })))
const ArticleDetail = lazy(() => import('./pages/Blog').then((m) => ({ default: m.ArticleDetail })))
const About = lazy(() => import('./pages/Static').then((m) => ({ default: m.About })))
const Pricing = lazy(() => import('./pages/Static').then((m) => ({ default: m.Pricing })))
const Contact = lazy(() => import('./pages/Static').then((m) => ({ default: m.Contact })))
const NotFound = lazy(() => import('./pages/Static').then((m) => ({ default: m.NotFound })))

const Login = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Login })))
const Signup = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Signup })))
const ForgotPassword = lazy(() => import('./pages/Auth').then((m) => ({ default: m.ForgotPassword })))
const ResetPassword = lazy(() => import('./pages/Auth').then((m) => ({ default: m.ResetPassword })))

const Dashboard = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.Dashboard })))
const MyPrograms = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.MyPrograms })))
const Today = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.Today })))
const WorkoutPlayer = lazy(() => import('./components/mobile/MobileWorkoutPlayer').then((m) => ({ default: m.MobileWorkoutPlayer })))
const Progress = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.Progress })))
const Community = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.Community })))
const Orders = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.Orders })))
const OrderDetail = lazy(() => import('./pages/Athlete').then((m) => ({ default: m.OrderDetail })))

const CoachApply = lazy(() => import('./pages/Coach').then((m) => ({ default: m.CoachApply })))
const CoachProfileEditor = lazy(() => import('./pages/Coach').then((m) => ({ default: m.CoachProfileEditor })))
const CoachEnquiries = lazy(() => import('./pages/Coach').then((m) => ({ default: m.CoachEnquiries })))
const CoachReviews = lazy(() => import('./pages/Coach').then((m) => ({ default: m.CoachReviews })))
const CoachPlans = lazy(() => import('./pages/CoachPlans').then((m) => ({ default: m.CoachPlans })))
const CoachStats = lazy(() => import('./pages/CoachPlans').then((m) => ({ default: m.CoachStats })))

const AdminOverview = lazy(() => import('./pages/Admin').then((m) => ({ default: m.AdminOverview })))
const AdminOrders = lazy(() => import('./pages/Admin').then((m) => ({ default: m.AdminOrders })))
const AdminCoaches = lazy(() => import('./pages/Admin').then((m) => ({ default: m.AdminCoaches })))
const AdminCommunity = lazy(() => import('./pages/Admin').then((m) => ({ default: m.AdminCommunity })))
const AdminSettings = lazy(() => import('./pages/Admin').then((m) => ({ default: m.AdminSettings })))
const AdminPrograms = lazy(() => import('./pages/AdminContent').then((m) => ({ default: m.AdminPrograms })))
const AdminExercises = lazy(() => import('./pages/AdminContent').then((m) => ({ default: m.AdminExercises })))
const AdminEvents = lazy(() => import('./pages/AdminContent').then((m) => ({ default: m.AdminEvents })))
const AdminArticles = lazy(() => import('./pages/AdminContent').then((m) => ({ default: m.AdminArticles })))
const AdminSubscriptions = lazy(() => import('./pages/AdminSubscriptions').then((m) => ({ default: m.AdminSubscriptions })))
const AdminNotifications = lazy(() => import('./pages/AdminNotifications').then((m) => ({ default: m.AdminNotifications })))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''))
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function AppRoutes() {
  const { pathname } = useLocation()
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <div key={pathname} className="animate-page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/customize-today" element={<CustomizeToday />} />
          <Route path="/programs/:slug" element={<ProgramDetail />} />
          <Route path="/programs/:slug/checkout" element={<RequireAuth><Checkout /></RequireAuth>} />
          <Route path="/exercises" element={<ExerciseLibrary />} />
          <Route path="/exercises/:slug" element={<ExerciseDetail />} />
          <Route path="/coaches" element={<Coaches />} />
          <Route path="/coaches/:slug" element={<CoachProfilePage />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetail />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<ArticleDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
          <Route path="/my-programs" element={<RequireAuth><MyPrograms /></RequireAuth>} />
          <Route path="/today" element={<RequireAuth><Today /></RequireAuth>} />
          <Route path="/workout" element={<RequireAuth><WorkoutPlayer /></RequireAuth>} />
          <Route path="/progress" element={<RequireAuth><Progress /></RequireAuth>} />
          <Route path="/community" element={<RequireAuth><Community /></RequireAuth>} />
          <Route path="/orders" element={<RequireAuth><Orders /></RequireAuth>} />
          <Route path="/orders/:id" element={<RequireAuth><OrderDetail /></RequireAuth>} />
          <Route path="/coach/apply" element={<RequireAuth><CoachApply /></RequireAuth>} />
          <Route path="/coach" element={<RequireAuth roles={['coach', 'admin']}><CoachProfileEditor /></RequireAuth>} />
          <Route path="/coach/stats" element={<RequireAuth roles={['coach', 'admin']}><CoachStats /></RequireAuth>} />
          <Route path="/coach/plans" element={<RequireAuth roles={['coach', 'admin']}><CoachPlans /></RequireAuth>} />
          <Route path="/coach/enquiries" element={<RequireAuth roles={['coach', 'admin']}><CoachEnquiries /></RequireAuth>} />
          <Route path="/coach/reviews" element={<RequireAuth roles={['coach', 'admin']}><CoachReviews /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth roles={['admin']}><AdminOverview /></RequireAuth>} />
          <Route path="/admin/orders" element={<RequireAuth roles={['admin']}><AdminOrders /></RequireAuth>} />
          <Route path="/admin/programs" element={<RequireAuth roles={['admin']}><AdminPrograms /></RequireAuth>} />
          <Route path="/admin/exercises" element={<RequireAuth roles={['admin']}><AdminExercises /></RequireAuth>} />
          <Route path="/admin/events" element={<RequireAuth roles={['admin']}><AdminEvents /></RequireAuth>} />
          <Route path="/admin/articles" element={<RequireAuth roles={['admin']}><AdminArticles /></RequireAuth>} />
          <Route path="/admin/coaches" element={<RequireAuth roles={['admin']}><AdminCoaches /></RequireAuth>} />
          <Route path="/admin/subscriptions" element={<RequireAuth roles={['admin']}><AdminSubscriptions /></RequireAuth>} />
          <Route path="/admin/community" element={<RequireAuth roles={['admin']}><AdminCommunity /></RequireAuth>} />
          <Route path="/admin/notifications" element={<RequireAuth roles={['admin']}><AdminNotifications /></RequireAuth>} />
          <Route path="/admin/settings" element={<RequireAuth roles={['admin']}><AdminSettings /></RequireAuth>} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Suspense>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <I18nProvider>
          <AuthProvider>
            <LaunchSplash />
            <ScrollToTop />
            <Header />
            <main id="main">
              <AppRoutes />
            </main>
            <Footer />
            <InstallPrompt />
          </AuthProvider>
        </I18nProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
