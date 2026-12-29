"use client";

import { useEffect, useRef, useState } from "react";
import { HALLWAYS, ROOMS, VENTS, isWalkable } from "@/game/map";

interface Player {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  isBot: boolean;
  isImpostor: boolean;
  alive: boolean;
}

const BOT_COLORS = [
  { name: "Red", color: "#ef4444" },
  { name: "Blue", color: "#3b82f6" },
  { name: "Green", color: "#22c55e" },
  { name: "Yellow", color: "#eab308" },
  { name: "Purple", color: "#a855f7" },
  { name: "Orange", color: "#f97316" },
  { name: "Cyan", color: "#06b6d4" },
  { name: "Pink", color: "#ec4899" },
  { name: "White", color: "#f8fafc" },
];

export default function SecondDleksGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const joyRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const keysRef = useRef<Record<string, boolean>>({});
  const [role, setRole] = useState<"CREWMATE" | "IMPOSTOR">("CREWMATE");

  useEffect(() => {
    const impIndex = Math.floor(Math.random() * 10);
    setRole(impIndex === 0 ? "IMPOSTOR" : "CREWMATE");

    const players: Player[] = [
      {
        id: "you",
        name: "You",
        color: "#10b981",
        x: 800,
        y: 240,
        targetX: 800,
        targetY: 240,
        isBot: false,
        isImpostor: impIndex === 0,
        alive: true,
      },
      ...BOT_COLORS.map((b, i) => ({
        id: `bot-${i}`,
        name: b.name,
        color: b.color,
        x: 740 + (i % 5) * 30,
        y: 200 + Math.floor(i / 5) * 40,
        targetX: 800,
        targetY: 240,
        isBot: true,
        isImpostor: impIndex === i + 1,
        alive: true,
      })),
    ];

    const onKeyDown = (e: KeyboardEvent) => (keysRef.current[e.key.toLowerCase()] = true);
    const onKeyUp = (e: KeyboardEvent) => (keysRef.current[e.key.toLowerCase()] = false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let animId: number;
    const loop = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;

      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const me = players[0];
      let vx = joyRef.current.dx;
      let vy = joyRef.current.dy;
      if (keysRef.current["w"] || keysRef.current["arrowup"]) vy -= 1;
      if (keysRef.current["s"] || keysRef.current["arrowdown"]) vy += 1;
      if (keysRef.current["a"] || keysRef.current["arrowleft"]) vx -= 1;
      if (keysRef.current["d"] || keysRef.current["arrowright"]) vx += 1;

      const mag = Math.hypot(vx, vy);
      if (mag > 0) {
        const speed = 4.2;
        const nx = me.x + (vx / mag) * speed;
        const ny = me.y + (vy / mag) * speed;
        if (isWalkable(nx, me.y)) me.x = nx;
        if (isWalkable(me.x, ny)) me.y = ny;
      }

      // Smart room-to-room bot wandering
      for (const p of players) {
        if (!p.isBot || !p.alive) continue;
        const dist = Math.hypot(p.targetX - p.x, p.targetY - p.y);
        if (dist < 20 || Math.random() < 0.005) {
          const room = ROOMS[Math.floor(Math.random() * ROOMS.length)];
          p.targetX = room.x + room.w / 2;
          p.targetY = room.y + room.h / 2;
        }
        const angle = Math.atan2(p.targetY - p.y, p.targetX - p.x);
        const stepX = p.x + Math.cos(angle) * 2.8;
        const stepY = p.y + Math.sin(angle) * 2.8;
        if (isWalkable(stepX, p.y)) p.x = stepX;
        if (isWalkable(p.x, stepY)) p.y = stepY;
      }

      // Render space background
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.translate(canvas.width / 2 - me.x, canvas.height / 2 - me.y);

      // Draw hallways & rooms
      for (const r of [...HALLWAYS, ...ROOMS]) {
        ctx.fillStyle = r.color;
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 4;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        if (r.name) {
          ctx.fillStyle = "rgba(255,255,255,0.22)";
          ctx.font = "bold 15px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(r.name, r.x + r.w / 2, r.y + r.h / 2);
        }
      }

      // Draw Vents
      for (const v of VENTS) {
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.fillRect(v.x - 14, v.y - 10, 28, 20);
        ctx.strokeRect(v.x - 14, v.y - 10, 28, 20);
      }

      // Draw Crewmates
      for (const p of players) {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(p.x - 13, p.y - 18, 26, 36, 12);
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Visor
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.roundRect(p.x - 4, p.y - 11, 15, 9, 4);
        ctx.fill();

        // Name tag
        ctx.fillStyle = p.isImpostor && me.isImpostor ? "#f87171" : "#ffffff";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.name, p.x, p.y - 25);
      }

      ctx.restore();
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  const handleTouch = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    joyRef.current = {
      dx: (touch.clientX - (rect.left + rect.width / 2)) / 40,
      dy: (touch.clientY - (rect.top + rect.height / 2)) / 40,
    };
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-slate-950">
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Top HUD */}
      <div className="absolute top-4 left-4 bg-slate-900/90 border border-slate-700 px-4 py-2 rounded-xl text-white">
        <div className="text-xs text-slate-400 uppercase tracking-wider">The Second Dleks</div>
        <div className={`font-bold ${role === "IMPOSTOR" ? "text-red-400" : "text-emerald-400"}`}>
          Role: {role}
        </div>
      </div>

      {/* iPad Virtual Joystick (Bottom Left) */}
      <div
        onTouchStart={handleTouch}
        onTouchMove={handleTouch}
        onTouchEnd={() => (joyRef.current = { dx: 0, dy: 0 })}
        className="absolute bottom-8 left-8 w-28 h-28 rounded-full bg-white/10 border-2 border-white/30 flex items-center justify-center touch-none"
      >
        <div className="w-10 h-10 rounded-full bg-white/40" />
      </div>
    </main>
  );
}
