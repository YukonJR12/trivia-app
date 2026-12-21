"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { MathUtils, type Group, type PerspectiveCamera } from "three";
import type { FilmWithPoster } from "@/lib/tmdb";
import { PosterCard3D } from "./PosterCard3D";

type PosterGallery3DProps = {
  films: FilmWithPoster[];
  /** Film to rotate to the front, or `null` to keep drifting. */
  focusFilmId: string | null;
};

const RADIUS = 11;
const CAMERA_Z = 5;
const SPIN = 0.035; // radians per second
const TAU = Math.PI * 2;

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(motionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
}

/** Moves the centre of the view out from under the quiz: right on wide screens, up on narrow ones. */
function Framing() {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { camera, invalidate } = get();
    const cam = camera as PerspectiveCamera;
    const wide = size.width >= 1024;
    cam.fov = wide ? 38 : size.width < size.height ? 58 : 44;
    cam.setViewOffset(
      size.width,
      size.height,
      wide ? -size.width * 0.2 : 0,
      wide ? 0 : size.height * 0.33,
      size.width,
      size.height,
    );
    cam.updateProjectionMatrix();
    invalidate();
  }, [size, get]);
  return null;
}

function Wall({ films, focusFilmId, reducedMotion }: PosterGallery3DProps & { reducedMotion: boolean }) {
  const wall = useRef<Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const step = TAU / films.length;
  const focusIndex = focusFilmId ? films.findIndex((f) => f.id === focusFilmId) : -1;

  useEffect(() => invalidate(), [focusIndex, reducedMotion, invalidate]);

  useFrame((_, delta) => {
    const g = wall.current;
    if (!g) return;
    const d = Math.min(delta, 0.1);
    if (focusIndex < 0) {
      if (!reducedMotion) g.rotation.y += SPIN * d;
      return;
    }
    // Nearest full-turn equivalent of the target, so the wall takes the short way round.
    const base = focusIndex * step;
    const target = base + TAU * Math.round((g.rotation.y - base) / TAU);
    // Uses the real frame time (not the clamped one) so the turn still lands on slow devices.
    g.rotation.y = reducedMotion ? target : MathUtils.damp(g.rotation.y, target, 3, Math.min(delta, 1));
  });

  return (
    // Starts half a turn away from the first film, between two posters.
    <group ref={wall} rotation-y={Math.PI}>
      {films.map((film, i) => {
        const angle = i * step;
        return (
          <PosterCard3D
            key={film.id}
            title={film.title}
            year={film.year}
            label={`${String(i + 1).padStart(2, "0")} / ${films.length}`}
            posterUrl={film.posterUrl}
            position={[RADIUS * Math.sin(angle), 0, -RADIUS * Math.cos(angle)]}
            rotationY={-angle}
            focused={i === focusIndex}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}

export default function PosterGallery3D({ films, focusFilmId }: PosterGallery3DProps) {
  const [supported] = useState(webglAvailable);
  const [eventSource] = useState(() => document.body);
  const [dpr, setDpr] = useState(1.5);
  const reducedMotion = usePrefersReducedMotion();

  if (!supported) return null;

  return (
    <Canvas
      aria-hidden="true"
      className="!fixed inset-0"
      style={{ position: "fixed" }}
      dpr={[1, dpr]}
      camera={{ fov: 38, position: [0, 0, CAMERA_Z], near: 0.1, far: 60 }}
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      eventSource={eventSource}
      eventPrefix="client"
    >
      <color attach="background" args={["#000000"]} />
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#fff4d6", "#0a0a0a", 0.6]} />
      <pointLight position={[0, 3, 2]} intensity={1.6} decay={0} color="#ffe9b8" />
      <directionalLight position={[-4, 5, 8]} intensity={0.5} />
      <Framing />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Wall films={films} focusFilmId={focusFilmId} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
