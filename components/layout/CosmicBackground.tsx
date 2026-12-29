export function CosmicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-void"
    >
      {/* Top-left electric blue nebula */}
      <div className="absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-blue-600/25 blur-[130px] animate-pulse-glow" />
      {/* Center-right violet aurora */}
      <div className="absolute -right-32 top-10 h-[580px] w-[580px] rounded-full bg-violet-600/24 blur-[140px]" />
      {/* Bottom cyan glow */}
      <div className="absolute bottom-[-180px] left-1/3 h-[500px] w-[720px] rounded-full bg-cyan-500/18 blur-[140px]" />
      {/* Subtle pink accent horizon */}
      <div className="absolute right-1/4 bottom-12 h-[320px] w-[320px] rounded-full bg-fuchsia-600/12 blur-[120px]" />
      {/* Faint futuristic grid */}
      <div className="absolute inset-0 vault-grid-pattern opacity-40" />
      {/* Radial vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, transparent 0%, rgba(3, 6, 22, 0.52) 72%, rgba(2, 4, 14, 0.88) 100%)",
        }}
      />
    </div>
  );
}
