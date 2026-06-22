const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
const detached = process.argv.includes('--detach');
const logDir = path.join(root, '.tmp');

if (detached) {
  fs.mkdirSync(logDir, { recursive: true });
}

function run(command, args, name) {
  const logName = name.toLowerCase().replace(/\s+/g, '-');
  const stdio = detached
    ? [
        'ignore',
        fs.openSync(path.join(logDir, `${logName}.log`), 'a'),
        fs.openSync(path.join(logDir, `${logName}.err.log`), 'a')
      ]
    : 'inherit';

  const child = spawn(command, args, {
    cwd: root,
    shell: false,
    stdio,
    env: process.env,
    windowsHide: true,
    detached
  });

  child.on('error', error => {
    console.error(`${name} failed to start:`, error.message);
    process.exitCode = 1;
  });

  child.on('exit', code => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}`);
      process.exitCode = code;
    }
  });

  return child;
}

const api = run(process.execPath, [path.join(root, 'server', 'index.js')], 'API server');
const vite = run(process.execPath, [viteBin, '--host', '127.0.0.1'], 'Vite dev server');

if (detached) {
  api.unref();
  vite.unref();
  setTimeout(() => process.exit(0), 100);
}

function shutdown() {
  api.kill();
  vite.kill();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
