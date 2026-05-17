import { City } from "../store";

interface CityPillProps {
  city: City;
  isActive: boolean;
  onClick: () => void;
}

export function CityPill({ city, isActive, onClick }: CityPillProps) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1 rounded-full text-xs font-medium transition-all
        ${
          isActive
            ? "bg-blue-500 text-white shadow-sm"
            : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
        }
      `}
    >
      {city.shortName}
    </button>
  );
}
