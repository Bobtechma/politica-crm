export function Logo({ className = "", collapsed = false }: { className?: string, collapsed?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className="relative w-10 h-10 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-full h-full text-[#0056A3]">
          <circle cx="50" cy="15" r="6" fill="currentColor" />
          <circle cx="85" cy="35" r="6" fill="currentColor" />
          <circle cx="85" cy="75" r="6" fill="currentColor" />
          <circle cx="50" cy="95" r="6" fill="currentColor" />
          <circle cx="15" cy="75" r="6" fill="currentColor" />
          <circle cx="15" cy="35" r="6" fill="currentColor" />
          
          <path d="M50 15 L85 35 L85 75 L50 95 L15 75 L15 35 Z" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.3" />
          <path d="M50 15 L50 95 M15 35 L85 75 M15 75 L85 35" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.2" />
          
          <circle cx="50" cy="53" r="10" fill="currentColor" />
          <path d="M45 58 L55 48 M55 48 L50 48 M55 48 L55 53" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="text-2xl font-black tracking-tighter text-[#002B5C]">
            SYS
          </span>
          <span className="text-[10px] font-bold tracking-[0.2em] text-[#0056A3] uppercase">
            POLÍTICA
          </span>
        </div>
      )}
    </div>
  );
}