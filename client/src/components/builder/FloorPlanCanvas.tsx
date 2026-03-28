/**
 * 2D Floor Plan Canvas — Advanced drag-and-drop with:
 * Grid snapping, collision detection, ghost preview, alignment guides,
 * resize handles, buildable zone visualization
 */
import { useRef, useEffect, useState, useCallback } from "react";
import {
  useHouseBuilder,
  ROOM_CONSTRAINTS,
  VASTU_SUGGESTIONS,
  type Room,
  type BBox,
  snapToGrid,
  validatePlacement,
  hasCollision,
  isInsideLand,
  getBuildableZone,
  getSnapGuides,
  findNearestValidPosition,
} from "@/contexts/HouseBuilderContext";

const GRID_SIZE = 1;
const PX_PER_FT = 18;
const HANDLE_SIZE = 8;
const SNAP_THRESHOLD = 2;

const ROOM_COLORS: Record<string, { fill: string; stroke: string; text: string; invalidFill: string }> = {
  bedroom:   { fill: "rgba(59,130,246,0.25)",  stroke: "#3B82F6", text: "#93C5FD", invalidFill: "rgba(239,68,68,0.25)" },
  hall:      { fill: "rgba(16,185,129,0.25)",  stroke: "#10B981", text: "#6EE7B7", invalidFill: "rgba(239,68,68,0.25)" },
  kitchen:   { fill: "rgba(245,158,11,0.25)",  stroke: "#F59E0B", text: "#FCD34D", invalidFill: "rgba(239,68,68,0.25)" },
  bathroom:  { fill: "rgba(139,92,246,0.25)",  stroke: "#8B5CF6", text: "#C4B5FD", invalidFill: "rgba(239,68,68,0.25)" },
  balcony:   { fill: "rgba(6,182,212,0.25)",   stroke: "#06B6D4", text: "#67E8F9", invalidFill: "rgba(239,68,68,0.25)" },
  dining:    { fill: "rgba(236,72,153,0.25)",  stroke: "#EC4899", text: "#F9A8D4", invalidFill: "rgba(239,68,68,0.25)" },
  pooja:     { fill: "rgba(249,115,22,0.25)",  stroke: "#F97316", text: "#FDBA74", invalidFill: "rgba(239,68,68,0.25)" },
  staircase: { fill: "rgba(107,114,128,0.25)", stroke: "#6B7280", text: "#D1D5DB", invalidFill: "rgba(239,68,68,0.25)" },
};

type ResizeEdge = "r" | "b" | "br";

interface DragState {
  roomId: string;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
  ghostX: number;
  ghostY: number;
  isValid: boolean;
}

interface ResizeState {
  roomId: string;
  edge: ResizeEdge;
  startW: number;
  startH: number;
  ghostW: number;
  ghostH: number;
  isValid: boolean;
}

export default function FloorPlanCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { state, dispatch, currentFloor } = useHouseBuilder();
  const { design, selectedRoomId, showDimensions, showVastu } = state;

  const [dragging, setDragging] = useState<DragState | null>(null);
  const [resizing, setResizing] = useState<ResizeState | null>(null);
  const [hoveredRoom, setHoveredRoom] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ horizontal: number[]; vertical: number[] }>({ horizontal: [], vertical: [] });

  const landW = design.landWidth;
  const landD = design.landDepth;
  const canvasW = landW * PX_PER_FT + 80;
  const canvasH = landD * PX_PER_FT + 80;
  const offsetX = 40;
  const offsetY = 40;

  const rooms = currentFloor?.rooms || [];
  const buildZone = getBuildableZone(landW, landD, design.buildPercentage);
  const tipRoomId = selectedRoomId || hoveredRoom;
  const tipRoom = tipRoomId ? rooms.find((r) => r.id === tipRoomId) : null;
  const tipText = tipRoom ? (VASTU_SUGGESTIONS[tipRoom.type] || "") : "";

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasW * dpr;
    canvas.height = canvasH * dpr;
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "#0a0e17";
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Restricted edge zone
    ctx.fillStyle = "rgba(239,68,68,0.04)";
    ctx.fillRect(offsetX, offsetY, landW * PX_PER_FT, landD * PX_PER_FT);
    ctx.fillStyle = "rgba(16,185,129,0.03)";
    ctx.fillRect(
      offsetX + buildZone.x * PX_PER_FT, offsetY + buildZone.y * PX_PER_FT,
      buildZone.w * PX_PER_FT, buildZone.h * PX_PER_FT
    );

    // 1-foot grid
    ctx.strokeStyle = "rgba(30,58,95,0.3)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= landW; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(offsetX + x * PX_PER_FT, offsetY);
      ctx.lineTo(offsetX + x * PX_PER_FT, offsetY + landD * PX_PER_FT);
      ctx.stroke();
    }
    for (let y = 0; y <= landD; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + y * PX_PER_FT);
      ctx.lineTo(offsetX + landW * PX_PER_FT, offsetY + y * PX_PER_FT);
      ctx.stroke();
    }

    // 5-foot major grid
    ctx.strokeStyle = "rgba(37,99,235,0.25)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= landW; x += 5) {
      ctx.beginPath();
      ctx.moveTo(offsetX + x * PX_PER_FT, offsetY);
      ctx.lineTo(offsetX + x * PX_PER_FT, offsetY + landD * PX_PER_FT);
      ctx.stroke();
    }
    for (let y = 0; y <= landD; y += 5) {
      ctx.beginPath();
      ctx.moveTo(offsetX, offsetY + y * PX_PER_FT);
      ctx.lineTo(offsetX + landW * PX_PER_FT, offsetY + y * PX_PER_FT);
      ctx.stroke();
    }

    // Land boundary
    ctx.strokeStyle = "#22D3EE";
    ctx.lineWidth = 2;
    ctx.strokeRect(offsetX, offsetY, landW * PX_PER_FT, landD * PX_PER_FT);

    // Buildable zone boundary
    ctx.strokeStyle = "rgba(34,211,238,0.35)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(
      offsetX + buildZone.x * PX_PER_FT, offsetY + buildZone.y * PX_PER_FT,
      buildZone.w * PX_PER_FT, buildZone.h * PX_PER_FT
    );
    ctx.setLineDash([]);

    // Zone labels
    ctx.fillStyle = "rgba(239,68,68,0.3)";
    ctx.font = "9px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("SETBACK", offsetX + (buildZone.x / 2) * PX_PER_FT, offsetY + landD * PX_PER_FT / 2);
    ctx.fillText("SETBACK", offsetX + (landW - buildZone.x / 2) * PX_PER_FT, offsetY + landD * PX_PER_FT / 2);
    ctx.fillStyle = "rgba(16,185,129,0.3)";
    ctx.fillText("BUILDABLE", offsetX + landW * PX_PER_FT / 2, offsetY + buildZone.y * PX_PER_FT / 2 + 4);

    // Axis labels
    ctx.fillStyle = "#64748B";
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    for (let x = 0; x <= landW; x += 5) {
      ctx.fillText(`${x}'`, offsetX + x * PX_PER_FT, offsetY - 8);
    }
    ctx.textAlign = "right";
    for (let y = 0; y <= landD; y += 5) {
      ctx.fillText(`${y}'`, offsetX - 8, offsetY + y * PX_PER_FT + 4);
    }

    // Alignment guides
    if ((dragging || resizing) && snapGuides) {
      ctx.strokeStyle = "rgba(250,204,21,0.6)";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (const gy of snapGuides.horizontal) {
        const py = offsetY + gy * PX_PER_FT;
        ctx.beginPath(); ctx.moveTo(offsetX, py); ctx.lineTo(offsetX + landW * PX_PER_FT, py); ctx.stroke();
      }
      for (const gx of snapGuides.vertical) {
        const px = offsetX + gx * PX_PER_FT;
        ctx.beginPath(); ctx.moveTo(px, offsetY); ctx.lineTo(px, offsetY + landD * PX_PER_FT); ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Rooms
    rooms.forEach((room) => {
      const colors = ROOM_COLORS[room.type] || ROOM_COLORS.staircase;
      const isDraggingThis = dragging?.roomId === room.id;
      const isResizingThis = resizing?.roomId === room.id;
      const isSelected = room.id === selectedRoomId;
      const isHovered = room.id === hoveredRoom;

      let rx: number, ry: number, rw: number, rh: number;
      if (isDraggingThis && dragging) {
        rx = offsetX + dragging.ghostX * PX_PER_FT;
        ry = offsetY + dragging.ghostY * PX_PER_FT;
        rw = room.width * PX_PER_FT;
        rh = room.height * PX_PER_FT;
      } else if (isResizingThis && resizing) {
        rx = offsetX + room.x * PX_PER_FT;
        ry = offsetY + room.y * PX_PER_FT;
        rw = resizing.ghostW * PX_PER_FT;
        rh = resizing.ghostH * PX_PER_FT;
      } else {
        rx = offsetX + room.x * PX_PER_FT;
        ry = offsetY + room.y * PX_PER_FT;
        rw = room.width * PX_PER_FT;
        rh = room.height * PX_PER_FT;
      }

      const isInvalid = (isDraggingThis && dragging && !dragging.isValid) ||
                        (isResizingThis && resizing && !resizing.isValid);

      // Ghost outline at original position
      if (isDraggingThis) {
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(offsetX + room.x * PX_PER_FT, offsetY + room.y * PX_PER_FT, room.width * PX_PER_FT, room.height * PX_PER_FT);
        ctx.setLineDash([]);
      }

      // Fill
      ctx.fillStyle = isInvalid ? colors.invalidFill : (isSelected || isDraggingThis) ? colors.fill.replace("0.25", "0.45") : colors.fill;
      ctx.fillRect(rx, ry, rw, rh);

      // Border
      if (isInvalid) { ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 2.5; ctx.setLineDash([6, 3]); }
      else if (isSelected) { ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2.5; ctx.setLineDash([]); }
      else if (isHovered) { ctx.strokeStyle = colors.text; ctx.lineWidth = 2; ctx.setLineDash([]); }
      else { ctx.strokeStyle = colors.stroke; ctx.lineWidth = 1.5; ctx.setLineDash([]); }
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.setLineDash([]);

      // Room label
      ctx.fillStyle = isInvalid ? "#FCA5A5" : colors.text;
      ctx.font = "bold 11px 'Space Grotesk', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(room.label, rx + rw / 2, ry + rh / 2 - 4);

      // Dimensions
      if (showDimensions || isDraggingThis || isResizingThis) {
        const displayW = isResizingThis && resizing ? resizing.ghostW : room.width;
        const displayH = isResizingThis && resizing ? resizing.ghostH : room.height;
        ctx.fillStyle = isInvalid ? "rgba(252,165,165,0.8)" : "rgba(148,163,184,0.8)";
        ctx.font = "9px 'JetBrains Mono', monospace";
        ctx.fillText(`${displayW}'×${displayH}' (${displayW * displayH} sqft)`, rx + rw / 2, ry + rh / 2 + 10);
      }

      // Invalid icon
      if (isInvalid) {
        ctx.fillStyle = "#EF4444";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText("✕", rx + rw - 12, ry + 14);
      }

      // Resize handles
      if (isSelected && !isDraggingThis) {
        ctx.fillStyle = isInvalid ? "#EF4444" : "#3B82F6";
        ctx.fillRect(rx + rw - HANDLE_SIZE / 2, ry + rh - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.fillRect(rx + rw / 2 - HANDLE_SIZE / 2, ry + rh - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.fillRect(rx + rw - HANDLE_SIZE / 2, ry + rh / 2 - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.strokeRect(rx + rw - HANDLE_SIZE / 2, ry + rh - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.strokeRect(rx + rw / 2 - HANDLE_SIZE / 2, ry + rh - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
        ctx.strokeRect(rx + rw - HANDLE_SIZE / 2, ry + rh / 2 - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
      }
    });

    // Entrance direction indicator
    ctx.fillStyle = "#22D3EE";
    ctx.font = "bold 11px 'Space Grotesk', sans-serif";
    ctx.textAlign = "center";
    const entranceLabel = `↑ ${design.entranceDirection.toUpperCase()} (Entrance)`;
    switch (design.entranceDirection) {
      case "north":
        ctx.fillText(entranceLabel, offsetX + landW * PX_PER_FT / 2, offsetY - 18);
        break;
      case "south":
        ctx.fillText(entranceLabel, offsetX + landW * PX_PER_FT / 2, offsetY + landD * PX_PER_FT + 20);
        break;
      case "east":
        ctx.save();
        ctx.translate(offsetX + landW * PX_PER_FT + 20, offsetY + landD * PX_PER_FT / 2);
        ctx.rotate(Math.PI / 2);
        ctx.fillText("→ EAST (Entrance)", 0, 0);
        ctx.restore();
        break;
      case "west":
        ctx.save();
        ctx.translate(offsetX - 20, offsetY + landD * PX_PER_FT / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("← WEST (Entrance)", 0, 0);
        ctx.restore();
        break;
    }

    // Status indicator
    if (dragging) {
      const statusText = dragging.isValid ? "✓ Valid Position" : "✕ Invalid — Overlap or Out of Bounds";
      ctx.fillStyle = dragging.isValid ? "#10B981" : "#EF4444";
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(statusText, offsetX + 4, offsetY + landD * PX_PER_FT + 16);
    }
    if (resizing) {
      const statusText = resizing.isValid ? "✓ Valid Size" : "✕ Invalid — Overlap or Out of Bounds";
      ctx.fillStyle = resizing.isValid ? "#10B981" : "#EF4444";
      ctx.font = "bold 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(statusText, offsetX + 4, offsetY + landD * PX_PER_FT + 16);
    }
  }, [canvasW, canvasH, landW, landD, rooms, selectedRoomId, hoveredRoom, showDimensions,
      design.buildPercentage, design.entranceDirection, buildZone, dragging, resizing, snapGuides, offsetX, offsetY]);

  useEffect(() => { draw(); }, [draw]);

  const getMousePos = useCallback((e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { mx: 0, my: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasW / rect.width;
    const scaleY = canvasH / rect.height;
    return { mx: (e.clientX - rect.left) * scaleX, my: (e.clientY - rect.top) * scaleY };
  }, [canvasW, canvasH]);

  const findRoomAt = useCallback((mx: number, my: number): Room | null => {
    for (let i = rooms.length - 1; i >= 0; i--) {
      const r = rooms[i];
      const rx = offsetX + r.x * PX_PER_FT;
      const ry = offsetY + r.y * PX_PER_FT;
      if (mx >= rx && mx <= rx + r.width * PX_PER_FT && my >= ry && my <= ry + r.height * PX_PER_FT) return r;
    }
    return null;
  }, [rooms, offsetX, offsetY]);

  const getResizeEdge = useCallback((mx: number, my: number, room: Room): ResizeEdge | null => {
    const rx = offsetX + room.x * PX_PER_FT;
    const ry = offsetY + room.y * PX_PER_FT;
    const rw = room.width * PX_PER_FT;
    const rh = room.height * PX_PER_FT;
    const ht = HANDLE_SIZE + 4;
    const nearRight = mx >= rx + rw - ht && mx <= rx + rw + ht;
    const nearBottom = my >= ry + rh - ht && my <= ry + rh + ht;
    const nearMidX = mx >= rx + rw / 2 - ht && mx <= rx + rw / 2 + ht;
    const nearMidY = my >= ry + rh / 2 - ht && my <= ry + rh / 2 + ht;
    if (nearRight && nearBottom) return "br";
    if (nearMidX && nearBottom) return "b";
    if (nearRight && nearMidY) return "r";
    return null;
  }, [offsetX, offsetY]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const { mx, my } = getMousePos(e);
    const room = findRoomAt(mx, my);
    if (room) {
      dispatch({ type: "SELECT_ROOM", roomId: room.id });
      if (room.id === selectedRoomId) {
        const edge = getResizeEdge(mx, my, room);
        if (edge) {
          setResizing({ roomId: room.id, edge, startW: room.width, startH: room.height, ghostW: room.width, ghostH: room.height, isValid: true });
          return;
        }
      }
      const rx = offsetX + room.x * PX_PER_FT;
      const ry = offsetY + room.y * PX_PER_FT;
      setDragging({ roomId: room.id, offsetX: mx - rx, offsetY: my - ry, startX: room.x, startY: room.y, ghostX: room.x, ghostY: room.y, isValid: true });
    } else {
      dispatch({ type: "SELECT_ROOM", roomId: null });
    }
  }, [getMousePos, findRoomAt, dispatch, selectedRoomId, getResizeEdge, offsetX, offsetY]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const { mx, my } = getMousePos(e);
    if (dragging) {
      const room = rooms.find((r) => r.id === dragging.roomId);
      if (!room) return;
      let newX = snapToGrid((mx - dragging.offsetX - offsetX) / PX_PER_FT);
      let newY = snapToGrid((my - dragging.offsetY - offsetY) / PX_PER_FT);
      newX = Math.max(0, Math.min(newX, landW - room.width));
      newY = Math.max(0, Math.min(newY, landD - room.height));
      const bbox: BBox = { x: newX, y: newY, w: room.width, h: room.height };
      const guides = getSnapGuides(bbox, rooms, room.id, SNAP_THRESHOLD);
      for (const gx of guides.vertical) {
        if (Math.abs(newX - gx) < SNAP_THRESHOLD) { newX = gx; break; }
        if (Math.abs(newX + room.width - gx) < SNAP_THRESHOLD) { newX = gx - room.width; break; }
      }
      for (const gy of guides.horizontal) {
        if (Math.abs(newY - gy) < SNAP_THRESHOLD) { newY = gy; break; }
        if (Math.abs(newY + room.height - gy) < SNAP_THRESHOLD) { newY = gy - room.height; break; }
      }
      newX = Math.max(0, Math.min(newX, landW - room.width));
      newY = Math.max(0, Math.min(newY, landD - room.height));
      const candidateBBox: BBox = { x: newX, y: newY, w: room.width, h: room.height };
      const validation = validatePlacement(candidateBBox, rooms, landW, landD, design.buildPercentage, room.id);
      setSnapGuides(guides);
      setDragging((prev) => prev ? { ...prev, ghostX: newX, ghostY: newY, isValid: validation.valid } : null);
    } else if (resizing) {
      const room = rooms.find((r) => r.id === resizing.roomId);
      if (!room) return;
      const constraints = ROOM_CONSTRAINTS[room.type];
      let newW = resizing.startW;
      let newH = resizing.startH;
      if (resizing.edge === "br" || resizing.edge === "r") {
        newW = snapToGrid(Math.max(constraints.minW, (mx - offsetX) / PX_PER_FT - room.x));
        newW = Math.min(newW, landW - room.x);
      }
      if (resizing.edge === "br" || resizing.edge === "b") {
        newH = snapToGrid(Math.max(constraints.minH, (my - offsetY) / PX_PER_FT - room.y));
        newH = Math.min(newH, landD - room.y);
      }
      const candidateBBox: BBox = { x: room.x, y: room.y, w: newW, h: newH };
      const collides = hasCollision(candidateBBox, rooms, room.id);
      const insideLand = isInsideLand(candidateBBox, landW, landD);
      setResizing((prev) => prev ? { ...prev, ghostW: newW, ghostH: newH, isValid: !collides && insideLand } : null);
    } else {
      const room = findRoomAt(mx, my);
      setHoveredRoom(room?.id || null);
    }
  }, [getMousePos, dragging, resizing, rooms, landW, landD, offsetX, offsetY, design.buildPercentage, findRoomAt]);

  const handleMouseUp = useCallback(() => {
    if (dragging) {
      if (dragging.isValid) {
        dispatch({ type: "MOVE_ROOM", roomId: dragging.roomId, x: dragging.ghostX, y: dragging.ghostY });
      } else {
        const room = rooms.find((r) => r.id === dragging.roomId);
        if (room) {
          const nearest = findNearestValidPosition(
            { x: dragging.ghostX, y: dragging.ghostY, w: room.width, h: room.height },
            rooms, landW, landD, design.buildPercentage, room.id
          );
          if (nearest) dispatch({ type: "MOVE_ROOM", roomId: dragging.roomId, x: nearest.x, y: nearest.y });
        }
      }
      setDragging(null);
      setSnapGuides({ horizontal: [], vertical: [] });
    }
    if (resizing) {
      if (resizing.isValid) {
        dispatch({ type: "RESIZE_ROOM", roomId: resizing.roomId, width: resizing.ghostW, height: resizing.ghostH });
      }
      setResizing(null);
    }
  }, [dragging, resizing, dispatch, rooms, landW, landD, design.buildPercentage]);

  const getCursor = () => {
    if (dragging) return "grabbing";
    if (resizing) {
      if (resizing.edge === "br") return "nwse-resize";
      if (resizing.edge === "r") return "ew-resize";
      if (resizing.edge === "b") return "ns-resize";
    }
    if (hoveredRoom) return "grab";
    return "crosshair";
  };

  return (
    <div ref={containerRef} className="relative w-full overflow-auto rounded-xl border border-white/10 bg-[#0a0e17]">
      {showVastu && tipRoom && (
        <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[240px] rounded-lg border border-amber-500/20 bg-amber-500/10 p-2.5">
          <p className="text-[10px] text-amber-300/80 font-mono uppercase tracking-wider mb-0.5">Vastu Tip</p>
          <p className="text-[11px] leading-snug text-amber-100/80">{tipText}</p>
        </div>
      )}
      <canvas
        ref={canvasRef}
        style={{ width: canvasW, height: canvasH, cursor: getCursor() }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      />
    </div>
  );
}
