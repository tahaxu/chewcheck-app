import React, { useCallback, useRef, useState } from 'react';
import {
  AppAlertButton,
  AppAlertModal,
  AppAlertOptions,
  AppAlertTone,
} from '../components/AppAlertModal';
import { useI18n } from './AppContext';

export type { AppAlertButton, AppAlertOptions, AppAlertTone };

interface AlertContextValue {
  showAlert: (options: AppAlertOptions) => void;
}

const AlertContext = React.createContext<AlertContextValue | undefined>(
  undefined
);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { t } = useI18n();
  const [current, setCurrent] = useState<AppAlertOptions | null>(null);
  const queueRef = useRef<AppAlertOptions[]>([]);
  const activeRef = useRef(false);

  const flushNext = useCallback(() => {
    const next = queueRef.current.shift() ?? null;
    if (next) {
      activeRef.current = true;
      setCurrent(next);
    } else {
      activeRef.current = false;
      setCurrent(null);
    }
  }, []);

  const showAlert = useCallback((options: AppAlertOptions) => {
    if (activeRef.current) {
      queueRef.current.push(options);
      return;
    }
    activeRef.current = true;
    setCurrent(options);
  }, []);

  const handleSelectButton = useCallback(
    (btn?: AppAlertButton) => {
      // Dismiss modal FIRST so navigation or chained alerts work cleanly on iOS.
      flushNext();
      if (btn?.onPress) {
        setTimeout(() => {
          try {
            const res = btn.onPress?.();
            if (res && typeof (res as Promise<void>).catch === 'function') {
              (res as Promise<void>).catch(() => undefined);
            }
          } catch {
            // Swallow unexpected synchronous errors from alert callbacks.
          }
        }, 0);
      }
    },
    [flushNext]
  );

  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      <AppAlertModal
        visible={current !== null}
        options={current}
        defaultOkLabel={t('ok')}
        onSelectButton={handleSelectButton}
      />
    </AlertContext.Provider>
  );
};

export function useAppAlert(): AlertContextValue {
  const ctx = React.useContext(AlertContext);
  if (!ctx) {
    throw new Error('useAppAlert must be used inside AlertProvider');
  }
  return ctx;
}
