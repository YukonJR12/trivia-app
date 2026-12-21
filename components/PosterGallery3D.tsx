"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { MathUtils, type Group, type PerspectiveCamera } from "three";
import type { Film } from "@/data/films";
import type { PosterFonts } from "@/lib/posterArt";
import { POSTER_HEIGHT, PosterCard3D } from "./PosterCard3D";

type GalleryMode = "intro" | "quiz";

type PosterGallery3DProps = {
  films: Film[];
  /** Film to rotate to the front, or `null` to keep drifting. */
  focusFilmId: string | null;
  /** "intro": posters sweep past under a moving spotlight. "quiz": a calm wall with the front poster lit. */
  mode: GalleryMode;
};

const RADIUS = 11;
const CAMERA_Z = 5;
const DISTANCE = RADIUS + CAMERA_Z; // camera to the front poster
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

/** The posters are drawn with the page's own fonts, so wait until those are ready. */
function usePosterFonts(): PosterFonts | null {
  const [fonts, setFonts] = useState<PosterFonts | null>(null);
  useEffect(() => {
    let alive = true;
    const css = getComputedStyle(document.documentElement);
    const display = css.getPropertyValue("--font-bodoni").trim() || "Didot, serif";
    const label = css.getPropertyValue("--font-jost").trim() || "sans-serif";
    const ready = Promise.all([
      document.fonts.load(`700 80px ${display}`),
      document.fonts.load(`italic 500 46px ${display}`),
      document.fonts.load(`500 19px ${label}`),
    ]).catch(() => undefined);
    const timeout = new Promise((resolve) => setTimeout(resolve, 2500));
    Promise.race([ready, timeout]).then(() => {
      if (alive) setFonts({ display, label });
    });
    return () => {
      alive = false;
    };
  }, []);
  return fonts;
}

/** Sizes the view so a poster fills a set share of the space, whatever its shape. */
function Framing({ mode }: { mode: GalleryMode }) {
  const size = useThree((s) => s.size);
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { camera, invalidate } = get();
    const cam = camera as PerspectiveCamera;
    const aspect = size.width / size.height;
    const share = mode === "intro" ? 0.46 : 0.56; // poster height as a share of the view
    const minWidth = mode === "intro" ? 0 : 5.4; // room for the front poster and part of its neighbours
    const viewHeight = Math.max(POSTER_HEIGHT / share, minWidth / aspect);
    cam.fov = MathUtils.radToDeg(2 * Math.atan(viewHeight / 2 / DISTANCE));
    // Sit a little low in quiz mode, so the posters ride high and leave room for the reflection.
    cam.position.y = mode === "intro" ? 0 : -viewHeight * 0.07;
    cam.clearViewOffset();
    cam.updateProjectionMatrix();
    invalidate();
  }, [size, mode, get]);
  return null;
}

type WallProps = PosterGallery3DProps & { fonts: PosterFonts; reducedMotion: boolean };

function Wall({ films, focusFilmId, mode, fonts, reducedMotion }: WallProps) {
  const wall = useRef<Group>(null);
  const spot = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  const step = TAU / films.length;
  const focusIndex = focusFilmId ? films.findIndex((f) => f.id === focusFilmId) : -1;

  useEffect(() => invalidate(), [focusIndex, mode, reducedMotion, invalidate]);

  useFrame(({ clock }, delta) => {
    const g = wall.current;
    if (!g) return;
    const d = Math.min(delta, 0.1);

    // The spotlight wanders on the opening screen, and rests on the front poster in the quiz.
    spot.current =
      mode === "intro" && !reducedMotion
        ? 0.42 * Math.sin(clock.elapsedTime * 0.45)
        : reducedMotion
          ? 0
          : MathUtils.damp(spot.current, 0, 3, d);

    if (focusIndex < 0) {
      if (!reducedMotion) g.rotation.y += (mode === "intro" ? 0.11 : 0.03) * d;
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
    <group ref={wall} rotation-y={Math.PI + step / 2}>
      {films.map((film, i) => {
        const angle = i * step;
        return (
          <PosterCard3D
            key={film.id}
            film={film}
            index={i}
            total={films.length}
            fonts={fonts}
            position={[RADIUS * Math.sin(angle), 0, -RADIUS * Math.cos(angle)]}
            rotationY={-angle}
            focused={i === focusIndex}
            reducedMotion={reducedMotion}
            spot={spot}
          />
        );
      })}
    </group>
  );
}

export default function PosterGallery3D({ films, focusFilmId, mode }: PosterGallery3DProps) {
  const [supported] = useState(webglAvailable);
  const [dpr, setDpr] = useState(1.75);
  const reducedMotion = usePrefersReducedMotion();
  const fonts = usePosterFonts();

  if (!supported || !fonts) return null;

  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, dpr]}
      camera={{ fov: 24, position: [0, 0, CAMERA_Z], near: 0.1, far: 60 }}
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      {/* The page's own dark room shows through; these lights only catch the metal frames. */}
      <ambientLight intensity={0.5} />
      <spotLight
        position={[0, 7, 3]}
        angle={0.5}
        penumbra={1}
        intensity={3}
        decay={0}
        color="#ffdca3"
      />
      <directionalLight position={[-4, 3, 8]} intensity={0.6} color="#ffe9c4" />
      <Framing mode={mode} />
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Wall
        films={films}
        focusFilmId={focusFilmId}
        mode={mode}
        fonts={fonts}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
