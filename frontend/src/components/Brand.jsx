import '@fontsource/young-serif';
import { Typography } from '@mui/material';

/** The wordmark, set in a soft serif. */
export default function Brand(props) {
  return (
    <Typography component="span" {...props}
      sx={{
        fontFamily: '"Young Serif", Georgia, serif', fontSize: 30, fontWeight: 400, lineHeight: 1, letterSpacing: '-0.025em',
        ...props.sx,
      }}>
      social
    </Typography>
  );
}
