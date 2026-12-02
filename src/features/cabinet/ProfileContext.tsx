import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { useAuth } from '@/src/features/auth/AuthContext';
import { getItem, setItem } from '@/src/lib/storage';

import {
  createEmptyCabinet,
  emptyVehicleDocuments,
  normalizeCabinet,
  type ClientCabinet,
  type DocumentFile,
  type PersonalDocKey,
  type Vehicle,
  type VehicleDocKey,
} from './types';

const STORAGE_PREFIX = 'moy_yurist_cabinet_';

type ProfileContextValue = {
  ready: boolean;
  cabinet: ClientCabinet | null;
  setPersonalDoc: (key: PersonalDocKey, file: DocumentFile | null) => Promise<void>;
  markPersonalDocUnreadable: (key: PersonalDocKey, unreadable: boolean) => Promise<void>;
  addVehicle: (input: {
    title: string;
    plate?: string | null;
    registered: boolean;
  }) => Promise<Vehicle>;
  updateVehicle: (
    id: string,
    patch: Partial<Pick<Vehicle, 'title' | 'plate' | 'registered'>>,
  ) => Promise<void>;
  removeVehicle: (id: string) => Promise<void>;
  setVehicleDoc: (
    vehicleId: string,
    key: VehicleDocKey,
    file: DocumentFile | null,
  ) => Promise<void>;
  markVehicleDocUnreadable: (
    vehicleId: string,
    key: VehicleDocKey,
    unreadable: boolean,
  ) => Promise<void>;
  getVehicle: (id: string) => Vehicle | undefined;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

async function persist(cabinet: ClientCabinet): Promise<void> {
  await setItem(storageKey(cabinet.userId), JSON.stringify(cabinet));
}

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();
  const [ready, setReady] = useState(false);
  const [cabinet, setCabinet] = useState<ClientCabinet | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (status === 'loading') return;

      if (status !== 'signedIn' || !user) {
        if (!cancelled) {
          setCabinet(null);
          setReady(true);
        }
        return;
      }

      setReady(false);
      try {
        const raw = await getItem(storageKey(user.id));
        if (cancelled) return;

        if (raw) {
          const parsed = JSON.parse(raw) as ClientCabinet;
          if (parsed?.userId === user.id) {
            const normalized = normalizeCabinet(parsed);
            await persist(normalized);
            if (cancelled) return;
            setCabinet(normalized);
            setReady(true);
            return;
          }
        }

        const fresh = createEmptyCabinet(user.id);
        await persist(fresh);
        if (!cancelled) {
          setCabinet(fresh);
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          const fresh = createEmptyCabinet(user.id);
          setCabinet(fresh);
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [status, user?.id]);

  const commit = useCallback(async (next: ClientCabinet) => {
    setCabinet(next);
    await persist(next);
  }, []);

  const setPersonalDoc = useCallback(
    async (key: PersonalDocKey, file: DocumentFile | null) => {
      if (!cabinet) return;
      await commit({
        ...cabinet,
        documents: {
          ...cabinet.documents,
          [key]: file,
        },
      });
    },
    [cabinet, commit],
  );

  const markPersonalDocUnreadable = useCallback(
    async (key: PersonalDocKey, unreadable: boolean) => {
      if (!cabinet) return;
      const current = cabinet.documents[key];
      if (!current) return;
      await commit({
        ...cabinet,
        documents: {
          ...cabinet.documents,
          [key]: { ...current, unreadable },
        },
      });
    },
    [cabinet, commit],
  );

  const addVehicle = useCallback(
    async (input: { title: string; plate?: string | null; registered: boolean }) => {
      if (!cabinet) {
        throw new Error('Профиль ещё не загружен');
      }
      const now = Date.now();
      const vehicle: Vehicle = {
        id: createId('veh'),
        title: input.title.trim() || 'Автомобиль',
        plate: input.plate?.trim() ? input.plate.trim().toUpperCase() : null,
        registered: input.registered,
        ...emptyVehicleDocuments(),
        createdAt: now,
        updatedAt: now,
      };
      await commit({
        ...cabinet,
        vehicles: [...cabinet.vehicles, vehicle],
      });
      return vehicle;
    },
    [cabinet, commit],
  );

  const updateVehicle = useCallback(
    async (
      id: string,
      patch: Partial<Pick<Vehicle, 'title' | 'plate' | 'registered'>>,
    ) => {
      if (!cabinet) return;
      await commit({
        ...cabinet,
        vehicles: cabinet.vehicles.map((v) => {
          if (v.id !== id) return v;
          return {
            ...v,
            ...patch,
            title: patch.title !== undefined ? patch.title.trim() || v.title : v.title,
            plate:
              patch.plate !== undefined
                ? patch.plate?.trim()
                  ? patch.plate.trim().toUpperCase()
                  : null
                : v.plate,
            updatedAt: Date.now(),
          };
        }),
      });
    },
    [cabinet, commit],
  );

  const removeVehicle = useCallback(
    async (id: string) => {
      if (!cabinet) return;
      await commit({
        ...cabinet,
        vehicles: cabinet.vehicles.filter((v) => v.id !== id),
      });
    },
    [cabinet, commit],
  );

  const setVehicleDoc = useCallback(
    async (vehicleId: string, key: VehicleDocKey, file: DocumentFile | null) => {
      if (!cabinet) return;
      await commit({
        ...cabinet,
        vehicles: cabinet.vehicles.map((v) => {
          if (v.id !== vehicleId) return v;
          return {
            ...v,
            [key]: file,
            updatedAt: Date.now(),
          };
        }),
      });
    },
    [cabinet, commit],
  );

  const markVehicleDocUnreadable = useCallback(
    async (vehicleId: string, key: VehicleDocKey, unreadable: boolean) => {
      if (!cabinet) return;
      await commit({
        ...cabinet,
        vehicles: cabinet.vehicles.map((v) => {
          if (v.id !== vehicleId) return v;
          const current = v[key];
          if (!current) return v;
          return {
            ...v,
            [key]: { ...current, unreadable },
            updatedAt: Date.now(),
          };
        }),
      });
    },
    [cabinet, commit],
  );

  const getVehicle = useCallback(
    (id: string) => cabinet?.vehicles.find((v) => v.id === id),
    [cabinet],
  );

  const value = useMemo<ProfileContextValue>(
    () => ({
      ready,
      cabinet,
      setPersonalDoc,
      markPersonalDocUnreadable,
      addVehicle,
      updateVehicle,
      removeVehicle,
      setVehicleDoc,
      markVehicleDocUnreadable,
      getVehicle,
    }),
    [
      ready,
      cabinet,
      setPersonalDoc,
      markPersonalDocUnreadable,
      addVehicle,
      updateVehicle,
      removeVehicle,
      setVehicleDoc,
      markVehicleDocUnreadable,
      getVehicle,
    ],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile должен использоваться внутри ProfileProvider');
  }
  return ctx;
}
