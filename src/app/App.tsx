import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { Footer, Header } from './components/Layout'
import { InstallPrompt } from './components/InstallPrompt'
import { AuthProvider, RequireAuth } from './lib/auth'
import { I18nProvider } from './lib/i18n'
import { AdminCoaches, AdminCommunity, AdminOrders, AdminOverview, AdminSettings } from './pages/Admin'
import { AdminArticles, AdminEvents, AdminExercises, AdminPrograms } from './pages/AdminContent'
import { AdminNotifications } from './pages/AdminNotifications'
import { AdminSubscriptions } from './pages/AdminSubscriptions'
import { Community, Dashboard, MyPrograms, OrderDetail, Orders, Progress, Today } from './pages/Athlete'
import { ForgotPassword, Login, ResetPassword, Signup } from './pages/Auth'
import { ArticleDetail, Blog } from './pages/Blog'
import { Checkout } from './pages/Checkout'
import { CoachApply, CoachEnquiries, CoachProfileEditor, CoachReviews } from './pages/Coach'
import { CoachPlans, CoachStats } from './pages/CoachPlans'
import { CoachProfilePage, Coaches } from './pages/Coaches'
import { EventDetail, Events } from './pages/Events'
import { ExerciseDetail, ExerciseLibrary } from './pages/Exercises'
import { Home } from './pages/Home'
import { ProgramDetail } from './pages/ProgramDetail'
import { Programs } from './pages/Programs'
import { About, Contact, NotFound, Pricing } from './pages/Static'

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

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <I18nProvider>
          <AuthProvider>
            <ScrollToTop />
            <Header />
            <main id="main">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/programs" element={<Programs />} />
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
            </main>
            <Footer />
            <InstallPrompt />
          </AuthProvider>
        </I18nProvider>
      </BrowserRouter>
    </MotionConfig>
  )
}
