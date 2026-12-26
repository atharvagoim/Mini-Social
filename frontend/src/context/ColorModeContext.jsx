import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import createAppTheme from '../theme';

const ColorModeContext = createContext(null);
export const useColorMode = () => useContext(ColorModeContext);

// Light unless the visitor has switched to dark before.
const initialMode = () => (localStorage.getItem('colorMode') === 'dark' ? 'dark' : 'light');

/** Provides the light or dark theme and a toggle that remembers the choice. */
export function ColorModeProvider({ children }) {
  const [mode, setMode] = useState(initialMode);
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.palette.background.default);
  }, [theme]);

  const value = useMemo(
    () => ({
      mode,
      toggleMode: () => {
        const next = mode === 'dark' ? 'light' : 'dark';
        localStorage.setItem('colorMode', next);
        setMode(next);
      },
    }),
    [mode]
  );

  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </ColorModeContext.Provider>
  );
}
