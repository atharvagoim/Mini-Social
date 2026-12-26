import { createTheme } from '@mui/material/styles';

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

// All colours and shapes live here, so restyling is a one-file change.
export default function createAppTheme(mode = 'light', { mono = false } = {}) {
  const dark = mode === 'dark';
  // Black on light, white on dark: used for buttons, borders and shadows.
  const ink = (alpha) => `rgba(${dark ? '255, 255, 255' : '17, 17, 17'}, ${alpha})`;
  const hairline = ink(dark ? 0.1 : 0.07);
  const solid = dark ? '#f2f2f3' : '#111111';
  const softShadow = dark ? '0 4px 14px rgba(0, 0, 0, 0.5)' : '0 2px 4px rgba(17, 17, 17, 0.06), 0 6px 18px rgba(17, 17, 17, 0.1)';

  // `mono` is the black-and-white look of the login and sign up screens.
  const blue = mono ? solid : dark ? '#2563d9' : '#0b4ab8';

  return createTheme({
  palette: {
    mode,
    primary: { main: blue, contrastText: mono && dark ? '#111111' : '#ffffff' },
    background: { default: dark ? '#0f0f10' : '#ffffff', paper: dark ? '#1a1a1c' : '#ffffff' },
    text: { primary: solid, secondary: dark ? '#a1a1a6' : '#6e6e73' },
    divider: hairline,
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter Variable", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    body1: { fontSize: 15, lineHeight: 1.6, letterSpacing: '-0.006em' },
    body2: { letterSpacing: '-0.003em' },
    h1: { letterSpacing: '-0.035em' },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '-0.006em' },
  },
  components: {
    // MUI lightens raised surfaces in dark mode; keep them flat.
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: { root: { borderRadius: 24, border: `1px solid ${hairline}`, boxShadow: softShadow } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          minHeight: 44,
          transition: `transform 0.18s ${EASE}, background-color 0.18s, box-shadow 0.18s`,
          '&:active': { transform: 'scale(0.97)' },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { minWidth: 44, minHeight: 44 } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          backgroundColor: dark ? 'transparent' : '#fff',
          transition: 'box-shadow 0.18s',
          '& .MuiOutlinedInput-notchedOutline': { borderColor: ink(0.14) },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: ink(0.32) },
          '&.Mui-focused': { boxShadow: `0 0 0 4px ${mono ? ink(0.06) : `${blue}2e`}` },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: blue, borderWidth: 1 },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': { borderColor: '#d32f2f' },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        root: { '& .MuiBackdrop-root:not(.MuiBackdrop-invisible)': { backgroundColor: dark ? 'rgba(0, 0, 0, 0.6)' : 'rgba(17, 17, 17, 0.28)', backdropFilter: 'blur(6px)' } },
      },
    },
    MuiMenu: {
      styleOverrides: { paper: { border: `1px solid ${hairline}`, boxShadow: '0 16px 40px rgba(0, 0, 0, 0.18)' } },
    },
    MuiSnackbarContent: {
      styleOverrides: { root: { borderRadius: 999, backgroundColor: solid, color: dark ? '#111' : '#fff', paddingInline: 20 } },
    },
  },
});
}
