"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Coffee,
  Lightbulb,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sun,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// --- Mock Data ---

const BALANCE_SCORE = 78;

const STUDY_TIPS = [
  "Try the Feynman Technique: explain what you've learned as if teaching a friend.",
  "Take breaks every 25 minutes. Your brain consolidates learning during rest!",
  "Use active recall instead of re-reading — close the book and test yourself.",
  "Connect new concepts to things you already know. Mental links stick better!",
  "Teach what you learn. Explaining reveals gaps in understanding.",
  "Study in short focused bursts rather than long, tiring sessions.",
  "Space out your review sessions over days, not hours.",
];

const WEEKLY_DATA = [
  { day: "Mon", study: 3.5, rest: 2.0 },
  { day: "Tue", study: 4.0, rest: 1.5 },
  { day: "Wed", study: 2.5, rest: 3.5 },
  { day: "Thu", study: 5.0, rest: 1.0 },
  { day: "Fri", study: 3.0, rest: 2.5 },
  { day: "Sat", study: 1.5, rest: 5.0 },
  { day: "Sun", study: 2.0, rest: 4.0 },
];

const MOODS = [
  { emoji: "😊", label: "Great", value: 5 },
  { emoji: "🙂", label: "Good", value: 4 },
  { emoji: "😐", label: "Okay", value: 3 },
  { emoji: "😔", label: "Low", value: 2 },
  { emoji: "😢", label: "Tough", value: 1 },
];

const BALANCE_CHART_CONFIG = {
  study: { label: "Study (hrs)", color: "oklch(0.65 0.15 160)" },
  rest: { label: "Break (hrs)", color: "oklch(0.75 0.12 80)" },
};

// --- Sub-components ---

function RadialProgress({ score }: { score: number }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="110" height="110" viewBox="0 0 100 100" className="-rotate-90">
        {/* Background circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="oklch(0.92 0.05 160)"
          strokeWidth="8"
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="oklch(0.55 0.15 160)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-2xl font-bold tabular-nums">{animatedScore}</span>
        <span className="text-[10px] text-muted-foreground">Balance</span>
      </div>
    </div>
  );
}

function BreakTimer() {
  const TOTAL_SECONDS = 5 * 60; // 5 minutes
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (running && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else {
      clearTimer();
      // timeLeft === 0 is handled via callback in setInterval
    }
    return clearTimer;
  }, [running, timeLeft, clearTimer]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((TOTAL_SECONDS - timeLeft) / TOTAL_SECONDS) * 100;

  function reset() {
    setRunning(false);
    setTimeLeft(TOTAL_SECONDS);
  }

  return (
    <div className="text-center space-y-3">
      <div className="text-3xl font-mono font-bold tabular-nums">
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </div>
      {/* Progress ring */}
      <div className="relative mx-auto w-16 h-16">
        <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
          <circle cx="18" cy="18" r="15.5" fill="none" stroke="oklch(0.92)" strokeWidth="3" />
          <circle
            cx="18"
            cy="18"
            r="15.5"
            fill="none"
            stroke="oklch(0.55 0.12 160)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="97.4"
            strokeDashoffset={97.4 - (97.4 * progress) / 100}
            className="transition-all duration-1000"
          />
        </svg>
        <Coffee className="absolute inset-0 m-auto h-5 w-5 text-amber-500" />
      </div>
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => setRunning(!running)}
        >
          {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </Button>
        <Button variant="outline" size="icon" className="h-8 w-8" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground">Step away, stretch, or grab some water</p>
    </div>
  );
}

function StudyTip() {
  const [tipIndex, setTipIndex] = useState(0);
  const [showTip, setShowTip] = useState(true);

  function nextTip() {
    setShowTip(false);
    setTimeout(() => {
      setTipIndex((prev) => (prev + 1) % STUDY_TIPS.length);
      setShowTip(true);
    }, 200);
  }

  return (
    <div className="space-y-3">
      <AnimatePresence mode="wait">
        {showTip && (
          <motion.div
            key={tipIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-sm text-muted-foreground leading-relaxed">
              {STUDY_TIPS[tipIndex]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      <Button variant="ghost" size="sm" onClick={nextTip} className="text-xs gap-1">
        <Lightbulb className="h-3 w-3 text-amber-500" />
        Next tip
      </Button>
    </div>
  );
}

function PomodoroGuide() {
  return (
    <div className="space-y-2.5">
      <div className="flex items-start gap-2.5">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 text-xs font-bold">
          1
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground">Study</span> for 25 minutes with full focus
        </p>
      </div>
      <div className="flex items-start gap-2.5">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-500/15 text-teal-600 text-xs font-bold">
          2
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground">Rest</span> for 5 minutes — stretch, walk, hydrate
        </p>
      </div>
      <div className="flex items-start gap-2.5">
        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-purple-600 text-xs font-bold">
          3
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          After 4 rounds, take a <span className="font-medium text-foreground">longer 15–30 min break</span>
        </p>
      </div>
    </div>
  );
}

function MoodCheckIn() {
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  return (
    <div className="space-y-3">
      <p className="text-sm text-center font-medium text-muted-foreground">How are you feeling?</p>
      <div className="flex items-center justify-center gap-2">
        {MOODS.map((mood) => (
          <motion.button
            key={mood.value}
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSelectedMood(mood.value)}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
              selectedMood === mood.value
                ? "bg-amber-100 dark:bg-amber-950/40 ring-2 ring-amber-500/50"
                : "hover:bg-muted"
            }`}
          >
            <span className="text-2xl">{mood.emoji}</span>
            <span className="text-[9px] text-muted-foreground hidden sm:block">{mood.label}</span>
          </motion.button>
        ))}
      </div>
      {selectedMood && (
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-xs text-amber-600 dark:text-amber-400"
        >
          Thanks for checking in! Your feelings matter. 💛
        </motion.p>
      )}
    </div>
  );
}

function WeeklyBalanceChart() {
  return (
    <ChartContainer config={BALANCE_CHART_CONFIG} className="h-[200px] w-full">
      <BarChart data={WEEKLY_DATA} barGap={2}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="oklch(0.88 0 0)" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 11, fill: "oklch(0.55 0 0)" }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: "oklch(0.55 0 0)" }}
          domain={[0, "auto"]}
          tickFormatter={(v: number) => `${v}h`}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey="study" radius={[3, 3, 0, 0]} barSize={14}>
          {WEEKLY_DATA.map((_, i) => (
            <Cell key={i} fill="oklch(0.55 0.15 160)" />
          ))}
        </Bar>
        <Bar dataKey="rest" radius={[3, 3, 0, 0]} barSize={14}>
          {WEEKLY_DATA.map((_, i) => (
            <Cell key={i} fill="oklch(0.75 0.12 80)" />
          ))}
        </Bar>
      </BarChart>
    </ChartContainer>
  );
}

// --- Main Component ---

export default function Wellbeing() {
  return (
    <div className="space-y-6">
      {/* Check-in Card */}
      <Card className="border-teal-500/20 bg-gradient-to-br from-teal-50/60 to-green-50/30 dark:from-teal-950/20 dark:to-green-950/10">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <RadialProgress score={BALANCE_SCORE} />
            <div className="space-y-1 text-center sm:text-left flex-1">
              <h3 className="text-lg font-semibold flex items-center gap-2 justify-center sm:justify-start">
                <Sun className="h-5 w-5 text-amber-500" />
                You&apos;re doing amazing!
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                You&apos;ve been consistent with your studies this week — 5 out of 7 days active!
                Your study-life balance score is looking healthy. Keep up the great rhythm.
              </p>
              <p className="text-xs text-teal-600 dark:text-teal-400 mt-2 font-medium">
                Remember: rest is part of the learning process too.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Suggestion Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Take a Break */}
        <Card className="border-teal-500/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-100 dark:bg-teal-950/40">
                <Coffee className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              </div>
              Take a Break
            </CardTitle>
          </CardHeader>
          <CardContent>
            <BreakTimer />
          </CardContent>
        </Card>

        {/* Study Tip */}
        <Card className="border-amber-500/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/40">
                <Lightbulb className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              </div>
              Study Tip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <StudyTip />
          </CardContent>
        </Card>

        {/* Pomodoro Guide */}
        <Card className="border-purple-500/15">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950/40">
                <Timer className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
              </div>
              Time Management
            </CardTitle>
            <CardDescription>The Pomodoro Technique</CardDescription>
          </CardHeader>
          <CardContent>
            <PomodoroGuide />
          </CardContent>
        </Card>
      </div>

      {/* Mood Check-in */}
      <Card className="border-amber-500/15 bg-gradient-to-br from-amber-50/30 to-orange-50/20 dark:from-amber-950/10 dark:to-orange-950/5">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Heart className="h-4 w-4 text-amber-500" />
            Mood Check-in
          </CardTitle>
          <CardDescription>A quick moment to check in with yourself</CardDescription>
        </CardHeader>
        <CardContent>
          <MoodCheckIn />
        </CardContent>
      </Card>

      {/* Weekly Balance Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Weekly Balance</CardTitle>
          <CardDescription>Your study vs. rest hours this week</CardDescription>
        </CardHeader>
        <CardContent>
          <WeeklyBalanceChart />
          <div className="flex items-center justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="h-2.5 w-2.5 rounded-sm bg-[oklch(0.55_0.15_160)]" />
              Study
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="h-2.5 w-2.5 rounded-sm bg-[oklch(0.75_0.12_80)]" />
              Break
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
