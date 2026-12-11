const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const extract = require('extract-zip');
const { downloadArtifact } = require('@electron/get');
const electronPackage = require('../node_modules/electron/package.json');

const platform = process.platform;
const arch = process.arch;
const distPath = path.resolve(__dirname, '../node_modules/electron/dist');
const executable = platform === 'win32' ? 'electron.exe' : 'electron';

async function installElectron() {
  const zipPath = await downloadArtifact({
    version: electronPackage.version,
    artifactName: 'electron',
    platform,
    arch,
  });

  if (platform === 'win32') {
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        `Expand-Archive -LiteralPath "${zipPath}" -DestinationPath "${distPath}" -Force`,
      ],
      { stdio: 'inherit' }
    );
  } else {
    await extract(zipPath, { dir: distPath });
  }
  fs.writeFileSync(
    path.resolve(__dirname, '../node_modules/electron/path.txt'),
    executable
  );
}

installElectron().catch((error) => {
  console.error(error);
  process.exit(1);
});
