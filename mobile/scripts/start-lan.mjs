import { spawn } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function isPrivateLanIp(ip) {
  return (
    ip.startsWith('192.168.') ||
    ip.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

function detectBestLanIp() {
  const interfaces = os.networkInterfaces();
  const preferredNames = ['wi-fi', 'wifi', 'wlan', 'ethernet', 'eth'];

  for (const pref of preferredNames) {
    for (const [name, list] of Object.entries(interfaces)) {
      if (!list || !name.toLowerCase().includes(pref)) continue;
      for (const addr of list) {
        if (addr.family === 'IPv4' && !addr.internal && isPrivateLanIp(addr.address)) {
          return addr.address;
        }
      }
    }
  }

  for (const list of Object.values(interfaces)) {
    if (!list) continue;
    for (const addr of list) {
      if (addr.family === 'IPv4' && !addr.internal && isPrivateLanIp(addr.address)) {
        return addr.address;
      }
    }
  }

  return null;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const expoCli = path.join(projectRoot, 'node_modules', 'expo', 'bin', 'cli');
const lanIp = detectBestLanIp();

const env = { ...process.env };
if (lanIp) {
  env.REACT_NATIVE_PACKAGER_HOSTNAME = lanIp;
  console.log(`[ENG4U] Rede Wi-Fi/LAN detectada: ${lanIp}`);
  console.log(`[ENG4U] Expo Go URL: exp://${lanIp}:8081`);
  console.log(`[ENG4U] Web LAN URL: http://${lanIp}:8081`);
}

const child = spawn(process.execPath, [expoCli, 'start', '--lan', '--port', '8081'], {
  cwd: projectRoot,
  env,
  stdio: 'inherit',
});

child.on('exit', (code) => process.exit(code ?? 0));
