// شعار بسيط للتطبيق: نجمة بثمانية أطراف بلون الـ accent
export default function Sparkle({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="text-accent">
      <g stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
        <path d="M16 3v26M3 16h26M7 7l18 18M25 7L7 25" />
      </g>
    </svg>
  );
}
