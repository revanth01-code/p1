"use client";
import { pixelRatioLimit } from "./rendering";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Vector3,
  Vector2,
  CatmullRomCurve3,
  MathUtils,
  CanvasTexture,
  EquirectangularReflectionMapping,
  SRGBColorSpace,
} from "three";

const { sin, PI } = Math;
function Thread({ points, radius = 0.012, color = "#fbc487" }) {
  const curve = useMemo(() => new CatmullRomCurve3(points), [points]);
  return (
    <mesh>
      <tubeGeometry
        args={[curve, Math.max(16, points.length * 2), radius, 12, false]}
      />
      <meshStandardMaterial color={color} metalness={0.1} roughness={0.24} />
    </mesh>
  );
}
function studio() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#472327";
  ctx.fillRect(0, 0, 512, 256);
  for (const [x, y, w, h, col] of [
    [0, 0, 512, 78, "#fff4e3"],
    [33, 68, 78, 122, "#fff"],
    [162, 0, 9, 256, "#ffd3aa"],
    [300, 92, 108, 56, "#fff6e3"],
    [465, 0, 20, 200, "#fff"],
    [0, 202, 512, 54, "#f9c0ae"],
  ]) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }
  const map = new CanvasTexture(c);
  map.mapping = EquirectangularReflectionMapping;
  map.colorSpace = SRGBColorSpace;
  return map;
}

function Bevel() {
  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.055), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <primitive object={geometry} attach="geometry" />;
}
const profiles = {
  femur: [
    [0, -0.5],
    [1.08, -0.49],
    [1, -0.36],
    [0.78, -0.25],
    [0.62, -0.08],
    [0.59, 0.19],
    [0.65, 0.5],
    [0, 0.5],
  ],
  shin: [
    [0, -0.5],
    [0.56, -0.5],
    [0.48, -0.18],
    [0.58, 0.15],
    [0.79, 0.28],
    [1.26, 0.4],
    [1.28, 0.48],
    [0, 0.5],
  ],
};
for (const key of Object.keys(profiles))
  profiles[key] = profiles[key].map((p) => new Vector2(...p));
function Solid({ at, size, color = "#f4e1c7", shape = "sphere", metal = 0 }) {
  return (
    <mesh position={at} scale={size}>
      {shape === "sphere" ? (
        <sphereGeometry args={size[0] < 0.2 ? [1, 20, 14] : [1, 28, 18]} />
      ) : shape === "box" ? (
        <Bevel />
      ) : profiles[shape] ? (
        <latheGeometry args={[profiles[shape], 48]} />
      ) : (
        <cylinderGeometry args={[1, 1, 1, 48]} />
      )}
      <meshStandardMaterial
        color={color}
        roughness={metal ? 0.24 : 0.5}
        metalness={metal}
      />
    </mesh>
  );
}
function Skin({ hair }) {
  return (
    <group position={[0, -0.28, 0]}>
      {[
        [0.74, 0.18, "#d98e64"],
        [0.01, 1.28, "#e59788"],
        [-0.9, 0.54, "#efbd72"],
      ].map(([y, h, c]) => (
        <Solid
          key={y}
          shape="box"
          at={[0, y, 0]}
          size={[3.6, h, 1.9]}
          color={c}
        />
      ))}
      {hair &&
        [-1.28, -0.52, 0.32, 1.07].map((x, i) => (
          <Thread
            key={"back" + i}
            color="#40262b"
            radius={0.035}
            points={[
              [x, 0.79, -0.45],
              [x + 0.13, 1.26, -0.45],
              [x + 0.38, 1.67 + 0.19 * sin(i), -0.48],
              [x + 0.55, 1.73 + 0.19 * sin(i), -0.48],
            ].map((v) => new Vector3(...v))}
          />
        ))}
      {Array.from({ length: 12 }, (_, i) => (
        <Solid
          key={i}
          at={[-1.65 + 0.3 * i, -0.9 + 0.045 * sin(i * 3), 0.95]}
          size={[0.17, 0.22, 0.09]}
          color={i % 2 ? "#f5c675" : "#ffd993"}
        />
      ))}
      {[-1.26, 1.26].map((x) => (
        <group key={x}>
          {[0, 1].map((k) => (
            <Thread
              key={k}
              radius={0.026}
              color={k ? "#376483" : "#b84445"}
              points={Array.from(
                { length: 25 },
                (_, j) =>
                  new Vector3(
                    x - 0.45 + j * 0.036,
                    -0.43 + k * 0.1 + 0.025 * sin(j * 0.6),
                    0.97,
                  ),
              )}
            />
          ))}
          {[-0.3, 0, 0.3].map((d) => (
            <Thread
              key={d}
              radius={0.014}
              color="#a04642"
              points={[
                [x + d, -0.43, 0.98],
                [x + d + 0.02, 0.22, 0.98],
                [x + d + 0.07, 0.37, 0.98],
                [x + d + 0.12, 0.2, 0.98],
                [x + d + 0.14, -0.34, 0.98],
              ].map((a) => new Vector3(...a))}
            />
          ))}
        </group>
      ))}
      {(hair ? [-1.12, -0.25, 0.68] : [-0.16]).map((x, i) => (
        <group key={x}>
          <Thread
            radius={0.117}
            color="#ae5148"
            points={[
              [x, -0.44, 1],
              [x + 0.05, 0.12, 1],
              [x + 0.25, 0.78, 0.95],
            ].map((a) => new Vector3(...a))}
          />
          <Solid at={[x, -0.42, 1]} size={[0.16, 0.23, 0.13]} color="#883736" />
          <Thread
            radius={0.05}
            color="#321920"
            points={[
              [x, -0.44, 1.13],
              [x + 0.05, 0.12, 1.13],
              [x + 0.25, 0.78, 1.04],
              [x + 0.38, 1.15, 0.95],
              [x + 0.7, (hair ? 2 : 1.44) - i * 0.09, 0.84],
            ].map((a) => new Vector3(...a))}
          />
          <Solid
            at={[x, -0.43, 1.12]}
            size={[0.09, 0.14, 0.076]}
            color="#462427"
          />
        </group>
      ))}
    </group>
  );
}
function Handpiece() {
  return (
    <group rotation={[0.25, 0, -0.78]}>
      {[
        [1.2, 0.38, 0.7, "#eef2f4"],
        [0.76, 0.44, 0.18, "#9fa8b3"],
        [0.58, 0.4, 0.18, "#561328"],
        [-0.28, 0.33, 1.56, "#f9fafc"],
        [-1.12, 0.29, 0.15, "#8f9aa4"],
        [-1.32, 0.19, 0.26, "#45424a"],
      ].map(([y, r, h, c]) => (
        <Solid
          key={y}
          shape="tube"
          at={[0, y, 0]}
          size={[r, h, r]}
          color={c}
          metal={0.38}
        />
      ))}
      <Solid
        at={[0, 1.18, 0.35]}
        shape="box"
        size={[0.66, 0.61, 0.53]}
        color="#aab4bf"
        metal={0.7}
      />
      <Solid
        at={[0, 1.18, 0.63]}
        shape="box"
        size={[0.49, 0.32, 0.04]}
        color="#23586a"
        metal={0.6}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <mesh
          key={i}
          rotation={[PI / 2, 0, 0]}
          position={[0, -0.48 - i * 0.057, 0]}
        >
          <torusGeometry args={[0.33, 0.009, 6, 40]} />
          <meshStandardMaterial
            color="#bfc6ce"
            metalness={0.4}
            roughness={0.32}
          />
        </mesh>
      ))}
      <Solid at={[0, 0.05, 0.31]} size={[0.105, 0.21, 0.05]} color="#781328" />
      <Thread
        radius={0.082}
        color="#61616a"
        points={[
          [0, -1.4, 0],
          [0.04, -1.8, 0],
          [0.68, -2, 0],
          [1.32, -1.92, 0],
        ].map((a) => new Vector3(...a))}
      />
    </group>
  );
}
const landmarks = [
  [0.72, -0.18, 0.96],
  [-0.25, -0.71, 1.2],
  [0.83, 0.65, 0.83],
  [0, 0.22, 0.6],
];
function Scene({ control, ready, lost, bind, index, positionPin }) {
  const point = useMemo(() => new Vector3(), []);
  const zoom = useRef(1);

  const body = useRef(),
    key = useRef(),
    shin = useRef();
  const invalidate = useThree((s) => s.invalidate),
    gl = useThree((s) => s.gl);
  const env = useMemo(() => studio(), []);
  const angle = useRef(0);
  useEffect(() => {
    bind(invalidate);
    const canvas = gl.domElement;
    canvas.addEventListener("webglcontextlost", lost);
    invalidate();
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      bind(() => {});
      env.dispose();
    };
  }, [bind, gl, invalidate, env, lost]);
  const shown = useRef(false);
  const frame = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      shown.current = false;
    },
    [],
  );
  useFrame(({ camera, size }, dt) => {
    if (!control.current.visible) return;
    const s = control.current,
      p = s.p,
      sweep = sin(p * PI);
    angle.current = MathUtils.damp(
      angle.current,
      s.target,
      10,
      Math.min(0.05, dt),
    );

    const yaw = -0.87 + 1.03 * p + angle.current;
    const bend = 0.06 + 0.87 * p;
    if (shin.current) shin.current.rotation.x = bend;
    body.current.rotation.set(
      (index === 3 ? 0.06 : 0.32) + s.tilt,
      yaw + (index === 3 ? 1.52 : 0),
      0,
    );
    zoom.current = MathUtils.damp(zoom.current, s.zoom, 12, Math.min(dt, 0.05));
    camera.position.set(
      0.7 * sweep,
      0.48,
      ((8.94 - 0.95 * sweep + 0.38 * p - (index === 2 ? 1.15 : 0)) *
        Math.max(1, (1.08 * size.height) / size.width)) /
        zoom.current,
    );
    camera.lookAt(0, 0, 0);
    key.current.position.set(-4 + 7 * p, 5, 4);
    key.current.intensity = 2.1 + 0.45 * sweep;
    if (s.visible) {
      camera.updateMatrixWorld();
      body.current
        .localToWorld(point.fromArray(landmarks[index]))
        .project(camera);
      const x = ((point.x + 1) * size.width) / 2,
        y = ((1 - point.y) * size.height) / 2;
      const visible =
        x > 15 &&
        x < size.width - 15 &&
        y > 16 &&
        y < size.height - 16 &&
        Math.cos(yaw + (index === 3 ? 0.3 : 0)) > 0;
      positionPin(x, y, visible);
    }
    gl.domElement.setAttribute(
      "data-pose",
      [p, camera.position.z, yaw, bend, key.current.position.x]
        .map((v) => v.toFixed(4))
        .join(","),
    );
    if (!shown.current) {
      shown.current = true;
      frame.current = requestAnimationFrame(ready);
    }
    if (
      (Math.abs(s.target - angle.current) > 0.0005 ||
        Math.abs(s.zoom - zoom.current) > 0.0005) &&
      s.visible
    )
      invalidate();
  });
  return (
    <>
      <primitive object={env} attach="environment" />
      <hemisphereLight args={["#fff6ef", "#92747b", 0.62]} />
      <directionalLight
        position={[-3, 3, -4]}
        intensity={2.1}
        color="#ddefff"
      />
      <directionalLight ref={key} />
      <directionalLight position={[2, -2, 3]} intensity={1} color="#ffd2b7" />
      <group ref={body}>
        {index < 2 ? (
          <Skin hair={index === 1} />
        ) : index === 2 ? (
          <Handpiece />
        ) : (
          <group>
            <Solid shape="femur" at={[0, 1.28, 0]} size={[0.43, 1.72, 0.4]} />
            {[-0.31, 0.31].map((x) => (
              <Solid key={x} at={[x, 0.34, 0]} size={[0.36, 0.43, 0.53]} />
            ))}
            <Solid
              at={[0, 0.22, 0.57]}
              size={[0.35, 0.42, 0.17]}
              color="#ebc7a3"
            />
            <group ref={shin}>
              <Solid
                at={[0, -0.13, 0]}
                size={[0.66, 0.09, 0.53]}
                color="#6da3aa"
              />
              <Solid at={[0, -0.31, 0]} size={[0.65, 0.27, 0.51]} />
              <Solid
                shape="shin"
                at={[0, -1.21, 0]}
                size={[0.42, 1.77, 0.39]}
              />
              <Solid
                shape="shin"
                at={[-0.48, -1.24, -0.12]}
                size={[0.12, 1.65, 0.12]}
              />
            </group>
          </group>
        )}
      </group>
    </>
  );
}
export default function ClinicalModel(props) {
  return (
    <Canvas
      frameloop="demand"
      camera={{ fov: 36, position: [0, 0, 11] }}
      dpr={[1, pixelRatioLimit()]}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
