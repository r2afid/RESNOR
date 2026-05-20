'use client'

import { useState } from 'react'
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
} from 'lucide-react'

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

// --- Components ---

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
}: {
  title: string
  value: string | number
  subtitle: string
  icon: React.ComponentType<{ className?: string }>
  trend?: 'up' | 'down' | 'neutral'
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="text-muted-foreground h-4 w-4" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 pt-1">
          {trend === 'up' && <TrendingUp className="h-3 w-3 text-emerald-500" />}
          {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-500" />}
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </CardContent>
    </Card>
  )
}

export default function GrowthDashboard() {
  return (
    <div className="space-y-6">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Materials"
          value={statsData.totalMaterials}
          subtitle={`${statsData.completedMaterials} done · ${statsData.pendingMaterials} pending`}
          icon={BookOpen}
          trend="up"
        />
        <StatCard
          title="Study Time This Week"
          value={`${statsData.studyTimeThisWeek}h`}
          subtitle="3.5h more than last week"
          icon={Clock}
          trend="up"
        />
        <StatCard
          title="Quiz Average"
          value={`${statsData.quizAverageScore}%`}
          subtitle="Across 12 quizzes"
          icon={Target}
          trend="up"
        />
        <StatCard
          title="Current Streak"
          value={`${statsData.currentStreak} days`}
          subtitle="Personal best: 18 days"
          icon={Flame}
          trend="neutral"
        />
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
                  radius={[4, 4, 0, 0]}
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
              {recentQuizAttempts.map((quiz, index) => (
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
