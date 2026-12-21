/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Two self-hosted OFL families. League Gothic (a revival of an old American wood-type gothic,
// with a width axis) sets the headings, the wordmark and sandwich names, in capitals; IBM Plex Sans
// (an engineered sans, with width and weight axes) sets everything people read, every price and
// the small labels. The now-serving sign's dot-matrix letters are drawn in SVG (src/site/Sign.tsx).
import '@fontsource-variable/league-gothic/wdth.css';
import '@fontsource-variable/ibm-plex-sans/wdth.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
