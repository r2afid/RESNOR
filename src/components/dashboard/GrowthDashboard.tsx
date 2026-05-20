'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import {
  BookOpen,
  Clock,
  Target,
  Flame,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  Circle,
  Loader2,
  ArrowRight,
  Sparkles,
  Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAppStore } from '@/stores/app'
import { cn } from '@/lib/utils'
import { motion, useMotionValue, useTransform, animate } from 'framer-motion'

// --- Count-Up Animation Hook ---
function useCountUp(target: number, duration: number = 1200, decimals: number = 0) {
  const [displayValue, setDisplayValue] = useState(0)
  const motionVal = useMotionValue(0)
  const frameRef = useRef<number>()

  useEffect(() => {
    const controls = animate(motionVal, target, {
      duration: duration / 1000,
      ease: 'easeOut',
    })

    const unsubscribe = motionVal.on('change', (v) => {
      setDisplayValue(Number(v.toFixed(decimals)))
    })

    return () => {
      controls.stop()
      unsubscribe()
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [motionVal, target, duration, decimals])

  return displayValue
}

// --- Mock Data ---

const statsData = {
  totalMaterials: 128,
  completedMaterials: 87,
  inProgressMaterials: 24,
  pendingMaterials: 17,
  studyTimeThisWeek: 18.5,
  quizAverageScore: 78.4,
  currentStreak: 12,
}

const materialStatusData = [
  { name: 'Completed', value: 87, fill: 'oklch(0.646 0.222 41.116)' },
  { name: 'In Progress', value: 24, fill: 'oklch(0.769 0.188 70.08)' },
  { name: 'Pending', value: 17, fill: 'oklch(0.828 0.189 84.429)' },
]

const materialStatusConfig = {
  completed: { label: 'Completed', color: 'oklch(0.646 0.222 41.116)' },
  inProgress: { label: 'In Progress', color: 'oklch(0.769 0.188 70.08)' },
  pending: { label: 'Pending', color: 'oklch(0.828 0.189 84.429)' },
} satisfies ChartConfig

const topicPerformanceData = [
  { week: 'Wk 1', 'Data Structures': 62, Algorithms: 55, 'Web Dev': 70, Databases: 58 },
  { week: 'Wk 2', 'Data Structures': 65, Algorithms: 58, 'Web Dev': 73, Databases: 60 },
  { week: 'Wk 3', 'Data Structures': 70, Algorithms: 63, 'Web Dev': 75, Databases: 65 },
  { week: 'Wk 4', 'Data Structures': 68, Algorithms: 67, 'Web Dev': 78, Databases: 62 },
  { week: 'Wk 5', 'Data Structures': 74, Algorithms: 70, 'Web Dev': 80, Databases: 68 },
  { week: 'Wk 6', 'Data Structures': 78, Algorithms: 72, 'Web Dev': 82, Databases: 71 },
  { week: 'Wk 7', 'Data Structures': 82, Algorithms: 76, 'Web Dev': 85, Databases: 75 },
  { week: 'Wk 8', 'Data Structures': 85, Algorithms: 80, 'Web Dev': 88, Databases: 78 },
]

const topicPerformanceConfig = {
  'Data Structures': { label: 'Data Structures', color: 'oklch(0.646 0.222 41.116)' },
  Algorithms: { label: 'Algorithms', color: 'oklch(0.6 0.118 184.704)' },
  'Web Dev': { label: 'Web Dev', color: 'oklch(0.398 0.07 227.392)' },
  Databases: { label: 'Databases', color: 'oklch(0.769 0.188 70.08)' },
} satisfies ChartConfig

const weeklyActivityData = [
  { day: 'Sat', hours: 3.5 },
  { day: 'Sun', hours: 2.0 },
  { day: 'Mon', hours: 4.0 },
  { day: 'Tue', hours: 1.5 },
  { day: 'Wed', hours: 3.0 },
  { day: 'Thu', hours: 2.5 },
  { day: 'Fri', hours: 2.0 },
]

const weeklyActivityConfig = {
  hours: { label: 'Hours Studied', color: 'oklch(0.646 0.222 41.116)' },
} satisfies ChartConfig

const recentQuizAttempts = [
  { id: 1, quiz: 'Data Structures Midterm', score: 85, total: 100, date: '2025-01-14', status: 'passed' },
  { id: 2, quiz: 'Algorithms Quiz 3', score: 72, total: 100, date: '2025-01-12', status: 'passed' },
  { id: 3, quiz: 'Web Dev Practical', score: 90, total: 100, date: '2025-01-10', status: 'passed' },
  { id: 4, quiz: 'Database Design Test', score: 58, total: 100, date: '2025-01-08', status: 'needs-improvement' },
  { id: 5, quiz: 'OS Concepts Quiz', score: 67, total: 100, date: '2025-01-05', status: 'passed' },
]

// --- Sparkline Component ---
function Sparkline({ data, color = 'currentColor', width = 48, height = 24 }: {
  data: number[]
  color?: string
  width?: number
  height?: number
}) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x},${y}`
  }).join(' ')

  return (
    <svg width={width} height={height} className="shrink-0">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// --- Stat Card Component ---
const statCards = [
  {
    title: 'Total Materials',
    rawValue: statsData.totalMaterials,
    displayValue: () => statsData.totalMaterials,
    decimals: 0,
    subtitle: `${statsData.completedMaterials} done · ${statsData.pendingMaterials} pending`,
    icon: BookOpen,
    borderColor: 'border-l-emerald-500',
    iconColor: 'text-emerald-500',
    trend: 'up' as const,
    trendValue: '+12%',
    sparkline: [60, 75, 80, 90, 100, 110, 120, 128],
    sparkColor: 'oklch(0.646 0.222 41.116)',
  },
  {
    title: 'Study Time This Week',
    rawValue: statsData.studyTimeThisWeek,
    displayValue: () => statsData.studyTimeThisWeek,
    decimals: 1,
    subtitle: '3.5h more than last week',
    icon: Clock,
    borderColor: 'border-l-amber-500',
    iconColor: 'text-amber-500',
    trend: 'up' as const,
    trendValue: '+23%',
    sparkline: [10, 12, 14, 13, 15, 16, 17.5, 18.5],
    sparkColor: 'oklch(0.769 0.188 70.08)',
  },
  {
    title: 'Quiz Average',
    rawValue: statsData.quizAverageScore,
    displayValue: () => statsData.quizAverageScore,
    decimals: 1,
    subtitle: 'Across 12 quizzes',
    icon: Target,
    borderColor: 'border-l-teal-500',
    iconColor: 'text-teal-500',
    trend: 'up' as const,
    trendValue: '+5.2%',
    sparkline: [65, 68, 70, 72, 74, 75, 77, 78.4],
    sparkColor: 'oklch(0.6 0.118 184.704)',
  },
  {
    title: 'Current Streak',
    rawValue: statsData.currentStreak,
    displayValue: () => statsData.currentStreak,
    decimals: 0,
    subtitle: 'Personal best: 18 days',
    icon: Flame,
    borderColor: 'border-l-rose-500',
    iconColor: 'text-rose-500',
    trend: 'neutral' as const,
    trendValue: '0%',
    sparkline: [5, 8, 10, 7, 9, 11, 10, 12],
    sparkColor: 'oklch(0.577 0.245 27.325)',
  },
]

function StatCard({
  title,
  rawValue,
  decimals,
  subtitle,
  icon: Icon,
  borderColor,
  iconColor,
  trend,
  trendValue,
  sparkline,
  sparkColor,
  suffix = '',
}: {
  title: string
  rawValue: number
  decimals: number
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  borderColor: string
  iconColor: string
  trend: 'up' | 'down' | 'neutral'
  trendValue: string
  sparkline: number[]
  sparkColor: string
  suffix?: string
}) {
  const animatedValue = useCountUp(rawValue, 1400, decimals)

  return (
    <Card className={cn('border-l-4', borderColor)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={cn('h-9 w-9 rounded-lg bg-muted/60 flex items-center justify-center', iconColor)}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div className="text-2xl font-bold tabular-nums">
            {animatedValue}{suffix}
          </div>
          <Sparkline data={sparkline} color={sparkColor} />
        </div>
        <div className="flex items-center gap-1.5 pt-1.5">
          {trend === 'up' && (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="h-3 w-3" />
              {trendValue}
            </span>
          )}
          {trend === 'down' && (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-red-600 dark:text-red-400">
              <TrendingDown className="h-3 w-3" />
              {trendValue}
            </span>
          )}
          {trend === 'neutral' && (
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground">
              <span className="h-3 w-3 flex items-center justify-center text-[10px]">—</span>
              {trendValue}
            </span>
          )}
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </CardContent>
    </Card>
  )
}

// --- Donut Center Label ---
function DonutCenterLabel({ percentage }: { percentage: number }) {
  const animatedPct = useCountUp(percentage, 1600, 0)

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="text-center">
        <p className="text-3xl font-bold tabular-nums">{animatedPct}%</p>
        <p className="text-[10px] text-muted-foreground font-medium">Complete</p>
      </div>
    </div>
  )
}

function WelcomeBanner() {
  const { setActivePage } = useAppStore()

  const today = new Date()
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const materialsToday = 5
  const quizScore = '85%'
  const streak = 12

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-600 p-6 md:p-8 text-white">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />
      <div className="absolute top-4 right-8 w-20 h-20 bg-white/5 rounded-2xl rotate-12" />
      <div className="absolute bottom-6 right-24 w-12 h-12 bg-white/5 rounded-xl -rotate-12" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-2 text-white/80">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">{dateStr}</span>
        </div>

        <h2 className="text-2xl md:text-3xl font-bold mb-2">
          Welcome back, Rafiq! 👋
        </h2>

        <p className="text-white/85 text-sm md:text-base mb-6 max-w-lg">
          You&apos;ve completed {materialsToday} materials today with a quiz score of {quizScore}.
          Keep going — you&apos;re on a {streak}-day streak! 🔥
        </p>

        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => setActivePage('tutor')}
            className="bg-white text-emerald-700 hover:bg-white/90 font-semibold shadow-lg shadow-emerald-900/20 transition-all hover:shadow-xl hover:scale-[1.02]"
          >
            Continue Studying
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setActivePage('digital-twin')}
            className="bg-white/15 border-white/30 text-white hover:bg-white/25 hover:text-white backdrop-blur-sm transition-all hover:scale-[1.02]"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            View Recommendations
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function GrowthDashboard() {
  const completionPercentage = Math.round((statsData.completedMaterials / statsData.totalMaterials) * 100)

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <StatCard
              key={card.title}
              title={card.title}
              rawValue={card.rawValue}
              decimals={card.decimals}
              subtitle={card.subtitle}
              icon={card.icon}
              borderColor={card.borderColor}
              iconColor={card.iconColor}
              trend={card.trend}
              trendValue={card.trendValue}
              sparkline={card.sparkline}
              sparkColor={card.sparkColor}
              suffix={card.decimals > 0 ? 'h' : ''}
            />
          )
        })}
      </div>

      {/* Charts Row: Pie + Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Material Status Donut */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Material Progress</CardTitle>
            <CardDescription>Completion breakdown across all courses</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <ChartContainer config={materialStatusConfig} className="mx-auto aspect-square max-h-[250px]">
                <PieChart>
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Pie
                    data={materialStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    strokeWidth={2}
                    stroke="oklch(1 0 0)"
                  >
                    {materialStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartLegend content={<ChartLegendContent nameKey="name" />} />
                </PieChart>
              </ChartContainer>
              <DonutCenterLabel percentage={completionPercentage} />
            </div>
            <div className="mt-3 flex justify-center gap-4 text-sm">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'oklch(0.646 0.222 41.116)' }} />
                <span className="text-muted-foreground">{statsData.completedMaterials} completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Loader2 className="h-3.5 w-3.5" style={{ color: 'oklch(0.769 0.188 70.08)' }} />
                <span className="text-muted-foreground">{statsData.inProgressMaterials} in progress</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Circle className="h-3.5 w-3.5" style={{ color: 'oklch(0.828 0.189 84.429)' }} />
                <span className="text-muted-foreground">{statsData.pendingMaterials} pending</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Topic Performance Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Topic Performance Over Time</CardTitle>
            <CardDescription>Average quiz scores across 8 weeks</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={topicPerformanceConfig} className="aspect-[16/9] max-h-[300px]">
              <AreaChart data={topicPerformanceData} margin={{ left: -20, right: 10 }}>
                <defs>
                  <linearGradient id="fillDS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.646 0.222 41.116)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.646 0.222 41.116)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillAlgo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.6 0.118 184.704)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.6 0.118 184.704)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillWeb" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.398 0.07 227.392)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.398 0.07 227.392)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="fillDB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.769 0.188 70.08)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.769 0.188 70.08)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} domain={[40, 100]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area
                  type="monotone"
                  dataKey="Data Structures"
                  stroke="oklch(0.646 0.222 41.116)"
                  fill="url(#fillDS)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Algorithms"
                  stroke="oklch(0.6 0.118 184.704)"
                  fill="url(#fillAlgo)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Web Dev"
                  stroke="oklch(0.398 0.07 227.392)"
                  fill="url(#fillWeb)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="Databases"
                  stroke="oklch(0.769 0.188 70.08)"
                  fill="url(#fillDB)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Weekly Activity + Timeline */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Weekly Activity Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly Activity</CardTitle>
            <CardDescription>Hours studied per day this week</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={weeklyActivityConfig} className="aspect-[16/9] max-h-[250px]">
              <BarChart data={weeklyActivityData} margin={{ left: -20, right: 10 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} domain={[0, 5]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="hours"
                  fill="oklch(0.646 0.222 41.116)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Recent Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Quiz Attempts</CardTitle>
            <CardDescription>Your last 5 quiz results</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentQuizAttempts.map((quiz) => (
                <div key={quiz.id} className="flex items-center gap-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                    {quiz.date.slice(5)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{quiz.quiz}</p>
                    <div className="flex items-center gap-2">
                      <Progress
                        value={quiz.score}
                        className="mt-1.5 h-1.5 w-24"
                      />
                      <span className="text-xs text-muted-foreground">
                        {quiz.score}/{quiz.total}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant={quiz.score >= 70 ? 'default' : 'secondary'}
                    className={
                      quiz.score >= 70
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-0'
                        : quiz.score >= 60
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-0'
                          : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 border-0'
                    }
                  >
                    {quiz.score >= 70 ? 'Passed' : quiz.score >= 60 ? 'Average' : 'Low'}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
