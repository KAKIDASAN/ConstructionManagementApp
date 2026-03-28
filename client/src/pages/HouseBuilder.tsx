/**
 * 3D House Builder — Full integrated builder with 2D/3D toggle
 * Left panel: Land details, style, entrance, floors, room palette
 * Center: 2D Floor Plan Canvas / 3D Viewer (toggle)
 * Right panel: Room editor, cost calculations, save/export
 */
import { useState, useCallback, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Ruler, Layers, Eye, EyeOff, RotateCcw, Sparkles, Download,
  Save, Trash2, Plus, Minus, ChevronRight, ChevronLeft, Grid3X3,
  Home as HomeIcon, Compass, Maximize2, PaintBucket,
  Sofa, ArrowRight, Info, Check, X, MapPin,
  IndianRupee, Palette, Box, Undo2, Redo2,
} from "lucide-react";
import { toast } from "sonner";
import {
  HouseBuilderProvider,
  useHouseBuilder,
  ROOM_CONSTRAINTS,
  VASTU_SUGGESTIONS,
  COST_PER_SQFT,
  toSqft,
  fromSqft,
  findNearestValidPosition,
  snapToGrid,
  getBuildableZone,
  createRoom,
  type RoomType,
  type LandUnit,
  type FloorLevel,
  type BuildStyle,
  type EntranceDir,
} from "@/contexts/HouseBuilderContext";
import FloorPlanCanvas from "@/components/builder/FloorPlanCanvas";
import HouseViewer3D from "@/components/builder/HouseViewer3D";

// ─── Land Input ─────────────────────────────────────────────────────
function LandInputStep() {
  const { state, dispatch } = useHouseBuilder();
  const { design } = state;
  const [localArea, setLocalArea] = useState(fromSqft(design.landArea, design.landUnit).toString());
  const [localUnit, setLocalUnit] = useState<LandUnit>(design.landUnit);
  const [localWidth, setLocalWidth] = useState(design.landWidth.toString());
  const [localDepth, setLocalDepth] = useState(design.landDepth.toString());

  const handleApply = () => {
    const area = parseFloat(localArea) || 0;
    const w = parseFloat(localWidth) || 30;
    const d = parseFloat(localDepth) || 30;
    if (area <= 0) { toast.error("Please enter a valid land area"); return; }
    dispatch({ type: "SET_LAND", area, unit: localUnit, width: w, depth: d });
    toast.success("Land dimensions updated");
  };

  const sqftValue = toSqft(parseFloat(localArea) || 0, localUnit);
  const usable = sqftValue * (design.buildPercentage / 100);

  return (
    <div className="space-y-4">
      <div className="glass rounded-xl p-5 border border-white/5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Land Details</h3>
            <p className="text-[10px] text-white/40">Enter your plot dimensions</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[10px] text-white/50 font-mono uppercase tracking-wider mb-1 block">Land Area</label>
            <div className="flex gap-1.5">
              <input type="number" value={localArea} onChange={(e) => setLocalArea(e.target.value)}
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-white text-xs focus:border-blue-500/50 focus:outline-none" placeholder="1200" />
              <select value={localUnit} onChange={(e) => setLocalUnit(e.target.value as LandUnit)}
                className="bg-white/5 border border-white/10 rounded-lg px-2 py-2 text-white text-xs focus:border-blue-500/50 focus:outline-none">
                <option value="sqft">sq.ft</option><option value="cent">cent</option><option value="acre">acre</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-[10px] text-white/50 font-mono uppercase tracking-wider mb-1 block">Build Coverage</label>
            <div className="flex items-center gap-2">
              <input type="range" min={40} max={90} value={design.buildPercentage}
                onChange={(e) => dispatch({ type: "SET_BUILD_PCT", pct: parseInt(e.target.value) })} className="flex-1 accent-blue-500" />
              <span className="text-xs font-mono text-blue-400 w-10 text-right">{design.buildPercentage}%</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-[10px] text-white/50 font-mono uppercase tracking-wider mb-1 block">Width (ft)</label>
            <input type="number" value={localWidth} onChange={(e) => setLocalWidth(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-white text-xs focus:border-blue-500/50 focus:outline-none" placeholder="40" />
          </div>
          <div>
            <label className="text-[10px] text-white/50 font-mono uppercase tracking-wider mb-1 block">Depth (ft)</label>
            <input type="number" value={localDepth} onChange={(e) => setLocalDepth(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-2 text-white text-xs focus:border-blue-500/50 focus:outline-none" placeholder="30" />
          </div>
        </div>
        <button onClick={handleApply}
          className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold text-xs hover:shadow-lg hover:shadow-blue-500/25 transition-all">
          Apply Land Dimensions
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="glass rounded-lg p-3 border border-white/5 text-center">
          <p className="text-[9px] text-white/30 font-mono uppercase mb-0.5">Total Area</p>
          <p className="text-lg font-bold text-white">{sqftValue.toLocaleString()}</p>
          <p className="text-[10px] text-white/40">sq.ft</p>
        </div>
        <div className="glass rounded-lg p-3 border border-white/5 text-center">
          <p className="text-[9px] text-white/30 font-mono uppercase mb-0.5">Usable Build</p>
          <p className="text-lg font-bold text-cyan-400">{Math.round(usable).toLocaleString()}</p>
          <p className="text-[10px] text-white/40">sq.ft</p>
        </div>
        <div className="glass rounded-lg p-3 border border-white/5 text-center">
          <p className="text-[9px] text-white/30 font-mono uppercase mb-0.5">Setback</p>
          <p className="text-lg font-bold text-amber-400">{Math.round(sqftValue - usable).toLocaleString()}</p>
          <p className="text-[10px] text-white/40">sq.ft</p>
        </div>
      </div>
    </div>
  );
}

// ─── Style Selector ─────────────────────────────────────────────────
function StyleSelector() {
  const { state, dispatch } = useHouseBuilder();
  const styles: { id: BuildStyle; label: string; desc: string }[] = [
    { id: "modern", label: "Modern", desc: "Clean lines, flat roofs" },
    { id: "traditional", label: "Traditional", desc: "Sloped roofs, warm tones" },
    { id: "minimal", label: "Minimal", desc: "Simple forms, neutral" },
  ];
  return (
    <div className="glass rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-3">
        <Palette className="w-4 h-4 text-blue-400" />
        <h3 className="text-xs font-bold text-white">Architecture Style</h3>
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {styles.map((s) => (
          <button key={s.id} onClick={() => dispatch({ type: "SET_STYLE", style: s.id })}
            className={`p-2 rounded-lg border text-left transition-all ${state.design.style === s.id ? "border-blue-500/50 bg-blue-500/10" : "border-white/5 bg-white/[0.02] hover:bg-white/5"}`}>
            <p className={`text-[10px] font-bold ${state.design.style === s.id ? "text-blue-400" : "text-white/70"}`}>{s.label}</p>
            <p className="text-[9px] text-white/30 mt-0.5">{s.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Entrance Selector ──────────────────────────────────────────────
function EntranceSelector() {
  const { state, dispatch } = useHouseBuilder();
  const dirs: { id: EntranceDir; label: string }[] = [
    { id: "north", label: "N" }, { id: "east", label: "E" }, { id: "south", label: "S" }, { id: "west", label: "W" },
  ];
  return (
    <div className="glass rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-3">
        <Compass className="w-4 h-4 text-cyan-400" />
        <h3 className="text-xs font-bold text-white">Entrance Direction</h3>
      </div>
      <div className="flex gap-1.5">
        {dirs.map((d) => (
          <button key={d.id} onClick={() => dispatch({ type: "SET_ENTRANCE", dir: d.id })}
            className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-all ${state.design.entranceDirection === d.id ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400" : "border-white/5 bg-white/[0.02] text-white/50 hover:bg-white/5"}`}>
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Floor Tabs ─────────────────────────────────────────────────────
function FloorTabs() {
  const { state, dispatch } = useHouseBuilder();
  const { design } = state;
  const allFloors: { level: FloorLevel; label: string }[] = [
    { level: "ground", label: "Ground Floor" }, { level: "first", label: "First Floor" }, { level: "terrace", label: "Terrace" },
  ];
  return (
    <div className="glass rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="w-4 h-4 text-blue-400" />
        <h3 className="text-xs font-bold text-white">Floors</h3>
      </div>
      <div className="space-y-1">
        {allFloors.map((f) => {
          const exists = design.floors.some((fl) => fl.level === f.level);
          const isActive = design.activeFloor === f.level;
          return (
            <div key={f.level} className="flex items-center gap-2">
              <button onClick={() => exists ? dispatch({ type: "SET_ACTIVE_FLOOR", floor: f.level }) : dispatch({ type: "ADD_FLOOR", level: f.level })}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium transition-all ${isActive ? "bg-blue-500/15 text-blue-400 border border-blue-500/30" : exists ? "bg-white/[0.03] text-white/50 border border-white/5 hover:bg-white/5" : "bg-white/[0.01] text-white/20 border border-dashed border-white/10 hover:border-white/20"}`}>
                {exists ? f.label : `+ Add ${f.label}`}
              </button>
              {exists && f.level !== "ground" && (
                <button onClick={() => { dispatch({ type: "REMOVE_FLOOR", level: f.level }); toast.info(`${f.label} removed`); }}
                  className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Room Palette ───────────────────────────────────────────────────
function RoomPalette() {
  const { state, dispatch, currentFloor } = useHouseBuilder();
  const { design } = state;
  const roomTypes: RoomType[] = ["bedroom", "hall", "kitchen", "bathroom", "balcony", "dining", "pooja", "staircase"];

  const handleAddRoom = (type: RoomType) => {
    const zone = getBuildableZone(design.landWidth, design.landDepth, design.buildPercentage);
    const rooms = currentFloor?.rooms || [];
    const c = ROOM_CONSTRAINTS[type];
    let placed = false;
    for (let y = Math.floor(zone.y); y <= design.landDepth - c.defaultH && !placed; y++) {
      for (let x = Math.floor(zone.x); x <= design.landWidth - c.defaultW && !placed; x++) {
        const bbox = { x, y, w: c.defaultW, h: c.defaultH };
        const collision = rooms.some((r) => !(bbox.x + bbox.w <= r.x || r.x + r.width <= bbox.x || bbox.y + bbox.h <= r.y || r.y + r.height <= bbox.y));
        if (!collision) {
          const room = createRoom(type, x, y);
          dispatch({ type: "ADD_ROOM", room });
          dispatch({ type: "SELECT_ROOM", roomId: room.id });
          toast.success(`${c.label} added`);
          placed = true;
        }
      }
    }
    if (!placed) toast.error("No space available for this room");
  };

  return (
    <div className="glass rounded-xl p-4 border border-white/5">
      <div className="flex items-center gap-2 mb-3">
        <Plus className="w-4 h-4 text-emerald-400" />
        <h3 className="text-xs font-bold text-white">Add Room</h3>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {roomTypes.map((type) => {
          const c = ROOM_CONSTRAINTS[type];
          return (
            <button key={type} onClick={() => handleAddRoom(type)}
              className="flex items-center gap-2 p-2 rounded-lg border border-white/5 bg-white/[0.02] hover:bg-white/5 transition-all text-left">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c.color + "40", border: `1px solid ${c.color}` }} />
              <div>
                <p className="text-[10px] font-medium text-white/70">{c.label}</p>
                <p className="text-[8px] text-white/30">{c.defaultW}x{c.defaultH} ft</p>
              </div>
            </button>
          );
        })}
      </div>
      <button onClick={() => { dispatch({ type: "AUTO_LAYOUT" }); toast.success("Auto-layout applied"); }}
        className="w-full mt-2 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold hover:bg-emerald-500/20 transition-colors flex items-center justify-center gap-1.5">
        <Sparkles className="w-3 h-3" /> Auto Layout
      </button>
    </div>
  );
}

// ─── View Toggles ───────────────────────────────────────────────────
function ViewToggles() {
  const { state, dispatch } = useHouseBuilder();
  const toggles = [
    { key: "dimensions", label: "Dims", active: state.showDimensions, action: () => dispatch({ type: "TOGGLE_DIMENSIONS" }) },
    { key: "furniture", label: "Furn", active: state.showFurniture, action: () => dispatch({ type: "TOGGLE_FURNITURE" }) },
    { key: "vastu", label: "Vastu", active: state.showVastu, action: () => dispatch({ type: "TOGGLE_VASTU" }) },
  ];
  return (
    <div className="flex items-center gap-1">
      {toggles.map((t) => (
        <button key={t.key} onClick={t.action}
          className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${t.active ? "bg-blue-500/15 text-blue-400" : "text-white/30 hover:text-white/50"}`}>
          {t.active ? <Eye className="w-3 h-3 inline mr-0.5" /> : <EyeOff className="w-3 h-3 inline mr-0.5" />}
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── Room Editor ────────────────────────────────────────────────────
function RoomEditor() {
  const { state, dispatch, currentFloor } = useHouseBuilder();
  const { selectedRoomId } = state;
  const room = currentFloor?.rooms.find((r) => r.id === selectedRoomId);

  if (!room) {
    return (
      <div className="glass rounded-xl p-5 border border-white/5 text-center">
        <Info className="w-8 h-8 text-white/10 mx-auto mb-2" />
        <p className="text-xs text-white/30">Select a room to edit its properties</p>
      </div>
    );
  }

  const c = ROOM_CONSTRAINTS[room.type];
  return (
    <div className="glass rounded-xl p-4 border border-white/5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: c.color + "40", border: `1px solid ${c.color}` }} />
          <h3 className="text-xs font-bold text-white">{room.label}</h3>
        </div>
        <button onClick={() => { dispatch({ type: "REMOVE_ROOM", roomId: room.id }); toast.info("Room removed"); }}
          className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
      <div>
        <label className="text-[10px] text-white/50 font-mono uppercase mb-1 block">Label</label>
        <input type="text" value={room.label} onChange={(e) => dispatch({ type: "UPDATE_ROOM", roomId: room.id, updates: { label: e.target.value } })}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs focus:border-blue-500/50 focus:outline-none" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-[10px] text-white/50 font-mono uppercase mb-1 block">Width</label>
          <div className="flex items-center gap-1">
            <button onClick={() => dispatch({ type: "RESIZE_ROOM", roomId: room.id, width: Math.max(c.minW, room.width - 1), height: room.height })}
              className="p-1 rounded bg-white/5 text-white/40 hover:text-white"><Minus className="w-3 h-3" /></button>
            <span className="flex-1 text-center text-xs text-white font-mono">{room.width}'</span>
            <button onClick={() => dispatch({ type: "RESIZE_ROOM", roomId: room.id, width: Math.min(c.maxW, room.width + 1), height: room.height })}
              className="p-1 rounded bg-white/5 text-white/40 hover:text-white"><Plus className="w-3 h-3" /></button>
          </div>
        </div>
        <div>
          <label className="text-[10px] text-white/50 font-mono uppercase mb-1 block">Height</label>
          <div className="flex items-center gap-1">
            <button onClick={() => dispatch({ type: "RESIZE_ROOM", roomId: room.id, width: room.width, height: Math.max(c.minH, room.height - 1) })}
              className="p-1 rounded bg-white/5 text-white/40 hover:text-white"><Minus className="w-3 h-3" /></button>
            <span className="flex-1 text-center text-xs text-white font-mono">{room.height}'</span>
            <button onClick={() => dispatch({ type: "RESIZE_ROOM", roomId: room.id, width: room.width, height: Math.min(c.maxH, room.height + 1) })}
              className="p-1 rounded bg-white/5 text-white/40 hover:text-white"><Plus className="w-3 h-3" /></button>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/40">Area</span>
        <span className="text-white font-mono">{room.width * room.height} sq.ft</span>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/40">Position</span>
        <span className="text-white font-mono">({room.x}, {room.y})</span>
      </div>
      {VASTU_SUGGESTIONS[room.type] && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5">
          <p className="text-[9px] text-amber-300/70 font-mono uppercase mb-0.5">Vastu Tip</p>
          <p className="text-[10px] text-amber-100/70 leading-snug">{VASTU_SUGGESTIONS[room.type]}</p>
        </div>
      )}
    </div>
  );
}

// ─── Cost Panel ─────────────────────────────────────────────────────
function CostPanel() {
  const { totalBuiltArea, totalCost, exteriorCost, interiorCost, remainingArea, usableBuildArea } = useHouseBuilder();
  return (
    <div className="glass rounded-xl p-4 border border-white/5 space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <IndianRupee className="w-4 h-4 text-emerald-400" />
        <h3 className="text-xs font-bold text-white">Live Calculations</h3>
      </div>
      <div className="space-y-1.5">
        {[
          { label: "Built Area", value: `${totalBuiltArea.toLocaleString()} sq.ft`, color: "text-white" },
          { label: "Remaining", value: `${Math.max(0, remainingArea).toLocaleString()} sq.ft`, color: remainingArea < 0 ? "text-red-400" : "text-cyan-400" },
          { label: "Exterior Cost", value: `₹${(exteriorCost / 100000).toFixed(1)}L`, color: "text-white/70" },
          { label: "Interior Cost", value: `₹${(interiorCost / 100000).toFixed(1)}L`, color: "text-white/70" },
        ].map((item) => (
          <div key={item.label} className="flex items-center justify-between text-xs">
            <span className="text-white/40">{item.label}</span>
            <span className={`font-mono ${item.color}`}>{item.value}</span>
          </div>
        ))}
        <div className="border-t border-white/10 pt-1.5 flex items-center justify-between">
          <span className="text-xs font-bold text-white">Total Estimate</span>
          <span className="text-sm font-bold text-emerald-400 font-mono">₹{(totalCost / 100000).toFixed(1)}L</span>
        </div>
      </div>
    </div>
  );
}

// ─── Save & Export ──────────────────────────────────────────────────
function SaveExportPanel() {
  const { state, dispatch } = useHouseBuilder();
  const { design } = state;

  const handleSave = () => {
    dispatch({ type: "SAVE_DESIGN" });
    toast.success("Design saved locally");
  };

  return (
    <div className="glass rounded-xl p-4 border border-white/5 space-y-2">
      <div className="flex items-center gap-2 mb-1">
        <Save className="w-4 h-4 text-blue-400" />
        <h3 className="text-xs font-bold text-white">Save & Export</h3>
      </div>
      <input type="text" value={design.name} onChange={(e) => dispatch({ type: "SET_NAME", name: e.target.value })}
        className="w-full bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs focus:border-blue-500/50 focus:outline-none" placeholder="My Dream Home" />
      <div className="grid grid-cols-2 gap-1.5">
        <button onClick={handleSave}
          className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-semibold hover:bg-blue-500/20 transition-colors">
          <Save className="w-3 h-3" /> Save Design
        </button>
        <button onClick={() => toast.info("Export coming soon")}
          className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-semibold hover:bg-cyan-500/20 transition-colors">
          <Download className="w-3 h-3" /> Export
        </button>
      </div>
    </div>
  );
}

// ─── Main Builder Layout ────────────────────────────────────────────
function BuilderContent() {
  const { state, dispatch, undo, redo, canUndo, canRedo } = useHouseBuilder();
  const [viewMode, setViewMode] = useState<"2d" | "3d">("2d");
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col bg-[#060a12]">
      {/* Top toolbar */}
      <div className="glass border-b border-white/5 shrink-0">
        <div className="flex items-center justify-between h-11 px-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              <h1 className="text-xs font-bold text-white">3D House Builder</h1>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-0.5 bg-white/[0.03] rounded-lg p-0.5">
              <button onClick={() => setViewMode("2d")}
                className={`px-3 py-1.5 rounded-md text-[10px] font-medium transition-all ${viewMode === "2d" ? "bg-blue-500/15 text-blue-400" : "text-white/40 hover:text-white/60"}`}>
                <Grid3X3 className="w-3 h-3 inline mr-1" />2D Plan
              </button>
              <button onClick={() => setViewMode("3d")}
                className={`px-3 py-1.5 rounded-md text-[10px] font-medium transition-all ${viewMode === "3d" ? "bg-blue-500/15 text-blue-400" : "text-white/40 hover:text-white/60"}`}>
                <Box className="w-3 h-3 inline mr-1" />3D View
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              <button onClick={() => { undo(); toast.info("Undo"); }} disabled={!canUndo}
                className={`p-1.5 rounded-lg text-xs transition-all ${canUndo ? "bg-white/[0.04] border border-white/10 text-white/60 hover:text-white" : "text-white/15 cursor-not-allowed"}`}>
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { redo(); toast.info("Redo"); }} disabled={!canRedo}
                className={`p-1.5 rounded-lg text-xs transition-all ${canRedo ? "bg-white/[0.04] border border-white/10 text-white/60 hover:text-white" : "text-white/15 cursor-not-allowed"}`}>
                <Redo2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="h-4 w-px bg-white/10" />
            <ViewToggles />
            <div className="h-4 w-px bg-white/10" />
            <button onClick={() => { dispatch({ type: "CLEAR_FLOOR" }); toast.info("Floor cleared"); }}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
            <button onClick={() => { dispatch({ type: "RESET" }); toast.info("Builder reset"); }}
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[10px] text-white/40 hover:text-amber-400 hover:bg-amber-500/10 transition-colors">
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <AnimatePresence>
          {leftPanelOpen && (
            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 300, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.2 }}
              className="border-r border-white/5 overflow-y-auto overflow-x-hidden shrink-0">
              <div className="w-[300px] p-3 space-y-3">
                <LandInputStep />
                <StyleSelector />
                <EntranceSelector />
                <FloorTabs />
                <RoomPalette />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setLeftPanelOpen(!leftPanelOpen)}
          className="w-5 flex items-center justify-center border-r border-white/5 text-white/20 hover:text-white/50 hover:bg-white/[0.02] transition-colors shrink-0">
          {leftPanelOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>

        {/* Center: Canvas */}
        <div className="flex-1 p-3 overflow-auto">
          {viewMode === "2d" ? (
            <FloorPlanCanvas />
          ) : (
            <div className="h-full min-h-[500px]">
              <HouseViewer3D />
            </div>
          )}
        </div>

        {/* Right Panel toggle */}
        <button onClick={() => setRightPanelOpen(!rightPanelOpen)}
          className="w-5 flex items-center justify-center border-l border-white/5 text-white/20 hover:text-white/50 hover:bg-white/[0.02] transition-colors shrink-0">
          {rightPanelOpen ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </button>

        {/* Right Panel */}
        <AnimatePresence>
          {rightPanelOpen && (
            <motion.div initial={{ width: 0, opacity: 0 }} animate={{ width: 300, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.2 }}
              className="border-l border-white/5 overflow-y-auto overflow-x-hidden shrink-0">
              <div className="w-[300px] p-3 space-y-3">
                <RoomEditor />
                <CostPanel />
                <SaveExportPanel />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── AI Design Loader ───────────────────────────────────────────────
function AiDesignLoader() {
  const { dispatch } = useHouseBuilder();
  useEffect(() => {
    const raw = localStorage.getItem("ai_generated_design");
    if (!raw) return;
    try {
      const design = JSON.parse(raw);
      if (design?.floors && design?.landWidth && design?.landDepth) {
        dispatch({ type: "LOAD_DESIGN", design });
        toast.success("AI design loaded into builder.");
      }
    } catch { toast.error("Failed to load AI design."); }
    finally { localStorage.removeItem("ai_generated_design"); }
  }, [dispatch]);
  return null;
}

// ─── Page Export ────────────────────────────────────────────────────
export default function HouseBuilder() {
  return (
    <HouseBuilderProvider>
      <AiDesignLoader />
      <BuilderContent />
    </HouseBuilderProvider>
  );
}
