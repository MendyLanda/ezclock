import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useStore } from "./store";
import { CityPill } from "./components/CityPill";
import { TimeDisplay } from "./components/TimeDisplay";
import { TimeScrubber } from "./components/TimeScrubber";
import { WorkingHoursOverlap } from "./components/WorkingHoursOverlap";
import { Settings } from "./components/Settings";
import { Settings as SettingsIcon } from "lucide-react";

interface CityTime {
  cityId: string;
  name: string;
  timezone: string;
  time: string;
  date: string;
  offsetHours: number;
  isWorkingHours: boolean;
}

function MainPanel() {
  const { settings, offsetMinutes, setOffsetMinutes, toggleCity } = useStore();
  const [cityTimes, setCityTimes] = useState<Record<string, CityTime>>({});

  const enabledCities = settings.cities.filter((c) => c.enabled);

  useEffect(() => {
    invoke("init_panel").catch(console.error);
  }, []);

  useEffect(() => {
    const fetchTimes = async () => {
      const times: Record<string, CityTime> = {};
      for (const city of settings.cities) {
        try {
          const result = await invoke<CityTime>("get_city_time", {
            cityId: city.id,
            name: city.name,
            timezone: city.timezone,
            offsetMinutes,
            use24h: settings.use24h,
            workingHours: city.workingHours,
          });
          times[city.id] = result;
        } catch (e) {
          console.error(`Error fetching time for ${city.name}:`, e);
        }
      }
      setCityTimes(times);
    };

    fetchTimes();
    const interval = setInterval(fetchTimes, 1000);
    return () => clearInterval(interval);
  }, [settings, offsetMinutes]);

  const openSettings = () => {
    invoke("open_settings").catch(console.error);
  };

  return (
    <div className="panel-container w-[380px] p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-wrap gap-2">
          {settings.cities.map((city) => (
            <CityPill
              key={city.id}
              city={city}
              isActive={city.enabled}
              onClick={() => toggleCity(city.id)}
            />
          ))}
        </div>
        <button
          onClick={openSettings}
          className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          title="Settings"
        >
          <SettingsIcon className="w-4 h-4 opacity-60" />
        </button>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 space-y-3">
          {enabledCities.map((city) => (
            <TimeDisplay
              key={city.id}
              city={city}
              time={cityTimes[city.id]?.time || "--:--"}
              date={cityTimes[city.id]?.date || ""}
              isWorkingHours={cityTimes[city.id]?.isWorkingHours ?? true}
            />
          ))}

          {enabledCities.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              Select cities above to see times
            </div>
          )}

          {enabledCities.length > 1 && (
            <WorkingHoursOverlap
              cities={enabledCities}
              cityTimes={cityTimes}
              offsetMinutes={offsetMinutes}
            />
          )}
        </div>

        <TimeScrubber
          offsetMinutes={offsetMinutes}
          onOffsetChange={setOffsetMinutes}
        />
      </div>

      {offsetMinutes !== 0 && (
        <button
          onClick={() => setOffsetMinutes(0)}
          className="mt-3 w-full py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
        >
          Reset to current time
        </button>
      )}
    </div>
  );
}

function App() {
  const [route, setRoute] = useState(window.location.hash || "#/");

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash || "#/");
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (route === "#/settings") {
    return <Settings />;
  }

  return <MainPanel />;
}

export default App;
