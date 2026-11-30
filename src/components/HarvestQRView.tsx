import { useMemo, useState } from 'react';
import { CUARTEL_OPTIONS, STITCH_IMAGES, WORKERS } from '../data/initialData';
import { WeighingRecord } from '../types/stca';
import { ResilientImage } from './ResilientImage';

interface HarvestQRViewProps {
  weighings: WeighingRecord[];
  pendingCount: number;
  isOnline: boolean;
  onAddWeighing: (record: WeighingRecord) => Promise<void>;
}

const BASE_DAILY_KG = 1338.6; // 1338.6 + initial 89.9 = 1428.5 kg matching Stitch baseline
const BASE_VALIDATED_COUNT = 71; // 71 + initial 5 = 76 lotes matching Stitch baseline

export function HarvestQRView({
  weighings,
  pendingCount,
  isOnline,
  onAddWeighing,
}: HarvestQRViewProps) {
  const [workerIdx, setWorkerIdx] = useState(0);
  const [scanPulse, setScanPulse] = useState(false);
  const [cuartel, setCuartel] = useState(CUARTEL_OPTIONS[0]);
  const [kgValue, setKgValue] = useState('18.5');
  const [lastSubmittedId, setLastSubmittedId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const currentWorker = WORKERS[workerIdx];

  const handleScanQR = () => {
    setWorkerIdx((prev) => (prev + 1) % WORKERS.length);
    setScanPulse(true);
    setTimeout(() => setScanPulse(false), 650);
  };

  const handleQuickAddKg = (add: number) => {
    const current = parseFloat(kgValue) || 0;
    setKgValue((current + add).toFixed(1));
    setValidationError(null);
  };

  const handleSubmit = async () => {
    const parsedKg = parseFloat(kgValue);
    if (isNaN(parsedKg) || parsedKg <= 0) {
      setValidationError('Ingrese un peso válido mayor a 0 kg.');
      return;
    }
    setValidationError(null);

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now
      .getMinutes()
      .toString()
      .padStart(2, '0')}`;

    const newRecord: WeighingRecord = {
      id: `w-${Date.now()}`,
      time: timeStr,
      workerName: currentWorker.name,
      workerId: currentWorker.id,
      cuartel,
      kg: Number(parsedKg.toFixed(1)),
      synced: isOnline,
      createdAt: Date.now(),
    };

    await onAddWeighing(newRecord);
    setLastSubmittedId(newRecord.id);
    setTimeout(() => setLastSubmittedId(null), 2500);
  };

  const kpis = useMemo(() => {
    const sumTableKg = weighings.reduce((acc, row) => acc + row.kg, 0);
    const totalKg = BASE_DAILY_KG + sumTableKg;
    const totalCount = BASE_VALIDATED_COUNT + weighings.length;
    const avgPerGamela = totalKg / totalCount;
    return {
      totalKg: totalKg.toLocaleString('en-US', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }),
      totalCount,
      avgPerGamela: avgPerGamela.toFixed(1),
    };
  }, [weighings]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <div className="flex flex-col lg:flex-row items-start justify-between gap-space-lg">
        {/* Left Column: Formulario de Registro Rápido de Cosecha */}
        <div className="w-full lg:w-5/12 flex flex-col gap-space-md">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col gap-space-lg">
            <div className="flex items-center justify-between gap-space-sm">
              <div className="flex flex-col gap-space-xs">
                <span className="text-[11px] leading-[14px] font-semibold text-primary uppercase tracking-wider">
                  Operación en Terreno • HU-02
                </span>
                <h2 className="font-display text-[20px] leading-[28px] font-semibold text-on-surface">
                  Registro Rápido de Cosecha
                </h2>
              </div>
              <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
                <span className="material-symbols-outlined text-[22px]">qr_code_scanner</span>
              </div>
            </div>

            {/* Credencial del Trabajador */}
            <div className="flex flex-col gap-space-sm">
              <label className="text-[14px] leading-[20px] font-semibold tracking-[0.01em] text-on-surface">
                Credencial del Trabajador
              </label>
              <button
                type="button"
                onClick={handleScanQR}
                className="w-full h-12 px-space-md rounded-xl bg-secondary text-on-secondary text-[14px] leading-[20px] font-semibold flex items-center justify-center gap-space-sm hover:bg-on-secondary-fixed-variant transition-colors shadow-sm cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
                <span>Escanear Credencial QR</span>
              </button>

              <div
                className={`mt-space-xs p-space-md rounded-xl flex items-center gap-space-md transition-colors ${
                  scanPulse ? 'bg-primary-fixed' : 'bg-primary-fixed/40'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shrink-0">
                  <span className="material-symbols-outlined text-[20px]">badge</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] leading-[14px] font-semibold text-on-primary-fixed-variant uppercase tracking-[0.03em]">
                    Trabajador Identificado
                  </span>
                  <p className="text-[14px] leading-[20px] text-on-primary-fixed font-semibold truncate">
                    Trabajador: {currentWorker.name} • ID: {currentWorker.id} •{' '}
                    {currentWorker.crew}
                  </p>
                </div>
              </div>
            </div>

            {/* Cuartel / Lote */}
            <div className="flex flex-col gap-space-sm">
              <label
                htmlFor="cuartel-select"
                className="text-[14px] leading-[20px] font-semibold tracking-[0.01em] text-on-surface"
              >
                Cuartel / Lote de Cosecha
              </label>
              <div className="relative">
                <select
                  id="cuartel-select"
                  value={cuartel}
                  onChange={(e) => setCuartel(e.target.value)}
                  className="w-full h-12 px-space-md pr-10 rounded-xl bg-surface-container-low text-on-surface text-[14px] leading-[20px] appearance-none focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-colors cursor-pointer"
                >
                  {CUARTEL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            {/* Kilogramos */}
            <div className="flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="kg-input"
                  className="text-[14px] leading-[20px] font-semibold tracking-[0.01em] text-on-surface"
                >
                  Kilogramos Cosechados (kg)
                </label>
                <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-on-surface-variant">
                  Báscula Digital Conectada
                </span>
              </div>
              <div className="relative flex items-center">
                <input
                  id="kg-input"
                  type="number"
                  min="0"
                  step="0.5"
                  value={kgValue}
                  onChange={(e) => {
                    setKgValue(e.target.value);
                    setValidationError(null);
                  }}
                  className="w-full h-16 px-space-md pr-14 rounded-xl bg-surface-container-low text-on-surface font-display text-[36px] leading-[44px] tracking-[-0.02em] font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-primary/40 focus:bg-surface-container transition-colors"
                />
                <span className="absolute right-4 text-[16px] leading-[24px] font-semibold text-on-surface-variant">
                  kg
                </span>
              </div>

              {validationError && (
                <p className="text-[12px] font-semibold text-error">{validationError}</p>
              )}

              <div className="grid grid-cols-3 gap-space-sm mt-space-xs">
                {[5, 10, 15].map((add) => (
                  <button
                    key={add}
                    type="button"
                    onClick={() => handleQuickAddKg(add)}
                    className="h-11 rounded-xl bg-surface-container text-on-surface text-[14px] leading-[20px] font-semibold hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    +{add} kg
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="w-full h-12 px-space-md rounded-xl bg-primary-container text-on-primary text-[14px] leading-[20px] font-semibold flex items-center justify-center gap-space-sm hover:bg-primary transition-colors shadow-sm mt-space-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">check_circle</span>
              <span>Validar y Registrar Pesaje</span>
            </button>
          </div>

          {/* Protocolo de Calidad */}
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex items-center gap-space-md">
            <ResilientImage
              src={STITCH_IMAGES.harvestProtocol}
              alt="Cosecha en terreno"
              className="w-16 h-16 rounded-xl object-cover shrink-0"
              fallbackIcon="eco"
              fallbackLabel="Cosecha"
            />
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] leading-[14px] font-semibold text-primary uppercase tracking-[0.03em]">
                Protocolo de Calidad
              </span>
              <p className="text-[12px] leading-[18px] text-on-surface-variant line-clamp-2">
                Verifique que las gamelas estén libres de restos vegetales antes de validar el
                pesaje en báscula.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: KPIs y Tabla de Pesajes */}
        <div className="w-full lg:w-7/12 flex flex-col gap-space-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  Total Cosechado Hoy
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">scale</span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-display text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
                  {kpis.totalKg}
                </span>
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  kg
                </span>
              </div>
              <span className="text-[12px] leading-[18px] text-primary font-medium">
                +12.4% vs ayer
              </span>
            </div>

            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  Pesajes Validados
                </span>
                <span className="material-symbols-outlined text-secondary text-[20px]">
                  fact_check
                </span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-display text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
                  {kpis.totalCount}
                </span>
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  lotes
                </span>
              </div>
              <span className="text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                {pendingCount} pendientes de sync
              </span>
            </div>

            <div className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md flex flex-col gap-space-xs">
              <div className="flex items-center justify-between">
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  Rendimiento Promedio
                </span>
                <span className="material-symbols-outlined text-primary text-[20px]">
                  trending_up
                </span>
              </div>
              <div className="flex items-baseline gap-space-xs">
                <span className="font-display text-[24px] leading-[32px] font-semibold text-on-surface tabular-nums">
                  {kpis.avgPerGamela}
                </span>
                <span className="text-[12px] leading-[16px] font-semibold text-on-surface-variant">
                  kg / gamela
                </span>
              </div>
              <span className="text-[12px] leading-[18px] text-primary font-medium">
                Meta: 18.0 kg
              </span>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="p-space-md flex items-center justify-between gap-space-sm bg-surface-container-low">
              <div className="flex flex-col">
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  Pesajes Validados Recientes
                </h3>
                <span className="text-[12px] leading-[18px] text-on-surface-variant">
                  Registro en tiempo real • Turno Mañana
                </span>
              </div>
              <span className="px-space-md py-space-xs rounded-full bg-primary-fixed text-on-primary-fixed text-[12px] leading-[16px] font-semibold flex items-center gap-space-xs shrink-0 whitespace-nowrap">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span>Báscula Activa</span>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low/60 text-on-secondary-fixed-variant text-[12px] leading-[16px] font-semibold uppercase tracking-[0.02em]">
                    <th className="py-space-sm px-space-md">Hora</th>
                    <th className="py-space-sm px-space-md">Trabajador (ID)</th>
                    <th className="py-space-sm px-space-md">Cuartel / Lote</th>
                    <th className="py-space-sm px-space-md text-right">Peso (kg)</th>
                    <th className="py-space-sm px-space-md text-right">Sincronización</th>
                  </tr>
                </thead>
                <tbody className="text-[14px] leading-[20px] text-on-surface">
                  {weighings.map((row, idx) => {
                    const isNew = row.id === lastSubmittedId;
                    return (
                      <tr
                        key={row.id}
                        className={`transition-colors hover:bg-surface-container-low/50 ${
                          isNew
                            ? 'bg-primary-fixed/20'
                            : idx % 2 === 1
                            ? 'bg-surface-container-low/30'
                            : ''
                        }`}
                      >
                        <td className="py-space-md px-space-md tabular-nums text-on-surface-variant whitespace-nowrap">
                          {row.time}
                        </td>
                        <td className="py-space-md px-space-md font-medium whitespace-nowrap">
                          {row.workerName}{' '}
                          <span className="text-on-surface-variant font-normal">
                            ({row.workerId})
                          </span>
                        </td>
                        <td className="py-space-md px-space-md">{row.cuartel}</td>
                        <td className="py-space-md px-space-md text-right font-semibold tabular-nums whitespace-nowrap">
                          {row.kg.toFixed(1)} kg
                        </td>
                        <td className="py-space-md px-space-md text-right whitespace-nowrap">
                          {row.synced ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-[12px] leading-[16px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                              Sincronizado AWS
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed-variant text-[12px] leading-[16px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                              Pendiente
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
