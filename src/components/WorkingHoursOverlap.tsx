import { City } from "../store";

interface CityTime {
  cityId: string;
  isWorkingHours: boolean;
}

interface WorkingHoursOverlapProps {
  cities: City[];
  cityTimes: Record<string, CityTime>;
  offsetMinutes: number;
}

export function WorkingHoursOverlap({
  cities,
  cityTimes,
}: WorkingHoursOverlapProps) {
  const workingCount = cities.filter(
    (city) => cityTimes[city.id]?.isWorkingHours
  ).length;
  const totalCount = cities.length;
  const overlapRatio = totalCount > 0 ? workingCount / totalCount : 0;

  const getOverlapColor = () => {
    if (overlapRatio === 1) return "bg-green-500";
    if (overlapRatio >= 0.75) return "bg-green-400";
    if (overlapRatio >= 0.5) return "bg-yellow-400";
    if (overlapRatio >= 0.25) return "bg-orange-400";
    return "bg-red-400";
  };

  const getOverlapText = () => {
    if (overlapRatio === 1) return "All in working hours";
    if (overlapRatio === 0) return "No overlap";
    return `${workingCount}/${totalCount} in working hours`;
  };

  return (
    <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-gray-500">Working Hours Overlap</span>
        <span className="text-xs font-medium">{getOverlapText()}</span>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full ${getOverlapColor()} transition-all duration-300`}
          style={{ width: `${overlapRatio * 100}%` }}
        />
      </div>
    </div>
  );
}
