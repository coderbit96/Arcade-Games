"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, CircleHelp, Dice5, Gamepad2, Shield, Trophy } from "lucide-react";
import { PageContainer } from "@/components/layout/page-container";
import { SectionHeading } from "@/components/layout/section-heading";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/card";

const sections = [
  {
    id: "snake",
    label: "Snake",
    icon: Gamepad2,
    groups: [
      {
        title: "Controls",
        items: [
          "Use Arrow keys or W, A, S, D on desktop.",
          "Swipe in the direction you want to move on touch screens.",
          "Press Spacebar to pause or resume an active run.",
        ],
      },
      {
        title: "Rules",
        items: [
          "Eat food to gain points and grow longer.",
          "Avoid walls and your own body.",
          "Difficulty changes starting speed and the run speeds up as your score rises.",
        ],
      },
    ],
  },
  {
    id: "tic-tac-toe",
    label: "Tic-Tac-Toe",
    icon: Trophy,
    groups: [
      {
        title: "Rules",
        items: [
          "Choose X or O, then place your symbol in an empty square.",
          "Three matching symbols in a row, column, or diagonal wins the round.",
          "A full board with no winning line is a draw.",
        ],
      },
      {
        title: "Difficulty levels",
        items: [
          "Easy picks a random available square.",
          "Medium wins when possible, blocks threats, then prefers center and corners.",
          "Hard uses minimax and should never intentionally lose.",
        ],
      },
    ],
  },
  {
    id: "ludo-tokens",
    label: "Ludo Tokens",
    icon: Shield,
    groups: [
      {
        title: "Token rules",
        items: [
          "Each player has four tokens.",
          "A token leaves the yard only after rolling a six.",
          "Tokens move along the shared path, then enter their own home path.",
          "A token finishes only by landing exactly on the final home cell.",
        ],
      },
      {
        title: "Safe cells",
        items: [
          "Safe cells protect tokens from capture.",
          "Tokens inside home paths cannot be captured.",
          "Two same-color tokens may share a cell and form a block on non-safe common cells.",
        ],
      },
    ],
  },
  {
    id: "ludo-dice",
    label: "Ludo Dice",
    icon: Dice5,
    groups: [
      {
        title: "Dice rules",
        items: [
          "Roll once per permitted turn.",
          "Rolling a six gives another turn.",
          "Three consecutive sixes cancel the turn.",
          "If no token can move after a roll, the turn is skipped automatically.",
        ],
      },
      {
        title: "Extra turns",
        items: [
          "A six grants another roll after the move resolves.",
          "Capturing an opponent token grants another turn.",
          "A finished token updates the player progress immediately.",
        ],
      },
    ],
  },
  {
    id: "ludo-capture",
    label: "Capturing",
    icon: CircleHelp,
    groups: [
      {
        title: "Capturing",
        items: [
          "Land on exactly one opponent token on a non-safe common path cell to capture it.",
          "Captured tokens return to their yard.",
          "You cannot land on or pass through an opponent block.",
        ],
      },
      {
        title: "Pass-and-play mode",
        items: [
          "Red, Green, Yellow, and Blue players share the same device.",
          "The optional handover overlay pauses board actions between turns.",
          "Custom player names are saved with unfinished matches.",
        ],
      },
    ],
  },
  {
    id: "computer",
    label: "Computer",
    icon: Bot,
    groups: [
      {
        title: "Computer mode",
        items: [
          "The human player is Red and the computer is Green.",
          "The computer rolls automatically and chooses only valid moves.",
          "Easy is mostly random, Medium follows core priorities, and Hard scores risk, capture, safety, blocks, and home progress.",
        ],
      },
      {
        title: "Saving and resume",
        items: [
          "Unfinished Ludo games save after rolls, moves, captures, pauses, and turn changes.",
          "Completed games are not resumed.",
          "Computer turns restore safely without duplicate actions.",
        ],
      },
    ],
  },
] as const;

export function HowToPlayPage() {
  const [activeSection, setActiveSection] = useState<(typeof sections)[number]["id"]>(
    "snake",
  );
  const section = sections.find((item) => item.id === activeSection) ?? sections[0];

  return (
    <main className="flex-1">
      <PageContainer className="grid gap-8 py-8 md:py-12">
        <SectionHeading
          eyebrow="How to Play"
          title="Rules, controls, and game modes"
          description="Use the tabs to jump between each game and Ludo's core rule systems."
        />

        <div className="flex gap-2 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.04] p-2">
          {sections.map((item) => {
            const Icon = item.icon;

            return (
              <Button
                key={item.id}
                type="button"
                variant={activeSection === item.id ? "primary" : "ghost"}
                className="shrink-0"
                onClick={() => setActiveSection(item.id)}
              >
                <Icon aria-hidden className="size-4" />
                {item.label}
              </Button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={section.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="grid gap-4 lg:grid-cols-2"
          >
            {section.groups.map((group) => (
              <SectionCard key={group.title}>
                <h2 className="text-2xl font-black text-white">{group.title}</h2>
                <ul className="mt-5 grid gap-3">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-white/10 bg-white/[0.04] p-4 text-sm leading-6 text-slate-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            ))}
          </motion.section>
        </AnimatePresence>
      </PageContainer>
    </main>
  );
}
