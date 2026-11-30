import { useEffect, useState } from 'react';
import { QUALITY_LOTS, STITCH_IMAGES } from '../data/initialData';
import {
  CalibreValue,
  FirmezaValue,
  FitosanitarioValue,
  QualityInspectionRecord,
} from '../types/stca';
import { estimateStorageLabel } from '../utils/db';
import { ResilientImage } from './ResilientImage';

interface QualityOfflineViewProps {
  inspections: QualityInspectionRecord[];
  isOnline: boolean;
  onSaveInspection: (
    lotCode: string,
    calibre: CalibreValue,
    firmeza: FirmezaValue,
    fitosanitario: FitosanitarioValue
  ) => Promise<number>;
}

const CALIBRES: CalibreValue[] = ['XL', 'L', 'M', 'S'];
const FIRMEZAS: FirmezaValue[] = [
  'Alta (>70 Shore)',
  'Media (55-70 Shore)',
  'Baja (<55 Shore)',
];
const FITO_STATES: { value: FitosanitarioValue; icon: string }[] = [
  { value: 'Óptimo (Sin daños)', icon: 'verified' },
  { value: 'Observación Leve', icon: 'info' },
  { value: 'Rechazo / Cuarentena', icon: 'report' },
];

export function QualityOfflineView({
  inspections,
  isOnline,
  onSaveInspection,
}: QualityOfflineViewProps) {
  const [selectedLot, setSelectedLot] = useState(QUALITY_LOTS[0].code);
  const [selectedCalibre, setSelectedCalibre] = useState<CalibreValue>('XL');
  const [selectedFirmeza, setSelectedFirmeza] = useState<FirmezaValue>('Alta (>70 Shore)');
  const [selectedFito, setSelectedFito] = useState<FitosanitarioValue>('Óptimo (Sin daños)');
  const [confirmationMsg, setConfirmationMsg] = useState<string | null>(null);
  const [storageLabel, setStorageLabel] = useState('IndexedDB: 4.2 MB libres');

  useEffect(() => {
    estimateStorageLabel().then(setStorageLabel);
  }, [inspections.length]);

  const pendingInspections = inspections.filter((item) => !item.synced);
  const pendingCount = pendingInspections.length;
  const syncedPct =
    inspections.length > 0
      ? Math.max(
          15,
          Math.round(((inspections.length - pendingCount) / inspections.length) * 100)
        )
      : 78;

  const handleSaveOffline = async () => {
    const latency = await onSaveInspection(
      selectedLot,
      selectedCalibre,
      selectedFirmeza,
      selectedFito
    );
    setConfirmationMsg(
      `${selectedLot} guardado en IndexedDB en ${latency.toFixed(2)}s.`
    );
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Offline Banner */}
      <div className="w-full rounded-xl bg-tertiary-fixed text-on-tertiary-fixed p-space-md shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <span className="material-symbols-outlined material-symbols-filled text-[22px]">
            {isOnline ? 'cloud_done' : 'wifi_off'}
          </span>
          <div className="flex flex-col">
            <span className="text-[14px] leading-[20px] font-semibold">
              {isOnline
                ? 'Modo Terreno Offline Listo — Almacenamiento Local IndexedDB Activo'
                : 'Modo Terreno Offline Activo — Almacenamiento Local IndexedDB Listo'}
            </span>
            <span className="text-[12px] leading-[18px] opacity-90">
              Las inspecciones se guardan en menos de 1 segundo en el dispositivo y se
              sincronizan automáticamente al recuperar señal.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-space-xs bg-surface-container-lowest/80 text-on-surface px-space-md py-space-xs rounded-full shrink-0 self-start sm:self-center">
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span className="text-[12px] leading-[16px] font-semibold tabular-nums">
            {storageLabel}
          </span>
        </div>
      </div>

      {/* Main 8/4 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-space-lg">
          <div className="bg-surface-container-lowest rounded-xl shadow-md p-space-lg flex flex-col gap-space-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
              <div className="flex flex-col gap-space-xs">
                <span className="text-[11px] leading-[14px] font-semibold uppercase text-primary tracking-wider">
                  HU-01 • INSPECCIÓN EN TERRENO
                </span>
                <h2 className="font-display text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-on-surface">
                  Registro Rápido de Calidad
                </h2>
              </div>
              <div className="flex items-center gap-space-sm bg-surface-container-low px-space-md py-space-sm rounded-xl">
                <span className="material-symbols-outlined material-symbols-filled text-primary text-[20px]">
                  bolt
                </span>
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface">
                  Latencia de guardado: &lt; 1s
                </span>
              </div>
            </div>

            {/* 1. Seleccionar Lote */}
            <section className="flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  1. Seleccionar Lote
                </h3>
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  Seleccionado: {selectedLot}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-space-sm">
                {QUALITY_LOTS.map((lot) => {
                  const isActive = lot.code === selectedLot;
                  return (
                    <button
                      key={lot.code}
                      type="button"
                      onClick={() => setSelectedLot(lot.code)}
                      className={`w-full min-h-[64px] p-space-md rounded-xl flex items-center justify-between gap-space-md text-left transition-all cursor-pointer ${
                        isActive
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center gap-space-md min-w-0">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-surface-container-lowest/20'
                              : 'bg-surface-container-lowest text-primary'
                          }`}
                        >
                          <span
                            className={`material-symbols-outlined text-[22px] ${
                              isActive ? 'material-symbols-filled' : ''
                            }`}
                          >
                            qr_code_2
                          </span>
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[16px] leading-[24px] font-semibold truncate">
                            {lot.code} • {lot.crop}
                          </span>
                          <span
                            className={`text-[12px] leading-[18px] ${
                              isActive ? 'opacity-90' : 'text-on-surface-variant'
                            }`}
                          >
                            {lot.sector}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`material-symbols-outlined text-[24px] shrink-0 ${
                          isActive
                            ? 'material-symbols-filled'
                            : 'text-on-surface-variant opacity-40'
                        }`}
                      >
                        {isActive ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. Evaluación de Calidad */}
            <section className="flex flex-col gap-space-lg">
              <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                2. Evaluación de Calidad (Calibre, Firmeza y Estado Fitosanitario)
              </h3>

              <div className="flex flex-col gap-space-sm">
                <span className="text-[14px] leading-[20px] font-semibold text-on-surface-variant">
                  Calibre
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-space-sm">
                  {CALIBRES.map((val) => {
                    const active = selectedCalibre === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSelectedCalibre(val)}
                        className={`min-h-[52px] px-space-md rounded-xl text-[16px] leading-[24px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-secondary text-on-secondary shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-space-sm">
                <span className="text-[14px] leading-[20px] font-semibold text-on-surface-variant">
                  Firmeza
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                  {FIRMEZAS.map((val) => {
                    const active = selectedFirmeza === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setSelectedFirmeza(val)}
                        className={`min-h-[52px] px-space-md rounded-xl text-[14px] leading-[20px] font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-primary-container text-on-primary-container shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-space-sm">
                <span className="text-[14px] leading-[20px] font-semibold text-on-surface-variant">
                  Estado Fitosanitario
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-sm">
                  {FITO_STATES.map((item) => {
                    const active = selectedFito === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setSelectedFito(item.value)}
                        className={`min-h-[52px] px-space-md rounded-xl text-[14px] leading-[20px] font-semibold flex items-center justify-center gap-space-xs transition-all cursor-pointer ${
                          active
                            ? 'bg-primary-container text-on-primary-container shadow-sm'
                            : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            active ? 'material-symbols-filled' : ''
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span>{item.value}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. Guardar Localmente */}
            <section className="flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  3. Guardar Localmente (&lt;1s)
                </h3>
                <span className="text-[12px] leading-[18px] text-on-surface-variant">
                  Sin conexión requerida
                </span>
              </div>
              <button
                type="button"
                onClick={handleSaveOffline}
                className="w-full min-h-[64px] px-space-lg py-space-md rounded-xl bg-primary-container hover:bg-primary text-on-primary shadow-md flex items-center justify-center gap-space-sm text-[16px] leading-[24px] font-semibold transition-all active:scale-[0.99] cursor-pointer"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[24px]">
                  save
                </span>
                <span>Guardar Inspección Localmente (&lt; 1s)</span>
              </button>

              {confirmationMsg && (
                <div className="rounded-xl bg-primary-fixed text-on-primary-fixed p-space-md flex items-center justify-between gap-space-sm shadow-sm">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                      check_circle
                    </span>
                    <span className="text-[14px] leading-[20px] font-semibold">
                      {confirmationMsg}
                    </span>
                  </div>
                  <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider">
                    Cola Offline
                  </span>
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Right Sidebar (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-space-lg">
          {/* Cola de Sincronización */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex items-center justify-between gap-space-md">
            <div className="flex flex-col gap-space-xs">
              <span className="text-[11px] leading-[14px] font-semibold uppercase text-on-surface-variant tracking-wider">
                COLA DE SINCRONIZACIÓN
              </span>
              <span className="font-display text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
                {pendingCount} Pendientes
              </span>
              <span className="text-[12px] leading-[18px] text-on-surface-variant">
                {pendingCount > 0
                  ? 'Listos para envío automático'
                  : 'Todos los registros sincronizados'}
              </span>
            </div>
            <div className="w-16 h-16 shrink-0 text-primary">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  className="text-surface-container"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-primary transition-all duration-500"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${pendingCount === 0 ? 100 : Math.max(22, syncedPct)}, 100`}
                  strokeLinecap="round"
                  strokeWidth="3.5"
                />
                <text
                  className="fill-on-surface text-[8px] font-semibold"
                  textAnchor="middle"
                  x="18"
                  y="20.5"
                >
                  Local
                </text>
              </svg>
            </div>
          </div>

          {/* Photo Card */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="h-36 w-full relative">
              <ResilientImage
                src={STITCH_IMAGES.qualityCrate}
                alt="Uvas Red Globe y cerezas frescas cosechadas en caja agrícola bajo luz solar del huerto"
                className="w-full h-full object-cover"
                fallbackIcon="eco"
                fallbackLabel="Control de Calidad en Cuartel"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-on-surface/70 via-transparent to-transparent flex items-end p-space-md">
                <span className="text-[12px] leading-[16px] font-semibold text-on-primary">
                  Control de Calidad en Cuartel
                </span>
              </div>
            </div>
          </div>

          {/* Últimas inspecciones */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                Últimas inspecciones guardadas localmente
              </h3>
            </div>
            <div className="flex flex-col gap-space-sm">
              {inspections.map((item) => (
                <div
                  key={item.id}
                  className="p-space-md rounded-xl bg-surface-container-low flex flex-col gap-space-xs"
                >
                  <div className="flex items-center justify-between gap-space-sm">
                    <span className="text-[14px] leading-[20px] font-semibold text-on-surface">
                      {item.lotCode}
                    </span>
                    {item.synced ? (
                      <span className="px-space-sm py-space-xs rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] leading-[14px] font-semibold flex items-center gap-space-xs shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        <span>Sincronizado AWS</span>
                      </span>
                    ) : (
                      <span className="px-space-sm py-space-xs rounded-full bg-tertiary-fixed text-on-tertiary-fixed text-[11px] leading-[14px] font-semibold flex items-center gap-space-xs shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                        <span>Pendiente de sincronización</span>
                      </span>
                    )}
                  </div>
                  <span className="text-[12px] leading-[18px] text-on-surface-variant">
                    Calibre {item.calibre} • {item.firmeza} • {item.fitosanitario}
                  </span>
                  <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant tabular-nums">
                    {item.timeLabel} • IndexedDB
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
