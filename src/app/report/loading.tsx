export default function ReportLoading() {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <svg className="w-full h-full animate-spin" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="28" stroke="rgba(139,92,246,0.15)" strokeWidth="5" />
            <path d="M32 4a28 28 0 0 1 28 28" stroke="#8b5cf6" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs font-bold">
              LG
            </div>
          </div>
        </div>
        <p className="text-zinc-400 text-sm font-medium">Running validation agents...</p>
        <p className="text-zinc-600 text-xs mt-2">This may take up to 30 seconds</p>
      </div>
    </div>
  );
}
