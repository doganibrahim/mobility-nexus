import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { loadWebStateFromPg, saveWebStateToPg } from './pg-pool';
import {
  MobilityDossier,
  DossierDocument,
  ExportLogRecord,
  ExportDocumentDto,
  LearningAgreementPayload,
  EuropassMobilityPayload,
  InterInstitutionalAgreementPayload,
} from '@mobility-nexus/types';

function getDossierDataPath(): string {
  const directPath = path.join(process.cwd(), 'data', 'dossiers.json');
  const webPath = path.join(process.cwd(), 'apps', 'web', 'data', 'dossiers.json');
  try {
    if (fsSync.existsSync(webPath)) return webPath;
    if (fsSync.existsSync(directPath)) return directPath;
    if (fsSync.existsSync(path.join(process.cwd(), 'apps', 'web'))) return webPath;
  } catch {}
  return directPath;
}

const DOSSIER_DATA_FILE = getDossierDataPath();

// Clean empty initial dossiers (zero synthetic seed data — PKG-EXP-34)
export const INITIAL_DOSSIERS: MobilityDossier[] = [];

export const INITIAL_EXPORT_LOGS: ExportLogRecord[] = [];

interface DossierDataStore {
  dossiers: MobilityDossier[];
  exportLogs: ExportLogRecord[];
}

let inMemoryStore: DossierDataStore = {
  dossiers: INITIAL_DOSSIERS,
  exportLogs: INITIAL_EXPORT_LOGS,
};

let isStoreLoaded = false;

async function ensureStoreLoaded(): Promise<DossierDataStore> {
  const pgState = await loadWebStateFromPg<DossierDataStore>('dossiers');
  if (pgState.connected) {
    if (pgState.found && pgState.data && Array.isArray(pgState.data.dossiers)) {
      inMemoryStore = {
        dossiers: pgState.data.dossiers,
        exportLogs: Array.isArray(pgState.data.exportLogs) ? pgState.data.exportLogs : [],
      };
    }
    isStoreLoaded = true;
    return inMemoryStore;
  }

  if (isStoreLoaded) return inMemoryStore;

  try {
    const raw = await fs.readFile(DOSSIER_DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.dossiers) && Array.isArray(parsed?.exportLogs)) {
      inMemoryStore = {
        dossiers: parsed.dossiers,
        exportLogs: parsed.exportLogs,
      };
    }
  } catch {
    // Keep clean empty in-memory store on ENOENT without creating stray disk files on read
  }

  isStoreLoaded = true;
  return inMemoryStore;
}

async function persistStore() {
  const savedPg = await saveWebStateToPg('dossiers', inMemoryStore);
  if (savedPg) return;
  try {
    await fs.mkdir(path.dirname(DOSSIER_DATA_FILE), { recursive: true });
    await fs.writeFile(DOSSIER_DATA_FILE, JSON.stringify(inMemoryStore, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Persist dossiers.json failed, memory intact:', err);
  }
}

export class DossierDb {
  static async getAllDossiers(
    schoolId?: string,
    search?: string,
    status?: string
  ): Promise<MobilityDossier[]> {
    const store = await ensureStoreLoaded();
    let result = [...store.dossiers];

    if (schoolId && schoolId !== 'ALL') {
      result = result.filter((d) => d.schoolId === schoolId);
    }

    if (status && status !== 'ALL') {
      result = result.filter((d) => d.status === status);
    }

    if (search && search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (d) =>
          d.schoolName.toLowerCase().includes(q) ||
          d.hostName.toLowerCase().includes(q) ||
          d.hostCountry.toLowerCase().includes(q) ||
          d.mobilityCode.toLowerCase().includes(q) ||
          d.vetFieldName.toLowerCase().includes(q)
      );
    }

    return result.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  static async getDossierById(id: string): Promise<MobilityDossier | null> {
    const store = await ensureStoreLoaded();
    return store.dossiers.find((d) => d.id === id) || null;
  }

  static async recordExport(dto: ExportDocumentDto): Promise<{
    success: boolean;
    fileName: string;
    logRecord: ExportLogRecord;
    document: DossierDocument;
  }> {
    const store = await ensureStoreLoaded();
    const dossier = store.dossiers.find((d) => d.id === dto.dossierId);
    if (!dossier) {
      throw new Error(`Mobility dossier not found: ${dto.dossierId}`);
    }

    let document = dossier.documents?.find((doc) => doc.documentType === dto.documentType);
    const now = new Date().toISOString();

    if (!document) {
      throw new Error(`Document type ${dto.documentType} not configured in dossier.`);
    }

    // Update document statistics
    document.downloadCount = (document.downloadCount || 0) + 1;
    document.lastExportedAt = now;
    document.status = 'GENERATED';

    const safeSchool = dossier.schoolName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 15);
    const safeHost = dossier.hostName.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 15);
    const format = (dto.format || 'PDF').toLowerCase();
    const fileName = `${dto.documentType}_${safeSchool}_${safeHost}_2026.${format}`;

    const payloadBytes = JSON.stringify(document.documentPayload || dto).length;
    const logRecord: ExportLogRecord = {
      id: `log-${Date.now()}-${dossier.id}`,
      dossierId: dossier.id,
      documentType: dto.documentType,
      exporterName: dto.exporterName || '',
      exportFormat: (dto.format || 'PDF').toUpperCase(),
      fileName,
      fileSizeKb: Math.max(12, Math.round(payloadBytes / 10)),
      exportedAt: now,
    };

    store.exportLogs.unshift(logRecord);
    await persistStore();

    return {
      success: true,
      fileName,
      logRecord,
      document,
    };
  }

  static async getExportLogs(dossierId?: string): Promise<ExportLogRecord[]> {
    const store = await ensureStoreLoaded();
    if (dossierId && dossierId !== 'ALL') {
      return store.exportLogs.filter((l) => l.dossierId === dossierId);
    }
    return store.exportLogs;
  }
}
