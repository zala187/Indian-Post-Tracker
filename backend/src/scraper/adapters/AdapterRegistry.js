// Central AMC Adapter Registry
import { AMC_STATUTORY_REGISTRY } from '../sourceRegistry.js';
import { NipponAdapter } from './NipponAdapter.js';
import { SbiAdapter } from './SbiAdapter.js';
import { TataAdapter } from './TataAdapter.js';
import { BarodaAdapter } from './BarodaAdapter.js';
import { GrowwAdapter } from './GrowwAdapter.js';
import { PpfasAdapter } from './PpfasAdapter.js';
import { HdfcAdapter } from './HdfcAdapter.js';
import { MotilalAdapter } from './MotilalAdapter.js';
import { CapitalmindAdapter } from './CapitalmindAdapter.js';
import { MonarchAdapter } from './MonarchAdapter.js';
import { DspAdapter } from './DspAdapter.js';
import { QuantumAdapter } from './QuantumAdapter.js';
import { SamcoAdapter } from './SamcoAdapter.js';
import { ZerodhaAdapter } from './ZerodhaAdapter.js';
import { HeliosAdapter } from './HeliosAdapter.js';
import { GenericAmcAdapter } from './GenericAmcAdapter.js';

export class AdapterRegistry {
  constructor() {
    this._adaptersByAmc = new Map();
    this._initialized = false;
  }

  _initAdapters() {
    if (this._initialized) return;
    this._initialized = true;

    // 1. Register dedicated AMC adapters
    const dedicatedAdapters = [
      new NipponAdapter(),
      new SbiAdapter(),
      new TataAdapter(),
      new BarodaAdapter(),
      new GrowwAdapter(),
      new PpfasAdapter(),
      new HdfcAdapter(),
      new MotilalAdapter(),
      new CapitalmindAdapter(),
      new MonarchAdapter(),
      new DspAdapter(),
      new QuantumAdapter(),
      new SamcoAdapter(),
      new ZerodhaAdapter(),
      new HeliosAdapter(),
    ];

    for (const adapter of dedicatedAdapters) {
      this._adaptersByAmc.set(adapter.amcCode, adapter);
    }

    // 2. Register Generic AMC adapters for all other AMCs in the statutory registry
    for (const [code, meta] of Object.entries(AMC_STATUTORY_REGISTRY)) {
      if (!this._adaptersByAmc.has(code)) {
        this._adaptersByAmc.set(code, new GenericAmcAdapter(meta));
      }
    }
  }

  getAdapterForAmc(amcCode) {
    this._initAdapters();
    if (!amcCode) return null;
    const cleanCode = String(amcCode).trim().toLowerCase();
    return this._adaptersByAmc.get(cleanCode) || null;
  }

  async getAdapterForScheme(schemeCode, prisma) {
    this._initAdapters();
    if (!schemeCode || !prisma) return null;
    const fund = await prisma.mutualFund.findUnique({
      where: { schemeCode: String(schemeCode).trim() },
      include: { amc: true },
    });

    if (!fund || !fund.amc) return null;
    return this.getAdapterForAmc(fund.amc.code);
  }

  getAllAdapters() {
    this._initAdapters();
    return Array.from(this._adaptersByAmc.values());
  }

  getActiveAdaptersWithWorkbooks() {
    return this.getAllAdapters().filter((adapter) => adapter.hasLocalWorkbook());
  }
}

// Global Singleton Instance
export const adapterRegistry = new AdapterRegistry();
