"use client";

import { useEffect, useState } from "react";
import { intervalToDuration } from "date-fns";

export default function Countdown({ targetDate, onComplete }: { targetDate: Date, onComplete: () => void }) {
  const [duration, setDuration] = useState<any>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      if (now >= targetDate) {
        clearInterval(timer);
        onComplete();
        return;
      }

      const d = intervalToDuration({
        start: now,
        end: targetDate,
      });
      setDuration(d);
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  if (!duration) return null;

  const TimeBox = ({ value, label }: { value: number | undefined, label: string }) => (
    <div className="flex flex-col items-center bg-white dark:bg-zinc-900 px-2 py-3 sm:px-4 sm:py-4 rounded-xl sm:rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800">
      <span className="text-xl sm:text-3xl font-black text-zinc-900 dark:text-zinc-50 leading-none">
        {String(value || 0).padStart(2, '0')}
      </span>
      <span className="text-[8px] sm:text-[10px] font-bold text-zinc-400 uppercase tracking-widest mt-1 sm:mt-2">
        {label}
      </span>
    </div>
  );

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-sm mx-auto">
      <TimeBox value={duration.days} label="Hari" />
      <TimeBox value={duration.hours} label="Jam" />
      <TimeBox value={duration.minutes} label="Menit" />
      <TimeBox value={duration.seconds} label="Detik" />
    </div>
  );
}
