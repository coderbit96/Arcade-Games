"use client";

import { motion } from "framer-motion";
import {
  Gauge,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/card";
import { useArcadeSettings } from "@/hooks/settings/use-arcade-settings";
import { useGameStore } from "@/store/game-store";
import type { Difficulty } from "@/types/games";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-md border border-white/10 bg-white/[0.04] p-4">
      <span>
        <span className="block font-bold text-white">{label}</span>
        <span className="mt-1 block text-sm text-slate-400">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        className="size-5 shrink-0 accent-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
      />
    </label>
  );
}

function DifficultyPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-4">
      <p className="font-bold text-white">{label}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {difficulties.map((difficulty) => (
          <Button
            key={difficulty}
            type="button"
            variant={value === difficulty ? "primary" : "secondary"}
            className="capitalize"
            onClick={() => onChange(difficulty)}
          >
            {difficulty}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    setSnakeDifficulty,
    setTicTacToeDifficulty,
    setLudoDifficulty,
  } = useArcadeSettings();
  const resetAllData = useGameStore((state) => state.resetAllData);

  function handleResetAllData() {
    if (
      window.confirm(
        "Reset all application data, including settings, high scores, statistics, and saved games?",
      )
    ) {
      resetAllData();
    }
  }

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-8 py-8 md:py-12">
        <SectionHeading
          eyebrow="Settings"
          title="Arcade preferences"
          description="Changes apply immediately and are stored locally in this browser."
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            <SectionCard>
              <div className="flex items-center gap-3">
                <SlidersHorizontal aria-hidden className="size-6 text-fuchsia-200" />
                <h2 className="text-2xl font-black text-white">Experience</h2>
              </div>
              <div className="mt-5 grid gap-3">
                <ToggleRow
                  label="Reduced motion"
                  description="Minimizes page, card, and gameplay interface motion."
                  checked={settings.reducedMotion}
                  onChange={(reducedMotion) => updateSettings({ reducedMotion })}
                />
                <ToggleRow
                  label="Pass-device overlay"
                  description="Shows a handover screen between Ludo pass-and-play turns."
                  checked={settings.passDeviceOverlayEnabled}
                  onChange={(passDeviceOverlayEnabled) =>
                    updateSettings({ passDeviceOverlayEnabled })
                  }
                />
                <ToggleRow
                  label="Confirm before restarting"
                  description="Asks before restarting or resetting active game sessions."
                  checked={settings.confirmBeforeRestart}
                  onChange={(confirmBeforeRestart) =>
                    updateSettings({ confirmBeforeRestart })
                  }
                />
              </div>
            </SectionCard>
          </motion.div>
        </div>

        <SectionCard>
          <div className="flex items-center gap-3">
            <Gauge aria-hidden className="size-6 text-cyan-200" />
            <h2 className="text-2xl font-black text-white">Default Difficulties</h2>
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-3">
            <DifficultyPicker
              label="Snake"
              value={settings.snakeDifficulty}
              onChange={setSnakeDifficulty}
            />
            <DifficultyPicker
              label="Tic-Tac-Toe"
              value={settings.ticTacToeDifficulty}
              onChange={setTicTacToeDifficulty}
            />
            <DifficultyPicker
              label="Ludo"
              value={settings.ludoDifficulty}
              onChange={setLudoDifficulty}
            />
          </div>
        </SectionCard>

        <SectionCard className="border-rose-300/20 bg-rose-500/[0.06]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <ShieldAlert aria-hidden className="mt-1 size-6 text-rose-200" />
              <div>
                <h2 className="text-xl font-black text-white">
                  Reset Application Data
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Clears settings, high scores, statistics, saved Ludo matches, and
                  recently played data from local storage.
                </p>
              </div>
            </div>
            <Button type="button" variant="danger" onClick={handleResetAllData}>
              <RotateCcw aria-hidden className="size-4" />
              Reset All Data
            </Button>
          </div>
        </SectionCard>

      </PageContainer>
    </main>
  );
}
