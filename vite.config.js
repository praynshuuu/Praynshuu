import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// envPrefix kept as REACT_APP_ so existing .env conventions work unchanged.
export default defineConfig({
  plugins: [react()],
  envPrefix: 'REACT_APP_',
  server: { port: 3000 },
});
