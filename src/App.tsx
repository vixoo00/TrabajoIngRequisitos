import { useEffect, useState } from 'react';
import { ColdChambersView } from './components/ColdChambersView';
import { HarvestQRView } from './components/HarvestQRView';
import { Header } from './components/Header';
import { QualityOfflineView } from './components/QualityOfflineView';
import { TraceabilityView } from './components/TraceabilityView';
import { INITIAL_QUALITY_INSPECTIONS, INITIAL_WEIGHINGS } from './data/initialData';
import {
  AppTab,
  CalibreValue,
  FirmezaValue,
  FitosanitarioValue,
  QualityInspectionRecord,
  WeighingRecord,
} from './types/stca';
import {
  loadInitialDatabase,
  markAllSyncedInDB,
  saveQualityInspection,
  saveWeighingRecord,
} from './utils/db';

const TAB_HASH_MAP: Record<string, AppTab> = {
  '#cosecha': 'harvest',
  '#calidad': 'quality',
  '#camaras': 'chambers',
  '#trazabilidad': 'traceability',
};

const TAB_TO_HASH: Record<AppTab, string> = {
  harvest: '#cosecha',
  quality: '#calidad',
  chambers: '#camaras',
  traceability: '#trazabilidad',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    return TAB_HASH_MAP[hash] ?? 'harvest';
  });
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState<{
    type: 'success' | 'warning';
    text: string;
  } | null>(null);

  const [weighings, setWeighings] = useState<WeighingRecord[]>(INITIAL_WEIGHINGS);
  const [inspections, setInspections] = useState<QualityInspectionRecord[]>(
    INITIAL_QUALITY_INSPECTIONS
  );

  useEffect(() => {
    loadInitialDatabase().then(({ inspections: dbInspections, weighings: dbWeighings }) => {
      setInspections(dbInspections);
      setWeighings(dbWeighings);
    });
  }, []);

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', TAB_TO_HASH[tab]);
    }
  };

  const pendingWeighingsCount = weighings.filter((w) => !w.synced).length;
  const pendingQualityCount = inspections.filter((i) => !i.synced).length;
  const totalPendingCount = pendingWeighingsCount + pendingQualityCount;

  const handleAddWeighing = async (record: WeighingRecord) => {
    setWeighings((prev) => [record, ...prev]);
    await saveWeighingRecord(record);
  };

  const handleSaveInspection = async (
    lotCode: string,
    calibre: CalibreValue,
    firmeza: FirmezaValue,
    fitosanitario: FitosanitarioValue
  ): Promise<number> => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const newRecord: QualityInspectionRecord = {
      id: `q-${Date.now()}`,
      lotCode,
      calibre,
      firmeza,
      fitosanitario,
      timeLabel: `Hoy, ${timeStr}`,
      synced: false,
      saveLatencySec: 0.08,
      createdAt: Date.now(),
    };

    const latency = await saveQualityInspection(newRecord);
    newRecord.saveLatencySec = latency;
    setInspections((prev) => [newRecord, ...prev]);
    return latency;
  };

  const executeSync = async () => {
    if (totalPendingCount === 0) {
      setSyncNotice({
        type: 'success',
        text: 'Todos los registros de terreno ya están sincronizados con AWS.',
      });
      setTimeout(() => setSyncNotice(null), 3000);
      return;
    }

    setIsSyncing(true);
    setTimeout(async () => {
      const syncedCount = totalPendingCount;
      const result = await markAllSyncedInDB(inspections, weighings);
      setInspections(result.inspections);
      setWeighings(result.weighings);
      setIsSyncing(false);
      setSyncNotice({
        type: 'success',
        text: `${syncedCount} ${
          syncedCount === 1 ? 'registro sincronizado' : 'registros sincronizados'
        } con AWS correctamente.`,
      });
      setTimeout(() => setSyncNotice(null), 3500);
    }, 550);
  };

  const handleSyncNow = () => {
    if (!isOnline) {
      setSyncNotice({
        type: 'warning',
        text: 'Sin conexión a AWS. Active el modo Online para sincronizar los registros pendientes.',
      });
      setTimeout(() => setSyncNotice(null), 4000);
      return;
    }
    executeSync();
  };

  const handleToggleOnline = () => {
    setIsOnline((prev) => {
      const next = !prev;
      if (next) {
        setSyncNotice(null);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        isOnline={isOnline}
        onToggleOnline={handleToggleOnline}
        pendingCount={totalPendingCount}
        isSyncing={isSyncing}
        onSyncNow={handleSyncNow}
      />

      <main className="w-full pt-28 flex-1 bg-surface">
        <div className="max-w-7xl mx-auto px-margin py-space-lg flex flex-col gap-space-md">
          {syncNotice && (
            <div
              role="status"
              className={`rounded-xl p-space-md shadow-sm flex items-center justify-between gap-space-sm ${
                syncNotice.type === 'success'
                  ? 'bg-primary-fixed text-on-primary-fixed'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed'
              }`}
            >
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  {syncNotice.type === 'success' ? 'cloud_done' : 'wifi_off'}
                </span>
                <span className="text-[14px] font-semibold">{syncNotice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setSyncNotice(null)}
                aria-label="Cerrar notificación"
                className="opacity-75 hover:opacity-100 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          )}

          {activeTab === 'harvest' && (
            <HarvestQRView
              weighings={weighings}
              pendingCount={totalPendingCount}
              isOnline={isOnline}
              onAddWeighing={handleAddWeighing}
            />
          )}

          {activeTab === 'quality' && (
            <QualityOfflineView
              inspections={inspections}
              isOnline={isOnline}
              onSaveInspection={handleSaveInspection}
            />
          )}

          {activeTab === 'chambers' && <ColdChambersView />}

          {activeTab === 'traceability' && (
            <TraceabilityView inspections={inspections} />
          )}
        </div>
      </main>

      <footer className="w-full bg-surface-container-low py-space-lg">
        <div className="max-w-7xl mx-auto px-margin flex flex-col sm:flex-row items-center justify-between gap-space-sm text-[12px] leading-[18px] text-on-surface-variant">
          <span>
            © 2025 Agrícola Valle Fértil S.A. — STCA Sistema de Trazabilidad y Calidad
            Agroindustrial
          </span>
          <span>Versión Operativa de Campo</span>
        </div>
      </footer>
    </div>
  );
}
