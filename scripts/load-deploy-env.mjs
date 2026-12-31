// The MonsterASP build server is the only place that builds with npm (development and CI use pnpm). There the public
// addresses of deploy/monsterasp.env become .env.production.local, which Next reads at build and at start.
import { copyFileSync } from 'node:fs';

const isNpm = process.env.npm_config_user_agent?.startsWith('npm/') === true;

if (isNpm && !process.env.CI) {
  copyFileSync('deploy/monsterasp.env', '.env.production.local');
  console.log('[deploy] .env.production.local written from deploy/monsterasp.env');
}
