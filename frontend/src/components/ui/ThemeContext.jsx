import { createContext, useEffect, useState } from "react";

export const ThemeContext = createContext();
// Wraps entire app and manages theme state
export const ThemeProvider = ({ children }) => {
  const getInitialTheme = () => {
    const storedTheme = localStorage.getItem("theme");
    // Check if there is a stored theme preference
    if (storedTheme) return storedTheme;
    // Otherwise, use system's color theme
    return window.matchMedia("(prefers-color-scheme: dark").matches
      ? "dark"
      : "light";
  };

  // Holds current theme
  const [theme, setTheme] = useState(getInitialTheme);
  // Apply theme to page
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Toggle between light and dark mode
  const toggleTheme = () => {
    setTheme((prev) => (prev == "light" ? "dark" : "light"));
  };

  // Return theme state and toggle function
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
