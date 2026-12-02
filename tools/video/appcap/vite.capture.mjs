// Capture-only Vite config: the real app, with Billings & Trips unlocked in demo mode and their
// storage kept in memory (tools/video/appcap/memstore.js). Never used for builds.
import path from 'node:path';
import { mergeConfig } from 'vite';
import base from '../../../vite.config.js';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const capture = {
  name: 'capture-unlock',
  enforce: 'pre',
  resolveId(src, importer) {
    if (!importer) return null;
    if (src === '../services/firestore' && /use(ExternalTransactions|Trips)\.js$/.test(importer)) return path.join(HERE, 'memstore.js');
    if (src === '../services/sharedTrips' && /useTrips\.js$/.test(importer)) return path.join(HERE, 'sharedmock.js');
    if (src === '../../services/sharedTrips' && /features\/trips\//.test(importer)) return path.join(HERE, 'sharedmock.js');
    return null;
  },
  transform(code, id) {
    if (!id.endsWith('src/app/App.jsx')) return null;
    return code
      .replace(/\{isDemo && \(activeTab === 'external' \|\| activeTab === 'trips'\) && <DemoLocked[^\n]*\n/, '\n')
      .replace("{!isDemo && (activeTab === 'external' || activeTab === 'trips') &&", "{(activeTab === 'external' || activeTab === 'trips') &&");
  },
};
export default (env) => mergeConfig(base(env), { plugins: [capture], server: { port: 5198, strictPort: true } });
