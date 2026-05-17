import { City } from "../store";

interface TimeDisplayProps {
  city: City;
  time: string;
  date: string;
  isWorkingHours: boolean;
}

export function TimeDisplay({
  city,
  time,
  date,
  isWorkingHours,
}: TimeDisplayProps) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
      <div className="flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full ${
            isWorkingHours ? "bg-green-500" : "bg-red-400"
          }`}
          title={isWorkingHours ? "Working hours" : "Outside working hours"}
        />
        <div>
          <div className="font-medium text-sm">{city.name}</div>
          <div className="text-xs text-gray-400">{date}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-semibold tabular-nums">{time}</div>
      </div>
    </div>
  );
}
