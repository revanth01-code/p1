"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture,
  Vector2,
  SRGBColorSpace,
  EquirectangularReflectionMapping,
  NoToneMapping,
} from "three";
function paint(w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"));
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
function studio() {
  const tex = paint(1024, 512, (c) => {
    c.fillStyle = "#2e171d";
    c.fillRect(0, 0, 1024, 512);
    for (const [x, w, color] of [
      [0, 110, "#fff6f3"],
      [130, 40, "#ffe6db"],
      [200, 240, "#c69484"],
      [450, 155, "#ffffff"],
      [625, 28, "#fff"],
      [715, 110, "#ffd1ba"],
      [880, 80, "#fff"],
    ]) {
      c.fillStyle = color;
      c.fillRect(x, 0, w, 420);
    }
    c.fillStyle = "#ffebe3";
    c.fillRect(0, 0, 1024, 156);
    c.fillRect(0, 430, 1024, 82);
  });
  tex.mapping = EquirectangularReflectionMapping;
  return tex;
}
function label(p, v) {
  return paint(1536, 768, (c) => {
    c.textAlign = "center";
    c.fillStyle = "#5b1228";
    function line(text, y, size, font = "Arial", x = 768) {
      c.font = size + "px " + font;
      c.fillText(text, x, y);
    }
    line("A L O V I A", 164, 65, "Times New Roman");
    c.fillRect(733, 235, 70, 2);
    line(p.name, 386, 58, "Times New Roman");
    line(p.type.toUpperCase().split("").join(" "), 446, 22);
    line(
      p.sizes[v] + " ml   /   " + (p.sizes[v] / 29.5735).toFixed(2) + " fl oz",
      696,
      28,
    );
    for (const x of [0, 1536]) {
      line("A L O V I A", 225, 34, "Times New Roman", x);
      line("SAMPLE COLLECTION", 343, 26, "Arial", x);
      line("CONCEPT ONLY", 398, 22, "Arial", x);
      for (let i = -19; i < 20; i++) {
        c.fillRect(x + i * 6, 490, Math.abs(i % 4) + 1, 70);
      }
    }
  });
}
function Shape({ points, material }) {
  const profile = useMemo(
    () => points.map(([r, y]) => new Vector2(r, y)),
    [points],
  );
  return (
    <mesh>
      <latheGeometry args={[profile, 80]} />
      <meshStandardMaterial {...material} />
    </mesh>
  );
}
function Vessel({ product: p, variant: v, pose, ready }) {
  const body = useRef(),
    light = useRef(),
    invalidate = useThree((s) => s.invalidate);
  const envMap = useMemo(() => studio(), []);
  const print = useMemo(() => label(p, v), [p, v]);
  useEffect(() => () => print.dispose(), [print]);
  useEffect(() => () => envMap.dispose(), [envMap]);
  useEffect(() => {
    const target = pose.current;
    Object.assign(target, { draw: invalidate });
    invalidate();
    return () => {
      Object.assign(target, { draw: null });
    };
  }, [invalidate, pose]);
  useFrame(({ camera }, delta) => {
    const t = pose.current,
      g = body.current;
    if (!t.visible) return;
    const k = t.instant ? 1 : 1 - Math.exp(-12 * Math.min(delta, 0.08));
    const move = (a, b) => a + (b - a) * k;
    g.rotation.y = move(g.rotation.y, t.angle);
    g.rotation.z = move(g.rotation.z, t.tilt);
    g.rotation.x = move(g.rotation.x, t.pitch);
    g.position.y = move(g.position.y, t.y);
    g.scale.x = g.scale.z = move(g.scale.x, v ? 1.16 : 1);
    camera.position.z = move(camera.position.z, 7.8 / t.zoom);
    light.current.position.x = move(light.current.position.x, t.light);
    if (t.instant) {
      Object.assign(t, { instant: false });
      ready();
    }
    if (
      Math.abs(t.angle - g.rotation.y) +
        Math.abs(t.tilt - g.rotation.z) +
        Math.abs(t.pitch - g.rotation.x) +
        Math.abs(t.y - g.position.y) +
        Math.abs(g.scale.x - (v ? 1.16 : 1)) +
        Math.abs(camera.position.z - 7.8 / t.zoom) +
        Math.abs(light.current.position.x - t.light) >
      0.001
    )
      invalidate();
  });
  const metal = {
    envMap,
    metalness: 1,
    roughness: 0.14,
    color: "#ffd3c1",
    envMapIntensity: 1.32,
  };
  const glass = {
    envMap,
    roughness: 0.23,
    metalness: 0.13,
    color: p.tone,
    envMapIntensity: 0.54,
  };
  return (
    <>
      <ambientLight intensity={1.18} />
      <directionalLight ref={light} position={[-4, 6, 5]} intensity={1.65} />
      <directionalLight position={[5, 2, -3]} intensity={2.4} color="#ffdfd3" />
      <group ref={body} rotation-order="ZXY">
        <Shape
          points={[
            [0, -2],
            [0.65, -2],
            [0.708, -1.98],
            [0.74, -1.92],
            [0.74, 0.45],
            [0.73, 0.54],
            [0.69, 0.603],
            [0.62, 0.64],
            [0.44, 0.67],
            [0.41, 0.75],
            [0.41, 0.84],
            [0, 0.84],
          ]}
          material={glass}
        />
        <Shape
          points={[
            [0.736, -1.84],
            [0.748, -1.88],
            [0.745, -1.96],
            [0.71, -2.01],
            [0.62, -2.02],
            [0, -2.02],
          ].reverse()}
          material={{ ...metal, color: p.tone, roughness: 0.21 }}
        />
        <mesh position={[0, -0.695, 0]}>
          <cylinderGeometry args={[0.742, 0.742, 2.32, 96, 1, true, Math.PI]} />
          <meshBasicMaterial map={print} transparent depthWrite={false} />
        </mesh>
        <Shape
          points={[
            [0, 0.715],
            [0.495, 0.715],
            [0.52, 0.735],
            [0.52, 0.79],
            [0.509, 0.8],
            [0.522, 0.81],
            [0.522, 1.27],
            [0.51, 1.3],
            [0.29, 1.31],
            [0, 1.31],
          ]}
          material={metal}
        />
        <Shape
          points={[
            [0, 1.3],
            [0.3, 1.3],
            [0.29, 1.34],
            [0.251, 1.38],
            [0.24, 1.84],
            [0.228, 1.91],
            [0.2, 1.97],
            [0.15, 2.02],
            [0.09, 2.05],
            [0, 2.065],
          ]}
          material={{
            color: "#fff4eb",
            roughness: 0.55,
            envMap,
            envMapIntensity: 0.35,
          }}
        />
      </group>
    </>
  );
}
export default function Bottle(props) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      flat
      gl={{ alpha: true, antialias: true, toneMapping: NoToneMapping }}
      camera={{ position: [0, 0, 7.8], fov: 36 }}
      frameloop="demand"
      onCreated={({ gl }) =>
        gl.domElement.addEventListener("webglcontextlost", props.fail, {
          once: true,
        })
      }
    >
      <Vessel {...props} />
    </Canvas>
  );
}
