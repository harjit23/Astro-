import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: true,
    allowedHosts: [
      'unvitally-bisymmetric-monty.ngrok-free.dev', // your ngrok domain
      '.ngrok-free.app',
      '.ngrok-free.dev'
    ]
  }
});
