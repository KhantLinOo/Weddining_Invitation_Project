import { useEffect, useState } from 'react';
import { WEDDING } from '../lib/weddingConfig';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  hasArrived: boolean;
}

function calculateTimeLeft(): TimeLeft {
  const target = new Date(WEDDING.isoDateTime).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, hasArrived: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, hasArrived: false };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  if (timeLeft.hasArrived) {
    return (
      <section
        aria-label="Wedding day countdown"
        className="border-y border-[#DDD7C9] bg-[#F2EFE7]/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-10 text-center md:px-10">
          <p className="font-display text-3xl font-medium italic text-[#222622] sm:text-4xl">
            Today we celebrate {WEDDING.couple}
          </p>
          <p className="mt-2 text-sm text-[#5A625A]">
            {WEDDING.venueName} · {WEDDING.dateDisplay}
          </p>
        </div>
      </section>
    );
  }

  const units = [
    { label: 'Days', value: String(timeLeft.days) },
    { label: 'Hours', value: padTwo(timeLeft.hours) },
    { label: 'Minutes', value: padTwo(timeLeft.minutes) },
    { label: 'Seconds', value: padTwo(timeLeft.seconds) },
  ];

  return (
    <section
      aria-label="Countdown to the wedding"
      className="border-y border-[#DDD7C9] bg-[#F2EFE7]/65"
    >
      <div className="mx-auto max-w-6xl px-6 py-10 md:px-10 md:py-12">
        <div className="mb-6 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <p className="text-xs font-medium tracking-[0.18em] text-[#5A625A] uppercase">
            Counting down to our day
          </p>
          <p className="text-xs text-[#5A625A]">
            {WEDDING.dateDisplay} · 3:30 PM
          </p>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[#DDD7C9]/80 sm:grid-cols-4">
          {units.map((unit, idx) => (
            <div
              key={unit.label}
              className={`flex flex-col items-center justify-center py-4 sm:py-2 ${
                idx < 2 ? 'border-b border-[#DDD7C9]/80 sm:border-b-0' : ''
              } ${idx % 2 === 0 ? 'border-l-0' : ''}`}
            >
              <span className="font-display text-4xl font-medium tracking-tight text-[#222622] tabular-nums sm:text-5xl lg:text-[3.5rem]">
                {unit.value}
              </span>
              <span className="mt-1.5 text-xs tracking-[0.16em] text-[#5A625A] uppercase">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
