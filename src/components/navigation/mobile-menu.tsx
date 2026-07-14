"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { navLinks } from "@/components/navigation/nav-links";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/class-names";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const Icon = open ? X : Menu;

  return (
    <div className="md:hidden">
      <Button
        type="button"
        variant="secondary"
        size="icon"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon aria-hidden className="size-5" />
      </Button>
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-4 right-4 top-20 rounded-lg border border-white/10 bg-slate-950/95 p-3 shadow-2xl backdrop-blur"
          >
            <nav aria-label="Mobile navigation">
              <ul className="grid gap-1">
                {navLinks.map((link) => {
                  const LinkIcon = link.icon;

                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-slate-200",
                          "hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300",
                        )}
                      >
                        <LinkIcon aria-hidden className="size-4 text-cyan-200" />
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
