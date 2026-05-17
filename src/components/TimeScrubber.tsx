import { useRef, useState, useEffect } from "react";

interface TimeScrubberProps {
  offsetMinutes: number;
  onOffsetChange: (offset: number) => void;
}

export function TimeScrubber({
  offsetMinutes,
  onOffsetChange,
}: TimeScrubberProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const hours = Math.floor(offsetMinutes / 60);
  const mins = Math.abs(offsetMinutes % 60);
  const sign = offsetMinutes >= 0 ? "+" : "-";
  const offsetLabel =
    offsetMinutes === 0
      ? "Now"
      : `${sign}${Math.abs(hours)}:${mins.toString().padStart(2, "0")}`;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    e.preventDefault();
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const y = e.clientY - rect.top;
      const height = rect.height;
      const normalizedY = Math.max(0, Math.min(1, y / height));
      const newOffset = Math.round((normalizedY - 0.5) * 24 * 60);
      onOffsetChange(newOffset);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, onOffsetChange]);

  const thumbPosition = 50 + (offsetMinutes / (24 * 60)) * 100;

  return (
    <div
      ref={containerRef}
      className="w-12 relative flex flex-col items-center cursor-ns-resize select-none"
      onMouseDown={handleMouseDown}
    >
      <div className="absolute inset-x-0 top-0 bottom-0 flex justify-center">
        <div className="w-1 bg-gradient-to-b from-blue-200 via-gray-200 to-red-200 dark:from-blue-800 dark:via-gray-700 dark:to-red-800 rounded-full" />
      </div>

      <div className="absolute top-0 text-[10px] text-gray-400">-12h</div>
      <div className="absolute bottom-0 text-[10px] text-gray-400">+12h</div>

      <div
        className="absolute left-1/2 -translate-x-1/2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg transition-all"
        style={{ top: `calc(${thumbPosition}% - 16px)` }}
      >
        <span className="text-[9px] font-bold text-white whitespace-nowrap">
          {offsetLabel}
        </span>
      </div>
    </div>
  );
}
