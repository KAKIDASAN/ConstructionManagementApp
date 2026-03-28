/**
 * HouseBuilderContext — Shared state for 2D Floor Plan + 3D Viewer
 * Manages land, rooms, floors, styles, undo/redo, calculations
 */
import { createContext, useContext, useReducer, useCallback, useRef, type ReactNode } from "react";

// ─── Types ──────────────────────────────────────────────────────────
export type RoomType = "bedroom" | "hall" | "kitchen" | "bathroom" | "balcony" | "dining" | "pooja" | "staircase";
export type LandUnit = "sqft" | "cent" | "acre";
export type FloorLevel = "ground" | "first" | "terrace";
export type BuildStyle = "modern" | "traditional" | "minimal";
export type EntranceDir = "north" | "south" | "east" | "west";
export type FlooringType = "marble" | "vitrified" | "granite" | "wood" | "cement";
export type WallColorPreset = "white" | "cream" | "grey" | "beige" | "sky";

export interface Room {
  id: string;
  type: RoomType;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  flooring: FlooringType;
  wallColor: WallColorPreset;
  showFurniture: boolean;
}

export interface FloorConfig {
  level: FloorLevel;
  rooms: Room[];
}

export interface HouseDesign {
  id: string;
  name: string;
  landArea: number;
  landUnit: LandUnit;
  landWidth: number;
  landDepth: number;
  buildPercentage: number;
  entranceDirection: EntranceDir;
  style: BuildStyle;
  floors: FloorConfig[];
  activeFloor: FloorLevel;
}

export interface HouseBuilderState {
  design: HouseDesign;
  selectedRoomId: string | null;
  dragMode: string | null;
  dragType: RoomType | null;
  showDimensions: boolean;
  showFurniture: boolean;
  showMaterials: boolean;
  showVastu: boolean;
  step: "land" | "build" | "view";
  savedDesigns: HouseDesign[];
}

// ─── Constants ──────────────────────────────────────────────────────
export const ROOM_CONSTRAINTS: Record<RoomType, { minW: number; minH: number; maxW: number; maxH: number; defaultW: number; defaultH: number; color: string; label: string }> = {
  bedroom:   { minW: 10, minH: 10, maxW: 20, maxH: 20, defaultW: 12, defaultH: 12, color: "#3B82F6", label: "Bedroom" },
  hall:      { minW: 12, minH: 10, maxW: 25, maxH: 20, defaultW: 15, defaultH: 12, color: "#10B981", label: "Hall" },
  kitchen:   { minW: 8,  minH: 8,  maxW: 15, maxH: 15, defaultW: 10, defaultH: 10, color: "#F59E0B", label: "Kitchen" },
  bathroom:  { minW: 5,  minH: 5,  maxW: 10, maxH: 10, defaultW: 6,  defaultH: 6,  color: "#8B5CF6", label: "Bathroom" },
  balcony:   { minW: 4,  minH: 3,  maxW: 15, maxH: 8,  defaultW: 8,  defaultH: 4,  color: "#06B6D4", label: "Balcony" },
  dining:    { minW: 8,  minH: 8,  maxW: 15, maxH: 15, defaultW: 10, defaultH: 10, color: "#EC4899", label: "Dining" },
  pooja:     { minW: 4,  minH: 4,  maxW: 8,  maxH: 8,  defaultW: 5,  defaultH: 5,  color: "#F97316", label: "Pooja" },
  staircase: { minW: 4,  minH: 6,  maxW: 8,  maxH: 12, defaultW: 5,  defaultH: 8,  color: "#6B7280", label: "Staircase" },
};

export const VASTU_SUGGESTIONS: Record<string, string> = {
  bedroom: "Master bedroom in South-West for stability. Children's bedroom in West or North-West.",
  hall: "Living room in North-East or North. Keep it well-lit and open.",
  kitchen: "Kitchen in South-East (Agni corner). Cook facing East for positive energy.",
  bathroom: "Bathroom in North-West or West. Avoid South-East and North-East.",
  balcony: "Balcony in North or East for morning sunlight and fresh air.",
  dining: "Dining area in West or North-West. Eat facing East or North.",
  pooja: "Pooja room in North-East (Ishan corner). Face East or North while praying.",
  staircase: "Staircase in South, South-West, or West. Avoid North-East corner.",
};

export const COST_PER_SQFT = {
  exterior: 1800,
  interior: 1200,
};

// ─── Helpers ────────────────────────────────────────────────────────
export function toSqft(value: number, unit: LandUnit): number {
  if (unit === "cent") return value * 435.6;
  if (unit === "acre") return value * 43560;
  return value;
}

export function fromSqft(sqft: number, unit: LandUnit): number {
  if (unit === "cent") return sqft / 435.6;
  if (unit === "acre") return sqft / 43560;
  return sqft;
}

export function snapToGrid(val: number, grid = 1): number {
  return Math.round(val / grid) * grid;
}

export interface BBox { x: number; y: number; w: number; h: number }

export function hasCollision(box: BBox, rooms: Room[], excludeId?: string): boolean {
  return rooms.some((r) => {
    if (r.id === excludeId) return false;
    return !(box.x + box.w <= r.x || r.x + r.width <= box.x || box.y + box.h <= r.y || r.y + r.height <= box.y);
  });
}

export function isInsideLand(box: BBox, landW: number, landD: number): boolean {
  return box.x >= 0 && box.y >= 0 && box.x + box.w <= landW && box.y + box.h <= landD;
}

export function getBuildableZone(landW: number, landD: number, buildPct: number) {
  const margin = (1 - buildPct / 100) / 2;
  return {
    x: landW * margin,
    y: landD * margin,
    w: landW * (buildPct / 100),
    h: landD * (buildPct / 100),
  };
}

export function validatePlacement(box: BBox, rooms: Room[], landW: number, landD: number, buildPct: number, excludeId?: string) {
  const inside = isInsideLand(box, landW, landD);
  const collision = hasCollision(box, rooms, excludeId);
  return { valid: inside && !collision, inside, collision };
}

export function getSnapGuides(box: BBox, rooms: Room[], excludeId: string, threshold: number) {
  const horizontal: number[] = [];
  const vertical: number[] = [];
  rooms.forEach((r) => {
    if (r.id === excludeId) return;
    const edges = [r.x, r.x + r.width];
    const hedges = [r.y, r.y + r.height];
    edges.forEach((e) => {
      if (Math.abs(box.x - e) < threshold || Math.abs(box.x + box.w - e) < threshold) vertical.push(e);
    });
    hedges.forEach((e) => {
      if (Math.abs(box.y - e) < threshold || Math.abs(box.y + box.h - e) < threshold) horizontal.push(e);
    });
  });
  return { horizontal, vertical };
}

export function findNearestValidPosition(box: BBox, rooms: Room[], landW: number, landD: number, buildPct: number, excludeId: string): { x: number; y: number } | null {
  for (let r = 0; r <= 20; r++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
        const candidate = { x: box.x + dx, y: box.y + dy, w: box.w, h: box.h };
        const v = validatePlacement(candidate, rooms, landW, landD, buildPct, excludeId);
        if (v.valid) return { x: candidate.x, y: candidate.y };
      }
    }
  }
  return null;
}

let roomCounter = 0;
export function createRoom(type: RoomType, x: number, y: number): Room {
  const c = ROOM_CONSTRAINTS[type];
  roomCounter++;
  return {
    id: `room-${Date.now()}-${roomCounter}`,
    type,
    label: `${c.label} ${roomCounter}`,
    x, y,
    width: c.defaultW,
    height: c.defaultH,
    flooring: "vitrified",
    wallColor: "white",
    showFurniture: true,
  };
}

function createDefaultDesign(): HouseDesign {
  return {
    id: `design-${Date.now()}`,
    name: "My Dream Home",
    landArea: 1200,
    landUnit: "sqft",
    landWidth: 40,
    landDepth: 30,
    buildPercentage: 70,
    entranceDirection: "north",
    style: "modern",
    floors: [{ level: "ground", rooms: [] }],
    activeFloor: "ground",
  };
}

// ─── Actions ────────────────────────────────────────────────────────
type Action =
  | { type: "SET_LAND"; area: number; unit: LandUnit; width: number; depth: number }
  | { type: "SET_BUILD_PCT"; pct: number }
  | { type: "SET_ENTRANCE"; dir: EntranceDir }
  | { type: "SET_STYLE"; style: BuildStyle }
  | { type: "SET_NAME"; name: string }
  | { type: "SET_ACTIVE_FLOOR"; floor: FloorLevel }
  | { type: "ADD_FLOOR"; level: FloorLevel }
  | { type: "REMOVE_FLOOR"; level: FloorLevel }
  | { type: "ADD_ROOM"; room: Room }
  | { type: "REMOVE_ROOM"; roomId: string }
  | { type: "MOVE_ROOM"; roomId: string; x: number; y: number }
  | { type: "RESIZE_ROOM"; roomId: string; width: number; height: number }
  | { type: "UPDATE_ROOM"; roomId: string; updates: Partial<Room> }
  | { type: "SELECT_ROOM"; roomId: string | null }
  | { type: "SET_DRAG"; mode: string | null; dragType?: RoomType | null }
  | { type: "TOGGLE_DIMENSIONS" }
  | { type: "TOGGLE_FURNITURE" }
  | { type: "TOGGLE_MATERIALS" }
  | { type: "TOGGLE_VASTU" }
  | { type: "SET_STEP"; step: "land" | "build" | "view" }
  | { type: "AUTO_LAYOUT" }
  | { type: "CLEAR_FLOOR" }
  | { type: "RESET" }
  | { type: "LOAD_DESIGN"; design: HouseDesign }
  | { type: "SAVE_DESIGN" };

function reducer(state: HouseBuilderState, action: Action): HouseBuilderState {
  const updateFloorRooms = (fn: (rooms: Room[]) => Room[]): HouseBuilderState => {
    const floors = state.design.floors.map((f) =>
      f.level === state.design.activeFloor ? { ...f, rooms: fn(f.rooms) } : f
    );
    return { ...state, design: { ...state.design, floors } };
  };

  switch (action.type) {
    case "SET_LAND":
      return {
        ...state,
        design: {
          ...state.design,
          landArea: toSqft(action.area, action.unit),
          landUnit: action.unit,
          landWidth: action.width,
          landDepth: action.depth,
        },
      };
    case "SET_BUILD_PCT":
      return { ...state, design: { ...state.design, buildPercentage: action.pct } };
    case "SET_ENTRANCE":
      return { ...state, design: { ...state.design, entranceDirection: action.dir } };
    case "SET_STYLE":
      return { ...state, design: { ...state.design, style: action.style } };
    case "SET_NAME":
      return { ...state, design: { ...state.design, name: action.name } };
    case "SET_ACTIVE_FLOOR":
      return { ...state, design: { ...state.design, activeFloor: action.floor }, selectedRoomId: null };
    case "ADD_FLOOR": {
      if (state.design.floors.some((f) => f.level === action.level)) return state;
      const floors = [...state.design.floors, { level: action.level, rooms: [] }];
      return { ...state, design: { ...state.design, floors, activeFloor: action.level }, selectedRoomId: null };
    }
    case "REMOVE_FLOOR": {
      if (action.level === "ground") return state;
      const floors = state.design.floors.filter((f) => f.level !== action.level);
      const activeFloor = state.design.activeFloor === action.level ? "ground" : state.design.activeFloor;
      return { ...state, design: { ...state.design, floors, activeFloor }, selectedRoomId: null };
    }
    case "ADD_ROOM":
      return updateFloorRooms((rooms) => [...rooms, action.room]);
    case "REMOVE_ROOM":
      return { ...updateFloorRooms((rooms) => rooms.filter((r) => r.id !== action.roomId)), selectedRoomId: null };
    case "MOVE_ROOM":
      return updateFloorRooms((rooms) => rooms.map((r) => r.id === action.roomId ? { ...r, x: action.x, y: action.y } : r));
    case "RESIZE_ROOM":
      return updateFloorRooms((rooms) => rooms.map((r) => r.id === action.roomId ? { ...r, width: action.width, height: action.height } : r));
    case "UPDATE_ROOM":
      return updateFloorRooms((rooms) => rooms.map((r) => r.id === action.roomId ? { ...r, ...action.updates } : r));
    case "SELECT_ROOM":
      return { ...state, selectedRoomId: action.roomId };
    case "SET_DRAG":
      return { ...state, dragMode: action.mode, dragType: action.dragType ?? null };
    case "TOGGLE_DIMENSIONS":
      return { ...state, showDimensions: !state.showDimensions };
    case "TOGGLE_FURNITURE":
      return { ...state, showFurniture: !state.showFurniture };
    case "TOGGLE_MATERIALS":
      return { ...state, showMaterials: !state.showMaterials };
    case "TOGGLE_VASTU":
      return { ...state, showVastu: !state.showVastu };
    case "SET_STEP":
      return { ...state, step: action.step };
    case "CLEAR_FLOOR":
      return { ...updateFloorRooms(() => []), selectedRoomId: null };
    case "RESET":
      return { ...state, design: createDefaultDesign(), selectedRoomId: null };
    case "LOAD_DESIGN":
      return { ...state, design: action.design, selectedRoomId: null };
    case "SAVE_DESIGN":
      return { ...state, savedDesigns: [...state.savedDesigns, { ...state.design }] };
    case "AUTO_LAYOUT": {
      const { landWidth, landDepth, buildPercentage } = state.design;
      const zone = getBuildableZone(landWidth, landDepth, buildPercentage);
      const currentFloor = state.design.floors.find((f) => f.level === state.design.activeFloor);
      if (!currentFloor) return state;
      let cx = zone.x;
      let cy = zone.y;
      const newRooms = currentFloor.rooms.map((room) => {
        const nr = { ...room, x: snapToGrid(cx), y: snapToGrid(cy) };
        cx += room.width + 1;
        if (cx + room.width > zone.x + zone.w) {
          cx = zone.x;
          cy += room.height + 1;
        }
        return nr;
      });
      return updateFloorRooms(() => newRooms);
    }
    default:
      return state;
  }
}

// ─── Context ────────────────────────────────────────────────────────
interface HouseBuilderContextType {
  state: HouseBuilderState;
  dispatch: React.Dispatch<Action>;
  currentFloor: FloorConfig | undefined;
  totalBuiltArea: number;
  totalCost: number;
  exteriorCost: number;
  interiorCost: number;
  remainingArea: number;
  usableBuildArea: number;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

const HouseBuilderContext = createContext<HouseBuilderContextType | undefined>(undefined);

const MAX_HISTORY = 50;
const UNDOABLE_ACTIONS = new Set([
  "ADD_ROOM", "REMOVE_ROOM", "MOVE_ROOM", "RESIZE_ROOM", "UPDATE_ROOM",
  "AUTO_LAYOUT", "CLEAR_FLOOR", "ADD_FLOOR", "REMOVE_FLOOR", "SET_LAND",
]);

export function HouseBuilderProvider({ children }: { children: ReactNode }) {
  const initialState: HouseBuilderState = {
    design: createDefaultDesign(),
    selectedRoomId: null,
    dragMode: null,
    dragType: null,
    showDimensions: true,
    showFurniture: true,
    showMaterials: false,
    showVastu: false,
    step: "land",
    savedDesigns: [],
  };

  const [state, baseDispatch] = useReducer(reducer, initialState);
  const historyRef = useRef<HouseDesign[]>([initialState.design]);
  const indexRef = useRef(0);

  const dispatch = useCallback((action: Action) => {
    if (UNDOABLE_ACTIONS.has(action.type)) {
      const newHistory = historyRef.current.slice(0, indexRef.current + 1);
      if (newHistory.length >= MAX_HISTORY) newHistory.shift();
      historyRef.current = newHistory;
      indexRef.current = newHistory.length - 1;
    }
    baseDispatch(action);
  }, []);

  const prevDesignRef = useRef(state.design);
  if (state.design !== prevDesignRef.current) {
    const lastInHistory = historyRef.current[historyRef.current.length - 1];
    if (lastInHistory !== state.design) {
      const newHistory = historyRef.current.slice(0, indexRef.current + 1);
      newHistory.push(state.design);
      if (newHistory.length > MAX_HISTORY) newHistory.shift();
      historyRef.current = newHistory;
      indexRef.current = newHistory.length - 1;
    }
    prevDesignRef.current = state.design;
  }

  const undo = useCallback(() => {
    if (indexRef.current > 0) {
      indexRef.current -= 1;
      const prevDesign = historyRef.current[indexRef.current];
      prevDesignRef.current = prevDesign;
      baseDispatch({ type: "LOAD_DESIGN", design: prevDesign });
    }
  }, []);

  const redo = useCallback(() => {
    if (indexRef.current < historyRef.current.length - 1) {
      indexRef.current += 1;
      const nextDesign = historyRef.current[indexRef.current];
      prevDesignRef.current = nextDesign;
      baseDispatch({ type: "LOAD_DESIGN", design: nextDesign });
    }
  }, []);

  const currentFloor = state.design.floors.find((f) => f.level === state.design.activeFloor);
  const totalBuiltArea = state.design.floors.reduce(
    (sum, f) => sum + f.rooms.reduce((s, r) => s + r.width * r.height, 0), 0
  );
  const usableBuildArea = state.design.landArea * (state.design.buildPercentage / 100);
  const remainingArea = usableBuildArea - totalBuiltArea;
  const exteriorCost = totalBuiltArea * COST_PER_SQFT.exterior;
  const interiorCost = totalBuiltArea * COST_PER_SQFT.interior;
  const totalCost = exteriorCost + interiorCost;

  return (
    <HouseBuilderContext.Provider value={{
      state, dispatch, currentFloor, totalBuiltArea, totalCost,
      exteriorCost, interiorCost, remainingArea, usableBuildArea,
      undo, redo,
      canUndo: indexRef.current > 0,
      canRedo: indexRef.current < historyRef.current.length - 1,
    }}>
      {children}
    </HouseBuilderContext.Provider>
  );
}

export function useHouseBuilder() {
  const ctx = useContext(HouseBuilderContext);
  if (!ctx) throw new Error("useHouseBuilder must be used within HouseBuilderProvider");
  return ctx;
}
