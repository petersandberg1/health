"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Beer, Candy, Cookie, IceCreamCone, Dumbbell, Footprints,
  Trophy, CircleDot, ChevronLeft, ChevronRight, LogOut, RotateCcw,
  Minus, Plus, Check,
} from "lucide-react";
import { loadState, saveState, getDayEntry, setDayEntry, setLoggedIn, resetDay } from "@/lib/storage";
import { computeBeerPoints, computeCandyPoints, computeSnacksPoints, computeIcecreamPoints, computePlusPoints, computeDayTotal, isDayCompleted, formatPoints } from "@/lib/scoring";
import { getWeekStartFriday, listWeekDates, formatWeekHeader, getDayName, getDayOfMonth, getTodayStr } from "@/lib/weeks";
import type { AppState, DayEntry, CandyOption, SnacksOption, IcecreamOption } from "@/lib/types";
import { defaultDayEntry } from "@/lib/types";

export default function AppPage() {
  const router = useRouter();
  const [state, setState] = useState<AppState | null>(null);
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [weekStart, setWeekStart] = useState(() => getWeekStartFriday(getTodayStr()));

  useEffect(() => {
    const s = loadState();
    if (!s.auth.loggedIn) {
      router.replace("/");
      return;
    }
    setState(s);
  }, [router]);

  const persist = useCallback((newState: AppState) => {
    setState(newState);
    saveState(newState);
  }, []);

  if (!state) return null;

  const weekDates = listWeekDates(weekStart);
  const weekEnd = weekDates[6];
  const entry = getDayEntry(state, selectedDate);
  const today = getTodayStr();

  function updateEntry(patch: Partial<DayEntry>) {
    const current = getDayEntry(state!, selectedDate);
    const updated = { ...current, ...patch };
    persist(setDayEntry(state!, selectedDate, updated));
  }

  function updatePlus(key: keyof DayEntry["plusActivities"]) {
    const current = getDayEntry(state!, selectedDate);
    const updated = {
      ...current,
      plusActivities: {
        ...current.plusActivities,
        [key]: !current.plusActivities[key],
      },
    };
    persist(setDayEntry(state!, selectedDate, updated));
  }

  function handleResetDay() {
    persist(resetDay(state!, selectedDate));
  }

  function handleLogout() {
    persist(setLoggedIn(state!, false));
    router.replace("/");
  }

  function prevWeek() {
    const d = new Date(Date.UTC(
      parseInt(weekStart.slice(0, 4)),
      parseInt(weekStart.slice(5, 7)) - 1,
      parseInt(weekStart.slice(8, 10)) - 7,
      12
    ));
    const ns = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    setWeekStart(ns);
    setSelectedDate(ns);
  }

  function nextWeek() {
    const d = new Date(Date.UTC(
      parseInt(weekStart.slice(0, 4)),
      parseInt(weekStart.slice(5, 7)) - 1,
      parseInt(weekStart.slice(8, 10)) + 7,
      12
    ));
    const ns = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    setWeekStart(ns);
    setSelectedDate(ns);
  }

  // Week total
  const weekTotal = weekDates.reduce((sum, d) => {
    const e = getDayEntry(state, d);
    return sum + computeDayTotal(e);
  }, 0);

  const beerPts = computeBeerPoints(entry.beersCount);
  const candyPts = computeCandyPoints(entry.candy);
  const snacksPts = computeSnacksPoints(entry.snacks);
  const icecreamPts = computeIcecreamPoints(entry.icecream);
  const plusPts = computePlusPoints(entry.plusActivities);
  const dayTotal = computeDayTotal(entry);

  return (
    <div className="mx-auto max-w-lg px-4 pb-20 pt-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Hälsotracker</h1>
        <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg bg-gray-800 px-3 py-2 text-sm text-gray-400 hover:text-gray-200">
          <LogOut className="h-4 w-4" /> Logga ut
        </button>
      </div>

      {/* Week nav */}
      <div className="mb-4 flex items-center justify-between rounded-xl bg-gray-900 p-3">
        <button onClick={prevWeek} className="rounded-lg p-2 hover:bg-gray-800">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <div className="text-sm text-gray-400">{formatWeekHeader(weekStart, weekEnd)}</div>
          <div className={`text-2xl font-bold ${weekTotal >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {formatPoints(weekTotal)}
          </div>
        </div>
        <button onClick={nextWeek} className="rounded-lg p-2 hover:bg-gray-800">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Day strip */}
      <div className="mb-6 grid grid-cols-7 gap-1">
        {weekDates.map((d) => {
          const e = getDayEntry(state, d);
          const completed = isDayCompleted(e);
          const dt = computeDayTotal(e);
          const isSelected = d === selectedDate;
          const isToday = d === today;
          return (
            <button
              key={d}
              onClick={() => setSelectedDate(d)}
              className={`flex flex-col items-center rounded-xl py-2 transition ${
                isSelected
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-900 hover:bg-gray-800"
              }`}
            >
              <span className="text-[10px] uppercase text-gray-400">{getDayName(d)}</span>
              <span className={`text-sm font-bold ${isToday && !isSelected ? "text-emerald-400" : ""}`}>
                {getDayOfMonth(d)}
              </span>
              {completed ? (
                <div className="mt-0.5 flex items-center gap-0.5">
                  <Check className="h-3 w-3 text-emerald-300" />
                  <span className={`text-[10px] font-medium ${dt >= 0 ? "text-emerald-300" : "text-red-300"}`}>
                    {formatPoints(dt)}
                  </span>
                </div>
              ) : (
                <span className="mt-0.5 text-[10px] text-gray-600">–</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Day total */}
      <div className="mb-4 flex items-center justify-between rounded-xl bg-gray-900 p-4">
        <div>
          <div className="text-sm text-gray-400">Dag: {selectedDate}</div>
          <div className={`text-3xl font-bold ${dayTotal >= 0 ? "text-emerald-400" : "text-red-400"}`}>
            {formatPoints(dayTotal)}
          </div>
        </div>
        <button
          onClick={handleResetDay}
          className="flex items-center gap-1 rounded-lg bg-gray-800 px-3 py-2 text-sm text-gray-400 hover:text-red-400"
        >
          <RotateCcw className="h-4 w-4" /> Återställ
        </button>
      </div>

      {/* Minus categories */}
      <div className="mb-6 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Minuskonto</h2>

        {/* Beer stepper */}
        <div className="rounded-xl bg-gray-900 p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Beer className="h-5 w-5 text-amber-400" />
              <span className="font-medium">Öl</span>
            </div>
            <span className={`text-sm font-bold ${beerPts < 0 ? "text-red-400" : "text-gray-500"}`}>
              {formatPoints(beerPts)}
            </span>
          </div>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => updateEntry({ beersCount: Math.max(0, entry.beersCount - 1) })}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700"
            >
              <Minus className="h-5 w-5" />
            </button>
            <span className="w-8 text-center text-2xl font-bold">{entry.beersCount}</span>
            <button
              onClick={() => updateEntry({ beersCount: Math.min(10, entry.beersCount + 1) })}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Candy */}
        <SegmentedCard
          icon={<Candy className="h-5 w-5 text-pink-400" />}
          label="Godis"
          points={candyPts}
          value={entry.candy}
          options={[
            { value: "none", label: "Ingen" },
            { value: "lt100", label: "< 100g" },
            { value: "100-200", label: "100–200g" },
            { value: "gt200", label: "> 200g" },
          ]}
          onChange={(v) => updateEntry({ candy: v as CandyOption })}
        />

        {/* Snacks */}
        <SegmentedCard
          icon={<Cookie className="h-5 w-5 text-orange-400" />}
          label="Snacks"
          points={snacksPts}
          value={entry.snacks}
          options={[
            { value: "none", label: "Ingen" },
            { value: "lt100", label: "< 100g" },
            { value: "gt100", label: "> 100g" },
          ]}
          onChange={(v) => updateEntry({ snacks: v as SnacksOption })}
        />

        {/* Ice cream */}
        <SegmentedCard
          icon={<IceCreamCone className="h-5 w-5 text-blue-400" />}
          label="Glass"
          points={icecreamPts}
          value={entry.icecream}
          options={[
            { value: "none", label: "Ingen" },
            { value: "lite", label: "Lite" },
            { value: "mycket", label: "Mycket" },
          ]}
          onChange={(v) => updateEntry({ icecream: v as IcecreamOption })}
        />
      </div>

      {/* Plus categories */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">Pluskonto</h2>
          <span className={`text-sm font-bold ${plusPts > 0 ? "text-emerald-400" : "text-gray-500"}`}>
            {formatPoints(plusPts)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ToggleCard
            icon={<Footprints className="h-6 w-6" />}
            label="Lätt träning"
            sublabel="12-3-30 / 10k steg / lagom gym"
            points="+1"
            active={entry.plusActivities.trainingLight}
            onClick={() => updatePlus("trainingLight")}
          />
          <ToggleCard
            icon={<CircleDot className="h-6 w-6" />}
            label="Innebandy / Fotboll"
            sublabel=""
            points="+1"
            active={entry.plusActivities.floorballFootball}
            onClick={() => updatePlus("floorballFootball")}
          />
          <ToggleCard
            icon={<Dumbbell className="h-6 w-6" />}
            label="Tung gym / längre pass"
            sublabel=""
            points="+1.5"
            active={entry.plusActivities.heavyGym}
            onClick={() => updatePlus("heavyGym")}
          />
          <ToggleCard
            icon={<Trophy className="h-6 w-6" />}
            label="Cup / motsvarande"
            sublabel=""
            points="+2"
            active={entry.plusActivities.cup}
            onClick={() => updatePlus("cup")}
          />
        </div>
      </div>
    </div>
  );
}

// ---- Sub-components ----

function SegmentedCard({
  icon,
  label,
  points,
  value,
  options,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  points: number;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="rounded-xl bg-gray-900 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {icon}
          <span className="font-medium">{label}</span>
        </div>
        <span className={`text-sm font-bold ${points < 0 ? "text-red-400" : "text-gray-500"}`}>
          {formatPoints(points)}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              value === opt.value
                ? "bg-emerald-600 text-white"
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleCard({
  icon,
  label,
  sublabel,
  points,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  points: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 rounded-xl p-4 text-center transition ${
        active
          ? "bg-emerald-600/20 ring-2 ring-emerald-500"
          : "bg-gray-900 hover:bg-gray-800"
      }`}
    >
      <div className={active ? "text-emerald-400" : "text-gray-500"}>{icon}</div>
      <span className={`text-xs font-medium ${active ? "text-emerald-300" : "text-gray-300"}`}>
        {label}
      </span>
      {sublabel && (
        <span className="text-[10px] text-gray-500">{sublabel}</span>
      )}
      <span className={`text-xs font-bold ${active ? "text-emerald-400" : "text-gray-600"}`}>
        {points}
      </span>
    </button>
  );
}
