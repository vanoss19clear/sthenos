import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'dz.sthenos.app',
  appName: 'STHENOS',
  webDir: 'dist/client',
  server: {
    // Load bundled assets locally; API calls go to the remote backend.
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
