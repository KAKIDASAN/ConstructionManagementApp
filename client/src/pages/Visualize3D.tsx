import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Box, RotateCcw, Sun, Moon, Eye, Plus, Trash2, Download, ZoomIn, ZoomOut,
  Move, Grid3X3, Camera, Maximize, Palette, Home, Layers, Settings,
  BedDouble, CookingPot, Bath, Sofa, Car, Fence, Armchair,
} from "lucide-react";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────
type Room3D = {
  id: string;
  type: string;
  label: string;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  floor: number;
  color: string;
  wallColor: string;
};

type ViewMode = "orbit" | "top" | "front" | "walkthrough";

type HouseStyle = {
  name: string;
  wallColor: string;
  roofColor: string;
  floorColor: string;
  windowColor: string;
  doorColor: string;
  accentColor: string;
};

// ─── Constants ────────────────────────────────────────────────────
const STYLES: Record<string, HouseStyle> = {
  modern: {
    name: "Modern",
    wallColor: "#4a6a8a",
    roofColor: "#2a3a5a",
    floorColor: "#3a4a5a",
    windowColor: "#00d4aa",
    doorColor: "#1a2a3a",
    accentColor: "#00d4aa",
  },
  traditional: {
    name: "Traditional",
    wallColor: "#8a6a4a",
    roofColor: "#6a3a2a",
    floorColor: "#5a4a3a",
    windowColor: "#ffcc66",
    doorColor: "#3a2a1a",
    accentColor: "#ffcc66",
  },
  minimalist: {
    name: "Minimalist",
    wallColor: "#e8e0d8",
    roofColor: "#b0a898",
    floorColor: "#d0c8c0",
    windowColor: "#88ccee",
    doorColor: "#706860",
    accentColor: "#88ccee",
  },
  industrial: {
    name: "Industrial",
    wallColor: "#5a5a5a",
    roofColor: "#3a3a3a",
    floorColor: "#4a4a4a",
    windowColor: "#ff8844",
    doorColor: "#2a2a2a",
    accentColor: "#ff8844",
  },
  villa: {
    name: "Villa",
    wallColor: "#f0e8d8",
    roofColor: "#8a4a3a",
    floorColor: "#c8b8a0",
    windowColor: "#66bbff",
    doorColor: "#4a3a2a",
    accentColor: "#66bbff",
  },
};

const ROOM_PRESETS = [
  { type: "bedroom", label: "Bedroom", icon: BedDouble, width: 4, depth: 3.5, height: 3, color: "rgba(59,130,246,0.3)", wallColor: "#4a6a8a" },
  { type: "kitchen", label: "Kitchen", icon: CookingPot, width: 3.5, depth: 3, height: 3, color: "rgba(249,115,22,0.3)", wallColor: "#8a6a4a" },
  { type: "bathroom", label: "Bathroom", icon: Bath, width: 2.5, depth: 2, height: 3, color: "rgba(6,182,212,0.3)", wallColor: "#4a7a8a" },
  { type: "living", label: "Living Room", icon: Sofa, width: 5, depth: 4, height: 3, color: "rgba(139,92,246,0.3)", wallColor: "#5a5a7a" },
  { type: "dining", label: "Dining Room", icon: Armchair, width: 3.5, depth: 3, height: 3, color: "rgba(236,72,153,0.3)", wallColor: "#7a5a6a" },
  { type: "garage", label: "Garage", icon: Car, width: 6, depth: 3.5, height: 3.5, color: "rgba(107,114,128,0.3)", wallColor: "#5a5a5a" },
  { type: "balcony", label: "Balcony", icon: Fence, width: 3, depth: 1.5, height: 2.5, color: "rgba(34,197,94,0.3)", wallColor: "#4a6a4a" },
  { type: "hall", label: "Hallway", icon: Home, width: 2, depth: 5, height: 3, color: "rgba(234,179,8,0.3)", wallColor: "#6a6a5a" },
];

let roomIdCounter = 0;
function newRoomId() { return `room_${Date.now()}_${++roomIdCounter}`; }

// ─── 3D Math Helpers ──────────────────────────────────────────────
function project3D(
  x: number, y: number, z: number,
  camAngleX: number, camAngleY: number,
  camDist: number, cx: number, cy: number, scale: number
): { x: number; y: number; depth: number } {
  // Rotate around Y axis
  const cosY = Math.cos(camAngleY);
  const sinY = Math.sin(camAngleY);
  let rx = x * cosY - z * sinY;
  let rz = x * sinY + z * cosY;
  let ry = y;

  // Rotate around X axis
  const cosX = Math.cos(camAngleX);
  const sinX = Math.sin(camAngleX);
  const ry2 = ry * cosX - rz * sinX;
  const rz2 = ry * sinX + rz * cosX;

  // Perspective projection
  const perspective = camDist / (camDist + rz2);
  return {
    x: cx + rx * perspective * scale,
    y: cy - ry2 * perspective * scale,
    depth: rz2,
  };
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  points: { x: number; y: number }[],
  fillColor: string,
  strokeColor: string,
  lineWidth: number = 1
) {
  if (points.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

// ─── Component ────────────────────────────────────────────────────
export default function Visualize3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<number>(0);

  // Camera
  const [camAngleY, setCamAngleY] = useState(0.6);
  const [camAngleX, setCamAngleX] = useState(0.4);
  const [camDist, setCamDist] = useState(12);
  const [autoRotate, setAutoRotate] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("orbit");

  // Scene
  const [style, setStyle] = useState<string>("modern");
  const [isDay, setIsDay] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [rooms, setRooms] = useState<Room3D[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);

  // Mouse
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });

  // Right panel
  const [rightTab, setRightTab] = useState<"rooms" | "style" | "camera">("rooms");

  const currentStyle = STYLES[style] || STYLES.modern;

  // ─── Summary ────────────────────────────────────────────────────
  const summary = useMemo(() => {
    const totalArea = rooms.reduce((sum, r) => sum + r.width * r.depth, 0);
    const floorSet = new Set(rooms.map((r) => r.floor));
    return { roomCount: rooms.length, totalArea: totalArea.toFixed(1), floors: floorSet.size || 1 };
  }, [rooms]);

  // ─── Resize Canvas ─────────────────────────────────────────────
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = container.clientWidth * dpr;
      canvas.height = container.clientHeight * dpr;
      canvas.style.width = `${container.clientWidth}px`;
      canvas.style.height = `${container.clientHeight}px`;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // ─── Auto Rotate ────────────────────────────────────────────────
  useEffect(() => {
    if (!autoRotate || viewMode !== "orbit") {
      cancelAnimationFrame(animFrameRef.current);
      return;
    }
    let running = true;
    const animate = () => {
      if (!running) return;
      setCamAngleY((prev) => prev + 0.005);
      animFrameRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => { running = false; cancelAnimationFrame(animFrameRef.current); };
  }, [autoRotate, viewMode]);

  // ─── Set view presets ───────────────────────────────────────────
  useEffect(() => {
    switch (viewMode) {
      case "top":
        setCamAngleX(Math.PI / 2 - 0.01);
        setCamAngleY(0);
        setAutoRotate(false);
        break;
      case "front":
        setCamAngleX(0.2);
        setCamAngleY(0);
        setAutoRotate(false);
        break;
      case "walkthrough":
        setCamAngleX(0.15);
        setCamDist(6);
        setAutoRotate(false);
        break;
      case "orbit":
        setCamAngleX(0.4);
        setCamDist(12);
        break;
    }
  }, [viewMode]);

  // ─── Draw Scene ─────────────────────────────────────────────────
  const drawScene = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) / 8;

    ctx.clearRect(0, 0, w, h);

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (isDay) {
      skyGrad.addColorStop(0, "#0f1729");
      skyGrad.addColorStop(0.5, "#1a2d4a");
      skyGrad.addColorStop(1, "#1a3a2a");
    } else {
      skyGrad.addColorStop(0, "#050510");
      skyGrad.addColorStop(0.5, "#0a0a1a");
      skyGrad.addColorStop(1, "#0a1a10");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars at night
    if (!isDay) {
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 80; i++) {
        const sx = (Math.sin(i * 127.1) * 0.5 + 0.5) * w;
        const sy = (Math.cos(i * 311.7) * 0.5 + 0.5) * h * 0.5;
        ctx.globalAlpha = 0.2 + Math.sin(Date.now() * 0.002 + i) * 0.2;
        ctx.fillRect(sx, sy, 1.5 * dpr, 1.5 * dpr);
      }
      ctx.globalAlpha = 1;
    }

    // Ground grid
    if (showGrid) {
      const gridRange = 15;
      ctx.lineWidth = 0.5 * dpr;
      for (let gx = -gridRange; gx <= gridRange; gx++) {
        const p1 = project3D(gx, 0, -gridRange, camAngleX, camAngleY, camDist, cx, cy, scale);
        const p2 = project3D(gx, 0, gridRange, camAngleX, camAngleY, camDist, cx, cy, scale);
        ctx.strokeStyle = gx === 0 ? "rgba(0,200,150,0.2)" : "rgba(0,200,150,0.05)";
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
      for (let gz = -gridRange; gz <= gridRange; gz++) {
        const p1 = project3D(-gridRange, 0, gz, camAngleX, camAngleY, camDist, cx, cy, scale);
        const p2 = project3D(gridRange, 0, gz, camAngleX, camAngleY, camDist, cx, cy, scale);
        ctx.strokeStyle = gz === 0 ? "rgba(0,200,150,0.2)" : "rgba(0,200,150,0.05)";
        ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      }
    }

    // Sort rooms by depth for painter's algorithm
    const sortedRooms = [...rooms].sort((a, b) => {
      const ca = project3D(a.x + a.width / 2, 0, a.z + a.depth / 2, camAngleX, camAngleY, camDist, cx, cy, scale);
      const cb = project3D(b.x + b.width / 2, 0, b.z + b.depth / 2, camAngleX, camAngleY, camDist, cx, cy, scale);
      return cb.depth - ca.depth;
    });

    // Draw each room as a 3D box
    for (const room of sortedRooms) {
      const baseY = room.floor * room.height;
      const isSelected = room.id === selectedRoom;

      // 8 corners of the box
      const corners = [
        { x: room.x, y: baseY, z: room.z },                                    // 0: front-bottom-left
        { x: room.x + room.width, y: baseY, z: room.z },                       // 1: front-bottom-right
        { x: room.x + room.width, y: baseY, z: room.z + room.depth },          // 2: back-bottom-right
        { x: room.x, y: baseY, z: room.z + room.depth },                       // 3: back-bottom-left
        { x: room.x, y: baseY + room.height, z: room.z },                      // 4: front-top-left
        { x: room.x + room.width, y: baseY + room.height, z: room.z },         // 5: front-top-right
        { x: room.x + room.width, y: baseY + room.height, z: room.z + room.depth }, // 6: back-top-right
        { x: room.x, y: baseY + room.height, z: room.z + room.depth },         // 7: back-top-left
      ];

      const projected = corners.map((c) => project3D(c.x, c.y, c.z, camAngleX, camAngleY, camDist, cx, cy, scale));

      const borderColor = isSelected ? currentStyle.accentColor : "rgba(255,255,255,0.15)";
      const borderWidth = isSelected ? 2 * dpr : 0.8 * dpr;

      // Floor (bottom face)
      drawFace(ctx, [projected[0], projected[1], projected[2], projected[3]], room.color, borderColor, borderWidth);

      // Back wall
      drawFace(ctx, [projected[3], projected[2], projected[6], projected[7]], adjustBrightness(room.wallColor, -20), borderColor, borderWidth);

      // Left wall
      drawFace(ctx, [projected[0], projected[3], projected[7], projected[4]], adjustBrightness(room.wallColor, -10), borderColor, borderWidth);

      // Right wall
      drawFace(ctx, [projected[1], projected[2], projected[6], projected[5]], adjustBrightness(room.wallColor, 10), borderColor, borderWidth);

      // Front wall
      drawFace(ctx, [projected[0], projected[1], projected[5], projected[4]], room.wallColor, borderColor, borderWidth);

      // Draw windows on front wall
      const winY1 = baseY + room.height * 0.3;
      const winY2 = baseY + room.height * 0.7;
      const winCount = Math.max(1, Math.floor(room.width / 1.5));
      for (let wi = 0; wi < winCount; wi++) {
        const wx1 = room.x + (room.width / (winCount + 1)) * (wi + 1) - 0.3;
        const wx2 = wx1 + 0.6;
        const wPts = [
          project3D(wx1, winY1, room.z, camAngleX, camAngleY, camDist, cx, cy, scale),
          project3D(wx2, winY1, room.z, camAngleX, camAngleY, camDist, cx, cy, scale),
          project3D(wx2, winY2, room.z, camAngleX, camAngleY, camDist, cx, cy, scale),
          project3D(wx1, winY2, room.z, camAngleX, camAngleY, camDist, cx, cy, scale),
        ];
        ctx.save();
        ctx.shadowColor = currentStyle.windowColor;
        ctx.shadowBlur = isDay ? 3 * dpr : 10 * dpr;
        ctx.globalAlpha = isDay ? 0.4 : 0.8;
        drawFace(ctx, wPts, currentStyle.windowColor, "rgba(255,255,255,0.3)", 0.5 * dpr);
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      }

      // Ceiling (top face)
      drawFace(ctx, [projected[4], projected[5], projected[6], projected[7]], adjustBrightness(room.wallColor, 20), borderColor, borderWidth);

      // Label
      if (showLabels) {
        const labelPos = project3D(
          room.x + room.width / 2,
          baseY + room.height + 0.3,
          room.z + room.depth / 2,
          camAngleX, camAngleY, camDist, cx, cy, scale
        );
        ctx.fillStyle = isSelected ? currentStyle.accentColor : "rgba(255,255,255,0.7)";
        ctx.font = `${isSelected ? "bold " : ""}${11 * dpr}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(room.label, labelPos.x, labelPos.y);
        // Dimensions
        ctx.font = `${9 * dpr}px Inter, system-ui, sans-serif`;
        ctx.fillStyle = "rgba(6,182,212,0.6)";
        ctx.fillText(`${room.width}m × ${room.depth}m`, labelPos.x, labelPos.y + 14 * dpr);
      }

      // Selection glow
      if (isSelected) {
        ctx.save();
        ctx.shadowColor = currentStyle.accentColor;
        ctx.shadowBlur = 15 * dpr;
        ctx.strokeStyle = currentStyle.accentColor;
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.moveTo(projected[0].x, projected[0].y);
        ctx.lineTo(projected[1].x, projected[1].y);
        ctx.lineTo(projected[5].x, projected[5].y);
        ctx.lineTo(projected[4].x, projected[4].y);
        ctx.closePath();
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    }

    // Compass
    const compassX = w - 60 * dpr;
    const compassY = 50 * dpr;
    const compassR = 25 * dpr;
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1 * dpr;
    ctx.beginPath(); ctx.arc(compassX, compassY, compassR, 0, Math.PI * 2); ctx.stroke();
    const northAngle = -camAngleY;
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(compassX + Math.sin(northAngle) * compassR * 0.8, compassY - Math.cos(northAngle) * compassR * 0.8);
    ctx.lineTo(compassX + Math.sin(northAngle + 2.8) * compassR * 0.3, compassY - Math.cos(northAngle + 2.8) * compassR * 0.3);
    ctx.lineTo(compassX + Math.sin(northAngle - 2.8) * compassR * 0.3, compassY - Math.cos(northAngle - 2.8) * compassR * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `bold ${9 * dpr}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("N", compassX + Math.sin(northAngle) * (compassR + 10 * dpr), compassY - Math.cos(northAngle) * (compassR + 10 * dpr) + 3 * dpr);

    // Info overlay
    ctx.fillStyle = "rgba(0,200,150,0.6)";
    ctx.font = `${10 * dpr}px monospace`;
    ctx.textAlign = "left";
    ctx.fillText(`${style.toUpperCase()} | Rooms: ${rooms.length} | Area: ${summary.totalArea}m²`, 12 * dpr, h - 12 * dpr);
  }, [rooms, camAngleX, camAngleY, camDist, isDay, showGrid, showLabels, style, currentStyle, selectedRoom, summary]);

  useEffect(() => {
    requestAnimationFrame(drawScene);
  }, [drawScene]);

  // ─── Mouse Handlers ─────────────────────────────────────────────
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
    setAutoRotate(false);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouse.x;
    const dy = e.clientY - lastMouse.y;
    setCamAngleY((prev) => prev + dx * 0.005);
    setCamAngleX((prev) => Math.max(0.05, Math.min(Math.PI / 2 - 0.01, prev + dy * 0.005)));
    setLastMouse({ x: e.clientX, y: e.clientY });
  }, [isDragging, lastMouse]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setCamDist((prev) => Math.max(3, Math.min(30, prev + e.deltaY * 0.01)));
  }, []);

  // ─── Room Management ────────────────────────────────────────────
  const addRoom = useCallback((preset: typeof ROOM_PRESETS[0]) => {
    const newRoom: Room3D = {
      id: newRoomId(),
      type: preset.type,
      label: preset.label,
      x: rooms.length * 0.5 - 3,
      z: rooms.length * 0.5 - 2,
      width: preset.width,
      depth: preset.depth,
      height: preset.height,
      floor: 0,
      color: preset.color,
      wallColor: preset.wallColor,
    };
    setRooms((prev) => [...prev, newRoom]);
    setSelectedRoom(newRoom.id);
    toast.success(`${preset.label} added`);
  }, [rooms]);

  const removeRoom = useCallback((id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
    if (selectedRoom === id) setSelectedRoom(null);
    toast.success("Room removed");
  }, [selectedRoom]);

  const updateRoom = useCallback((id: string, updates: Partial<Room3D>) => {
    setRooms((prev) => prev.map((r) => r.id === id ? { ...r, ...updates } : r));
  }, []);

  const resetScene = useCallback(() => {
    setRooms([]);
    setSelectedRoom(null);
    setCamAngleY(0.6);
    setCamAngleX(0.4);
    setCamDist(12);
    setAutoRotate(true);
    toast.success("Scene reset");
  }, []);

  // ─── Export ─────────────────────────────────────────────────────
  const exportPNG = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `buildai-3d-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("3D view exported as PNG");
  }, []);

  // ─── Auto-layout ───────────────────────────────────────────────
  const autoLayout = useCallback(() => {
    if (rooms.length === 0) return;
    let x = -rooms.reduce((sum, r) => sum + r.width, 0) / 2;
    setRooms((prev) => prev.map((r) => {
      const newR = { ...r, x, z: -r.depth / 2 };
      x += r.width + 0.2;
      return newR;
    }));
    toast.success("Auto-layout applied");
  }, [rooms]);

  const selectedRoomData = useMemo(() => rooms.find((r) => r.id === selectedRoom), [rooms, selectedRoom]);

  // ─── Render ─────────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100vh-4rem)] -m-6">
      {/* Main 3D Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-card/80 backdrop-blur border-b border-border/50 shrink-0">
          <Badge variant="outline" className="text-[10px]">3D View</Badge>
          <Separator orientation="vertical" className="h-5" />
          {/* View modes */}
          {(["orbit", "top", "front", "walkthrough"] as ViewMode[]).map((vm) => (
            <Tooltip key={vm}>
              <TooltipTrigger asChild>
                <Button
                  variant={viewMode === vm ? "default" : "ghost"}
                  size="sm"
                  className={`h-7 text-[10px] ${viewMode === vm ? "bg-primary/80" : ""}`}
                  onClick={() => setViewMode(vm)}
                >
                  {vm === "orbit" ? <RotateCcw className="h-3 w-3 mr-1" /> :
                   vm === "top" ? <Layers className="h-3 w-3 mr-1" /> :
                   vm === "front" ? <Maximize className="h-3 w-3 mr-1" /> :
                   <Eye className="h-3 w-3 mr-1" />}
                  {vm.charAt(0).toUpperCase() + vm.slice(1)}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{vm} view</TooltipContent>
            </Tooltip>
          ))}
          <Separator orientation="vertical" className="h-5" />
          <Tooltip><TooltipTrigger asChild><Button variant={showGrid ? "default" : "ghost"} size="icon" className={`h-7 w-7 ${showGrid ? "bg-primary/80" : ""}`} onClick={() => setShowGrid(!showGrid)}><Grid3X3 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Grid</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant={showLabels ? "default" : "ghost"} size="icon" className={`h-7 w-7 ${showLabels ? "bg-primary/80" : ""}`} onClick={() => setShowLabels(!showLabels)}><Type className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Labels</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setIsDay(!isDay)}>{isDay ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}</Button></TooltipTrigger><TooltipContent>{isDay ? "Night" : "Day"}</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant={autoRotate ? "default" : "ghost"} size="icon" className={`h-7 w-7 ${autoRotate ? "bg-primary/80" : ""}`} onClick={() => setAutoRotate(!autoRotate)}><RotateCcw className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Auto Rotate</TooltipContent></Tooltip>
          <div className="flex-1" />
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCamDist((d) => Math.max(3, d - 2))}><ZoomIn className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Zoom In</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCamDist((d) => Math.min(30, d + 2))}><ZoomOut className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Zoom Out</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={autoLayout}><Move className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Auto Layout</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={resetScene}><Trash2 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Reset</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={exportPNG}><Camera className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Screenshot</TooltipContent></Tooltip>
        </div>

        {/* Canvas */}
        <div ref={containerRef} className="flex-1 relative overflow-hidden bg-[#0a0a0f]" style={{ cursor: isDragging ? "grabbing" : "grab" }}>
          <canvas
            ref={canvasRef}
            className="absolute inset-0"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            onContextMenu={(e) => e.preventDefault()}
          />
          {/* Status bar */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-1 bg-card/60 backdrop-blur border-t border-border/30 text-[10px] text-muted-foreground">
            <span>Rooms: {rooms.length} | Area: {summary.totalArea}m² | Floors: {summary.floors}</span>
            <span>Drag to rotate | Scroll to zoom | {viewMode} view</span>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-64 bg-card/80 border-l border-border/50 flex flex-col shrink-0">
        <Tabs value={rightTab} onValueChange={(v) => setRightTab(v as typeof rightTab)} className="flex flex-col h-full">
          <TabsList className="w-full rounded-none border-b border-border/50 bg-transparent h-9">
            <TabsTrigger value="rooms" className="text-[10px] flex-1 h-7">Rooms</TabsTrigger>
            <TabsTrigger value="style" className="text-[10px] flex-1 h-7">Style</TabsTrigger>
            <TabsTrigger value="camera" className="text-[10px] flex-1 h-7">Camera</TabsTrigger>
          </TabsList>

          {/* Rooms Tab */}
          <TabsContent value="rooms" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Add rooms to scene</p>
                {ROOM_PRESETS.map((preset) => (
                  <Button key={preset.type} variant="outline" size="sm" className="w-full justify-start gap-2 h-8" onClick={() => addRoom(preset)}>
                    <preset.icon className="h-3.5 w-3.5" />
                    <span className="flex-1 text-left text-xs">{preset.label}</span>
                    <span className="text-[9px] text-muted-foreground">{preset.width}×{preset.depth}m</span>
                    <Plus className="h-3 w-3" />
                  </Button>
                ))}

                {rooms.length > 0 && (
                  <>
                    <Separator className="my-2" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Placed rooms</p>
                    {rooms.map((room) => (
                      <div
                        key={room.id}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${selectedRoom === room.id ? "bg-primary/10 border border-primary/30" : "hover:bg-muted/30"}`}
                        onClick={() => setSelectedRoom(room.id === selectedRoom ? null : room.id)}
                      >
                        <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: room.color.replace("0.3", "0.8") }} />
                        <span className="flex-1 text-xs">{room.label}</span>
                        <span className="text-[9px] text-muted-foreground">F{room.floor}</span>
                        <Button variant="ghost" size="icon" className="h-5 w-5" onClick={(e) => { e.stopPropagation(); removeRoom(room.id); }}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </>
                )}

                {/* Selected room controls */}
                {selectedRoomData && (
                  <>
                    <Separator className="my-2" />
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Edit: {selectedRoomData.label}</p>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[10px] text-muted-foreground">Position X: {selectedRoomData.x.toFixed(1)}m</label>
                        <Slider value={[selectedRoomData.x]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { x: v })} min={-10} max={10} step={0.5} />
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground">Position Z: {selectedRoomData.z.toFixed(1)}m</label>
                        <Slider value={[selectedRoomData.z]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { z: v })} min={-10} max={10} step={0.5} />
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground">Width: {selectedRoomData.width.toFixed(1)}m</label>
                        <Slider value={[selectedRoomData.width]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { width: v })} min={1} max={10} step={0.5} />
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground">Depth: {selectedRoomData.depth.toFixed(1)}m</label>
                        <Slider value={[selectedRoomData.depth]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { depth: v })} min={1} max={10} step={0.5} />
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground">Height: {selectedRoomData.height.toFixed(1)}m</label>
                        <Slider value={[selectedRoomData.height]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { height: v })} min={2} max={5} step={0.5} />
                      </div>
                      <div>
                        <label className="text-[10px] text-muted-foreground">Floor: {selectedRoomData.floor}</label>
                        <Slider value={[selectedRoomData.floor]} onValueChange={([v]) => updateRoom(selectedRoomData.id, { floor: v })} min={0} max={4} step={1} />
                      </div>
                    </div>
                  </>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Style Tab */}
          <TabsContent value="style" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">House Style</p>
                {Object.entries(STYLES).map(([key, s]) => (
                  <Button
                    key={key}
                    variant={style === key ? "default" : "outline"}
                    size="sm"
                    className={`w-full justify-start gap-2 h-9 ${style === key ? "bg-primary" : ""}`}
                    onClick={() => setStyle(key)}
                  >
                    <div className="flex gap-1">
                      <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: s.wallColor }} />
                      <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: s.roofColor }} />
                      <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: s.windowColor }} />
                    </div>
                    <span className="flex-1 text-left text-xs">{s.name}</span>
                  </Button>
                ))}
                <Separator />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => setIsDay(true)}>
                    <Sun className="h-3 w-3 mr-1" /> Day
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => setIsDay(false)}>
                    <Moon className="h-3 w-3 mr-1" /> Night
                  </Button>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Camera Tab */}
          <TabsContent value="camera" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Camera Controls</p>
                <div>
                  <label className="text-[10px] text-muted-foreground">Horizontal: {(camAngleY * 180 / Math.PI).toFixed(0)}°</label>
                  <Slider value={[camAngleY]} onValueChange={([v]) => { setCamAngleY(v); setAutoRotate(false); }} min={0} max={Math.PI * 2} step={0.05} />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground">Vertical: {(camAngleX * 180 / Math.PI).toFixed(0)}°</label>
                  <Slider value={[camAngleX]} onValueChange={([v]) => setCamAngleX(v)} min={0.05} max={Math.PI / 2 - 0.01} step={0.05} />
                </div>
                <div>
                  <label className="text-[10px] text-muted-foreground">Distance: {camDist.toFixed(1)}</label>
                  <Slider value={[camDist]} onValueChange={([v]) => setCamDist(v)} min={3} max={30} step={0.5} />
                </div>
                <Separator />
                <Button variant="outline" size="sm" className="w-full text-xs" onClick={() => { setCamAngleY(0.6); setCamAngleX(0.4); setCamDist(12); setAutoRotate(true); }}>
                  <RotateCcw className="h-3 w-3 mr-1" /> Reset Camera
                </Button>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────
function adjustBrightness(hex: string, amount: number): string {
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function Type({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  );
}
