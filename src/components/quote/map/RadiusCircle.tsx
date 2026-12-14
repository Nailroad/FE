type RadiusCircleProps = {
  radiusPx: number;
};

export default function RadiusCircle({ radiusPx }: RadiusCircleProps) {
  if (radiusPx <= 0) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 z-[5] -translate-1/2 rounded-full bg-[rgba(237,85,100,0.2)]"
      style={{ width: radiusPx * 2, height: radiusPx * 2 }}
    />
  );
}
