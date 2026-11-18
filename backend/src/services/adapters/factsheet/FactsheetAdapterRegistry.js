// Factsheet Adapter Registry & 10-AMC Integration Manager
// Central registry for AMC factsheet & statutory document adapters under REQ-20
// 100% Native Node.js built-ins - Zero external dependencies.

import path from 'path';
import { fileURLToPath } from 'url';

import { TataFactsheetAdapter, TATA_DEFAULT_SID_PATH, TATA_EXPECTED_SHA256 } from './TataFactsheetAdapter.js';
import { DspFactsheetAdapter, DSP_DEFAULT_SID_PATH, DSP_EXPECTED_SHA256 } from './DspFactsheetAdapter.js';
import { BarodaFactsheetAdapter, BARODA_DEFAULT_SID_PATH, BARODA_EXPECTED_SHA256 } from './BarodaFactsheetAdapter.js';
import { HeliosFactsheetAdapter, HELIOS_DEFAULT_SID_PATH, HELIOS_EXPECTED_SHA256 } from './HeliosFactsheetAdapter.js';
import { QuantumFactsheetAdapter, QUANTUM_DEFAULT_SID_PATH, QUANTUM_EXPECTED_SHA256 } from './QuantumFactsheetAdapter.js';
import { SamcoFactsheetAdapter, SAMCO_DEFAULT_KIM_PATH, SAMCO_EXPECTED_SHA256 } from './SamcoFactsheetAdapter.js';
import { ZerodhaFactsheetAdapter, ZERODHA_DEFAULT_SID_PATH, ZERODHA_EXPECTED_SHA256 } from './ZerodhaFactsheetAdapter.js';
import { CapitalmindFactsheetAdapter, CAPITALMIND_DEFAULT_SID_PATH, CAPITALMIND_EXPECTED_SHA256 } from './CapitalmindFactsheetAdapter.js';
import { MonarchFactsheetAdapter, MONARCH_DEFAULT_SID_PATH, MONARCH_EXPECTED_SHA256 } from './MonarchFactsheetAdapter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const PILOT_SCHEME_DEFINITIONS = [
  {
    schemeCode: '119421',
    amcCode: 'tata-mf',
    amcName: 'Tata Mutual Fund',
    schemeName: 'Tata Money Market Fund',
    adapterClass: TataFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: TATA_DEFAULT_SID_PATH,
    expectedSha256: TATA_EXPECTED_SHA256
  },
  {
    schemeCode: '103349',
    amcCode: 'dsp-mf',
    amcName: 'DSP Mutual Fund',
    schemeName: 'DSP Liquid Fund',
    adapterClass: DspFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: DSP_DEFAULT_SID_PATH,
    expectedSha256: DSP_EXPECTED_SHA256
  },
  {
    schemeCode: '148475',
    amcCode: 'baroda-bnp-paribas-mf',
    amcName: 'Baroda BNP Paribas Mutual Fund',
    schemeName: 'Baroda BNP Paribas Large and Mid Cap fund',
    adapterClass: BarodaFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: BARODA_DEFAULT_SID_PATH,
    expectedSha256: BARODA_EXPECTED_SHA256
  },
  {
    schemeCode: '152137',
    amcCode: 'helios-mf',
    amcName: 'Helios Mutual Fund',
    schemeName: 'Helios Flexi Cap Fund',
    adapterClass: HeliosFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: HELIOS_DEFAULT_SID_PATH,
    expectedSha256: HELIOS_EXPECTED_SHA256
  },
  {
    schemeCode: '103491',
    amcCode: 'quantum-mf',
    amcName: 'Quantum Mutual Fund',
    schemeName: 'Quantum Value Fund',
    adapterClass: QuantumFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: QUANTUM_DEFAULT_SID_PATH,
    expectedSha256: QUANTUM_EXPECTED_SHA256
  },
  {
    schemeCode: '151753',
    amcCode: 'samco-mf',
    amcName: 'Samco Mutual Fund',
    schemeName: 'Samco Active Momentum Fund',
    adapterClass: SamcoFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'CONTROLLING_ADDENDUM_OVER_KIM',
    defaultSourcePath: SAMCO_DEFAULT_KIM_PATH,
    expectedSha256: SAMCO_EXPECTED_SHA256
  },
  {
    schemeCode: '152327',
    amcCode: 'zerodha-case-mf',
    amcName: 'Zerodha Fund House',
    schemeName: 'Zerodha CASE Nifty 1D Rate Liquid ETF',
    adapterClass: ZerodhaFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: ZERODHA_DEFAULT_SID_PATH,
    expectedSha256: ZERODHA_EXPECTED_SHA256
  },
  {
    schemeCode: '153739',
    amcCode: 'capitalmind-mf',
    amcName: 'Capitalmind Mutual Fund',
    schemeName: 'Capitalmind Flexi Cap Fund',
    adapterClass: CapitalmindFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: CAPITALMIND_DEFAULT_SID_PATH,
    expectedSha256: CAPITALMIND_EXPECTED_SHA256
  },
  {
    schemeCode: '154705',
    amcCode: 'monarch-mf',
    amcName: 'Monarch Mutual Fund',
    schemeName: 'Monarch Overnight Fund',
    adapterClass: MonarchFactsheetAdapter,
    status: 'ACTIVE',
    evidenceType: 'PRIMARY_SID',
    defaultSourcePath: MONARCH_DEFAULT_SID_PATH,
    expectedSha256: MONARCH_EXPECTED_SHA256
  },
  {
    schemeCode: '109472',
    amcCode: 'nippon-mf',
    amcName: 'Nippon Life India Asset Management Limited',
    schemeName: 'Nippon India Corporate Bond Fund',
    adapterClass: null,
    status: 'PENDING_SID_VERIFICATION',
    evidenceType: 'SECONDARY_PRODUCT_NOTE_ONLY',
    defaultSourcePath: path.resolve(process.cwd(), 'backend/data/evidence-task6/nippon_corp_bond_product_note.pdf'),
    expectedSha256: '7108ff133a8b9fe113df2950a9b4250b161751e4db07ed5b13b6fed66dcf488b',
    blockerReason: 'Primary statutory Scheme Information Document (SID) cross-reference pending. Secondary Product Note retained in isolated evidence. Adapter execution blocked until statutory SID is verified.'
  }
];

export class FactsheetAdapterRegistry {
  constructor() {
    this._adaptersByScheme = new Map();
    this._adaptersByAmc = new Map();
    this._definitions = new Map();

    for (const def of PILOT_SCHEME_DEFINITIONS) {
      this._definitions.set(def.schemeCode, def);
      if (def.status === 'ACTIVE' && def.adapterClass) {
        const instance = new def.adapterClass();
        this._adaptersByScheme.set(def.schemeCode, instance);
        this._adaptersByAmc.set(def.amcCode, instance);
      }
    }
  }

  /**
   * Look up adapter instance by scheme code
   */
  getAdapterForScheme(schemeCode) {
    const sCode = String(schemeCode);
    const def = this._definitions.get(sCode);
    if (!def) {
      throw new Error(`Anti-contamination gate: Scheme code ${sCode} is not registered in FactsheetAdapterRegistry.`);
    }
    if (def.status !== 'ACTIVE') {
      throw new Error(`Scheme ${sCode} (${def.schemeName}) cannot be executed: Status is ${def.status}. ${def.blockerReason || ''}`);
    }
    return this._adaptersByScheme.get(sCode);
  }

  /**
   * Look up adapter instance by AMC code
   */
  getAdapterForAmc(amcCode) {
    const instance = this._adaptersByAmc.get(amcCode);
    if (!instance) {
      throw new Error(`No active factsheet adapter registered for AMC code: ${amcCode}`);
    }
    return instance;
  }

  /**
   * Check if scheme code is registered and active
   */
  isActiveScheme(schemeCode) {
    const def = this._definitions.get(String(schemeCode));
    return Boolean(def && def.status === 'ACTIVE');
  }

  /**
   * Check if scheme code exists in pilot cohort
   */
  isRegistered(schemeCode) {
    return this._definitions.has(String(schemeCode));
  }

  /**
   * Get registration details for a scheme
   */
  getSchemeDefinition(schemeCode) {
    return this._definitions.get(String(schemeCode)) || null;
  }

  /**
   * Get all 10 pilot scheme registrations
   */
  getAllDefinitions() {
    return Array.from(this._definitions.values());
  }

  /**
   * Get array of all currently active scheme codes (9 schemes)
   */
  getActiveSchemeCodes() {
    return PILOT_SCHEME_DEFINITIONS.filter(d => d.status === 'ACTIVE').map(d => d.schemeCode);
  }

  /**
   * Get array of unresolved scheme codes (1 scheme: Nippon 109472)
   */
  getUnresolvedSchemeCodes() {
    return PILOT_SCHEME_DEFINITIONS.filter(d => d.status !== 'ACTIVE').map(d => d.schemeCode);
  }

  /**
   * Safely execute extraction for a registered active scheme
   */
  async extractMetadata(schemeCode, customFilePath = null) {
    const sCode = String(schemeCode);
    const def = this._definitions.get(sCode);
    if (!def) {
      throw new Error(`Anti-contamination gate: Unregistered scheme code ${sCode} rejected.`);
    }

    if (def.status === 'PENDING_SID_VERIFICATION') {
      throw new Error(`Extraction blocked: Scheme ${sCode} (${def.schemeName}) is ${def.status}. ${def.blockerReason}`);
    }

    const adapter = this.getAdapterForScheme(sCode);
    const filePath = customFilePath || def.defaultSourcePath;
    return await adapter.extractMetadata(filePath, sCode);
  }
}
