import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Settings, Plus, X, Clock, MapPin, Check } from "lucide-react";

interface Location {
  id: string;
  name: string;
  timezone: string;
  workStart: number;
  workEnd: number;
  isHome: boolean;
}

interface TimeData {
  timezone: string;
  hour: string;
  minute: string;
  hour12: string;
  ampm: string;
  date: string;
  offset: string;
}

const POPULAR_CITIES: { name: string; timezone: string }[] = [
  { name: "New York", timezone: "America/New_York" },
  { name: "San Francisco", timezone: "America/Los_Angeles" },
  { name: "London", timezone: "Europe/London" },
  { name: "Vienna", timezone: "Europe/Vienna" },
  { name: "Paris", timezone: "Europe/Paris" },
  { name: "Berlin", timezone: "Europe/Berlin" },
  { name: "Tokyo", timezone: "Asia/Tokyo" },
  { name: "Sydney", timezone: "Australia/Sydney" },
  { name: "Singapore", timezone: "Asia/Singapore" },
  { name: "Dubai", timezone: "Asia/Dubai" },
  { name: "Mumbai", timezone: "Asia/Kolkata" },
  { name: "Hong Kong", timezone: "Asia/Hong_Kong" },
  { name: "Toronto", timezone: "America/Toronto" },
  { name: "Chicago", timezone: "America/Chicago" },
  { name: "Miami", timezone: "America/New_York" },
  { name: "Amsterdam", timezone: "Europe/Amsterdam" },
  { name: "Jerusalem", timezone: "Asia/Jerusalem" },
  { name: "Tel Aviv", timezone: "Asia/Jerusalem" },
];

const DEFAULT_LOCATIONS: Location[] = [
  { id: "1", name: "Jerusalem", timezone: "Asia/Jerusalem", workStart: 9, workEnd: 23, isHome: true },
  { id: "2", name: "New York", timezone: "America/New_York", workStart: 9, workEnd: 18, isHome: false },
  { id: "3", name: "San Francisco", timezone: "America/Los_Angeles", workStart: 9, workEnd: 18, isHome: false },
];

function App() {
  const [locations, setLocations] = useState<Location[]>(() => {
    const saved = localStorage.getItem("ezclock-locations");
    return saved ? JSON.parse(saved) : DEFAULT_LOCATIONS;
  });
  const [times, setTimes] = useState<Map<string, TimeData>>(new Map());
  const [use24h, setUse24h] = useState(() => {
    const saved = localStorage.getItem("ezclock-24h");
    return saved ? JSON.parse(saved) : true;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showAddCity, setShowAddCity] = useState(false);
  const [onboarding, setOnboarding] = useState(() => !localStorage.getItem("ezclock-locations"));

  useEffect(() => {
    localStorage.setItem("ezclock-locations", JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem("ezclock-24h", JSON.stringify(use24h));
  }, [use24h]);

  const fetchTimes = useCallback(async () => {
    const timezones = locations.map((l) => l.timezone);
    const result = (await invoke("get_current_times", { locations: timezones })) as TimeData[];
    const newTimes = new Map<string, TimeData>();
    result.forEach((t) => newTimes.set(t.timezone, t));
    setTimes(newTimes);
  }, [locations]);

  useEffect(() => {
    fetchTimes();
    const interval = setInterval(fetchTimes, 1000);
    return () => clearInterval(interval);
  }, [fetchTimes]);

  const addLocation = (city: { name: string; timezone: string }) => {
    if (locations.some((l) => l.timezone === city.timezone && l.name === city.name)) return;
    setLocations([
      ...locations,
      {
        id: Date.now().toString(),
        name: city.name,
        timezone: city.timezone,
        workStart: 9,
        workEnd: 18,
        isHome: false,
      },
    ]);
    setShowAddCity(false);
  };

  const removeLocation = (id: string) => {
    setLocations(locations.filter((l) => l.id !== id));
  };

  const updateWorkHours = (id: string, start: number, end: number) => {
    setLocations(locations.map((l) => (l.id === id ? { ...l, workStart: start, workEnd: end } : l)));
  };

  const setHomeLocation = (id: string) => {
    setLocations(locations.map((l) => ({ ...l, isHome: l.id === id })));
  };

  const homeLocation = locations.find((l) => l.isHome);
  const homeTime = homeLocation ? times.get(homeLocation.timezone) : null;
  const currentHomeHour = homeTime ? parseInt(homeTime.hour) : new Date().getHours();

  const getOverlapHours = () => {
    if (locations.length < 2) return [];
    const overlapHours: number[] = [];
    for (let h = 0; h < 24; h++) {
      const allWorking = locations.every((loc) => {
        const time = times.get(loc.timezone);
        if (!time) return false;
        const locHour = (h + parseInt(time.hour) - currentHomeHour + 24) % 24;
        return locHour >= loc.workStart && locHour < loc.workEnd;
      });
      if (allWorking) overlapHours.push(h);
    }
    return overlapHours;
  };

  const overlapHours = getOverlapHours();

  if (onboarding) {
    return (
      <div className="app-container">
        <div className="p-6 flex flex-col h-full">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-[var(--color-accent)] flex items-center justify-center">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">Welcome to EZClock</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-2">
              Compare timezones with your clients
            </p>
          </div>

          <div className="flex-1 overflow-auto scrollbar-hide">
            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide mb-3">
              Select your location
            </p>
            <div className="grid grid-cols-2 gap-2">
              {POPULAR_CITIES.slice(0, 8).map((city) => (
                <button
                  key={city.name}
                  onClick={() => {
                    setLocations([
                      {
                        id: "1",
                        name: city.name,
                        timezone: city.timezone,
                        workStart: 9,
                        workEnd: 23,
                        isHome: true,
                      },
                    ]);
                  }}
                  className={`p-3 rounded-lg text-left transition-all cursor-pointer ${
                    locations[0]?.name === city.name && locations[0]?.isHome
                      ? "bg-[var(--color-accent)] text-white"
                      : "bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-primary)]"
                  }`}
                >
                  <div className="text-sm font-medium">{city.name}</div>
                </button>
              ))}
            </div>

            <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide mb-3 mt-6">
              Add client locations
            </p>
            <div className="grid grid-cols-2 gap-2">
              {POPULAR_CITIES.filter((c) => c.name !== locations[0]?.name).map((city) => {
                const isSelected = locations.some((l) => l.name === city.name && !l.isHome);
                return (
                  <button
                    key={city.name}
                    onClick={() => {
                      if (isSelected) {
                        setLocations(locations.filter((l) => l.name !== city.name || l.isHome));
                      } else {
                        addLocation(city);
                      }
                    }}
                    className={`p-3 rounded-lg text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? "bg-[var(--color-bg-elevated)] ring-2 ring-[var(--color-accent)]"
                        : "bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)]"
                    }`}
                  >
                    <span className="text-sm text-[var(--color-text-primary)]">{city.name}</span>
                    {isSelected && <Check className="w-4 h-4 text-[var(--color-accent)]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setOnboarding(false)}
            disabled={locations.length < 2}
            className="mt-4 w-full py-3 rounded-lg font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white"
          >
            Get Started
          </button>
        </div>
      </div>
    );
  }

  if (showSettings) {
    return (
      <div className="app-container">
        <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <h2 className="font-semibold text-[var(--color-text-primary)]">Settings</h2>
          <button
            onClick={() => setShowSettings(false)}
            className="p-1.5 rounded-lg hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-[var(--color-text-secondary)]" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-auto scrollbar-hide">
          <div className="flex items-center justify-between py-3 border-b border-[var(--color-border-subtle)]">
            <span className="text-sm text-[var(--color-text-primary)]">24-hour format</span>
            <button
              onClick={() => setUse24h(!use24h)}
              className={`w-11 h-6 rounded-full transition-all cursor-pointer ${
                use24h ? "bg-[var(--color-accent)]" : "bg-[var(--color-bg-hover)]"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  use24h ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-[var(--color-text-muted)] uppercase tracking-wide mt-6 mb-3">
            Working Hours
          </p>
          {locations.map((loc) => (
            <div key={loc.id} className="mb-4 p-3 bg-[var(--color-bg-elevated)] rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">{loc.name}</span>
                  {loc.isHome && (
                    <span className="text-[10px] px-1.5 py-0.5 bg-[var(--color-accent)] text-white rounded">
                      HOME
                    </span>
                  )}
                </div>
                {!loc.isHome && (
                  <button
                    onClick={() => removeLocation(loc.id)}
                    className="p-1 rounded hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <select
                  value={loc.workStart}
                  onChange={(e) => updateWorkHours(loc.id, parseInt(e.target.value), loc.workEnd)}
                  className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded px-2 py-1 text-[var(--color-text-primary)] cursor-pointer"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {i.toString().padStart(2, "0")}:00
                    </option>
                  ))}
                </select>
                <span className="text-[var(--color-text-muted)]">to</span>
                <select
                  value={loc.workEnd}
                  onChange={(e) => updateWorkHours(loc.id, loc.workStart, parseInt(e.target.value))}
                  className="bg-[var(--color-bg)] border border-[var(--color-border)] rounded px-2 py-1 text-[var(--color-text-primary)] cursor-pointer"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i} value={i}>
                      {i.toString().padStart(2, "0")}:00
                    </option>
                  ))}
                </select>
              </div>
              {!loc.isHome && (
                <button
                  onClick={() => setHomeLocation(loc.id)}
                  className="mt-2 text-xs text-[var(--color-accent)] hover:underline cursor-pointer"
                >
                  Set as home
                </button>
              )}
            </div>
          ))}

          <button
            onClick={() => {
              setShowSettings(false);
              setShowAddCity(true);
            }}
            className="w-full mt-2 p-3 rounded-lg border border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm">Add Location</span>
          </button>
        </div>
      </div>
    );
  }

  if (showAddCity) {
    return (
      <div className="app-container">
        <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <h2 className="font-semibold text-[var(--color-text-primary)]">Add Location</h2>
          <button
            onClick={() => setShowAddCity(false)}
            className="p-1.5 rounded-lg hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4 text-[var(--color-text-secondary)]" />
          </button>
        </div>
        <div className="p-4 flex-1 overflow-auto scrollbar-hide">
          <div className="grid grid-cols-2 gap-2">
            {POPULAR_CITIES.filter((c) => !locations.some((l) => l.name === c.name)).map((city) => (
              <button
                key={city.name}
                onClick={() => addLocation(city)}
                className="p-3 rounded-lg text-left bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)] transition-all cursor-pointer"
              >
                <div className="text-sm font-medium text-[var(--color-text-primary)]">{city.name}</div>
                <div className="text-xs text-[var(--color-text-muted)] mt-0.5">{city.timezone}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="p-4 border-b border-[var(--color-border)] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[var(--color-accent)]" />
          <span className="font-semibold text-[var(--color-text-primary)]">EZClock</span>
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="p-1.5 rounded-lg hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4 text-[var(--color-text-secondary)]" />
        </button>
      </div>

      <div className="flex-1 overflow-auto scrollbar-hide p-4 space-y-3">
        {locations.map((loc) => {
          const time = times.get(loc.timezone);
          if (!time) return null;

          const hour = parseInt(time.hour);
          const isWorking = hour >= loc.workStart && hour < loc.workEnd;

          return (
            <div
              key={loc.id}
              className="p-4 rounded-xl bg-[var(--color-bg-elevated)] border border-[var(--color-border-subtle)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
                    <span className="text-sm text-[var(--color-text-secondary)]">{loc.name}</span>
                    {loc.isHome && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-[var(--color-accent)]/20 text-[var(--color-accent)] rounded font-medium">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-3xl font-light text-[var(--color-text-primary)] tabular-nums">
                      {use24h ? `${time.hour}:${time.minute}` : `${time.hour12}:${time.minute}`}
                    </span>
                    {!use24h && (
                      <span className="text-sm text-[var(--color-text-muted)]">{time.ampm}</span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-1">
                    {time.date} · UTC{time.offset}
                  </div>
                </div>
                <div
                  className={`w-2.5 h-2.5 rounded-full ${isWorking ? "bg-[var(--color-working)] pulse-dot" : "bg-[var(--color-text-muted)]"}`}
                  title={isWorking ? "Working hours" : "Outside working hours"}
                />
              </div>

              <div className="mt-4 flex gap-0.5">
                {Array.from({ length: 24 }, (_, h) => {
                  const locHour = (h + parseInt(time.hour) - currentHomeHour + 24) % 24;
                  const isWorkHour = locHour >= loc.workStart && locHour < loc.workEnd;
                  const isOverlap = overlapHours.includes(h);
                  const isCurrent = locHour === parseInt(time.hour);

                  return (
                    <div
                      key={h}
                      className="hour-block flex-1 h-6 rounded-sm relative cursor-pointer"
                      style={{
                        backgroundColor: isOverlap
                          ? "var(--color-working)"
                          : isWorkHour
                            ? "var(--color-accent)"
                            : "var(--color-bg-hover)",
                        opacity: isOverlap ? 1 : isWorkHour ? 0.6 : 0.3,
                      }}
                      title={`${locHour.toString().padStart(2, "0")}:00 ${isWorkHour ? "(working)" : ""} ${isOverlap ? "(overlap)" : ""}`}
                    >
                      {isCurrent && (
                        <div className="absolute inset-0 border-2 border-white rounded-sm" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {overlapHours.length > 0 && (
        <div className="p-4 border-t border-[var(--color-border)]">
          <div className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded-sm bg-[var(--color-working)]" />
            <span className="text-[var(--color-text-secondary)]">
              {overlapHours.length}h overlap:{" "}
              <span className="text-[var(--color-text-primary)] font-medium">
                {overlapHours[0].toString().padStart(2, "0")}:00 –{" "}
                {((overlapHours[overlapHours.length - 1] + 1) % 24).toString().padStart(2, "0")}:00
              </span>
            </span>
          </div>
        </div>
      )}

      <button
        onClick={() => setShowAddCity(true)}
        className="mx-4 mb-4 p-3 rounded-lg border border-dashed border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        <span className="text-sm">Add Location</span>
      </button>
    </div>
  );
}

export default App;
