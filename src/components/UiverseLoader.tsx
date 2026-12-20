/*
 * From Uiverse.io by SchawnnahJ - https://uiverse.io/SchawnnahJ/tough-baboon-87
 * MIT License, Copyright (c) SchawnnahJ
 */

interface UiverseLoaderProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullscreen?: boolean;
  overlay?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<UiverseLoaderProps['size']>, string> = {
  sm: 'text-[12px]',
  md: 'text-[16px]',
  lg: 'text-[20px]',
};

export function UiverseLoader({
  label,
  size = 'md',
  fullscreen = false,
  overlay = false,
  className = '',
}: UiverseLoaderProps) {
  const loaderBody = (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-4 ${className}`}
    >
      <div className={`uiverse-tb87-loader ${SIZE_MAP[size]}`} aria-hidden="true" />
      {label ? (
        <p className="text-xs font-medium text-[#4A5851] sm:text-sm">{label}</p>
      ) : (
        <span className="sr-only">Loading...</span>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF8F3]/95 backdrop-blur-sm">
        {loaderBody}
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/30 p-4 backdrop-blur-[2px]">
        <div className="flex min-w-[200px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-8 py-7 shadow-xl">
          {loaderBody}
        </div>
      </div>
    );
  }

  return loaderBody;
}
