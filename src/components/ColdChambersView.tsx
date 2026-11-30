import { useEffect, useState } from 'react';
import { INITIAL_CHAMBERS } from '../data/initialData';
import { ColdChamber } from '../types/stca';

const THRESHOLD_TEMP = 4.0;

export function ColdChambersView() {
  const [chambers, setChambers] = useState<ColdChamber[]>(INITIAL_CHAMBERS);
  const [spikeSimulated, setSpikeSimulated] = useState(false);

  // Live reading age ticker for IoT sensor realism
  useEffect(() => {
    const interval = setInterval(() => {
      setChambers((prev) =>
        prev.map((c) => ({
          ...c,
          lastReadingSec: c.lastReadingSec >= 10 ? 1 : c.lastReadingSec + 1,
        }))
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleSpike = () => {
    const nextSimulated = !spikeSimulated;
    setSpikeSimulated(nextSimulated);
    setChambers((prev) =>
      prev.map((c) => {
        if (c.id !== 'chamber-03') return c;
        if (nextSimulated) {
          return {
            ...c,
            temperature: 5.6,
            trendPoints: [26, 24, 22, 16, 11, 5, 2],
            lastReadingSec: 1,
          };
        }
        return {
          ...c,
          temperature: 4.8,
          trendPoints: [26, 24, 22, 18, 14, 8, 4],
          lastReadingSec: 1,
        };
      })
    );
  };

  const handleNormalizeChamber03 = () => {
    setSpikeSimulated(false);
    setChambers((prev) =>
      prev.map((c) =>
        c.id === 'chamber-03'
          ? {
              ...c,
              temperature: 1.1,
              trendPoints: [18, 17, 16, 17, 16, 15, 16],
              lastReadingSec: 1,
            }
          : c
      )
    );
  };

  const alertChambers = chambers.filter((c) => c.temperature > THRESHOLD_TEMP);
  const primaryAlertChamber = alertChambers[0];

  const formatPolyline = (points: number[]) =>
    points.map((y, idx) => `${idx * 20},${y}`).join(' ');

  return (
    <div className="flex flex-col w-full gap-space-lg">
      {/* Top Operational Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest rounded-xl p-space-lg shadow-sm">
        <div className="flex flex-col gap-space-xs min-w-0">
          <div className="flex items-center gap-space-sm flex-wrap">
            <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-primary">
              HU-03 • Telemetría IoT
            </span>
            <span className="inline-flex items-center gap-space-xs px-space-sm py-space-xs rounded-full bg-surface-container text-on-surface-variant text-[11px] leading-[14px] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <span>AWS IoT Core Conectado</span>
            </span>
          </div>
          <h1 className="font-display text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-on-surface truncate">
            Monitoreo de Cámaras de Frío
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-space-sm">
          <div className="flex items-center gap-space-xs px-space-md py-space-sm rounded-xl bg-surface-container-low text-on-surface-variant text-[12px] leading-[16px] font-semibold tabular-nums">
            <span className="material-symbols-outlined text-[18px] text-primary">
              thermostat
            </span>
            <span>Umbral Máximo: {THRESHOLD_TEMP.toFixed(1)} °C</span>
          </div>

          {primaryAlertChamber && (
            <button
              type="button"
              onClick={handleNormalizeChamber03}
              className="h-11 px-space-md rounded-xl bg-surface-container text-on-surface text-[13px] font-semibold hover:bg-surface-container-high transition-colors flex items-center gap-space-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">
                ac_unit
              </span>
              <span>Normalizar Cámara 03</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleSpike}
            className="h-11 px-space-md rounded-xl bg-error text-on-error text-[14px] leading-[20px] font-semibold shadow-sm hover:bg-on-error-container transition-colors flex items-center gap-space-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">warning</span>
            <span>
              {spikeSimulated
                ? 'Restablecer Simulación (4.8 °C)'
                : 'Simular Alza Térmica (> 4.0 °C)'}
            </span>
          </button>
        </div>
      </div>

      {/* Critical Thermal Alert Banner or Nominal Banner */}
      {primaryAlertChamber ? (
        <div
          role="alert"
          className="w-full rounded-xl bg-error-container text-on-error-container p-space-md shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-space-md transition-all"
        >
          <div className="flex items-start sm:items-center gap-space-md min-w-0">
            <div className="w-10 h-10 rounded-xl bg-error text-on-error flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                notification_important
              </span>
            </div>
            <div className="flex flex-col gap-space-xs min-w-0">
              <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-error">
                Protocolo de Cadena de Frío
              </span>
              <p className="text-[16px] leading-[24px] font-semibold text-on-error-container tabular-nums">
                ALERTA CRÍTICA TÉRMICA: {primaryAlertChamber.title} supera el umbral de{' '}
                {THRESHOLD_TEMP.toFixed(1)} °C (Actual:{' '}
                {primaryAlertChamber.temperature.toFixed(1)} °C) — Riesgo de pérdida de cadena
                de frío
              </p>
            </div>
          </div>
          <div className="flex items-center gap-space-sm shrink-0">
            <span className="px-space-md py-space-xs rounded-full bg-error text-on-error text-[12px] leading-[16px] font-semibold whitespace-nowrap">
              Acción Requerida
            </span>
          </div>
        </div>
      ) : (
        <div
          role="status"
          className="w-full rounded-xl bg-primary-fixed text-on-primary-fixed p-space-md shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-space-md"
        >
          <div className="flex items-center gap-space-md">
            <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                verified
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] leading-[14px] font-semibold uppercase tracking-wider">
                Cadena de Frío Estabilizada
              </span>
              <p className="text-[15px] font-semibold">
                Todas las cámaras operan dentro del rango óptimo (&le; {THRESHOLD_TEMP.toFixed(1)}{' '}
                °C).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4-Chamber IoT Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-lg">
        {chambers.map((chamber) => {
          const isAlert = chamber.temperature > THRESHOLD_TEMP;
          return (
            <article
              key={chamber.id}
              className={`bg-surface-container-lowest rounded-xl p-space-lg flex flex-col gap-space-md transition-shadow ${
                isAlert ? 'shadow-md' : 'shadow-sm hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between gap-space-sm">
                <div className="flex flex-col gap-space-xs min-w-0">
                  <div className="flex items-center gap-space-sm">
                    <span
                      className={`text-[11px] leading-[14px] font-semibold uppercase ${
                        isAlert ? 'text-error' : 'text-on-surface-variant'
                      }`}
                    >
                      {chamber.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-space-xs text-[11px] leading-[14px] font-semibold ${
                        isAlert ? 'text-error' : 'text-primary'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full animate-pulse ${
                          isAlert ? 'bg-error' : 'bg-primary'
                        }`}
                      />
                      <span>Sensor IoT Activo</span>
                    </span>
                  </div>
                  <h2 className="font-display text-[20px] leading-[28px] font-semibold text-on-surface truncate">
                    {chamber.product}
                  </h2>
                </div>

                {isAlert ? (
                  <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-error-container text-on-error-container text-[12px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-error" />
                    <span>Alerta (&gt; 4.0 °C)</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-primary-fixed text-on-primary-fixed text-[12px] leading-[16px] font-semibold shrink-0 whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>Normal</span>
                  </span>
                )}
              </div>

              <div
                className={`grid grid-cols-2 gap-space-md rounded-xl p-space-md ${
                  isAlert ? 'bg-error-container/50' : 'bg-surface-container-low'
                }`}
              >
                <div className="flex flex-col gap-space-xs">
                  <span
                    className={`text-[11px] leading-[14px] font-semibold ${
                      isAlert ? 'text-on-error-container' : 'text-on-surface-variant'
                    }`}
                  >
                    Temperatura
                  </span>
                  <div className="flex items-baseline gap-space-xs">
                    <span
                      className={`font-display text-[36px] leading-[44px] tracking-[-0.02em] font-bold tabular-nums ${
                        isAlert ? 'text-error' : 'text-on-surface'
                      }`}
                    >
                      {chamber.temperature.toFixed(1)} °C
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-space-xs">
                  <span className="text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                    Humedad Relativa
                  </span>
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-display text-[36px] leading-[44px] tracking-[-0.02em] font-bold text-secondary tabular-nums">
                      {chamber.humidity}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Sparkline */}
              <div className="flex items-center justify-between gap-space-md px-space-xs">
                <span
                  className={`text-[12px] leading-[18px] ${
                    isAlert ? 'text-error font-medium' : 'text-on-surface-variant'
                  }`}
                >
                  {isAlert ? 'Tendencia (alza térmica)' : 'Tendencia (última hora)'}
                </span>
                <svg
                  aria-hidden="true"
                  className={`w-32 h-8 ${isAlert ? 'text-error' : 'text-primary'}`}
                  fill="none"
                  viewBox="0 0 120 32"
                >
                  <polyline
                    points={formatPolyline(chamber.trendPoints)}
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={isAlert ? '2.5' : '2'}
                  />
                </svg>
              </div>

              {/* Pallet Occupancy */}
              <div className="flex flex-col gap-space-xs">
                <div className="flex items-center justify-between text-[12px] leading-[16px] font-semibold">
                  <span className="text-on-surface-variant">Ocupación de pallets</span>
                  <span className="text-on-surface tabular-nums">
                    {chamber.occupancyPct}% ({chamber.palletsUsed}/{chamber.palletsCapacity}{' '}
                    pallets)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isAlert ? 'bg-error' : 'bg-primary-container'
                    }`}
                    style={{ width: `${chamber.occupancyPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-space-xs text-[12px] leading-[18px] text-on-surface-variant">
                <span className="flex items-center gap-space-xs tabular-nums">
                  <span className="material-symbols-outlined text-[16px]">schedule</span>
                  <span>Última lectura: hace {chamber.lastReadingSec}s</span>
                </span>
                <span
                  className={`text-[11px] leading-[14px] font-semibold font-mono ${
                    isAlert ? 'text-error' : 'text-on-surface-variant'
                  }`}
                >
                  ID: {chamber.sensorId}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
