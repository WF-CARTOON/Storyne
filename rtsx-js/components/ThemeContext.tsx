import { createContext, useContext } from "react";

export const ThemeContext = createContext<string>("light");

export function ThemeLabel() {
  const theme = useContext(ThemeContext);
  return <span data-theme-label>{theme}</span>;
}
