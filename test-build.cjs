const { execSync } = require('child_process');
const fs = require('fs');
try {
  const output = execSync('npm run build', { cwd: 'e:\\ASSETMAGNETS\\client', encoding: 'utf-8' });
  fs.writeFileSync('e:\\ASSETMAGNETS\\build-log.txt', output);
  console.log('Build succeeded');
} catch (e) {
  fs.writeFileSync('e:\\ASSETMAGNETS\\build-log.txt', e.stdout + '\n\n' + e.stderr);
  console.log('Build failed');
}
