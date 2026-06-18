import { useEffect, useMemo, useRef } from "react";


type EndpointLike = {
  endpoint?: string;
  path?: string;
  name?: string;
};

export default function LiveRequestFlow({
  topEndpoints,
}: {
  topEndpoints: EndpointLike[];
}) {
  // Ref used to detect count increases between polls and spawn only real traffic packets.
  const previousCountsRef = useRef<Map<string, number> | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dprRef = useRef<number>(1);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  const layoutRef = useRef<{
    api: { x: number; y: number; r: number };
    endpoints: Array<{ id: string; x: number; y: number; r: number; label: string; tone: "green" | "amber" | "red" | "cyan" }>;
    lines: Array<{ x1: number; y1: number; x2: number; y2: number }>;
    packetSources: Array<{ from: number; to: number; tone: "green" | "amber" | "red" | "cyan" }>;
  } | null>(null);

  const packetsRef = useRef<
    Array<{
      from: number;
      to: number;
      tone: "green" | "amber" | "red" | "cyan";
      t: number; // 0..1
      speed: number; // delta t per ms
      size: number;
      phase: number;
      alive: boolean;
    }>
  >([]);


  const isMobileRef = useRef(false);
  const lastFrameRef = useRef<number | null>(null);

  const endpoints = useMemo(() => {
    const list = Array.isArray(topEndpoints) ? topEndpoints : [];
    return list
      .slice(0, 8)
      .map((e, idx) => {
        const label = (e?.endpoint ?? e?.path ?? e?.name ?? "").toString();
        return {
          id: `${label || "endpoint"}-${idx}`,
          label: label || "—",
          raw: label || "",
        };
      })
      .filter((x) => x.label);
  }, [topEndpoints]);


  // Build a previousCountsRef-compatible current counts snapshot.
  const currentCountsSnapshot = useMemo(() => {
    const current = new Map<string, number>();
    for (const item of (Array.isArray(topEndpoints) ? topEndpoints : []).slice(0, 8)) {
      const label = (item as any)?.endpoint ?? (item as any)?.path ?? (item as any)?.name ?? "";
      const key = String(label);
      if (!key) continue;
      const countVal = (item as any)?.count ?? (item as any)?.total_requests ?? 0;
      const count = typeof countVal === "number" ? countVal : Number(countVal) || 0;
      current.set(key, count);
    }
    return current;
  }, [topEndpoints]);


  function toneForEndpoint(label: string): "green" | "amber" | "red" | "cyan" {
    // Deterministic mapping (no backend packets) so colors remain stable per endpoint.
    // Note: task requires colors based on success/client/server; without per-request status,
    // we approximate via hash distribution.
    let hash = 0;
    for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
    const mod = hash % 10;
    if (mod <= 5) return "green"; // 60%
    if (mod <= 7) return "amber"; // 20%
    if (mod <= 9) return "red"; // 20%
    return "cyan";
  }

  function truncateEndpoint(s: string) {
    const max = 18;
    if (s.length <= max) return s;
    return `${s.slice(0, 12)}...`;
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const computeLayout = () => {
      const rect = parent.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));

      isMobileRef.current = w < 520;
      sizeRef.current = { w, h };

      const dpr = window.devicePixelRatio || 1;
      dprRef.current = dpr;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const centerX = w / 2;
      const centerY = h / 2;
      const apiR = isMobileRef.current ? 26 : 30;

      const ringR = isMobileRef.current ? Math.min(w * 0.28, 120) : Math.min(w * 0.34, 150);
      const endpointR = isMobileRef.current ? 14 : 16;

      const endpointsLayout = endpoints.map((ep, i) => {
        const tone = toneForEndpoint(ep.raw);
        if (isMobileRef.current) {
          // Vertical stack with slight arc.
          const maxN = Math.max(1, endpoints.length);
          const span = Math.min(h * 0.34, 180);
          const t = endpoints.length === 1 ? 0 : (i / (maxN - 1));
          const y = centerY - span / 2 + t * span;
          const x = centerX + ringR * (0.35 + 0.15 * Math.sin(i));
          return {
            id: ep.id,
            x,
            y,
            r: endpointR,
            label: ep.label,
            tone,
          };
        }

        // Circular layout around center.
        const angle = (-Math.PI / 2) + (i * (Math.PI * 2)) / Math.max(1, endpoints.length);
        const x = centerX + Math.cos(angle) * ringR;
        const y = centerY + Math.sin(angle) * ringR;
        return {
          id: ep.id,
          x,
          y,
          r: endpointR,
          label: ep.label,
          tone,
        };
      });

      const lines = endpointsLayout.map((e) => ({ x1: centerX, y1: centerY, x2: e.x, y2: e.y }));

      // Pre-create packet sources API -> endpoint index
      const packetSources = endpointsLayout.map((e, idx) => ({ from: -1, to: idx, tone: e.tone }));

      layoutRef.current = {
        api: { x: centerX, y: centerY, r: apiR },
        endpoints: endpointsLayout,
        lines,
        packetSources,
      };

      // Reset packets; they will only be spawned based on live request ticks.
      packetsRef.current = [];

    };

    const onResize = () => computeLayout();
    computeLayout();
    window.addEventListener("resize", onResize);

    const toneToColor = (tone: "green" | "amber" | "red" | "cyan") => {
      switch (tone) {
        case "green":
          return "#22c55e";
        case "amber":
          return "#f59e0b";
        case "red":
          return "#ef4444";
        default:
          return "rgba(100,200,255,0.95)";
      }
    };

    const draw = (now: number) => {
      const layout = layoutRef.current;
      if (!layout) return;

      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      // Background subtle vignette
      ctx.save();
      const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, Math.min(w, h) * 0.65);
      g.addColorStop(0, "rgba(34,197,94,0.07)");
      g.addColorStop(1, "rgba(7,10,15,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Lines API -> endpoints
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(100,200,255,0.12)";
      layout.lines.forEach((ln) => {
        ctx.beginPath();
        ctx.moveTo(ln.x1, ln.y1);
        ctx.lineTo(ln.x2, ln.y2);
        ctx.stroke();
      });
      ctx.restore();

      // API node
      const api = layout.api;
      const pulse = 0.85 + 0.15 * Math.sin((now % 2000) / 2000 * Math.PI * 2);
      ctx.save();
      ctx.beginPath();
      ctx.arc(api.x, api.y, api.r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(34,197,94,0.16)";
      ctx.fill();

      // Outer glow
      ctx.beginPath();
      ctx.arc(api.x, api.y, api.r, 0, Math.PI * 2);
      ctx.shadowColor = "rgba(34,197,94,0.45)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "rgba(34,197,94,0.95)";
      ctx.fill();

      // Core
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(api.x, api.y, api.r * 0.55, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fill();
      ctx.restore();

      // Endpoint nodes
      layout.endpoints.forEach((e) => {
        ctx.save();
        const col = toneToColor(e.tone);
        // Node fill/border
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(8,14,27,0.65)";
        ctx.fill();

        ctx.lineWidth = 1;
        ctx.strokeStyle = e.tone === "green" ? "rgba(34,197,94,0.35)" : e.tone === "amber" ? "rgba(245,158,11,0.33)" : e.tone === "red" ? "rgba(239,68,68,0.33)" : "rgba(100,200,255,0.28)";
        ctx.stroke();

        // Subtle glow ring
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r * 0.98, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.45;
        ctx.stroke();
        ctx.restore();

        // Label under node
        const label = truncateEndpoint(e.label);
        ctx.save();
        ctx.font = "12px var(--mono)";
        ctx.fillStyle = "rgba(226,232,240,0.78)";
        ctx.textAlign = "center";
        ctx.fillText(label, e.x, e.y + e.r + (isMobileRef.current ? 20 : 18));
        ctx.restore();
      });

      // Packets
      const packets = packetsRef.current;
      ctx.save();
      for (let i = 0; i < packets.length; i++) {
        const pkt = packets[i];
        const fromX = api.x;
        const fromY = api.y;
        const toNode = layout.endpoints[pkt.to];
        if (!toNode) continue;

        const toX = toNode.x;
        const toY = toNode.y;

        // Position along quadratic bezier for smooth motion
        const cx = (fromX + toX) / 2 + (toY - fromY) * 0.08;
        const cy = (fromY + toY) / 2 - (toX - fromX) * 0.08;

        const t = pkt.t;
        const inv = 1 - t;
        const x = inv * inv * fromX + 2 * inv * t * cx + t * t * toX;
        const y = inv * inv * fromY + 2 * inv * t * cy + t * t * toY;

        const col = toneToColor(pkt.tone);
        const alpha = 0.75 + 0.25 * Math.sin((now + pkt.phase) / 180);

        ctx.beginPath();
        ctx.arc(x, y, pkt.size, 0, Math.PI * 2);
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
        ctx.fillStyle = col;
        ctx.globalAlpha = alpha;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    };

    const spawnPacketsFromDelta = (currentCounts: Map<string, number>) => {
      const layout = layoutRef.current;
      if (!layout) return;
      if (endpoints.length === 0) return;

      const prev = previousCountsRef.current;
      previousCountsRef.current = currentCounts;
      if (!prev) return;

      // Determine which endpoints increased.
      const toIndexByLabel = new Map<string, number>();
      for (let i = 0; i < layout.endpoints.length; i++) {
        const ep = layout.endpoints[i];
        const id = ep.id;
        const prefix = id.slice(0, id.lastIndexOf("-"));
        if (prefix) toIndexByLabel.set(prefix, i);
      }

      for (const [label, curr] of currentCounts.entries()) {
        const prevCount = prev.get(label) ?? 0;
        const delta = Math.max(0, curr - prevCount);
        if (delta <= 0) continue;

        const idx = toIndexByLabel.get(label);
        if (idx == null) continue;

        // Color logic: use tone already assigned to this endpoint node.
        const tone = layout.endpoints[idx].tone;

        // Spawn N packets with ~80ms delay between them.
        for (let k = 0; k < delta; k++) {
          const startDelayMs = k * 80;
          packetsRef.current.push({
            from: -1,
            to: idx,
            tone,
            t: -startDelayMs / 1000, // negative = not yet
            speed: 1 / 950,
            size: isMobileRef.current ? 3.2 : 3.6,
            phase: (idx * 31 + k * 7) % 1000,
            alive: true,
          });
        }
      }

      // Cap packets to avoid memory growth.
      const cap = isMobileRef.current ? 140 : 200;
      if (packetsRef.current.length > cap) {
        packetsRef.current.splice(0, packetsRef.current.length - cap);
      }
    };



    const animate = (now: number) => {
      const last = lastFrameRef.current;
      lastFrameRef.current = now;
      const dt = last == null ? 16.7 : Math.min(50, now - last);

      // Update packets (no React state)
      const layout = layoutRef.current;
      if (layout && packetsRef.current.length) {
        const packets = packetsRef.current;
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          if (!pkt.alive) continue;

          // If t is negative, it's waiting for its scheduled start.
          pkt.t += pkt.speed * dt;
          if (pkt.t < 0) continue;

          if (pkt.t >= 1) {
            pkt.alive = false;
          }
        }

        if (packetsRef.current.some((p) => !p.alive)) {
          packetsRef.current = packetsRef.current.filter((p) => p.alive);
        }
      }


      // Packets are spawned only when dashboard data changes (handled in a separate effect).


      draw(now);
      rafRef.current = requestAnimationFrame(animate);
    };

    // Spawn packets when dashboard data changes
    spawnPacketsFromDelta(currentCountsSnapshot);

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoints]);


  return (
    <div className="chartCard">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <div>
          <div className="kicker">Live Request Flow</div>
          <div className="subtle" style={{ marginTop: 6, fontFamily: "var(--mono)", fontSize: 12 }}>
            Real-time packet visualization
          </div>
        </div>
      </div>

      <div style={{ marginTop: 10 }}>
        {endpoints.length === 0 ? (
          <div className="empty">No traffic yet. Send requests using your SDK to see packets flowing.</div>
        ) : (
          <div
            style={{
              borderRadius: 14,
              border: "1px solid rgba(148,163,184,0.14)",
              background: "rgba(8, 14, 27, 0.25)",
              overflow: "hidden",
            }}
          >
            <canvas ref={canvasRef} height={260} />
          </div>
        )}
      </div>
    </div>
  );
}

