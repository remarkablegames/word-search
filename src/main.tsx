import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { Game } from './components/Game';

const container = document.getElementById('root') as HTMLDivElement;
const root = createRoot(container);

root.render(
  <StrictMode>
    <Game />
  </StrictMode>,
);
