// Placeholder layout: the original map data was not in the repository.
// Replace the coordinates below with your own map.

export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  name?: string;
}

const room = (name: string, x: number, y: number, w: number, h: number): Area => ({
  name, x, y, w, h, color: "#1e293b",
});

const hall = (x: number, y: number, w: number, h: number): Area => ({
  x, y, w, h, color: "#172033",
});

export const ROOMS: Area[] = [
  room("Cafeteria", 650, 100, 300, 280),
  room("Weapons", 360, 120, 160, 140),
  room("O2", 400, 340, 120, 110),
  room("Navigation", 100, 380, 160, 180),
  room("Shields", 360, 660, 160, 140),
  room("Communications", 560, 760, 140, 120),
  room("Storage", 720, 640, 200, 240),
  room("Admin", 560, 480, 140, 120),
  room("Electrical", 1000, 620, 140, 140),
  room("Lower Engine", 1280, 660, 160, 180),
  room("Security", 1180, 420, 100, 120),
  room("Reactor", 1460, 400, 130, 180),
  room("Upper Engine", 1280, 130, 160, 170),
  room("MedBay", 1040, 320, 140, 140),
];

export const HALLWAYS: Area[] = [
  hall(510, 160, 150, 60),
  hall(300, 200, 70, 60),
  hall(300, 200, 60, 540),
  hall(350, 370, 60, 50),
  hall(250, 440, 60, 60),
  hall(350, 680, 20, 60),
  hall(780, 370, 60, 280),
  hall(690, 510, 100, 60),
  hall(510, 720, 220, 60),
  hall(940, 180, 350, 60),
  hall(1080, 230, 60, 100),
  hall(1340, 290, 60, 380),
  hall(1270, 450, 80, 60),
  hall(1390, 460, 80, 60),
  hall(910, 780, 380, 60),
  hall(1040, 750, 60, 40),
];

export const VENTS = [
  { x: 690, y: 140 },
  { x: 140, y: 420 },
  { x: 1550, y: 440 },
  { x: 1040, y: 660 },
];

export function isWalkable(x: number, y: number): boolean {
  return [...ROOMS, ...HALLWAYS].some(
    (a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h,
  );
}
