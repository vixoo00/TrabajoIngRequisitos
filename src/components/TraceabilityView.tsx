import { useState } from 'react';
import { TRACEABILITY_LOTS } from '../data/initialData';
import { QualityInspectionRecord } from '../types/stca';
import { downloadTraceabilityCertificatePdf } from '../utils/pdfExport';
import { ResilientImage } from './ResilientImage';

interface TraceabilityViewProps {
  inspections: QualityInspectionRecord[];
}

export function TraceabilityView({ inspections }: TraceabilityViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'generating' | 'done'>('idle');

  const lot = TRACEABILITY_LOTS[selectedIdx];

  // Reflect latest local/synced quality inspection for this lot if one exists
  const latestInspection = inspections.find((item) => item.lotCode === lot.qualityLotCode);
  const displayCalibre = latestInspection ? `Calibre ${latestInspection.calibre}` : lot.calibre;
  const displayFirmeza = latestInspection
    ? `Firmeza ${latestInspection.firmeza.split(' ')[0]}`
    : lot.firmeza;
  const displayFito = latestInspection ? latestInspection.fitosanitario : lot.fito;

  const handleDownloadPdf = () => {
    setPdfStatus('generating');
    setTimeout(() => {
      downloadTraceabilityCertificatePdf({
        ...lot,
        calibre: displayCalibre,
        firmeza: displayFirmeza,
        fito: displayFito,
      });
      setPdfStatus('done');
      setTimeout(() => setPdfStatus('idle'), 2200);
    }, 550);
  };

  return (
    <div className="flex flex-col w-full gap-10">
      {/* Encabezado de Ficha Pública */}
      <section className="relative overflow-hidden rounded-xl bg-surface-container-lowest shadow-md p-6 sm:p-8">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex flex-col gap-4 min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-container text-on-primary-container text-[12px] leading-[16px] font-semibold shadow-sm">
                <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                  verified
                </span>
                <span>Certificación GlobalGAP Vigente • GGN {lot.ggn}</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-[11px] leading-[14px] font-semibold uppercase tracking-wider">
                Ficha Pública de Exportación
              </span>
            </div>

            <h1 className="font-display text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-bold tracking-[-0.02em] text-on-surface">
              Contenedor {lot.containerCode} • Lote {lot.lotCode}
            </h1>
            <p className="text-[18px] leading-[26px] text-primary font-semibold">
              {lot.subtitle}
            </p>

            {/* Selector de Lote de Exportación */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[12px] font-semibold text-on-surface-variant mr-1">
                Consultar lote:
              </span>
              {TRACEABILITY_LOTS.map((item, idx) => (
                <button
                  key={item.lotCode}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    idx === selectedIdx
                      ? 'bg-secondary text-on-secondary shadow-sm'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  {item.lotCode}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={pdfStatus === 'generating'}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-secondary-container text-on-secondary-container text-[14px] leading-[20px] font-semibold hover:bg-secondary hover:text-on-secondary transition-colors shadow-sm cursor-pointer disabled:opacity-70"
              >
                <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span>
                <span>
                  {pdfStatus === 'generating'
                    ? 'Generando PDF...'
                    : pdfStatus === 'done'
                    ? 'Certificado Descargado'
                    : 'Descargar Certificado PDF'}
                </span>
              </button>
              <div className="flex items-center gap-2 text-on-surface-variant text-[12px] leading-[18px]">
                <span className="material-symbols-outlined text-[18px] text-primary">public</span>
                <span>Verificado en Blockchain Agroindustrial</span>
              </div>
            </div>
          </div>

          {/* Código QR del Contenedor */}
          <div className="flex items-center gap-5 p-4 rounded-xl bg-surface-container-low shadow-sm self-start lg:self-center shrink-0">
            <div className="w-28 h-28 rounded-lg bg-surface-container-lowest p-2 flex items-center justify-center shadow-sm text-on-surface">
              <svg
                aria-label={`Código QR Contenedor ${lot.containerCode}`}
                className="w-full h-full"
                viewBox="0 0 100 100"
              >
                <rect
                  fill="none"
                  height="26"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="5"
                  width="26"
                  x="6"
                  y="6"
                />
                <rect fill="currentColor" height="10" width="10" x="14" y="14" />
                <rect
                  fill="none"
                  height="26"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="5"
                  width="26"
                  x="68"
                  y="6"
                />
                <rect fill="currentColor" height="10" width="10" x="76" y="14" />
                <rect
                  fill="none"
                  height="26"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="5"
                  width="26"
                  x="6"
                  y="68"
                />
                <rect fill="currentColor" height="10" width="10" x="14" y="76" />
                <rect fill="currentColor" height="6" width="6" x="40" y="8" />
                <rect fill="currentColor" height="8" width="8" x="52" y="8" />
                <rect fill="currentColor" height="6" width="10" x="40" y="20" />
                <rect fill="currentColor" height="8" width="8" x="40" y="34" />
                <rect fill="currentColor" height="6" width="10" x="54" y="34" />
                <rect fill="currentColor" height="8" width="8" x="8" y="42" />
                <rect fill="currentColor" height="6" width="10" x="22" y="44" />
                <rect fill="currentColor" height="14" rx="2" width="14" x="42" y="48" />
                <rect fill="currentColor" height="10" width="8" x="62" y="42" />
                <rect fill="currentColor" height="8" width="14" x="78" y="42" />
                <rect fill="currentColor" height="8" width="8" x="70" y="58" />
                <rect fill="currentColor" height="12" width="8" x="84" y="60" />
                <rect fill="currentColor" height="8" width="10" x="42" y="70" />
                <rect fill="currentColor" height="10" width="8" x="58" y="72" />
                <rect fill="currentColor" height="16" width="10" x="72" y="76" />
                <rect fill="currentColor" height="6" width="12" x="42" y="86" />
                <rect fill="currentColor" height="8" width="8" x="86" y="84" />
              </svg>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-on-surface-variant">
                QR Contenedor
              </span>
              <span className="text-[16px] leading-[24px] font-semibold text-on-surface font-mono">
                {lot.containerCode}
              </span>
              <span className="text-[12px] leading-[18px] text-on-surface-variant">
                Escaneo público activo
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Grid Principal: Línea de Tiempo + Resumen Térmico */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Línea de Tiempo de Trazabilidad Completa */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[12px] leading-[16px] font-semibold">
                01
              </span>
              <h2 className="font-display text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-on-surface">
                Línea de Tiempo de Trazabilidad
              </h2>
            </div>
            <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant uppercase tracking-wider">
              Huerto → Puerto
            </span>
          </div>

          <div className="relative flex flex-col gap-5 pl-6 sm:pl-8">
            <div className="absolute left-2.5 sm:left-3.5 top-4 bottom-4 w-1 rounded-full bg-surface-container-high" />

            {/* Paso 1 */}
            <div className="relative rounded-xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -left-6 sm:-left-7 top-6 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
                <span className="w-2 h-2 rounded-full bg-on-primary" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    agriculture
                  </span>
                  <h3 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    1. Cosecha en Huerto
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] leading-[14px] font-semibold self-start sm:self-auto">
                  Completado
                </span>
              </div>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                {lot.harvestPlace} • {lot.harvestTime} • {lot.harvestCrew}
              </p>
            </div>

            {/* Paso 2 */}
            <div className="relative rounded-xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -left-6 sm:-left-7 top-6 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
                <span className="w-2 h-2 rounded-full bg-on-primary" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    fact_check
                  </span>
                  <h3 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    2. Inspección de Calidad
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] leading-[14px] font-semibold self-start sm:self-auto">
                  Aprobado
                </span>
              </div>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                {displayCalibre} • {displayFirmeza} • {displayFito}
              </p>
            </div>

            {/* Paso 3 */}
            <div className="relative rounded-xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -left-6 sm:-left-7 top-6 w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-sm">
                <span className="w-2 h-2 rounded-full bg-on-primary" />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    ac_unit
                  </span>
                  <h3 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    3. Pre-frío y Cámara Frigorífica
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[11px] leading-[14px] font-semibold self-start sm:self-auto">
                  En Rango
                </span>
              </div>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                {lot.chamberName} • {lot.chamberTemp} • {lot.chamberHumidity}
              </p>
            </div>

            {/* Paso 4 */}
            <div className="relative rounded-xl bg-surface-container-lowest p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="absolute -left-6 sm:-left-7 top-6 w-5 h-5 rounded-full bg-primary-container flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-on-primary-container text-[14px]">
                  check
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    directions_boat
                  </span>
                  <h3 className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    4. Consolidación en Contenedor de Exportación
                  </h3>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container text-[11px] leading-[14px] font-semibold self-start sm:self-auto">
                  Despachado
                </span>
              </div>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                {lot.portName} • {lot.portStatus}
              </p>
            </div>
          </div>
        </section>

        {/* Columna Derecha: Resumen Térmico + Evidencia Visual */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          <section className="rounded-xl bg-surface-container-lowest p-6 shadow-md flex flex-col gap-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-[24px]">
                  thermostat
                </span>
                <h2 className="font-display text-[20px] leading-[28px] font-semibold text-on-surface">
                  Resumen Térmico
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-[12px] leading-[16px] font-semibold whitespace-nowrap">
                100% En Rango Óptimo
              </span>
            </div>

            <p className="text-[12px] leading-[18px] text-on-surface-variant">
              Cumplimiento de Cadena de Frío:{' '}
              <strong className="text-on-surface">
                100% En Rango Óptimo (0.0 °C - 2.0 °C)
              </strong>
            </p>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-surface-container-low p-3.5 flex flex-col gap-1">
                <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                  Promedio
                </span>
                <span className="font-display text-[24px] leading-[32px] text-primary font-bold tabular-nums">
                  {lot.avgTemp}
                </span>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3.5 flex flex-col gap-1">
                <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                  Mínima
                </span>
                <span className="font-display text-[24px] leading-[32px] text-on-surface font-bold tabular-nums">
                  {lot.minTemp}
                </span>
              </div>
              <div className="rounded-xl bg-surface-container-low p-3.5 flex flex-col gap-1">
                <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                  Máxima
                </span>
                <span className="font-display text-[24px] leading-[32px] text-on-surface font-bold tabular-nums">
                  {lot.maxTemp}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                <span>Registro Continuo IoT (0.0 °C - 2.0 °C)</span>
                <span className="text-primary font-semibold">Estable</span>
              </div>
              <svg
                aria-label="Gráfico de temperatura de cadena de frío"
                className="w-full h-24 text-primary"
                viewBox="0 0 320 90"
              >
                <rect
                  fill="currentColor"
                  fillOpacity="0.08"
                  height="60"
                  rx="4"
                  width="320"
                  x="0"
                  y="15"
                />
                <line
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeOpacity="0.25"
                  x1="0"
                  x2="320"
                  y1="15"
                  y2="15"
                />
                <line
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  strokeOpacity="0.25"
                  x1="0"
                  x2="320"
                  y1="75"
                  y2="75"
                />
                <path
                  d="M 0 48 Q 40 42, 80 46 T 160 38 T 240 44 T 320 40"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
                <circle cx="80" cy="46" fill="currentColor" r="3.5" />
                <circle cx="160" cy="38" fill="currentColor" r="3.5" />
                <circle cx="240" cy="44" fill="currentColor" r="3.5" />
                <circle cx="320" cy="40" fill="currentColor" r="4" />
              </svg>
            </div>
          </section>

          {/* Tarjeta Visual: Producto y Puerto de Embarque */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            <div className="rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm">
              <ResilientImage
                src={lot.productImage}
                alt={lot.productImageAlt}
                className="w-full h-40 object-cover"
                fallbackIcon="eco"
                fallbackLabel={lot.cropTitle}
              />
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    {lot.cropTitle}
                  </p>
                  <p className="text-[12px] leading-[18px] text-on-surface-variant">
                    Empaque de Exportación • {displayCalibre}
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary">eco</span>
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-lowest overflow-hidden shadow-sm">
              <ResilientImage
                src={lot.portImage}
                alt={lot.portLocation}
                className="w-full h-36 object-cover"
                fallbackIcon="directions_boat"
                fallbackLabel={lot.portLocation}
              />
              <div className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[16px] leading-[24px] font-semibold text-on-surface">
                    {lot.portLocation}
                  </p>
                  <p className="text-[12px] leading-[18px] text-on-surface-variant">
                    Terminal de Embarque • Contenedor Sellado
                  </p>
                </div>
                <span className="material-symbols-outlined text-primary">location_on</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
