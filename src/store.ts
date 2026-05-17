import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface City {
  id: string;
  name: string;
  shortName: string;
  timezone: string;
  workingHours: { start: number; end: number };
  enabled: boolean;
}

export interface Settings {
  use24h: boolean;
  cities: City[];
}

interface AppState {
  settings: Settings;
  offsetMinutes: number;
  setOffsetMinutes: (offset: number) => void;
  toggleCity: (cityId: string) => void;
  updateCity: (cityId: string, updates: Partial<City>) => void;
  addCity: (city: City) => void;
  removeCity: (cityId: string) => void;
  setUse24h: (use24h: boolean) => void;
  reorderCities: (fromIndex: number, toIndex: number) => void;
}

const defaultCities: City[] = [
  {
    id: "tlv",
    name: "Tel Aviv",
    shortName: "TLV",
    timezone: "Asia/Jerusalem",
    workingHours: { start: 9, end: 18 },
    enabled: true,
  },
  {
    id: "ny",
    name: "New York",
    shortName: "NY",
    timezone: "America/New_York",
    workingHours: { start: 9, end: 18 },
    enabled: true,
  },
  {
    id: "sf",
    name: "San Francisco",
    shortName: "SF",
    timezone: "America/Los_Angeles",
    workingHours: { start: 9, end: 18 },
    enabled: true,
  },
  {
    id: "vie",
    name: "Vienna",
    shortName: "VIE",
    timezone: "Europe/Vienna",
    workingHours: { start: 9, end: 18 },
    enabled: false,
  },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      settings: {
        use24h: true,
        cities: defaultCities,
      },
      offsetMinutes: 0,

      setOffsetMinutes: (offset) => set({ offsetMinutes: offset }),

      toggleCity: (cityId) =>
        set((state) => ({
          settings: {
            ...state.settings,
            cities: state.settings.cities.map((city) =>
              city.id === cityId ? { ...city, enabled: !city.enabled } : city
            ),
          },
        })),

      updateCity: (cityId, updates) =>
        set((state) => ({
          settings: {
            ...state.settings,
            cities: state.settings.cities.map((city) =>
              city.id === cityId ? { ...city, ...updates } : city
            ),
          },
        })),

      addCity: (city) =>
        set((state) => ({
          settings: {
            ...state.settings,
            cities: [...state.settings.cities, city],
          },
        })),

      removeCity: (cityId) =>
        set((state) => ({
          settings: {
            ...state.settings,
            cities: state.settings.cities.filter((city) => city.id !== cityId),
          },
        })),

      setUse24h: (use24h) =>
        set((state) => ({
          settings: {
            ...state.settings,
            use24h,
          },
        })),

      reorderCities: (fromIndex, toIndex) =>
        set((state) => {
          const cities = [...state.settings.cities];
          const [removed] = cities.splice(fromIndex, 1);
          cities.splice(toIndex, 0, removed);
          return {
            settings: {
              ...state.settings,
              cities,
            },
          };
        }),
    }),
    {
      name: "ezclock-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
