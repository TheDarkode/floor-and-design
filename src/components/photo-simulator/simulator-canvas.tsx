"use client";

import type Konva from "konva";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Circle,
  Group,
  Image as KonvaImage,
  Layer,
  Line,
  Rect,
  Stage,
  Text,
} from "react-konva";
import useImage from "use-image";
import {
  getSurfaceAccentColor,
  isNearFirstPoint,
  toKonvaPoints,
} from "@/features/simulator/engines/SurfaceEngine";
import { useSimulatorStore } from "@/features/simulator/store/simulatorStore";
import type {
  Point2D,
  RenderedSurfaceTexture,
  SimulatorProduct,
} from "@/features/simulator/types/simulator.types";
import {
  getPolygonCentroid,
  stageToImagePoint,
} from "@/features/simulator/utils/coordinates";

type SimulatorCanvasProps = {
  products: SimulatorProduct[];
  renderedTextures: Record<string, RenderedSurfaceTexture>;
};

export function SimulatorCanvas({
  products,
  renderedTextures,
}: SimulatorCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const lastDragPosRef = useRef<Point2D | null>(null);

  const [containerSize, setContainerSize] = useState({ width: 800, height: 540 });
  const [hoverPoint, setHoverPoint] = useState<Point2D | null>(null);

  const photo = useSimulatorStore((s) => s.photo);
  const surfaces = useSimulatorStore((s) => s.surfaces);
  const activeTool = useSimulatorStore((s) => s.activeTool);
  const selectedSurfaceId = useSimulatorStore((s) => s.selectedSurfaceId);
  const draftPoints = useSimulatorStore((s) => s.draftPoints);
  const activeProductSlug = useSimulatorStore((s) => s.activeProductSlug);
  const zoom = useSimulatorStore((s) => s.zoom);
  const pan = useSimulatorStore((s) => s.pan);
  const compareMode = useSimulatorStore((s) => s.compareMode);
  const compareSplit = useSimulatorStore((s) => s.compareSplit);

  const selectSurface = useSimulatorStore((s) => s.selectSurface);
  const addDraftPoint = useSimulatorStore((s) => s.addDraftPoint);
  const commitDraftSurface = useSimulatorStore((s) => s.commitDraftSurface);
  const updateSurfaceVertex = useSimulatorStore((s) => s.updateSurfaceVertex);
  const updatePerspectiveCorner = useSimulatorStore(
    (s) => s.updatePerspectiveCorner,
  );
  const moveSurface = useSimulatorStore((s) => s.moveSurface);
  const pushHistoryCheckpoint = useSimulatorStore(
    (s) => s.pushHistoryCheckpoint,
  );
  const setZoom = useSimulatorStore((s) => s.setZoom);
  const setPan = useSimulatorStore((s) => s.setPan);

  const [bgImage] = useImage(photo?.previewUrl ?? "", "anonymous");

  // Keep stage dimensions responsive to container size (use clientWidth/Height
  // and absolute stage wrapper so Konva canvas never triggers a ResizeObserver loop)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const nextW = Math.floor(el.clientWidth);
      const nextH = Math.floor(el.clientHeight);
      if (nextW > 0 && nextH > 0) {
        setContainerSize((prev) =>
          prev.width === nextW && prev.height === nextH
            ? prev
            : { width: nextW, height: nextH },
        );
      }
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const viewport = useMemo(() => {
    if (!photo) {
      return { fitScale: 1, effectiveScale: 1, offsetX: 0, offsetY: 0 };
    }
    const pad = 24;
    const availW = Math.max(100, containerSize.width - pad * 2);
    const availH = Math.max(100, containerSize.height - pad * 2);
    const fitScale = Math.min(
      availW / photo.originalWidth,
      availH / photo.originalHeight,
    );
    const effectiveScale = fitScale * zoom;
    const drawnW = photo.originalWidth * effectiveScale;
    const drawnH = photo.originalHeight * effectiveScale;
    const offsetX = (containerSize.width - drawnW) / 2 + pan.x;
    const offsetY = (containerSize.height - drawnH) / 2 + pan.y;
    return { fitScale, effectiveScale, offsetX, offsetY };
  }, [photo, containerSize, zoom, pan]);

  if (!photo) return null;

  const activeProduct =
    products.find((p) => p.slug === activeProductSlug) ?? products[0] ?? null;

  const isDrawing = activeTool === "floor" || activeTool === "wall";
  const handleRadius = 7 / viewport.effectiveScale;
  const strokeUnit = 2 / viewport.effectiveScale;

  function getPointerImagePoint(): Point2D | null {
    const stage = stageRef.current;
    if (!stage || !photo) return null;
    const pointer = stage.getPointerPosition();
    if (!pointer) return null;
    return stageToImagePoint(
      pointer,
      { x: viewport.offsetX, y: viewport.offsetY },
      viewport.effectiveScale,
      photo.originalWidth,
      photo.originalHeight,
    );
  }

  function handleStageClick(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if (!photo) return;
    const imgPt = getPointerImagePoint();
    if (!imgPt) return;

    if (isDrawing) {
      if (isNearFirstPoint(imgPt, draftPoints, viewport.effectiveScale)) {
        commitDraftSurface(activeTool, activeProduct);
        setHoverPoint(null);
        return;
      }
      addDraftPoint(imgPt);
      return;
    }

    // In select mode, clicking on the background deselects current surface
    if (e.target === e.target.getStage() || e.target.name() === "bg-photo") {
      selectSurface(null);
    }
  }

  function handleStageDblClick() {
    if (!isDrawing || draftPoints.length < 3) return;
    commitDraftSurface(
      activeTool as "floor" | "wall",
      activeProduct,
    );
    setHoverPoint(null);
  }

  function handleStageMouseMove() {
    if (!isDrawing) {
      if (hoverPoint) setHoverPoint(null);
      return;
    }
    const pt = getPointerImagePoint();
    if (pt) setHoverPoint(pt);
  }

  function handleWheel(e: Konva.KonvaEventObject<WheelEvent>) {
    e.evt.preventDefault();
    const scaleBy = 1.08;
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const nextZoom = direction > 0 ? zoom * scaleBy : zoom / scaleBy;
    setZoom(nextZoom);
  }

  const snapCloseActive =
    isDrawing &&
    hoverPoint !== null &&
    isNearFirstPoint(hoverPoint, draftPoints, viewport.effectiveScale);

  const compareClipWidth = compareMode
    ? photo.originalWidth * (1 - compareSplit)
    : photo.originalWidth;
  const compareClipX = compareMode ? photo.originalWidth * compareSplit : 0;

  return (
    <div
      ref={containerRef}
      className="relative h-[440px] w-full overflow-hidden rounded-2xl border border-ink/10 bg-sand/40 sm:h-[560px]"
    >
      <div className="absolute inset-0">
        <Stage
        ref={stageRef}
        width={containerSize.width}
        height={containerSize.height}
        x={viewport.offsetX}
        y={viewport.offsetY}
        scaleX={viewport.effectiveScale}
        scaleY={viewport.effectiveScale}
        draggable={activeTool === "select"}
        onDragEnd={(e) => {
          if (e.target !== e.target.getStage()) return;
          const stage = e.target;
          const baseOffsetX =
            (containerSize.width - photo.originalWidth * viewport.effectiveScale) /
            2;
          const baseOffsetY =
            (containerSize.height -
              photo.originalHeight * viewport.effectiveScale) /
            2;
          setPan({
            x: stage.x() - baseOffsetX,
            y: stage.y() - baseOffsetY,
          });
        }}
        onClick={handleStageClick}
        onTap={handleStageClick}
        onDblClick={handleStageDblClick}
        onDblTap={handleStageDblClick}
        onMouseMove={handleStageMouseMove}
        onWheel={handleWheel}
        style={{ cursor: isDrawing ? "crosshair" : "grab" }}
      >
        {/* Layer 1: BackgroundLayer (original photograph) */}
        <Layer name="BackgroundLayer">
          {bgImage && (
            <KonvaImage
              name="bg-photo"
              image={bgImage}
              x={0}
              y={0}
              width={photo.originalWidth}
              height={photo.originalHeight}
            />
          )}
        </Layer>

        {/* Layer 2: SurfaceLayer (translucent polygons when awaiting texture or selected) */}
        <Layer name="SurfaceLayer">
          <Group
            clipX={compareClipX}
            clipY={0}
            clipWidth={compareClipWidth}
            clipHeight={photo.originalHeight}
          >
            {surfaces.map((surface) => {
              const hasTexture = Boolean(renderedTextures[surface.id]);
              const isSelected = surface.id === selectedSurfaceId;
              const accent = getSurfaceAccentColor(surface);
              return (
                <Line
                  key={surface.id}
                  points={toKonvaPoints(surface.points)}
                  closed
                  fill={hasTexture ? "transparent" : `${accent}33`}
                  stroke={isSelected ? accent : `${accent}99`}
                  strokeWidth={isSelected ? strokeUnit * 1.3 : strokeUnit * 0.8}
                  dash={hasTexture ? undefined : [8 * strokeUnit, 4 * strokeUnit]}
                  onClick={(e) => {
                    if (isDrawing) return;
                    e.cancelBubble = true;
                    selectSurface(surface.id);
                  }}
                />
              );
            })}
          </Group>
        </Layer>

        {/* Layer 3 & 4: TextureLayer + EffectsLayer (perspective-warped & masked tile textures + blend/opacity) */}
        <Layer name="TextureLayer">
          <Group
            clipX={compareClipX}
            clipY={0}
            clipWidth={compareClipWidth}
            clipHeight={photo.originalHeight}
          >
            {surfaces.map((surface) => {
              const rendered = renderedTextures[surface.id];
              if (!rendered) return null;
              return (
                <KonvaImage
                  key={surface.id}
                  image={rendered.canvas}
                  x={rendered.bbox.minX}
                  y={rendered.bbox.minY}
                  width={rendered.bbox.width}
                  height={rendered.bbox.height}
                  opacity={surface.tileConfig.opacity}
                  globalCompositeOperation={
                    surface.tileConfig.blendMultiply ? "multiply" : "source-over"
                  }
                  onClick={(e) => {
                    if (isDrawing) return;
                    e.cancelBubble = true;
                    selectSurface(surface.id);
                  }}
                />
              );
            })}
          </Group>
        </Layer>

        {/* Layer 4b: EffectsLayer (comparison divider + subtle labels) */}
        <Layer name="EffectsLayer" listening={false}>
          {compareMode && (
            <>
              <Line
                points={[
                  compareClipX,
                  0,
                  compareClipX,
                  photo.originalHeight,
                ]}
                stroke="#ffffff"
                strokeWidth={strokeUnit * 1.5}
              />
              <Rect
                x={Math.max(12, compareClipX - 72 * strokeUnit)}
                y={14 * strokeUnit}
                width={60 * strokeUnit}
                height={20 * strokeUnit}
                cornerRadius={10 * strokeUnit}
                fill="rgba(30,27,22,0.75)"
              />
              <Text
                x={Math.max(12, compareClipX - 64 * strokeUnit)}
                y={18 * strokeUnit}
                text="Avant"
                fontSize={10 * strokeUnit}
                fill="#f7f1e8"
              />
            </>
          )}
        </Layer>

        {/* Layer 5: InteractionLayer (selection handles, polygon move, perspective corners, draft drawing) */}
        <Layer name="InteractionLayer">
          {!compareMode &&
            surfaces.map((surface) => {
              if (surface.id !== selectedSurfaceId) return null;
              const accent = getSurfaceAccentColor(surface);
              const centroid = getPolygonCentroid(surface.points);

              return (
                <Group key={`controls-${surface.id}`}>
                  {/* Draggable hit-body to reposition entire surface */}
                  <Line
                    points={toKonvaPoints(surface.points)}
                    closed
                    fill="rgba(255,255,255,0.01)"
                    stroke={accent}
                    strokeWidth={strokeUnit * 1.2}
                    draggable={activeTool === "select"}
                    onDragStart={(e) => {
                      e.cancelBubble = true;
                      pushHistoryCheckpoint();
                      lastDragPosRef.current = { x: e.target.x(), y: e.target.y() };
                    }}
                    onDragMove={(e) => {
                      e.cancelBubble = true;
                      const prev = lastDragPosRef.current ?? { x: 0, y: 0 };
                      const dx = e.target.x() - prev.x;
                      const dy = e.target.y() - prev.y;
                      e.target.position({ x: 0, y: 0 });
                      lastDragPosRef.current = { x: 0, y: 0 };
                      if (dx !== 0 || dy !== 0) {
                        moveSurface(surface.id, dx, dy, false);
                      }
                    }}
                    onDragEnd={(e) => {
                      e.cancelBubble = true;
                      e.target.position({ x: 0, y: 0 });
                      lastDragPosRef.current = null;
                    }}
                  />

                  {/* Surface label */}
                  <Text
                    x={centroid.x - 24 * strokeUnit}
                    y={centroid.y - 8 * strokeUnit}
                    text={surface.name}
                    fontSize={11 * strokeUnit}
                    fontStyle="bold"
                    fill="#ffffff"
                    shadowColor="#1e1b16"
                    shadowBlur={4}
                    listening={false}
                  />

                  {/* Polygon vertex handles */}
                  {surface.points.map((pt, idx) => (
                    <Circle
                      key={`v-${surface.id}-${idx}`}
                      x={pt.x}
                      y={pt.y}
                      radius={handleRadius}
                      fill="#f7f1e8"
                      stroke={accent}
                      strokeWidth={strokeUnit}
                      draggable
                      onDragStart={(e) => {
                        e.cancelBubble = true;
                        pushHistoryCheckpoint();
                      }}
                      onDragMove={(e) => {
                        e.cancelBubble = true;
                        updateSurfaceVertex(
                          surface.id,
                          idx,
                          { x: e.target.x(), y: e.target.y() },
                          false,
                        );
                      }}
                      onDragEnd={(e) => {
                        e.cancelBubble = true;
                      }}
                    />
                  ))}

                  {/* Extra 4-point perspective reference handles when polygon has != 4 points */}
                  {surface.points.length !== 4 && (
                    <>
                      <Line
                        points={toKonvaPoints(surface.perspectiveQuad)}
                        closed
                        stroke="#1f6f6b"
                        strokeWidth={strokeUnit * 0.8}
                        dash={[6 * strokeUnit, 4 * strokeUnit]}
                        listening={false}
                      />
                      {surface.perspectiveQuad.map((qPt, qIdx) => (
                        <Circle
                          key={`q-${surface.id}-${qIdx}`}
                          x={qPt.x}
                          y={qPt.y}
                          radius={handleRadius * 0.85}
                          fill="#1f6f6b"
                          stroke="#f7f1e8"
                          strokeWidth={strokeUnit * 0.9}
                          draggable
                          onDragStart={(e) => {
                            e.cancelBubble = true;
                            pushHistoryCheckpoint();
                          }}
                          onDragMove={(e) => {
                            e.cancelBubble = true;
                            updatePerspectiveCorner(
                              surface.id,
                              qIdx as 0 | 1 | 2 | 3,
                              { x: e.target.x(), y: e.target.y() },
                              false,
                            );
                          }}
                          onDragEnd={(e) => {
                            e.cancelBubble = true;
                          }}
                        />
                      ))}
                    </>
                  )}
                </Group>
              );
            })}

          {/* Active draft polygon while drawing */}
          {isDrawing && draftPoints.length > 0 && (
            <Group listening={false}>
              <Line
                points={toKonvaPoints(
                  hoverPoint ? [...draftPoints, hoverPoint] : draftPoints,
                )}
                stroke={activeTool === "floor" ? "#c15f3c" : "#1f6f6b"}
                strokeWidth={strokeUnit * 1.2}
                dash={[6 * strokeUnit, 4 * strokeUnit]}
              />
              {draftPoints.map((pt, idx) => {
                const isFirstSnap = idx === 0 && snapCloseActive;
                return (
                  <Circle
                    key={`draft-${idx}`}
                    x={pt.x}
                    y={pt.y}
                    radius={isFirstSnap ? handleRadius * 1.45 : handleRadius * 0.9}
                    fill={
                      isFirstSnap
                        ? "#c15f3c"
                        : idx === 0
                          ? "#1f6f6b"
                          : "#f7f1e8"
                    }
                    stroke="#1e1b16"
                    strokeWidth={strokeUnit * 0.9}
                  />
                );
              })}
            </Group>
          )}
        </Layer>
      </Stage>
      </div>

      {/* Bottom floating zoom & drawing hints */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto rounded-full bg-ink/80 px-3 py-1.5 text-xs text-cream backdrop-blur">
          {isDrawing
            ? draftPoints.length < 3
              ? `Cliquez sur la photo pour placer les points (${draftPoints.length}/3 min)`
              : "Cliquez sur le 1er point ou double-cliquez pour fermer la surface"
            : "Molette pour zoomer · Glissez sur la photo pour déplacer"}
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-ink/15 bg-cream/90 px-2 py-1 text-xs shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => setZoom(zoom - 0.2)}
            className="rounded-full px-2 py-0.5 hover:bg-sand"
            aria-label="Dézoomer"
          >
            −
          </button>
          <span className="min-w-10 text-center font-medium">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom(zoom + 0.2)}
            className="rounded-full px-2 py-0.5 hover:bg-sand"
            aria-label="Zoomer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="rounded-full px-2 py-0.5 text-ink/70 hover:bg-sand hover:text-ink"
          >
            Ajuster
          </button>
        </div>
      </div>
    </div>
  );
}
