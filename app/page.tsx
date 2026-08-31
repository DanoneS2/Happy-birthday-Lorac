"use client";

import { useEffect, useRef, useState } from "react";

type Particle = {
  x: number;
  y: number;
  z: number;
  kind: 0 | 1 | 2;
  size: number;
  alpha: number;
};
const media = [
  { type: "image", src: "memories/group.png" },
  { type: "image", src: "memories/pink.png" },
  { type: "video", src: "memories/memory-01.mp4" },
  { type: "image", src: "memories/pig-mask.png" },
  { type: "image", src: "memories/flying-pig.png" },
  { type: "video", src: "memories/memory-02.mp4" },
  { type: "image", src: "memories/pig-chaos.png" },
];

function Universe() {
  const ref = useRef<HTMLCanvasElement>(null),
    drag = useRef(false),
    last = useRef({ x: 0, y: 0 }),
    manual = useRef({ yaw: 0, pitch: 0 });
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const particles: Particle[] = [];
    for (let i = 0; i < 1100; i++) {
      const r = 35 + Math.pow(Math.random(), 0.48) * 500,
        a = Math.random() * Math.PI * 2 + r * 0.018;
      particles.push({
        x: Math.cos(a) * r,
        y: (Math.random() - 0.5) * (12 + r * 0.055),
        z: Math.sin(a) * r,
        kind: 0,
        size: 0.5 + Math.random() * 1.45,
        alpha: 0.2 + Math.random() * 0.75,
      });
    }
    for (let layer = 0; layer < 5; layer++)
      for (let i = 0; i < 115; i++) {
        const t = (i / 115) * Math.PI * 2,
          j = () => Math.random() * 5 - 2.5,
          scale = 6.1 + layer * 0.18;
        particles.push({
          x: 16 * Math.sin(t) ** 3 * scale + j(),
          y:
            -(
              13 * Math.cos(t) -
              5 * Math.cos(2 * t) -
              2 * Math.cos(3 * t) -
              Math.cos(4 * t)
            ) *
              scale +
            j(),
          z: (layer - 2) * 8 + j(),
          kind: 1,
          size: 0.8 + Math.random() * 1.4,
          alpha: 0.55 + Math.random() * 0.45,
        });
      }
    for (let i = 0; i < 420; i++)
      particles.push({
        x: (Math.random() - 0.5) * 1400,
        y: (Math.random() - 0.5) * 950,
        z: (Math.random() - 0.5) * 1000,
        kind: 2,
        size: 0.3 + Math.random() * 1.1,
        alpha: 0.18 + Math.random() * 0.65,
      });
    let id = 0,
      time = 0;
    const resize = () => {
      const d = Math.min(devicePixelRatio, 2);
      canvas.width = innerWidth * d;
      canvas.height = innerHeight * d;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    addEventListener("resize", resize);
    const draw = () => {
      time += 0.0022;
      ctx.fillStyle = "rgba(0,2,8,.25)";
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      const yaw = time + manual.current.yaw,
        pitch = manual.current.pitch,
        cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch);
      const pts = particles
        .map((p) => {
          const x = p.x * cy - p.z * sy,
            z = p.x * sy + p.z * cy,
            y = p.y * cp - z * sp,
            z2 = p.y * sp + z * cp;
          return { ...p, x, y, z: z2 };
        })
        .sort((a, b) => b.z - a.z);
      for (const p of pts) {
        const depth = 690 - p.z;
        if (depth < 75) continue;
        const s = 540 / depth,
          x = innerWidth / 2 + p.x * s,
          y = innerHeight / 2 + p.y * s;
        if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) continue;
        ctx.beginPath();
        ctx.arc(
          x,
          y,
          Math.max(
            0.35,
            p.size *
              s *
              (p.kind === 1 ? 1 + Math.sin(time * 35 + p.x) * 0.12 : 1),
          ),
          0,
          Math.PI * 2,
        );
        ctx.fillStyle =
          p.kind === 1
            ? `rgba(255,23,68,${p.alpha})`
            : p.kind === 0
              ? `rgba(24,142,255,${p.alpha})`
              : `rgba(240,249,255,${p.alpha})`;
        ctx.shadowBlur = p.kind === 1 ? 8 : 4;
        ctx.shadowColor = p.kind === 1 ? "#ff1744" : "#168eff";
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      const glow = ctx.createRadialGradient(
        innerWidth / 2,
        innerHeight / 2,
        0,
        innerWidth / 2,
        innerHeight / 2,
        240,
      );
      glow.addColorStop(0, "rgba(255,23,68,.22)");
      glow.addColorStop(0.42, "rgba(0,124,255,.13)");
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, innerWidth, innerHeight);
      id = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(id);
      removeEventListener("resize", resize);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      className="universe-canvas"
      onPointerDown={(e) => {
        drag.current = true;
        last.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        manual.current.yaw += (e.clientX - last.current.x) * 0.004;
        manual.current.pitch = Math.max(
          -1.2,
          Math.min(
            1.2,
            manual.current.pitch + (e.clientY - last.current.y) * 0.0035,
          ),
        );
        last.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => (drag.current = false)}
    />
  );
}

export default function Home() {
  const [prelude, setPrelude] = useState(true),
    [started, setStarted] = useState(false),
    [finale, setFinale] = useState(false),
    [cycle, setCycle] = useState(0);
  const scene = useRef<HTMLElement>(null);
  useEffect(() => {
    const id = setTimeout(() => setPrelude(false), 3400);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!started) return;
    setFinale(false);
    const id = setTimeout(() => setFinale(true), 9000);
    return () => clearTimeout(id);
  }, [started, cycle]);
  const parallax = (e: React.PointerEvent<HTMLElement>) => {
    const x = (e.clientX / innerWidth - 0.5) * 2,
      y = (e.clientY / innerHeight - 0.5) * 2,
      s = scene.current?.style;
    if (!s) return;
    s.setProperty("--scene-rx", `${y * -8}deg`);
    s.setProperty("--scene-ry", `${x * 11}deg`);
    s.setProperty("--grid-x", `${x * -28}px`);
    s.setProperty("--grid-y", `${y * -16}px`);
    s.setProperty("--blue-x", `${x * 45}px`);
    s.setProperty("--blue-y", `${y * 32}px`);
    s.setProperty("--red-x", `${x * -55}px`);
    s.setProperty("--red-y", `${y * -38}px`);
    s.setProperty("--far-x", `${x * 16}px`);
    s.setProperty("--far-y", `${y * 10}px`);
    s.setProperty("--near-x", `${x * -36}px`);
    s.setProperty("--near-y", `${y * -24}px`);
  };
  if (prelude)
    return (
      <main className="prelude">
        <div className="prelude-depth" />
        <div className="prelude-flash blue" />
        <div className="prelude-flash red" />
        <div className="prelude-core">
          <span>ETERNAL</span>
          <strong>LORAC</strong>
          <i>SINAL ENCONTRADO</i>
          <div className="boot-line">
            <b />
          </div>
          <small>INICIANDO EXPERIÊNCIA</small>
        </div>
      </main>
    );
  if (!started)
    return (
      <main className="begin">
        <Universe />
        <div className="warp-lines" />
        <div className="intro-ring r1" />
        <div className="intro-ring r2" />
        <div className="shade" />
        <button onClick={() => setStarted(true)}>
          <span>PARA</span>
          <b>LORAC</b>
          <i>ABRIR ↗</i>
        </button>
      </main>
    );
  return (
    <main
      ref={scene}
      onPointerMove={parallax}
      className={`only-universe ${finale ? "ending" : ""}`}
    >
      <Universe />
      <div className="space-shade" />
      <div className="depth-grid" />
      <div className="blue-nebula" />
      <div className="red-nebula" />
      <div className="birthday-rain far" aria-hidden>
        {Array.from({ length: 22 }, (_, i) => (
          <span
            key={i}
            style={
              {
                "--x": `${(i * 47) % 100}%`,
                "--z": `${-520 - (i % 7) * 110}px`,
                "--delay": `${-(i % 12) * 0.9}s`,
                "--speed": `${6 + (i % 5) * 0.8}s`,
                "--rot": `${-35 + (i % 8) * 10}deg`,
              } as React.CSSProperties
            }
          >
            FELIZ ANIVERSÁRIO
          </span>
        ))}
      </div>
      <div className="birthday-rain near" aria-hidden>
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            style={
              {
                "--x": `${(i * 37 + 13) % 100}%`,
                "--z": `${80 + (i % 5) * 95}px`,
                "--delay": `${-(i % 10) * 0.7}s`,
                "--speed": `${5.4 + (i % 4) * 0.65}s`,
                "--rot": `${-28 + (i % 7) * 11}deg`,
              } as React.CSSProperties
            }
          >
            FELIZ ANIVERSÁRIO
          </span>
        ))}
      </div>
      <div className={`heart-title ${finale ? "fade" : ""}`}>
        <h1>
          {"LORAC".split("").map((l, i) => (
            <span key={i} style={{ animationDelay: `${1.2 + i * 0.16}s` }}>
              {l}
            </span>
          ))}
        </h1>
      </div>
      <div className={`media-orbit ${finale ? "fade" : ""}`}>
        {media.map((m, i) => (
          <figure key={m.src} className={`media-card media-${i + 1}`}>
            {m.type === "video" ? (
              <video src={m.src} autoPlay muted loop playsInline />
            ) : (
              <img src={m.src} alt="" />
            )}
          </figure>
        ))}
      </div>
      <div className={`final-burst ${finale ? "show" : ""}`}>
        <i />
        <i />
        <i />
      </div>
      <div className={`final-words ${finale ? "show" : ""}`}>
        <p>Seus Ruivinhos sempre estarão aqui por</p>
        <strong>VOCÊ</strong>
        <b>PARABÉNS</b>
      </div>
      <button
        className="replay"
        onClick={() => {
          setFinale(false);
          setCycle((c) => c + 1);
        }}
      >
        ↻
      </button>
    </main>
  );
}
