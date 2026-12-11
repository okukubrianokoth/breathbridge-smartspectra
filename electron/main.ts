import { app, BrowserWindow, session } from 'electron';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { bindSmartSpectraIpc } from '@smartspectra/node-sdk/main';

dotenv.config();

let mainWindow: BrowserWindow | null = null;

function getRuntimeConfig() {
  const apiKey = (process.env.PRESAGE_API_KEY || '').trim();
  return {
    hasApiKey: apiKey.length > 0,
    apiKey,
    telemetryEnabled: process.env.ENABLE_SMARTSPECTRA_TELEMETRY === 'true',
    platform: process.platform,
  };
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 980,
    minHeight: 700,
    backgroundColor: '#020617',
    title: 'BreathBridge — SmartSpectra SDK Challenge',
    webPreferences: {
      preload: require.resolve('@smartspectra/node-sdk/preload'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });

  bindSmartSpectraIpc(mainWindow);

  mainWindow.webContents.on('did-finish-load', () => {
    const runtimeConfig = JSON.stringify(getRuntimeConfig());
    void mainWindow?.webContents
      .executeJavaScript(`
        window.breathBridgeEnv = {
          getRuntimeConfig: () => Promise.resolve(${runtimeConfig})
        };
        window.dispatchEvent(new Event('breathbridge-env-ready'));
      `)
      .catch((error: unknown) => {
        console.error('Unable to expose runtime configuration to the renderer.', error);
      });
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    if (permission === 'media') {
      callback(true);
      return;
    }
    callback(false);
  });
  session.defaultSession.setPermissionCheckHandler(
    (_webContents, permission) => permission === 'media'
  );

  const isDev = !app.isPackaged && process.env.VITE_DEV_SERVER_URL;
  if (isDev) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL!);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});