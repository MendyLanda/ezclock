import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useStore, City } from "../store";
import { X, Plus, Trash2, GripVertical } from "lucide-react";

const COMMON_TIMEZONES = [
  { label: "New York (EST/EDT)", value: "America/New_York" },
  { label: "Los Angeles (PST/PDT)", value: "America/Los_Angeles" },
  { label: "Chicago (CST/CDT)", value: "America/Chicago" },
  { label: "London (GMT/BST)", value: "Europe/London" },
  { label: "Paris (CET/CEST)", value: "Europe/Paris" },
  { label: "Berlin (CET/CEST)", value: "Europe/Berlin" },
  { label: "Vienna (CET/CEST)", value: "Europe/Vienna" },
  { label: "Tel Aviv (IST)", value: "Asia/Jerusalem" },
  { label: "Dubai (GST)", value: "Asia/Dubai" },
  { label: "Mumbai (IST)", value: "Asia/Kolkata" },
  { label: "Singapore (SGT)", value: "Asia/Singapore" },
  { label: "Tokyo (JST)", value: "Asia/Tokyo" },
  { label: "Sydney (AEST/AEDT)", value: "Australia/Sydney" },
  { label: "São Paulo (BRT)", value: "America/Sao_Paulo" },
];

export function Settings() {
  const { settings, setUse24h, updateCity, addCity, removeCity, reorderCities } =
    useStore();
  const [newCity, setNewCity] = useState({
    name: "",
    shortName: "",
    timezone: "America/New_York",
  });
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const closeSettings = () => {
    invoke("close_settings").catch(console.error);
  };

  const handleAddCity = () => {
    if (!newCity.name || !newCity.shortName) return;

    const city: City = {
      id: newCity.name.toLowerCase().replace(/\s+/g, "-"),
      name: newCity.name,
      shortName: newCity.shortName.toUpperCase().slice(0, 4),
      timezone: newCity.timezone,
      workingHours: { start: 9, end: 18 },
      enabled: true,
    };

    addCity(city);
    setNewCity({ name: "", shortName: "", timezone: "America/New_York" });
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === index) return;
    reorderCities(dragIndex, index);
    setDragIndex(index);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-semibold">Settings</h1>
          <button
            onClick={closeSettings}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <section className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4 shadow-sm">
          <h2 className="font-medium mb-3">Time Format</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setUse24h(true)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                settings.use24h
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              24-hour
            </button>
            <button
              onClick={() => setUse24h(false)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                !settings.use24h
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 dark:bg-gray-700"
              }`}
            >
              12-hour
            </button>
          </div>
        </section>

        <section className="bg-white dark:bg-gray-800 rounded-xl p-4 mb-4 shadow-sm">
          <h2 className="font-medium mb-3">Cities</h2>

          <div className="space-y-2 mb-4">
            {settings.cities.map((city, index) => (
              <div
                key={city.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg ${
                  dragIndex === index ? "opacity-50" : ""
                }`}
              >
                <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{city.name}</span>
                    <span className="text-xs text-gray-400 bg-gray-200 dark:bg-gray-600 px-1.5 py-0.5 rounded">
                      {city.shortName}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500">{city.timezone}</div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-xs">
                    <label className="text-gray-500">Work hours: </label>
                    <select
                      value={city.workingHours.start}
                      onChange={(e) =>
                        updateCity(city.id, {
                          workingHours: {
                            ...city.workingHours,
                            start: parseInt(e.target.value),
                          },
                        })
                      }
                      className="bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded px-1 py-0.5"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i}>
                          {i.toString().padStart(2, "0")}:00
                        </option>
                      ))}
                    </select>
                    <span className="mx-1">-</span>
                    <select
                      value={city.workingHours.end}
                      onChange={(e) =>
                        updateCity(city.id, {
                          workingHours: {
                            ...city.workingHours,
                            end: parseInt(e.target.value),
                          },
                        })
                      }
                      className="bg-white dark:bg-gray-600 border border-gray-200 dark:border-gray-500 rounded px-1 py-0.5"
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i}>
                          {i.toString().padStart(2, "0")}:00
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={() => removeCity(city.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
            <h3 className="text-sm font-medium mb-2">Add New City</h3>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <input
                type="text"
                placeholder="City name"
                value={newCity.name}
                onChange={(e) =>
                  setNewCity({ ...newCity, name: e.target.value })
                }
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Short (e.g. NYC)"
                value={newCity.shortName}
                onChange={(e) =>
                  setNewCity({ ...newCity, shortName: e.target.value })
                }
                maxLength={4}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={newCity.timezone}
                onChange={(e) =>
                  setNewCity({ ...newCity, timezone: e.target.value })
                }
                className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAddCity}
                disabled={!newCity.name || !newCity.shortName}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </div>
        </section>

        <p className="text-xs text-center text-gray-400 mt-6">
          EZClock v0.1.0 • Made with ♥ for remote workers
        </p>
      </div>
    </div>
  );
}
