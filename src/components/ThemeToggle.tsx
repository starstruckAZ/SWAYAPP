
"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const THEME_KEY = "sway-theme";

export function ThemeToggle() {
  // Initialize state from localStorage or system preference only on the client
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window === 'undefined') {
      return "light"; // Default for SSR or initial render before client-side check
    }
    const storedTheme = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    if (storedTheme) {
      return storedTheme;
    }
    // Don't check system preference here to avoid mismatch if JS is disabled or slow
    // Will be handled by useEffect
    return "light";
  });

  // Effect to set the theme on mount and when theme state changes
  useEffect(() => {
    const root = window.document.documentElement;
    const storedTheme = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    let currentTheme = theme;

    // If theme state is still at its initial SSR default and localStorage has a value, update state
    if (theme === "light" && !storedTheme && systemPrefersDark && localStorage.getItem(THEME_KEY) === null) {
      // If no stored theme, but system prefers dark, set to dark initially
      // This ensures that if the user's first visit is with dark mode preference, it's respected
      // without a flash if the component initializes to "light" then switches.
      // However, direct `setTheme` here can cause issues. It's better to just apply the class.
    } else if (storedTheme) {
        currentTheme = storedTheme;
        // If theme state doesn't match localStorage, update state
        if (theme !== storedTheme) {
            setTheme(storedTheme); 
        }
    }


    if (currentTheme === "dark") {
      root.classList.add("dark");
      localStorage.setItem(THEME_KEY, "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem(THEME_KEY, "light");
    }
  }, [theme]); // Rerun when theme state changes

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === "light" ? "dark" : "light";
      localStorage.setItem(THEME_KEY, newTheme); // Update localStorage immediately
      if (newTheme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
      return newTheme;
    });
  };
  
  // Prevent rendering on server or before hydration to avoid mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    // On initial client mount, ensure correct theme from localStorage/system is applied
    const storedTheme = localStorage.getItem(THEME_KEY) as "light" | "dark" | null;
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (storedTheme) {
        if (theme !== storedTheme) setTheme(storedTheme);
    } else if (systemPrefersDark) {
        if (theme !== "dark") setTheme("dark");
    } else {
        if (theme !== "light") setTheme("light");
    }

  }, []);


  if (!mounted) {
    // Render a placeholder or null to avoid hydration errors
    return <Button variant="ghost" size="icon" aria-label="Toggle theme" disabled><Sun className="h-6 w-6" /></Button>;
  }


  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
      {theme === "light" ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />}
    </Button>
  );
}
