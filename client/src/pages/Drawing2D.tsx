import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Pencil, Minus, Square, Circle, Type, Eraser, Move,
  Undo2, Redo2, Trash2, Download, ZoomIn, ZoomOut,
  Grid3X3, MousePointer, Triangle, ArrowRight, Pipette,
  Save, FolderOpen, Ruler, PenTool, Diamond, Layers,
  Eye, EyeOff, Lock, Unlock, Plus, Copy, Home,
  DoorOpen, Bath, CookingPot, Sofa, BedDouble, Car,
  Armchair, Lamp, Monitor, TreePine, Fence,
} from "lucide-react";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────
type Tool =
  | "select" | "pen" | "line" | "rect" | "circle" | "triangle"
  | "diamond" | "arrow" | "text" | "eraser" | "move" | "ruler"
  | "eyedropper" | "wall" | "room" | "door" | "window_el";

type DrawElement = {
  id: string;
  tool: Tool;
  points: { x: number; y: number }[];
  color: string;
  lineWidth: number;
  fillColor?: string;
  text?: string;
  fontSize?: number;
  width?: number;
  height?: number;
  radius?: number;
  selected?: boolean;
  layerId: string;
  locked?: boolean;
  label?: string;
  roomType?: string;
  dimensions?: { w: number; h: number };
};

type Layer = {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  color: string;
};

type RoomTemplate = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  width: number;
  height: number;
  color: string;
  cost: number;
};

type FurnitureItem = {
  type: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  width: number;
  height: number;
  color: string;
  category: string;
};

// ─── Constants ────────────────────────────────────────────────────
const COLORS = [
  "#ffffff", "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280",
  "#000000", "#991b1b", "#9a3412", "#854d0e", "#166534",
  "#155e75", "#1e40af", "#5b21b6", "#9d174d", "#374151",
];

const GRID_SIZE = 20;
const SCALE_FACTOR = 10; // 1 grid unit = 10cm

const ROOM_TEMPLATES: RoomTemplate[] = [
  { type: "bedroom", label: "Bedroom", icon: BedDouble, width: 300, height: 280, color: "rgba(59,130,246,0.25)", cost: 250000 },
  { type: "kitchen", label: "Kitchen", icon: CookingPot, width: 240, height: 220, color: "rgba(249,115,22,0.25)", cost: 200000 },
  { type: "bathroom", label: "Bathroom", icon: Bath, width: 180, height: 160, color: "rgba(6,182,212,0.25)", cost: 150000 },
  { type: "living", label: "Living Hall", icon: Sofa, width: 400, height: 320, color: "rgba(139,92,246,0.25)", cost: 300000 },
  { type: "balcony", label: "Balcony", icon: Fence, width: 260, height: 120, color: "rgba(34,197,94,0.25)", cost: 80000 },
  { type: "dining", label: "Dining Room", icon: Armchair, width: 280, height: 240, color: "rgba(236,72,153,0.25)", cost: 180000 },
  { type: "garage", label: "Garage", icon: Car, width: 320, height: 280, color: "rgba(107,114,128,0.25)", cost: 200000 },
  { type: "porch", label: "Porch", icon: Home, width: 200, height: 140, color: "rgba(234,179,8,0.25)", cost: 100000 },
];

const FURNITURE_ITEMS: FurnitureItem[] = [
  { type: "bed_single", label: "Single Bed", icon: BedDouble, width: 80, height: 40, color: "rgba(59,130,246,0.6)", category: "bedroom" },
  { type: "bed_double", label: "Double Bed", icon: BedDouble, width: 80, height: 60, color: "rgba(59,130,246,0.6)", category: "bedroom" },
  { type: "wardrobe", label: "Wardrobe", icon: Square, width: 60, height: 20, color: "rgba(139,92,246,0.6)", category: "bedroom" },
  { type: "sofa_3", label: "3-Seat Sofa", icon: Sofa, width: 80, height: 30, color: "rgba(234,179,8,0.6)", category: "living" },
  { type: "sofa_l", label: "L-Sofa", icon: Sofa, width: 80, height: 60, color: "rgba(234,179,8,0.6)", category: "living" },
  { type: "tv_unit", label: "TV Unit", icon: Monitor, width: 60, height: 15, color: "rgba(107,114,128,0.6)", category: "living" },
  { type: "coffee_table", label: "Coffee Table", icon: Square, width: 40, height: 25, color: "rgba(180,120,60,0.6)", category: "living" },
  { type: "dining_table", label: "Dining Table", icon: Square, width: 60, height: 40, color: "rgba(180,120,60,0.6)", category: "dining" },
  { type: "chair", label: "Chair", icon: Armchair, width: 18, height: 18, color: "rgba(180,120,60,0.6)", category: "dining" },
  { type: "kitchen_counter", label: "Counter", icon: Square, width: 80, height: 24, color: "rgba(107,114,128,0.6)", category: "kitchen" },
  { type: "stove", label: "Stove", icon: CookingPot, width: 24, height: 24, color: "rgba(239,68,68,0.6)", category: "kitchen" },
  { type: "fridge", label: "Fridge", icon: Square, width: 24, height: 28, color: "rgba(200,200,200,0.6)", category: "kitchen" },
  { type: "sink", label: "Sink", icon: Bath, width: 20, height: 18, color: "rgba(6,182,212,0.6)", category: "kitchen" },
  { type: "toilet", label: "Toilet", icon: Bath, width: 20, height: 26, color: "rgba(200,200,200,0.6)", category: "bathroom" },
  { type: "shower", label: "Shower", icon: Bath, width: 36, height: 36, color: "rgba(6,182,212,0.4)", category: "bathroom" },
  { type: "basin", label: "Basin", icon: Bath, width: 20, height: 16, color: "rgba(200,200,200,0.6)", category: "bathroom" },
  { type: "desk", label: "Desk", icon: Square, width: 50, height: 24, color: "rgba(180,120,60,0.6)", category: "office" },
  { type: "lamp", label: "Floor Lamp", icon: Lamp, width: 12, height: 12, color: "rgba(234,179,8,0.6)", category: "decor" },
  { type: "plant", label: "Plant", icon: TreePine, width: 14, height: 14, color: "rgba(34,197,94,0.6)", category: "decor" },
  { type: "car", label: "Car", icon: Car, width: 70, height: 30, color: "rgba(107,114,128,0.5)", category: "garage" },
];

const DEFAULT_LAYERS: Layer[] = [
  { id: "walls", name: "Walls", visible: true, locked: false, color: "#ffffff" },
  { id: "rooms", name: "Rooms", visible: true, locked: false, color: "#3b82f6" },
  { id: "furniture", name: "Furniture", visible: true, locked: false, color: "#22c55e" },
  { id: "dimensions", name: "Dimensions", visible: true, locked: false, color: "#06b6d4" },
  { id: "annotations", name: "Annotations", visible: true, locked: false, color: "#eab308" },
];

const toolGroups = [
  {
    label: "Select",
    tools: [
      { tool: "select" as Tool, icon: MousePointer, label: "Select (V)", shortcut: "v" },
      { tool: "move" as Tool, icon: Move, label: "Pan (Space)", shortcut: " " },
    ],
  },
  {
    label: "Draw",
    tools: [
      { tool: "pen" as Tool, icon: PenTool, label: "Pen (P)", shortcut: "p" },
      { tool: "line" as Tool, icon: Minus, label: "Line (L)", shortcut: "l" },
      { tool: "rect" as Tool, icon: Square, label: "Rectangle (R)", shortcut: "r" },
      { tool: "circle" as Tool, icon: Circle, label: "Circle (C)", shortcut: "c" },
      { tool: "triangle" as Tool, icon: Triangle, label: "Triangle (T)", shortcut: "t" },
      { tool: "diamond" as Tool, icon: Diamond, label: "Diamond (D)", shortcut: "d" },
      { tool: "arrow" as Tool, icon: ArrowRight, label: "Arrow (A)", shortcut: "a" },
    ],
  },
  {
    label: "Architecture",
    tools: [
      { tool: "wall" as Tool, icon: Minus, label: "Wall (W)", shortcut: "w" },
      { tool: "room" as Tool, icon: Home, label: "Room (O)", shortcut: "o" },
      { tool: "door" as Tool, icon: DoorOpen, label: "Door (G)", shortcut: "g" },
    ],
  },
  {
    label: "Annotate",
    tools: [
      { tool: "text" as Tool, icon: Type, label: "Text (X)", shortcut: "x" },
      { tool: "ruler" as Tool, icon: Ruler, label: "Ruler (M)", shortcut: "m" },
    ],
  },
  {
    label: "Utility",
    tools: [
      { tool: "eraser" as Tool, icon: Eraser, label: "Eraser (E)", shortcut: "e" },
      { tool: "eyedropper" as Tool, icon: Pipette, label: "Eyedropper (I)", shortcut: "i" },
    ],
  },
];

let idCounter = 0;
function newId() { return `el_${Date.now()}_${++idCounter}`; }

// ─── Component ────────────────────────────────────────────────────
export default function Drawing2D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Tools
  const [activeTool, setActiveTool] = useState<Tool>("select");
  const [strokeColor, setStrokeColor] = useState("#ffffff");
  const [fillColor, setFillColor] = useState("transparent");
  const [lineWidth, setLineWidth] = useState(2);
  const [fontSize] = useState(14);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [showDimensions, setShowDimensions] = useState(true);

  // Elements & Layers
  const [elements, setElements] = useState<DrawElement[]>([]);
  const [layers, setLayers] = useState<Layer[]>(DEFAULT_LAYERS);
  const [activeLayerId, setActiveLayerId] = useState("walls");
  const [undoStack, setUndoStack] = useState<DrawElement[][]>([]);
  const [redoStack, setRedoStack] = useState<DrawElement[][]>([]);

  // Drawing state
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentElement, setCurrentElement] = useState<DrawElement | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [rulerMeasurement, setRulerMeasurement] = useState<string | null>(null);

  // Right panel
  const [rightPanel, setRightPanel] = useState<"layers" | "rooms" | "furniture">("rooms");
  const [furnitureFilter, setFurnitureFilter] = useState("all");

  // ─── Summary stats ─────────────────────────────────────────────
  const summary = useMemo(() => {
    const roomEls = elements.filter((e) => e.tool === "room");
    const totalArea = roomEls.reduce((sum, e) => {
      const w = (e.dimensions?.w ?? 0) / SCALE_FACTOR;
      const h = (e.dimensions?.h ?? 0) / SCALE_FACTOR;
      return sum + w * h;
    }, 0);
    const totalCost = roomEls.reduce((sum, e) => {
      const tmpl = ROOM_TEMPLATES.find((t) => t.type === e.roomType);
      return sum + (tmpl?.cost ?? 0);
    }, 0);
    return { rooms: roomEls.length, totalArea: totalArea.toFixed(1), totalCost };
  }, [elements]);

  // ─── Canvas Coordinate Helpers ──────────────────────────────────
  const toCanvas = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      let x = (clientX - rect.left) / zoom - panOffset.x;
      let y = (clientY - rect.top) / zoom - panOffset.y;
      if (snapToGrid) {
        x = Math.round(x / GRID_SIZE) * GRID_SIZE;
        y = Math.round(y / GRID_SIZE) * GRID_SIZE;
      }
      return { x, y };
    },
    [zoom, panOffset, snapToGrid]
  );

  // ─── Resize Canvas ─────────────────────────────────────────────
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // ─── Undo / Redo ───────────────────────────────────────────────
  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [...prev.slice(-49), elements]);
    setRedoStack([]);
  }, [elements]);

  const undo = useCallback(() => {
    if (undoStack.length === 0) return;
    setRedoStack((prev) => [...prev, elements]);
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setElements(prev);
  }, [undoStack, elements]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    setUndoStack((prev) => [...prev, elements]);
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setElements(next);
  }, [redoStack, elements]);

  // ─── Draw Everything ────────────────────────────────────────────
  const drawAll = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(panOffset.x, panOffset.y);

    // Grid
    if (showGrid) {
      ctx.strokeStyle = "rgba(255,255,255,0.04)";
      ctx.lineWidth = 0.5;
      const startX = Math.floor(-panOffset.x / GRID_SIZE) * GRID_SIZE;
      const startY = Math.floor(-panOffset.y / GRID_SIZE) * GRID_SIZE;
      const endX = startX + canvas.width / zoom + GRID_SIZE * 2;
      const endY = startY + canvas.height / zoom + GRID_SIZE * 2;
      for (let gx = startX; gx < endX; gx += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(gx, startY);
        ctx.lineTo(gx, endY);
        ctx.stroke();
      }
      for (let gy = startY; gy < endY; gy += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(startX, gy);
        ctx.lineTo(endX, gy);
        ctx.stroke();
      }
      // Major grid every 5
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 0.8;
      for (let gx = startX; gx < endX; gx += GRID_SIZE * 5) {
        ctx.beginPath();
        ctx.moveTo(gx, startY);
        ctx.lineTo(gx, endY);
        ctx.stroke();
      }
      for (let gy = startY; gy < endY; gy += GRID_SIZE * 5) {
        ctx.beginPath();
        ctx.moveTo(startX, gy);
        ctx.lineTo(endX, gy);
        ctx.stroke();
      }
    }

    // Draw elements by layer order
    const visibleLayers = new Set(layers.filter((l) => l.visible).map((l) => l.id));
    const allElements = currentElement ? [...elements, currentElement] : elements;

    for (const layer of layers) {
      if (!visibleLayers.has(layer.id)) continue;
      for (const el of allElements) {
        if (el.layerId !== layer.id) continue;
        drawElement(ctx, el);
      }
    }

    // Ruler measurement overlay
    if (rulerMeasurement && currentElement?.tool === "ruler") {
      const pts = currentElement.points;
      if (pts.length >= 2) {
        const mid = {
          x: (pts[0].x + pts[pts.length - 1].x) / 2,
          y: (pts[0].y + pts[pts.length - 1].y) / 2 - 14,
        };
        ctx.fillStyle = "rgba(6,182,212,0.95)";
        ctx.font = "bold 12px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(rulerMeasurement, mid.x, mid.y);
      }
    }

    ctx.restore();
  }, [elements, currentElement, zoom, panOffset, showGrid, rulerMeasurement, layers]);

  useEffect(() => {
    requestAnimationFrame(drawAll);
  }, [drawAll]);

  // ─── Draw Single Element ────────────────────────────────────────
  function drawElement(ctx: CanvasRenderingContext2D, el: DrawElement) {
    ctx.save();
    ctx.strokeStyle = el.color;
    ctx.lineWidth = el.lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const hasFill = el.fillColor && el.fillColor !== "transparent";

    switch (el.tool) {
      case "pen": {
        if (el.points.length < 2) break;
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        for (let i = 1; i < el.points.length; i++) ctx.lineTo(el.points[i].x, el.points[i].y);
        ctx.stroke();
        break;
      }
      case "line": {
        if (el.points.length < 2) break;
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[el.points.length - 1].x, el.points[el.points.length - 1].y);
        ctx.stroke();
        break;
      }
      case "wall": {
        if (el.points.length < 2) break;
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#e2e8f0";
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[el.points.length - 1].x, el.points[el.points.length - 1].y);
        ctx.stroke();
        // Dimension label
        if (showDimensions) {
          const dx = el.points[el.points.length - 1].x - el.points[0].x;
          const dy = el.points[el.points.length - 1].y - el.points[0].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const meters = (dist * SCALE_FACTOR) / 1000;
          const mid = { x: (el.points[0].x + el.points[el.points.length - 1].x) / 2, y: (el.points[0].y + el.points[el.points.length - 1].y) / 2 - 10 };
          ctx.fillStyle = "#06b6d4";
          ctx.font = "bold 10px Inter, system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`${meters.toFixed(2)}m`, mid.x, mid.y);
        }
        break;
      }
      case "door": {
        if (el.points.length < 2) break;
        const dp0 = el.points[0];
        const dp1 = el.points[el.points.length - 1];
        // Door opening arc
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        const doorW = Math.abs(dp1.x - dp0.x) || 40;
        ctx.beginPath();
        ctx.arc(dp0.x, dp0.y, doorW, 0, -Math.PI / 2, true);
        ctx.stroke();
        ctx.setLineDash([]);
        // Door line
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(dp0.x, dp0.y);
        ctx.lineTo(dp1.x, dp1.y);
        ctx.stroke();
        break;
      }
      case "window_el": {
        if (el.points.length < 2) break;
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[el.points.length - 1].x, el.points[el.points.length - 1].y);
        ctx.stroke();
        // Window panes
        const wmid = { x: (el.points[0].x + el.points[el.points.length - 1].x) / 2, y: (el.points[0].y + el.points[el.points.length - 1].y) / 2 };
        ctx.lineWidth = 1;
        ctx.beginPath();
        const wdx = el.points[el.points.length - 1].y - el.points[0].y;
        const wdy = -(el.points[el.points.length - 1].x - el.points[0].x);
        const wlen = Math.sqrt(wdx * wdx + wdy * wdy) || 1;
        ctx.moveTo(wmid.x + (wdx / wlen) * 4, wmid.y + (wdy / wlen) * 4);
        ctx.lineTo(wmid.x - (wdx / wlen) * 4, wmid.y - (wdy / wlen) * 4);
        ctx.stroke();
        break;
      }
      case "room": {
        if (el.points.length < 2) break;
        const rx = Math.min(el.points[0].x, el.points[el.points.length - 1].x);
        const ry = Math.min(el.points[0].y, el.points[el.points.length - 1].y);
        const rw = Math.abs(el.points[el.points.length - 1].x - el.points[0].x);
        const rh = Math.abs(el.points[el.points.length - 1].y - el.points[0].y);
        // Fill
        ctx.fillStyle = el.fillColor || "rgba(59,130,246,0.15)";
        ctx.fillRect(rx, ry, rw, rh);
        // Border
        ctx.strokeStyle = el.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ry, rw, rh);
        // Label
        ctx.fillStyle = el.color;
        ctx.font = "bold 12px Inter, system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(el.label || "Room", rx + rw / 2, ry + rh / 2 - 6);
        // Dimensions
        if (showDimensions) {
          const wMeters = ((rw * SCALE_FACTOR) / 1000).toFixed(1);
          const hMeters = ((rh * SCALE_FACTOR) / 1000).toFixed(1);
          ctx.font = "10px Inter, system-ui, sans-serif";
          ctx.fillStyle = "rgba(6,182,212,0.8)";
          ctx.fillText(`${wMeters}m × ${hMeters}m`, rx + rw / 2, ry + rh / 2 + 10);
          // Area
          const areaM2 = ((rw * SCALE_FACTOR) / 1000) * ((rh * SCALE_FACTOR) / 1000);
          ctx.fillText(`${areaM2.toFixed(1)} m²`, rx + rw / 2, ry + rh / 2 + 24);
        }
        // Selection highlight
        if (el.selected) {
          ctx.strokeStyle = "#06b6d4";
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(rx - 3, ry - 3, rw + 6, rh + 6);
          ctx.setLineDash([]);
        }
        break;
      }
      case "ruler": {
        if (el.points.length < 2) break;
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = "#06b6d4";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(el.points[0].x, el.points[0].y);
        ctx.lineTo(el.points[el.points.length - 1].x, el.points[el.points.length - 1].y);
        ctx.stroke();
        ctx.setLineDash([]);
        // Endpoints
        ctx.fillStyle = "#06b6d4";
        ctx.beginPath(); ctx.arc(el.points[0].x, el.points[0].y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(el.points[el.points.length - 1].x, el.points[el.points.length - 1].y, 3, 0, Math.PI * 2); ctx.fill();
        break;
      }
      case "arrow": {
        if (el.points.length < 2) break;
        const s = el.points[0];
        const e = el.points[el.points.length - 1];
        const angle = Math.atan2(e.y - s.y, e.x - s.x);
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(e.x, e.y); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x - 14 * Math.cos(angle - Math.PI / 6), e.y - 14 * Math.sin(angle - Math.PI / 6));
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x - 14 * Math.cos(angle + Math.PI / 6), e.y - 14 * Math.sin(angle + Math.PI / 6));
        ctx.stroke();
        break;
      }
      case "rect": {
        if (el.points.length < 2) break;
        const x0 = el.points[0].x, y0 = el.points[0].y;
        const x1 = el.points[el.points.length - 1].x, y1 = el.points[el.points.length - 1].y;
        if (hasFill) { ctx.fillStyle = el.fillColor!; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
        ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
        break;
      }
      case "circle": {
        if (el.points.length < 2) break;
        const ccx = (el.points[0].x + el.points[el.points.length - 1].x) / 2;
        const ccy = (el.points[0].y + el.points[el.points.length - 1].y) / 2;
        const crx = Math.abs(el.points[el.points.length - 1].x - el.points[0].x) / 2;
        const cry = Math.abs(el.points[el.points.length - 1].y - el.points[0].y) / 2;
        ctx.beginPath(); ctx.ellipse(ccx, ccy, crx, cry, 0, 0, Math.PI * 2);
        if (hasFill) { ctx.fillStyle = el.fillColor!; ctx.fill(); }
        ctx.stroke();
        break;
      }
      case "triangle": {
        if (el.points.length < 2) break;
        const tp0 = el.points[0], tp1 = el.points[el.points.length - 1];
        ctx.beginPath();
        ctx.moveTo((tp0.x + tp1.x) / 2, tp0.y);
        ctx.lineTo(tp1.x, tp1.y);
        ctx.lineTo(tp0.x, tp1.y);
        ctx.closePath();
        if (hasFill) { ctx.fillStyle = el.fillColor!; ctx.fill(); }
        ctx.stroke();
        break;
      }
      case "diamond": {
        if (el.points.length < 2) break;
        const dp0d = el.points[0], dp1d = el.points[el.points.length - 1];
        const dcx = (dp0d.x + dp1d.x) / 2, dcy = (dp0d.y + dp1d.y) / 2;
        ctx.beginPath();
        ctx.moveTo(dcx, dp0d.y); ctx.lineTo(dp1d.x, dcy); ctx.lineTo(dcx, dp1d.y); ctx.lineTo(dp0d.x, dcy);
        ctx.closePath();
        if (hasFill) { ctx.fillStyle = el.fillColor!; ctx.fill(); }
        ctx.stroke();
        break;
      }
      case "text": {
        if (!el.text) break;
        ctx.fillStyle = el.color;
        ctx.font = `${el.fontSize ?? 14}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText(el.text, el.points[0].x, el.points[0].y);
        break;
      }
      case "eraser": break;
      default: break;
    }

    ctx.restore();
  }

  // ─── Get layer for tool ─────────────────────────────────────────
  function getLayerForTool(tool: Tool): string {
    if (tool === "wall" || tool === "door" || tool === "window_el") return "walls";
    if (tool === "room") return "rooms";
    if (tool === "ruler") return "dimensions";
    if (tool === "text") return "annotations";
    return activeLayerId;
  }

  // ─── Mouse Handlers ─────────────────────────────────────────────
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const pos = toCanvas(e.clientX, e.clientY);

      if (activeTool === "move" || (e.button === 1)) {
        setIsPanning(true);
        setPanStart({ x: e.clientX / zoom - panOffset.x, y: e.clientY / zoom - panOffset.y });
        return;
      }

      if (activeTool === "eraser") {
        pushUndo();
        setElements((prev) => prev.filter((el) => {
          for (const pt of el.points) {
            const dx = pt.x - pos.x, dy = pt.y - pos.y;
            if (Math.sqrt(dx * dx + dy * dy) < 15) return false;
          }
          return true;
        }));
        return;
      }

      if (activeTool === "eyedropper") {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const pixel = ctx.getImageData(e.clientX - canvas.getBoundingClientRect().left, e.clientY - canvas.getBoundingClientRect().top, 1, 1).data;
        const hex = `#${[pixel[0], pixel[1], pixel[2]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
        setStrokeColor(hex);
        toast.success(`Color picked: ${hex}`);
        return;
      }

      if (activeTool === "select") {
        const clicked = [...elements].reverse().find((el) => {
          if (el.tool === "room" && el.points.length >= 2) {
            const rx = Math.min(el.points[0].x, el.points[1].x);
            const ry = Math.min(el.points[0].y, el.points[1].y);
            const rw = Math.abs(el.points[1].x - el.points[0].x);
            const rh = Math.abs(el.points[1].y - el.points[0].y);
            return pos.x >= rx && pos.x <= rx + rw && pos.y >= ry && pos.y <= ry + rh;
          }
          return el.points.some((pt) => Math.abs(pt.x - pos.x) < 12 && Math.abs(pt.y - pos.y) < 12);
        });
        setElements((prev) => prev.map((el) => ({ ...el, selected: clicked ? el.id === clicked.id : false })));
        return;
      }

      if (activeTool === "text") {
        const text = prompt("Enter text:");
        if (!text) return;
        pushUndo();
        setElements((prev) => [
          ...prev,
          { id: newId(), tool: "text", points: [pos], color: strokeColor, lineWidth, text, fontSize, layerId: getLayerForTool("text") },
        ]);
        return;
      }

      pushUndo();
      setIsDrawing(true);
      const layerId = getLayerForTool(activeTool);
      setCurrentElement({
        id: newId(),
        tool: activeTool,
        points: [pos],
        color: strokeColor,
        lineWidth: activeTool === "wall" ? 6 : lineWidth,
        fillColor,
        layerId,
      });
    },
    [activeTool, toCanvas, zoom, panOffset, pushUndo, strokeColor, fillColor, lineWidth, fontSize, elements, activeLayerId, showDimensions]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (isPanning) {
        setPanOffset({ x: e.clientX / zoom - panStart.x, y: e.clientY / zoom - panStart.y });
        return;
      }
      if (!isDrawing || !currentElement) return;
      const pos = toCanvas(e.clientX, e.clientY);

      if (currentElement.tool === "pen") {
        setCurrentElement((prev) => prev ? { ...prev, points: [...prev.points, pos] } : null);
      } else {
        setCurrentElement((prev) => prev ? { ...prev, points: [prev.points[0], pos] } : null);
      }

      // Ruler measurement
      if (currentElement.tool === "ruler" && currentElement.points.length >= 1) {
        const dx = pos.x - currentElement.points[0].x;
        const dy = pos.y - currentElement.points[0].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const meters = (dist * SCALE_FACTOR) / 1000;
        setRulerMeasurement(meters >= 1 ? `${meters.toFixed(2)} m` : `${(meters * 100).toFixed(1)} cm`);
      }
    },
    [isPanning, isDrawing, currentElement, toCanvas, panStart, zoom]
  );

  const handleMouseUp = useCallback(() => {
    if (isPanning) { setIsPanning(false); return; }
    if (isDrawing && currentElement) {
      if (currentElement.tool !== "ruler") {
        // Add dimensions for rooms
        if (currentElement.tool === "room" && currentElement.points.length >= 2) {
          const rw = Math.abs(currentElement.points[1].x - currentElement.points[0].x);
          const rh = Math.abs(currentElement.points[1].y - currentElement.points[0].y);
          setElements((prev) => [...prev, { ...currentElement, dimensions: { w: rw, h: rh } }]);
        } else {
          setElements((prev) => [...prev, currentElement]);
        }
      }
      setCurrentElement(null);
      setIsDrawing(false);
      setRulerMeasurement(null);
    }
  }, [isPanning, isDrawing, currentElement]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.max(0.2, Math.min(5, prev + delta)));
  }, []);

  // ─── Keyboard Shortcuts ─────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === "y") { e.preventDefault(); redo(); return; }
      if (e.key === "Delete" || e.key === "Backspace") {
        const selected = elements.filter((el) => el.selected);
        if (selected.length > 0) { pushUndo(); setElements((prev) => prev.filter((el) => !el.selected)); }
        return;
      }
      for (const group of toolGroups) {
        const found = group.tools.find((t) => t.shortcut === e.key.toLowerCase());
        if (found) { setActiveTool(found.tool); return; }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [undo, redo, elements, pushUndo]);

  // ─── Add Room Template ──────────────────────────────────────────
  const addRoomTemplate = useCallback((template: RoomTemplate) => {
    pushUndo();
    const cx = (canvasRef.current?.width ?? 800) / 2 / zoom - panOffset.x;
    const cy = (canvasRef.current?.height ?? 600) / 2 / zoom - panOffset.y;
    const x = Math.round(cx / GRID_SIZE) * GRID_SIZE - template.width / 2;
    const y = Math.round(cy / GRID_SIZE) * GRID_SIZE - template.height / 2;
    setElements((prev) => [
      ...prev,
      {
        id: newId(),
        tool: "room",
        points: [{ x, y }, { x: x + template.width, y: y + template.height }],
        color: template.color.replace("0.25", "0.8"),
        lineWidth: 2,
        fillColor: template.color,
        layerId: "rooms",
        label: template.label,
        roomType: template.type,
        dimensions: { w: template.width, h: template.height },
      },
    ]);
    toast.success(`${template.label} added to canvas`);
  }, [pushUndo, zoom, panOffset]);

  // ─── Add Furniture ──────────────────────────────────────────────
  const addFurniture = useCallback((item: FurnitureItem) => {
    pushUndo();
    const cx = (canvasRef.current?.width ?? 800) / 2 / zoom - panOffset.x;
    const cy = (canvasRef.current?.height ?? 600) / 2 / zoom - panOffset.y;
    const x = Math.round(cx / GRID_SIZE) * GRID_SIZE;
    const y = Math.round(cy / GRID_SIZE) * GRID_SIZE;
    setElements((prev) => [
      ...prev,
      {
        id: newId(),
        tool: "rect",
        points: [{ x, y }, { x: x + item.width, y: y + item.height }],
        color: item.color.replace(/[\d.]+\)$/, "1)"),
        lineWidth: 1.5,
        fillColor: item.color,
        layerId: "furniture",
        label: item.label,
      },
    ]);
    toast.success(`${item.label} added`);
  }, [pushUndo, zoom, panOffset]);

  // ─── Export ─────────────────────────────────────────────────────
  const exportPNG = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width * 2;
    exportCanvas.height = canvas.height * 2;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#0a0a0f";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    ctx.scale(zoom * 2, zoom * 2);
    ctx.translate(panOffset.x, panOffset.y);
    for (const el of elements) drawElement(ctx, { ...el, selected: false });
    const link = document.createElement("a");
    link.download = `buildai-floorplan-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
    toast.success("Floor plan exported as PNG");
  }, [elements, zoom, panOffset]);

  const exportSVG = useCallback(() => {
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" style="background:#0a0a0f">`;
    for (const el of elements) {
      if (el.tool === "room" && el.points.length >= 2) {
        const rx = Math.min(el.points[0].x, el.points[1].x);
        const ry = Math.min(el.points[0].y, el.points[1].y);
        const rw = Math.abs(el.points[1].x - el.points[0].x);
        const rh = Math.abs(el.points[1].y - el.points[0].y);
        svg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" stroke="${el.color}" stroke-width="2" fill="${el.fillColor || "none"}"/>`;
        svg += `<text x="${rx + rw / 2}" y="${ry + rh / 2}" fill="${el.color}" font-size="12" text-anchor="middle" font-family="Inter">${el.label || "Room"}</text>`;
      } else if (el.tool === "wall" && el.points.length >= 2) {
        svg += `<line x1="${el.points[0].x}" y1="${el.points[0].y}" x2="${el.points[1].x}" y2="${el.points[1].y}" stroke="#e2e8f0" stroke-width="6"/>`;
      } else if (el.tool === "rect" && el.points.length >= 2) {
        const rx = Math.min(el.points[0].x, el.points[1].x);
        const ry = Math.min(el.points[0].y, el.points[1].y);
        const rw = Math.abs(el.points[1].x - el.points[0].x);
        const rh = Math.abs(el.points[1].y - el.points[0].y);
        svg += `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" stroke="${el.color}" stroke-width="${el.lineWidth}" fill="${el.fillColor && el.fillColor !== "transparent" ? el.fillColor : "none"}"/>`;
      } else if (el.tool === "line" && el.points.length >= 2) {
        svg += `<line x1="${el.points[0].x}" y1="${el.points[0].y}" x2="${el.points[1].x}" y2="${el.points[1].y}" stroke="${el.color}" stroke-width="${el.lineWidth}"/>`;
      }
    }
    svg += `</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const link = document.createElement("a");
    link.download = `buildai-floorplan-${Date.now()}.svg`;
    link.href = URL.createObjectURL(blob);
    link.click();
    toast.success("Floor plan exported as SVG");
  }, [elements]);

  const saveDrawing = useCallback(() => {
    const data = JSON.stringify({ elements, layers, version: 2 });
    const blob = new Blob([data], { type: "application/json" });
    const link = document.createElement("a");
    link.download = `buildai-floorplan-${Date.now()}.json`;
    link.href = URL.createObjectURL(blob);
    link.click();
    toast.success("Floor plan saved");
  }, [elements, layers]);

  const loadDrawing = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (ev) => {
      const file = (ev.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          if (data.elements) { pushUndo(); setElements(data.elements); if (data.layers) setLayers(data.layers); toast.success("Floor plan loaded"); }
        } catch { toast.error("Invalid file"); }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [pushUndo]);

  const clearAll = useCallback(() => {
    if (elements.length === 0) return;
    pushUndo();
    setElements([]);
    toast.success("Canvas cleared");
  }, [elements, pushUndo]);

  const duplicateSelected = useCallback(() => {
    const selected = elements.filter((el) => el.selected);
    if (selected.length === 0) return;
    pushUndo();
    const copies = selected.map((el) => ({
      ...el,
      id: newId(),
      selected: false,
      points: el.points.map((p) => ({ x: p.x + 20, y: p.y + 20 })),
    }));
    setElements((prev) => [...prev.map((el) => ({ ...el, selected: false })), ...copies]);
    toast.success("Duplicated");
  }, [elements, pushUndo]);

  // ─── Filtered furniture ─────────────────────────────────────────
  const filteredFurniture = useMemo(() => {
    if (furnitureFilter === "all") return FURNITURE_ITEMS;
    return FURNITURE_ITEMS.filter((f) => f.category === furnitureFilter);
  }, [furnitureFilter]);

  const furnitureCategories = useMemo(() => {
    const cats = new Set(FURNITURE_ITEMS.map((f) => f.category));
    return ["all", ...Array.from(cats)];
  }, []);

  // ─── Render ─────────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100vh-4rem)] -m-6">
      {/* Left: Vertical Tool Palette */}
      <div className="w-12 bg-card/80 border-r border-border/50 flex flex-col items-center py-2 gap-1 overflow-y-auto shrink-0">
        {toolGroups.map((group, gi) => (
          <div key={gi} className="flex flex-col items-center gap-0.5">
            {gi > 0 && <Separator className="w-8 my-1" />}
            {group.tools.map(({ tool, icon: Icon, label }) => (
              <Tooltip key={tool}>
                <TooltipTrigger asChild>
                  <Button
                    variant={activeTool === tool ? "default" : "ghost"}
                    size="icon"
                    className={`h-8 w-8 ${activeTool === tool ? "bg-primary text-primary-foreground" : ""}`}
                    onClick={() => setActiveTool(tool)}
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        ))}
      </div>

      {/* Center: Canvas + Top Bar */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Toolbar */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-card/80 backdrop-blur border-b border-border/50 shrink-0 overflow-x-auto">
          {/* Stroke Color */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Stroke</span>
            <div className="flex gap-0.5">
              {COLORS.slice(0, 10).map((c) => (
                <button
                  key={c}
                  className={`h-4 w-4 rounded-sm border transition-all ${strokeColor === c ? "border-primary ring-1 ring-primary scale-110" : "border-border/30"}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setStrokeColor(c)}
                />
              ))}
            </div>
          </div>
          <Separator orientation="vertical" className="h-5" />
          {/* Fill */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Fill</span>
            <button
              className={`h-4 w-4 rounded-sm border ${fillColor === "transparent" ? "border-primary ring-1 ring-primary" : "border-border/30"}`}
              style={{ background: "repeating-conic-gradient(#808080 0% 25%, transparent 0% 50%) 50% / 6px 6px" }}
              onClick={() => setFillColor("transparent")}
            />
            {COLORS.slice(0, 6).map((c) => (
              <button
                key={`f-${c}`}
                className={`h-4 w-4 rounded-sm border ${fillColor === c ? "border-primary ring-1 ring-primary scale-110" : "border-border/30"}`}
                style={{ backgroundColor: c }}
                onClick={() => setFillColor(c)}
              />
            ))}
          </div>
          <Separator orientation="vertical" className="h-5" />
          {/* Width */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground">W</span>
            <Slider value={[lineWidth]} onValueChange={([v]) => setLineWidth(v)} min={1} max={20} step={1} className="w-14" />
            <Badge variant="outline" className="text-[10px] tabular-nums h-5 px-1">{lineWidth}</Badge>
          </div>
          <Separator orientation="vertical" className="h-5" />
          {/* Actions */}
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={undo} disabled={undoStack.length === 0}><Undo2 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Undo</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={redo} disabled={redoStack.length === 0}><Redo2 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Redo</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={duplicateSelected}><Copy className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Duplicate</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearAll}><Trash2 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Clear All</TooltipContent></Tooltip>
          <Separator orientation="vertical" className="h-5" />
          {/* Grid/Snap/Dims */}
          <Tooltip><TooltipTrigger asChild><Button variant={showGrid ? "default" : "ghost"} size="icon" className={`h-7 w-7 ${showGrid ? "bg-primary/80" : ""}`} onClick={() => setShowGrid(!showGrid)}><Grid3X3 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Grid</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant={snapToGrid ? "default" : "ghost"} size="icon" className={`h-7 w-7 text-[10px] font-bold ${snapToGrid ? "bg-primary/80" : ""}`} onClick={() => setSnapToGrid(!snapToGrid)}>S</Button></TooltipTrigger><TooltipContent>Snap</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant={showDimensions ? "default" : "ghost"} size="icon" className={`h-7 w-7 ${showDimensions ? "bg-primary/80" : ""}`} onClick={() => setShowDimensions(!showDimensions)}><Ruler className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Dimensions</TooltipContent></Tooltip>
          <Separator orientation="vertical" className="h-5" />
          {/* Zoom */}
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.max(0.2, z - 0.2))}><ZoomOut className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Zoom Out</TooltipContent></Tooltip>
          <Badge variant="outline" className="text-[10px] tabular-nums h-5 px-1.5 cursor-pointer" onClick={() => { setZoom(1); setPanOffset({ x: 0, y: 0 }); }}>{Math.round(zoom * 100)}%</Badge>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setZoom((z) => Math.min(5, z + 0.2))}><ZoomIn className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Zoom In</TooltipContent></Tooltip>
          <div className="flex-1" />
          {/* Save/Load/Export */}
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={saveDrawing}><Save className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Save</TooltipContent></Tooltip>
          <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={loadDrawing}><FolderOpen className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Load</TooltipContent></Tooltip>
          <Select onValueChange={(v) => { if (v === "png") exportPNG(); else if (v === "svg") exportSVG(); }}>
            <SelectTrigger className="h-7 w-24 text-[10px]"><Download className="h-3 w-3 mr-1" /><SelectValue placeholder="Export" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="png">PNG</SelectItem>
              <SelectItem value="svg">SVG</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Canvas */}
        <div
          ref={containerRef}
          className="flex-1 relative overflow-hidden bg-[#0a0a0f]"
          style={{ cursor: activeTool === "move" || isPanning ? "grab" : "crosshair" }}
        >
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
          {/* Status Bar */}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-3 py-1 bg-card/60 backdrop-blur border-t border-border/30 text-[10px] text-muted-foreground">
            <div className="flex items-center gap-3">
              <span>Tool: <span className="text-foreground font-medium">{activeTool}</span></span>
              <span>Layer: <span className="text-foreground font-medium">{layers.find((l) => l.id === activeLayerId)?.name}</span></span>
              <span>Elements: <span className="text-foreground font-medium">{elements.length}</span></span>
              {rulerMeasurement && <span className="text-cyan-400 font-medium">{rulerMeasurement}</span>}
            </div>
            <div className="flex items-center gap-3">
              <span>Rooms: {summary.rooms}</span>
              <span>Area: {summary.totalArea} m²</span>
              <span>Est: ₹{summary.totalCost.toLocaleString()}</span>
              <span>Zoom: {Math.round(zoom * 100)}%</span>
              <span>Scale: 1 grid = {SCALE_FACTOR}cm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-64 bg-card/80 border-l border-border/50 flex flex-col shrink-0">
        <Tabs value={rightPanel} onValueChange={(v) => setRightPanel(v as typeof rightPanel)} className="flex flex-col h-full">
          <TabsList className="w-full rounded-none border-b border-border/50 bg-transparent h-9">
            <TabsTrigger value="rooms" className="text-[10px] flex-1 h-7">Rooms</TabsTrigger>
            <TabsTrigger value="furniture" className="text-[10px] flex-1 h-7">Furniture</TabsTrigger>
            <TabsTrigger value="layers" className="text-[10px] flex-1 h-7">Layers</TabsTrigger>
          </TabsList>

          {/* Rooms Tab */}
          <TabsContent value="rooms" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-2">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Click to add room to canvas</p>
                {ROOM_TEMPLATES.map((t) => (
                  <Button key={t.type} variant="outline" size="sm" className="w-full justify-start gap-2 h-9" onClick={() => addRoomTemplate(t)}>
                    <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: t.color.replace("0.25", "0.6") }} />
                    <span className="flex-1 text-left text-xs">{t.label}</span>
                    <span className="text-[10px] text-muted-foreground">₹{(t.cost / 1000).toFixed(0)}k</span>
                    <Plus className="h-3 w-3" />
                  </Button>
                ))}
                {/* Summary */}
                {summary.rooms > 0 && (
                  <Card className="mt-3">
                    <CardContent className="p-3 space-y-1.5">
                      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Floor Plan Summary</p>
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">Rooms</span><span>{summary.rooms}</span></div>
                      <div className="flex justify-between text-xs"><span className="text-muted-foreground">Total Area</span><span>{summary.totalArea} m²</span></div>
                      <Separator />
                      <div className="flex justify-between text-xs font-bold"><span>Est. Cost</span><span className="text-primary">₹{summary.totalCost.toLocaleString()}</span></div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Furniture Tab */}
          <TabsContent value="furniture" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-2">
                <Select value={furnitureFilter} onValueChange={setFurnitureFilter}>
                  <SelectTrigger className="h-7 text-[10px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {furnitureCategories.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-xs capitalize">{cat === "all" ? "All Categories" : cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {filteredFurniture.map((item) => (
                  <Button key={item.type} variant="outline" size="sm" className="w-full justify-start gap-2 h-8" onClick={() => addFurniture(item)}>
                    <div className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                    <span className="flex-1 text-left text-[11px]">{item.label}</span>
                    <span className="text-[9px] text-muted-foreground">{item.width}×{item.height}</span>
                    <Plus className="h-3 w-3" />
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Layers Tab */}
          <TabsContent value="layers" className="flex-1 m-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3 space-y-1">
                {layers.map((layer) => (
                  <div
                    key={layer.id}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${activeLayerId === layer.id ? "bg-primary/10 border border-primary/30" : "hover:bg-muted/30"}`}
                    onClick={() => setActiveLayerId(layer.id)}
                  >
                    <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: layer.color }} />
                    <span className="flex-1 text-xs">{layer.name}</span>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); setLayers((prev) => prev.map((l) => l.id === layer.id ? { ...l, visible: !l.visible } : l)); }}
                    >
                      {layer.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3 text-muted-foreground" />}
                    </Button>
                    <Button
                      variant="ghost" size="icon" className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); setLayers((prev) => prev.map((l) => l.id === layer.id ? { ...l, locked: !l.locked } : l)); }}
                    >
                      {layer.locked ? <Lock className="h-3 w-3 text-muted-foreground" /> : <Unlock className="h-3 w-3" />}
                    </Button>
                  </div>
                ))}
                <Separator className="my-2" />
                <Button
                  variant="outline" size="sm" className="w-full text-xs h-7"
                  onClick={() => {
                    const name = prompt("Layer name:");
                    if (!name) return;
                    const id = `layer_${Date.now()}`;
                    setLayers((prev) => [...prev, { id, name, visible: true, locked: false, color: COLORS[Math.floor(Math.random() * 10)] }]);
                    setActiveLayerId(id);
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" /> Add Layer
                </Button>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
