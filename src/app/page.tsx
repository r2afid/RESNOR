'use client'

import { useAppStore, type PageKey } from '@/stores/app'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useTheme } from 'next-themes'
import {
  BarChart3, Bot, Brain, Flame, Bell, GraduationCap,
  LineChart, Search, Shield, Sun, Moon, Menu, X,
  Activity, Trophy, Sparkles
} from 'lucide-react'
import { useState, useSyncExternalStore } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Feature imports
import GrowthDashboard from '@/components/dashboard/GrowthDashboard'
import AITutor from '@/components/tutor/AITutor'
import QuizGenerator from '@/components/quiz/QuizGenerator'
import CGPAPrediction from '@/components/cgpa/CGPAPrediction'
import DigitalTwin from '@/components/digital-twin/DigitalTwin'
import ExplainMistake from '@/components/explain-mistake/ExplainMistake'
import EngagementTracker from '@/components/engagement/EngagementTracker'
import Gamification from '@/components/gamification/Gamification'
import Notifications from '@/components/notifications/Notifications'
import TeacherDashboard from '@/components/teacher/TeacherDashboard'
import Wellbeing from '@/components/wellbeing/Wellbeing'

const navItems: { key: PageKey; label: string; icon: React.ElementType; badge?: string; group: string }[] = [
  { key: 'dashboard', label: 'Growth Dashboard', icon: BarChart3, group: 'Analytics' },
  { key: 'tutor', label: 'AI Tutor', icon: Bot, badge: 'AI', group: 'AI Tools' },
  { key: 'quiz', label: 'Quiz Generator', icon: Brain, badge: 'AI', group: 'AI Tools' },
  { key: 'cgpa', label: 'CGPA Prediction', icon: LineChart, badge: 'AI', group: 'Analytics' },
  { key: 'digital-twin', label: 'Digital Twin', icon: Sparkles, group: 'Simulation' },
  { key: 'explain-mistake', label: 'Explain My Mistake', icon: Search, badge: 'AI', group: 'AI Tools' },
  { key: 'engagement', label: 'Engagement Tracker', icon: Activity, group: 'Analytics' },
  { key: 'gamification', label: 'Gamification', icon: Trophy, group: 'Progress' },
  { key: 'notifications', label: 'Notifications', icon: Bell, group: 'System' },
  { key: 'teacher', label: 'Teacher Dashboard', icon: GraduationCap, group: 'Admin' },
  { key: 'wellbeing', label: 'Wellbeing Support', icon: Shield, badge: 'AI', group: 'Wellbeing' },
]

const pageLabels: Record<PageKey, string> = {
  'dashboard': 'Student Growth Dashboard',
  'tutor': 'AI Tutor',
  'quiz': 'AI Quiz Generator',
  'cgpa': 'CGPA Prediction',
  'digital-twin': 'Digital Twin Simulation',
  'explain-mistake': 'Explain My Mistake',
  'engagement': 'Passive Learning Detection',
  'gamification': 'Gamified Progress',
  'notifications': 'Smart Notifications',
  'teacher': 'Teacher Dashboard',
  'wellbeing': 'AI Wellbeing Support',
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { activePage, setActivePage } = useAppStore()
  const { theme, setTheme } = useTheme()

  const groups = [...new Set(navItems.map(n => n.group))]

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 pb-2">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">RESNOR</h1>
            <p className="text-[10px] text-muted-foreground leading-none">AI-Powered Growth</p>
          </div>
        </div>
      </div>

      <Separator className="mx-3" />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-3">
        <div className="space-y-5">
          {groups.map(group => (
            <div key={group}>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-1.5">
                {group}
              </p>
              <div className="space-y-0.5">
                {navItems
                  .filter(n => n.group === group)
                  .map(item => {
                    const Icon = item.icon
                    const isActive = activePage === item.key
                    return (
                      <Button
                        key={item.key}
                        variant={isActive ? 'secondary' : 'ghost'}
                        className={cn(
                          'w-full justify-start gap-2.5 h-9 px-2.5 text-sm font-medium transition-all',
                          isActive && 'bg-primary/10 text-primary hover:bg-primary/15',
                        )}
                        onClick={() => {
                          setActivePage(item.key)
                          onNavigate?.()
                        }}
                      >
                        <Icon className={cn('w-4 h-4 shrink-0', isActive && 'text-primary')} />
                        <span className="truncate">{item.label}</span>
                        {item.badge && (
                          <Badge
                            variant="outline"
                            className={cn(
                              'ml-auto text-[9px] px-1.5 py-0 h-4 border-current/20',
                              isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground',
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                      </Button>
                    )
                  })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <Separator className="mx-3" />

      {/* User Section */}
      <div className="p-3">
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg bg-muted/50">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              RA
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">Rafiq Ahmed</p>
            <p className="text-[10px] text-muted-foreground truncate">CSE-331 • DIU</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-2 px-2">
          <span className="text-[10px] text-muted-foreground">Theme</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>
    </div>
  )
}

const pageComponents: Record<PageKey, React.ComponentType> = {
  'dashboard': GrowthDashboard,
  'tutor': AITutor,
  'quiz': QuizGenerator,
  'cgpa': CGPAPrediction,
  'digital-twin': DigitalTwin,
  'explain-mistake': ExplainMistake,
  'engagement': EngagementTracker,
  'gamification': Gamification,
  'notifications': Notifications,
  'teacher': TeacherDashboard,
  'wellbeing': Wellbeing,
}

export default function Home() {
  const { activePage, sidebarOpen, setSidebarOpen, toggleSidebar } = useAppStore()
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const [unreadCount] = useState(3)

  if (!mounted) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center animate-pulse">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">Loading RESNOR...</p>
        </div>
      </div>
    )
  }

  const ActiveComponent = pageComponents[activePage]

  return (
    <div className="h-screen flex overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 xl:w-64 border-r bg-card flex-col shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Sheet */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent onNavigate={() => setSidebarOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 border-b bg-card/50 backdrop-blur-sm flex items-center px-4 gap-3 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-9 w-9"
            onClick={toggleSidebar}
          >
            <Menu className="w-5 h-5" />
          </Button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-500 shrink-0" />
              <h2 className="text-sm font-semibold truncate">{pageLabels[activePage]}</h2>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="relative h-9 w-9"
              onClick={() => { setActivePage('notifications') }}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-destructive-foreground rounded-full text-[9px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-9 w-9"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="p-4 md:p-6 max-w-[1600px] mx-auto"
              >
                <ActiveComponent />
              </motion.div>
            </AnimatePresence>
          </ScrollArea>
        </main>
      </div>
    </div>
  )
}
