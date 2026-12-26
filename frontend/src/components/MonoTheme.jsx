import { useMemo } from 'react';
import { Box, ThemeProvider, useTheme } from '@mui/material';
import createAppTheme from '../theme';

/** Login and sign up screens: black-and-white controls over a still white-to-pink wash (dark-to-pink in dark mode). */
export default function MonoTheme({ children }) {
  const { mode } = useTheme().palette;
  const theme = useMemo(() => createAppTheme(mode, { mono: true }), [mode]);
  return (
    <ThemeProvider theme={theme}>
      <Box aria-hidden="true" sx={{
        position: 'fixed', inset: 0, zIndex: -1, pointerEvents: 'none',
        background: 'linear-gradient(180deg, transparent 15%, rgba(236, 72, 153, 0.38))',
      }} />
      {children}
    </ThemeProvider>
  );
}
