import { useState } from 'react';
import { STITCH_IMAGES } from '../data/initialData';
import { AppTab } from '../types/stca';
import { ResilientImage } from './ResilientImage';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  isOnline: boolean;
  onToggleOnline: () => void;
  pendingCount: number;
  isSyncing: boolean;
  onSyncNow: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'harvest', label: 'Cosecha QR (HU-02)' },
  { id: 'quality', label: 'Calidad Offline (HU-01)' },
  { id: 'chambers', label: 'Cámaras de Frío IoT (HU-03)' },
  { id: 'traceability', label: 'Trazabilidad Lote (HU-06)' },
];

export function Header({
  activeTab,
  onSelectTab,
  isOnline,
  onToggleOnline,
  pendingCount,
  isSyncing,
  onSyncNow,
}: HeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-28 max-w-7xl mx-auto px-margin flex flex-col justify-between">
        <div className="h-16 flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm min-w-0">
            <ResilientImage
              src={STITCH_IMAGES.logo}
              alt="Logo STCA Valle Fértil"
              className="h-8 w-auto object-contain rounded shrink-0"
              fallbackIcon="agriculture"
              fallbackLabel="STCA"
            />
            <span className="font-semibold text-[16px] leading-[24px] text-on-surface tracking-tight whitespace-nowrap truncate">
              STCA - Valle Fértil S.A.
            </span>
          </div>

          <div className="flex items-center gap-space-md shrink-0">
            <button
              type="button"
              onClick={onToggleOnline}
              title="Alternar estado de conectividad de campo"
              className={`hidden sm:flex items-center gap-space-sm px-space-md py-space-xs rounded-full text-[12px] leading-[16px] font-semibold tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap ${
                isOnline
                  ? 'bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim'
                  : 'bg-tertiary-fixed text-on-tertiary-fixed hover:bg-tertiary-fixed-dim'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isOnline ? 'bg-primary' : 'bg-tertiary'}`}
              />
              <span>
                {isOnline ? 'Online (Conectado a AWS)' : 'Offline (Modo Terreno)'}
              </span>
            </button>

            <div className="hidden md:flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-secondary-container text-on-secondary-container text-[12px] leading-[16px] font-semibold tracking-[0.02em] whitespace-nowrap tabular-nums">
              <span>Registros pendientes de sincronización: {pendingCount}</span>
            </div>

            <button
              type="button"
              onClick={onSyncNow}
              disabled={isSyncing}
              className="h-11 px-space-md rounded-xl bg-primary-container text-on-primary-container text-[14px] leading-[20px] font-semibold tracking-[0.01em] hover:bg-primary hover:text-on-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isSyncing ? 'Sincronizando...' : 'Sincronizar ahora'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((prev) => !prev)}
                aria-label="Perfil de usuario operativo"
                aria-expanded={profileOpen}
                className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-on-primary hover:bg-primary-container transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">person</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-surface-container-lowest shadow-lg border border-outline-variant/40 p-4 z-50 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                      Operador en Terreno
                    </span>
                    <button
                      type="button"
                      onClick={() => setProfileOpen(false)}
                      className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                      aria-label="Cerrar panel de perfil"
                    >
                      <span className="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                  <p className="text-[14px] font-semibold text-on-surface">
                    Roberto Silva Fuentes
                  </p>
                  <p className="text-[12px] text-on-surface-variant">
                    Supervisor de Calidad • Turno Mañana
                  </p>
                  <div className="pt-2 border-t border-surface-container flex items-center justify-between text-[12px]">
                    <span className="text-on-surface-variant">Conectividad</span>
                    <button
                      type="button"
                      onClick={onToggleOnline}
                      className="font-semibold text-primary hover:underline cursor-pointer"
                    >
                      {isOnline ? 'Cambiar a Offline' : 'Reconectar AWS'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <nav className="h-12 flex items-center gap-space-sm overflow-x-auto" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`px-space-md py-space-xs whitespace-nowrap transition-colors shrink-0 cursor-pointer text-[14px] leading-[20px] tracking-[0.01em] ${
                  isActive
                    ? 'bg-primary-container text-on-primary-container font-bold rounded-lg'
                    : 'font-semibold text-on-surface-variant hover:text-on-surface rounded-lg'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
