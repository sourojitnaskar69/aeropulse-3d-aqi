import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Eye,
  Grid,
  LocateFixed,
  Map as MapIcon,
  Mountain,
  Pause,
  Play,
  Sun,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getSubsolarPoint,
  latLonToVector3,
  vector3ToLatLon,
} from '../utils/solar.js';
import {
  cullOverlappingLabels,
  decodeTopoJsonBorders,
  findNearestPlace,
  shortestAngleDelta,
} from '../utils/globeMath.js';
import { CONTINENT_LABELS, GLOBE_CITIES } from '../data/globePlaces.js';
import { calculateAQI, getLevelColor, getSeverityLevel } from '../utils/aqi.js';
import { formatCoordinates } from '../utils/weather.js';

function createProceduralCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  for (let i = 0; i < 200; i += 1) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const rx = 16 + Math.random() * 52;
    const ry = 6 + Math.random() * 16;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, rx);
    grad.addColorStop(0, `rgba(255,255,255,${0.12 + Math.random() * 0.16})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/**
 * GLSL Vertex Shader: REAL 3D radial terrain vertex displacement
 * driven by NASA's earth-bump.png elevation heightmap.
 */
const EARTH_VERTEX_SHADER = `
  uniform sampler2D uBumpMap;
  uniform float uHasBump;
  uniform float uReliefScale;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  varying float vElevation;

  void main() {
    vUv = uv;
    float h = uHasBump > 0.5 ? texture2D(uBumpMap, uv).r : 0.0;
    vElevation = h;
    // Slight nonlinear boost so mountain chains (Himalayas/Andes/Alps) pop crisply in 3D
    float disp = pow(max(h, 0.0), 1.05) * uReliefScale;
    vec3 displaced = position + normal * disp;

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vPosWorld = worldPos.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

/**
 * GLSL Fragment Shader:
 *  - Central-difference (finite-difference) terrain normal reconstruction from elevation texture
 *  - Raking sunlit mountain ridges & shadowed valleys
 *  - Distinct specular ocean glint vs. matte continent relief shading
 *  - Smooth atmospheric Fresnel rim + twilight terminator + readable night city lights
 */
const EARTH_FRAGMENT_SHADER = `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uBumpMap;
  uniform vec3 uSunDir;
  uniform float uHasDay;
  uniform float uHasNight;
  uniform float uHasBump;
  uniform float uReliefStrength;
  uniform float uFullDaylight;
  varying vec2 vUv;
  varying vec3 vNormalWorld;
  varying vec3 vPosWorld;
  varying float vElevation;

  void main() {
    vec3 N = normalize(vNormalWorld);
    vec3 L = normalize(uSunDir);
    vec3 V = normalize(cameraPosition - vPosWorld);

    // Build orthonormal tangent basis on sphere (East = T, North = B)
    vec3 worldUp = vec3(0.0, 1.0, 0.0);
    vec3 T = normalize(cross(worldUp, N) + vec3(1e-5, 0.0, 0.0));
    vec3 B = normalize(cross(N, T));

    // Finite-difference elevation gradient algorithm (central difference on bump texture)
    vec3 terrainN = N;
    float isOcean = 1.0;
    if (uHasBump > 0.5) {
      vec2 stepUv = vec2(1.0 / 1024.0, 1.0 / 512.0);
      float hL = texture2D(uBumpMap, vUv - vec2(stepUv.x, 0.0)).r;
      float hR = texture2D(uBumpMap, vUv + vec2(stepUv.x, 0.0)).r;
      float hD = texture2D(uBumpMap, vUv - vec2(0.0, stepUv.y)).r;
      float hU = texture2D(uBumpMap, vUv + vec2(0.0, stepUv.y)).r;
      float dX = (hR - hL) * uReliefStrength;
      float dY = (hU - hD) * uReliefStrength;
      terrainN = normalize(N - T * dX - B * dY);
      isOcean = 1.0 - smoothstep(0.02, 0.09, vElevation);
    }

    vec3 dayColor = uHasDay > 0.5 ? texture2D(uDayMap, vUv).rgb : vec3(0.08, 0.36, 0.62);
    vec3 nightSample = uHasNight > 0.5 ? texture2D(uNightMap, vUv).rgb : vec3(0.02, 0.04, 0.08);

    // Subtle elevation hypsometric warmth on high peaks (Himalayas, Andes, Alps)
    vec3 peakHighlight = vec3(0.92, 0.95, 1.0) * smoothstep(0.58, 0.92, vElevation) * 0.22;

    float ndotlSmooth = dot(N, L);
    float ndotlRelief = max(dot(terrainN, L), 0.0);

    // In Full Daylight mode, light the whole globe clearly with raking ridge relief
    float dayFactor = mix(smoothstep(-0.22, 0.25, ndotlSmooth), 1.0, uFullDaylight);
    float twilight = (1.0 - uFullDaylight) * exp(-pow(ndotlSmooth * 5.2, 2.0)) * 0.42;

    // Specular ocean glint ONLY over water (continents stay matte sculpted terrain)
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(terrainN, H), 0.0), 38.0) * 0.38 * isOcean * dayFactor;

    // Generous cool-blue moonlight ambient on night side while preserving deep nocturnal oceans
    float nightAmbient = 0.12;
    vec3 baseDay = (dayColor + peakHighlight) * (0.24 + 1.08 * ndotlRelief) + vec3(spec);
    vec3 nightTerrain = (dayColor * nightAmbient + peakHighlight * 0.14) * (1.0 - 0.55 * isOcean) * (0.72 + 0.45 * (1.0 - ndotlRelief));
    vec3 baseNight = nightTerrain + nightSample * vec3(2.25, 1.62, 0.96);

    // Vivid golden-orange atmospheric twilight scattering along the real-time sunrise/sunset terminator
    vec3 sunsetTint = vec3(1.0, 0.48, 0.16) * twilight * 0.56;

    float fresnel = pow(max(0.0, 1.0 - max(dot(N, V), 0.0)), 2.8);
    vec3 rimGlow = mix(vec3(0.08, 0.36, 0.72), vec3(0.24, 0.78, 1.0), dayFactor) * fresnel * (0.4 + 0.56 * dayFactor);

    vec3 linearCol = mix(baseNight, baseDay, dayFactor) + sunsetTint + rimGlow;
    // Soft filmic tone-mapping prevents blown-out deserts & snow peaks in Daylight mode
    vec3 mapped = (linearCol * (2.51 * linearCol + 0.03)) / (linearCol * (2.43 * linearCol + 0.59) + 0.14);
    gl_FragColor = vec4(clamp(mapped, 0.0, 1.0), 1.0);
  }
`;

const ATMOS_VERTEX_SHADER = `
  varying vec3 vNormalView;
  void main() {
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ATMOS_FRAGMENT_SHADER = `
  varying vec3 vNormalView;
  void main() {
    float intensity = pow(max(0.0, 0.66 - dot(vNormalView, vec3(0.0, 0.0, 1.0))), 3.1);
    gl_FragColor = vec4(0.22, 0.76, 1.0, clamp(intensity * 0.92, 0.0, 0.85));
  }
`;

function buildGraticuleLines(radius = 1.006, stepDeg = 30) {
  const verts = [];
  for (let lat = -60; lat <= 60; lat += stepDeg) {
    for (let lon = -180; lon < 180; lon += 4) {
      const a = latLonToVector3(lat, lon, radius);
      const b = latLonToVector3(lat, lon + 4, radius);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  for (let lon = -180; lon < 180; lon += stepDeg) {
    for (let lat = -84; lat < 84; lat += 4) {
      const a = latLonToVector3(lat, lon, radius);
      const b = latLonToVector3(lat + 4, lon, radius);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.2,
  });
  return new THREE.LineSegments(geo, mat);
}

function buildBorderLinesFromTopology(topology, radius = 1.012) {
  const arcs = decodeTopoJsonBorders(topology);
  const verts = [];
  for (const arc of arcs) {
    for (let i = 0; i < arc.length - 1; i += 1) {
      const [lon1, lat1] = arc[i];
      const [lon2, lat2] = arc[i + 1];
      if (Math.abs(lon2 - lon1) > 90) continue; // skip antimeridian wrap spike
      const a = latLonToVector3(lat1, lon1, radius);
      const b = latLonToVector3(lat2, lon2, radius);
      verts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.LineBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.42,
  });
  return new THREE.LineSegments(geo, mat);
}

export default function EarthGlobe({
  activeCity,
  aqiColor = '#22d3ee',
  snapshots = {},
  standard = 'in',
  onPickLocation,
  onSelectCity,
  onLocateMe,
  locating,
}) {
  const mountRef = useRef(null);
  const earthGroupRef = useRef(null);
  const markerRef = useRef(null);
  const markerPulseRef = useRef(null);
  const bordersRef = useRef(null);
  const graticuleRef = useRef(null);
  const uniformsRef = useRef(null);
  const cameraRef = useRef(null);
  const targetRotRef = useRef(null);
  const targetZoomRef = useRef(2.82);

  const autoSpinRef = useRef(true); // Naturally spin like a live satellite view!
  const pauseSpinUntilRef = useRef(0);
  const onPickRef = useRef(onPickLocation);
  const snapshotsRef = useRef(snapshots);
  const standardRef = useRef(standard);
  const activeCityRef = useRef(activeCity);
  const showLabelsRef = useRef(true);
  const reliefRef = useRef(0.068);
  const getPinRadius = (r) => 1.02 + r * 0.95;

  const [autoSpin, setAutoSpin] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [fullDaylight, setFullDaylight] = useState(false); // Real-time astronomical Sun day/night default!
  const [showBorders, setShowBorders] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [reliefAmount, setReliefAmount] = useState(0.068); // Dramatic real 3D mountains
  const [webglError, setWebglError] = useState(false);
  const [solarInfo, setSolarInfo] = useState(() => getSubsolarPoint(new Date()));
  const [hoverInfo, setHoverInfo] = useState(null);
  const [projectedLabels, setProjectedLabels] = useState([]);

  useEffect(() => {
    onPickRef.current = onPickLocation;
  }, [onPickLocation]);

  useEffect(() => {
    snapshotsRef.current = snapshots;
  }, [snapshots]);

  useEffect(() => {
    standardRef.current = standard;
  }, [standard]);

  useEffect(() => {
    activeCityRef.current = activeCity;
  }, [activeCity]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
    if (!showLabels) setProjectedLabels([]);
  }, [showLabels]);

  useEffect(() => {
    if (bordersRef.current) bordersRef.current.visible = showBorders;
  }, [showBorders]);

  useEffect(() => {
    if (graticuleRef.current) graticuleRef.current.visible = showGrid;
  }, [showGrid]);

  useEffect(() => {
    if (uniformsRef.current) {
      uniformsRef.current.uFullDaylight.value = fullDaylight ? 1.0 : 0.0;
    }
  }, [fullDaylight]);

  useEffect(() => {
    reliefRef.current = reliefAmount;
    if (uniformsRef.current) {
      uniformsRef.current.uReliefScale.value = reliefAmount;
      uniformsRef.current.uReliefStrength.value = 18 + reliefAmount * 360;
    }
    const borderScale = 1.012 + reliefAmount * 0.9;
    const pinScale = getPinRadius(reliefAmount);
    if (bordersRef.current) bordersRef.current.scale.setScalar(borderScale);
    if (graticuleRef.current) graticuleRef.current.scale.setScalar(borderScale + 0.008);
    if (markerRef.current && activeCityRef.current) {
      const p = latLonToVector3(activeCityRef.current.latitude, activeCityRef.current.longitude, pinScale);
      markerRef.current.position.set(p.x, p.y, p.z);
      markerRef.current.lookAt(p.x * 2, p.y * 2, p.z * 2);
      if (markerPulseRef.current) {
        markerPulseRef.current.position.set(p.x, p.y, p.z);
        markerPulseRef.current.lookAt(p.x * 2, p.y * 2, p.z * 2);
      }
    }
  }, [reliefAmount]);

  // Smoothly fly camera to face activeCity along shortest geodesic arc
  useEffect(() => {
    if (!activeCity || !earthGroupRef.current) return;
    const p = latLonToVector3(activeCity.latitude, activeCity.longitude, getPinRadius(reliefRef.current));
    if (markerRef.current) {
      markerRef.current.position.set(p.x, p.y, p.z);
      markerRef.current.lookAt(p.x * 2, p.y * 2, p.z * 2);
    }
    if (markerPulseRef.current) {
      markerPulseRef.current.position.set(p.x, p.y, p.z);
      markerPulseRef.current.lookAt(p.x * 2, p.y * 2, p.z * 2);
    }
    const desiredY = -Math.atan2(p.x, p.z);
    const desiredX = Math.max(-0.95, Math.min(0.95, (activeCity.latitude * Math.PI) / 180));
    targetRotRef.current = { x: desiredX, y: desiredY };
    pauseSpinUntilRef.current = performance.now() + 4500;
  }, [activeCity?.latitude, activeCity?.longitude]);

  useEffect(() => {
    if (markerRef.current) markerRef.current.material.color.set(aqiColor);
    if (markerPulseRef.current) markerPulseRef.current.material.color.set(aqiColor);
  }, [aqiColor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const prefersReduced = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const saveData = Boolean(navigator.connection?.saveData);
    const lowMem = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
    const wSeg = saveData || lowMem ? 128 : 240;
    const hSeg = saveData || lowMem ? 64 : 120;

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 540;
    const maxDpr = saveData || lowMem ? 1.5 : 2;
    const labelThrottleMs = saveData || lowMem ? 50 : 33;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.replaceChildren();
    container.appendChild(renderer.domElement);

    const onContextLost = (ev) => {
      ev.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => setWebglError(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.04, targetZoomRef.current);
    cameraRef.current = camera;

    // Crisp starfield
    const starCount = 1300;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 18 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.085,
      transparent: true,
      opacity: 0.8,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const earthGroup = new THREE.Group();
    earthGroupRef.current = earthGroup;
    scene.add(earthGroup);

    const uniforms = {
      uDayMap: { value: null },
      uNightMap: { value: null },
      uBumpMap: { value: null },
      uSunDir: { value: new THREE.Vector3(0.45, 0.35, 0.82).normalize() },
      uHasDay: { value: 0 },
      uHasNight: { value: 0 },
      uHasBump: { value: 0 },
      uReliefScale: { value: reliefAmount },
      uReliefStrength: { value: 18 + reliefAmount * 360 },
      uFullDaylight: { value: fullDaylight ? 1.0 : 0.0 },
    };
    uniformsRef.current = uniforms;

    // Start centered cleanly on India (22.5°N, 82°E)
    const initCity = activeCityRef.current || { latitude: 22.57, longitude: 88.36 };
    const initVec = latLonToVector3(initCity.latitude, initCity.longitude, 1);
    earthGroup.rotation.y = -Math.atan2(initVec.x, initVec.z);
    earthGroup.rotation.x = Math.max(-0.95, Math.min(0.95, (initCity.latitude * Math.PI) / 180));

    // Adaptive tessellation (240×120 desktop / 128×64 mobile & data-saver) for sculpted 3D relief
    const earthGeo = new THREE.SphereGeometry(1, wSeg, hSeg);
    const earthMat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: EARTH_VERTEX_SHADER,
      fragmentShader: EARTH_FRAGMENT_SHADER,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Subtle floating cloud layer lifted above max displaced mountain peaks (1.11)
    const cloudGeo = new THREE.SphereGeometry(1.125, 64, 32);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: createProceduralCloudTexture(),
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthGroup.add(cloudMesh);

    // Lat/Lon Graticule Grid built at unit radius 1.0 so scale.setScalar matches borders accurately
    const graticule = buildGraticuleLines(1.0, 30);
    graticule.scale.setScalar(1.02 + reliefRef.current * 0.9);
    graticule.visible = showGrid;
    graticuleRef.current = graticule;
    earthGroup.add(graticule);

    let isDisposed = false;
    const borderAbort = new AbortController();
    const borderTimer = setTimeout(() => borderAbort.abort(), 10000);

    fetch('/data/countries.json', { signal: borderAbort.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((topo) => {
        if (!topo || isDisposed) return;
        const lines = buildBorderLinesFromTopology(topo, 1.0);
        lines.scale.setScalar(1.012 + reliefAmount * 0.9);
        lines.visible = showBorders;
        bordersRef.current = lines;
        earthGroup.add(lines);
      })
      .catch(() => {})
      .finally(() => clearTimeout(borderTimer));

    const loader = new THREE.TextureLoader();
    loader.load(
      '/textures/earth-day.jpg',
      (tex) => {
        if (isDisposed) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        uniforms.uDayMap.value = tex;
        uniforms.uHasDay.value = 1;
      },
      undefined,
      () => {}
    );
    if (!saveData) {
      loader.load(
        '/textures/earth-night.jpg',
        (tex) => {
          if (isDisposed) { tex.dispose(); return; }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          uniforms.uNightMap.value = tex;
          uniforms.uHasNight.value = 1;
        },
        undefined,
        () => {}
      );
      loader.load(
        '/textures/earth-bump.png',
        (tex) => {
          if (isDisposed) { tex.dispose(); return; }
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          tex.anisotropy = 4;
          uniforms.uBumpMap.value = tex;
          uniforms.uHasBump.value = 1;
        },
        undefined,
        () => {}
      );
      loader.load(
        '/textures/earth-clouds.png',
        (tex) => {
          if (isDisposed) { tex.dispose(); return; }
          tex.colorSpace = THREE.SRGBColorSpace;
          if (cloudMat.map) cloudMat.map.dispose();
          cloudMat.map = tex;
          cloudMat.opacity = 0.22;
          cloudMat.needsUpdate = true;
        },
        undefined,
        () => {}
      );
    }

    // Outer glowing blue Fresnel atmosphere halo
    const atmosGeo = new THREE.SphereGeometry(1.18, 48, 48);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: ATMOS_VERTEX_SHADER,
      fragmentShader: ATMOS_FRAGMENT_SHADER,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(atmosGeo, atmosMat));

    // Playful orbiting mini weather satellite beacon
    const satOrbit = new THREE.Group();
    satOrbit.rotation.z = 0.42;
    satOrbit.rotation.x = 0.28;
    const satMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.022, 0),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
    );
    satMesh.position.set(1.26, 0, 0);
    satOrbit.add(satMesh);
    scene.add(satOrbit);

    // Active city 3D glowing beacon pin + pulse ring
    const markerGeo = new THREE.SphereGeometry(0.024, 16, 16);
    const markerMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(aqiColor) });
    const markerMesh = new THREE.Mesh(markerGeo, markerMat);
    markerRef.current = markerMesh;
    earthGroup.add(markerMesh);

    const pulseGeo = new THREE.RingGeometry(0.032, 0.052, 32);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(aqiColor),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const pulseMesh = new THREE.Mesh(pulseGeo, pulseMat);
    markerPulseRef.current = pulseMesh;
    earthGroup.add(pulseMesh);

    const p0 = latLonToVector3(initCity.latitude, initCity.longitude, getPinRadius(reliefRef.current));
    markerMesh.position.set(p0.x, p0.y, p0.z);
    markerMesh.lookAt(p0.x * 2, p0.y * 2, p0.z * 2);
    pulseMesh.position.set(p0.x, p0.y, p0.z);
    pulseMesh.lookAt(p0.x * 2, p0.y * 2, p0.z * 2);

    // Real-time astronomical Sun sync (paused cleanly when tab is hidden)
    let currentSubsolar = getSubsolarPoint(new Date());
    let sunTimer = setInterval(() => {
      currentSubsolar = getSubsolarPoint(new Date());
      setSolarInfo(currentSubsolar);
    }, 30000);

    // Pointer / touch drag with velocity momentum + two-finger pinch-to-zoom + keyboard orbit
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const activePointers = new Map();
    let isDragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;
    let lastMoveTime = performance.now();
    let velX = 0;
    let velY = 0;
    let pinchStartDist = null;
    let pinchStartZoom = targetZoomRef.current;

    const getLatLonAtEvent = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(earthMesh);
      if (!hits.length) return null;
      const localPt = earthMesh.worldToLocal(hits[0].point.clone());
      return vector3ToLatLon(localPt.x, localPt.y, localPt.z);
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { renderer.domElement.setPointerCapture(e.pointerId); } catch {}
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pinchStartZoom = targetZoomRef.current;
        isDragging = false;
        return;
      }
      isDragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      lastMoveTime = performance.now();
      velX = 0;
      velY = 0;
      targetRotRef.current = null;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }
      if (activePointers.size === 2 && pinchStartDist) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const ratio = pinchStartDist / Math.max(20, dist);
        targetZoomRef.current = Math.max(1.5, Math.min(3.6, pinchStartZoom * ratio));
        setHoverInfo(null);
        return;
      }
      if (isDragging) {
        const nowMove = performance.now();
        const moveDtFrames = Math.max(0.5, Math.min(4, (nowMove - lastMoveTime) / 16.6667));
        lastMoveTime = nowMove;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        movedDist += Math.hypot(dx, dy);
        const zoomSens = (camera.position.z - 1.0) * 0.0028;
        earthGroup.rotation.y += dx * zoomSens;
        earthGroup.rotation.x = Math.max(-1.45, Math.min(1.45, earthGroup.rotation.x + dy * zoomSens));
        // Normalize release velocity to 60Hz-equivalent step so 120Hz & 30Hz flicks feel identical
        velY = (dx * zoomSens) / moveDtFrames;
        velX = (dy * zoomSens) / moveDtFrames;
        lastX = e.clientX;
        lastY = e.clientY;
        setHoverInfo(null);
      } else if (e.pointerType === 'mouse') {
        const ll = getLatLonAtEvent(e);
        if (ll) {
          renderer.domElement.style.cursor = 'pointer';
          const nearest = findNearestPlace(ll.lat, ll.lon, GLOBE_CITIES);
          setHoverInfo({
            lat: ll.lat,
            lon: ll.lon,
            near: nearest ? `${nearest.distanceKm} km from ${nearest.place.name}` : null,
          });
        } else {
          renderer.domElement.style.cursor = 'grab';
          setHoverInfo(null);
        }
      }
    };

    const finishPointer = (e, allowClick) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchStartDist = null;
      try { renderer.domElement.releasePointerCapture(e.pointerId); } catch {}
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';
      pauseSpinUntilRef.current = performance.now() + 5000;
      if (allowClick && movedDist < 10) {
        const ll = getLatLonAtEvent(e);
        if (ll && onPickRef.current) {
          const p = latLonToVector3(ll.lat, ll.lon, getPinRadius(reliefRef.current));
          markerMesh.position.set(p.x, p.y, p.z);
          markerMesh.lookAt(p.x * 2, p.y * 2, p.z * 2);
          pulseMesh.position.set(p.x, p.y, p.z);
          pulseMesh.lookAt(p.x * 2, p.y * 2, p.z * 2);
          onPickRef.current(ll.lat, ll.lon);
        }
      }
    };
    const onPointerUp = (e) => finishPointer(e, true);
    const onPointerCancel = (e) => finishPointer(e, false);

    const onWheel = (e) => {
      if (e.ctrlKey || e.shiftKey) {
        e.preventDefault();
        const factor = Math.abs(e.deltaY) < 40 ? 0.004 : 0.0018;
        targetZoomRef.current = Math.max(1.5, Math.min(3.6, targetZoomRef.current + e.deltaY * factor));
      } else if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 1) {
        e.preventDefault();
        earthGroup.rotation.y += e.deltaX * 0.003;
        pauseSpinUntilRef.current = performance.now() + 4000;
      }
    };

    const onCanvasKeyDown = (e) => {
      const step = 0.14;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); earthGroup.rotation.y -= step; pauseSpinUntilRef.current = performance.now() + 5000; }
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); earthGroup.rotation.y += step; pauseSpinUntilRef.current = performance.now() + 5000; }
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); earthGroup.rotation.x = Math.max(-1.45, earthGroup.rotation.x - step); pauseSpinUntilRef.current = performance.now() + 5000; }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); earthGroup.rotation.x = Math.min(1.45, earthGroup.rotation.x + step); pauseSpinUntilRef.current = performance.now() + 5000; }
      else if (e.key === '+' || e.key === '=') { e.preventDefault(); targetZoomRef.current = Math.max(1.5, targetZoomRef.current - 0.28); }
      else if (e.key === '-' || e.key === '_') { e.preventDefault(); targetZoomRef.current = Math.min(3.6, targetZoomRef.current + 0.28); }
      else if (e.key === ' ') { e.preventDefault(); setAutoSpin((s) => !s); }
    };

    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('role', 'region');
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Earth globe. Drag or use arrow keys to spin, pinch or Ctrl+scroll to zoom, Space to pause.');
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
    renderer.domElement.addEventListener('keydown', onCanvasKeyDown);
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'pan-y';

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObs?.observe(container);

    let isTabVisible = !document.hidden;
    let isOnScreen = true;
    let animId = null;
    let lastLabelFrame = 0;
    let lastFrameTime = performance.now();
    const syncLoopState = () => {
      const shouldRun = !isDisposed && isTabVisible && isOnScreen;
      if (shouldRun && animId === null) {
        lastFrameTime = performance.now();
        animId = requestAnimationFrame(animate);
      } else if (!shouldRun && animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
      if (shouldRun && !sunTimer) {
        currentSubsolar = getSubsolarPoint(new Date());
        setSolarInfo(currentSubsolar);
        sunTimer = setInterval(() => {
          currentSubsolar = getSubsolarPoint(new Date());
          setSolarInfo(currentSubsolar);
        }, 30000);
      } else if (!shouldRun && sunTimer) {
        clearInterval(sunTimer);
        sunTimer = null;
      }
    };
    const onVisibility = () => { isTabVisible = !document.hidden; syncLoopState(); };
    document.addEventListener('visibilitychange', onVisibility);
    const intObs =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(([entry]) => { isOnScreen = entry ? entry.isIntersecting : true; syncLoopState(); })
        : null;
    intObs?.observe(container);

    // Pre-allocated math objects for 60fps zero-GC label projection
    const clock = new THREE.Clock();
    const sunLocalVec = new THREE.Vector3();
    const sunSpriteCanvas = document.createElement('canvas');
    sunSpriteCanvas.width = 128;
    sunSpriteCanvas.height = 128;
    const sctx = sunSpriteCanvas.getContext('2d');
    let sunGlowTex = null;
    if (sctx) {
      const sg = sctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      sg.addColorStop(0, 'rgba(255,252,235,0.95)');
      sg.addColorStop(0.25, 'rgba(255,214,130,0.45)');
      sg.addColorStop(0.6, 'rgba(255,160,60,0.12)');
      sg.addColorStop(1, 'rgba(255,140,40,0)');
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 128, 128);
      sunGlowTex = new THREE.CanvasTexture(sunSpriteCanvas);
    }
    const sunGlowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunGlowTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      })
    );
    sunGlowSprite.scale.set(2.4, 2.4, 1);
    scene.add(sunGlowSprite);
    const tmpPos = new THREE.Vector3();
    const tmpNormal = new THREE.Vector3();
    const toCam = new THREE.Vector3();

    const projectLabels = () => {
      if (!showLabelsRef.current || !container) return;
      const w = container.clientWidth || 1200;
      const h = container.clientHeight || 540;
      const zoomDist = camera.position.z;
      const curCity = activeCityRef.current;
      const snaps = snapshotsRef.current || {};
      const std = standardRef.current || 'in';

      const allItems = [
        ...CONTINENT_LABELS,
        ...GLOBE_CITIES.map((c) => {
          const isAct = curCity && curCity.id === c.id;
          return {
            ...c,
            isActive: isAct,
            priority: isAct ? 100 : c.priority,
          };
        }),
      ];

      const candidates = [];
      for (const item of allItems) {
        // Hide minor regional labels when zoomed far out (zoom-based LOD!)
        if (item.kind === 'city' && item.priority < 60 && zoomDist > 2.55) continue;

        const rSurf = item.kind === 'city' ? 1.045 : 1.05;
        const p = latLonToVector3(item.latitude, item.longitude, rSurf);
        tmpPos.set(p.x, p.y, p.z).applyMatrix4(earthGroup.matrixWorld);
        tmpNormal.copy(tmpPos).normalize();
        toCam.copy(camera.position).sub(tmpPos).normalize();
        const facing = tmpNormal.dot(toCam);
        if (facing < 0.2) continue; // backface hemisphere culling!

        const ndc = tmpPos.clone().project(camera);
        if (ndc.z < -1 || ndc.z > 1) continue;

        const sx = (ndc.x * 0.5 + 0.5) * w;
        const sy = (-ndc.y * 0.5 + 0.5) * h;
        // Keep labels clear of the overlapping flash card bottom edge (~82% height)
        if (sy > h * 0.84) continue;

        let aqiVal = null;
        let dotColor = '#22d3ee';
        if (item.kind === 'city') {
          const s = snaps[item.id];
          if (s) {
            const res = calculateAQI(s, std);
            aqiVal = res.value;
            dotColor = getLevelColor(getSeverityLevel(res.value, std));
          }
        }

        const labelText = item.name;
        candidates.push({
          ...item,
          x: sx,
          y: sy,
          facing,
          aqiVal,
          dotColor,
          estWidth: labelText.length * (item.kind === 'continent' ? 8.2 : 6.6) + (item.kind === 'city' ? 38 : 12),
          estHeight: item.kind === 'city' ? 22 : 16,
        });
      }

      const visible = cullOverlappingLabels(candidates, w, h * 0.85, 5);
      setProjectedLabels(visible);
    };

    const animate = (now) => {
      if (!isTabVisible || !isOnScreen || isDisposed) {
        animId = null;
        return;
      }
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      const t = clock.getElapsedTime();
      const dtScale = dt * 60;

      camera.position.z += (targetZoomRef.current - camera.position.z) * (1 - Math.pow(0.92, dtScale));

      if (targetRotRef.current && !isDragging) {
        const dy = shortestAngleDelta(earthGroup.rotation.y, targetRotRef.current.y);
        const dx = targetRotRef.current.x - earthGroup.rotation.x;
        const flyStep = 1 - Math.pow(0.93, dtScale);
        earthGroup.rotation.y += dy * flyStep;
        earthGroup.rotation.x += dx * flyStep;
        if (Math.abs(dy) < 0.004 && Math.abs(dx) < 0.004) targetRotRef.current = null;
      } else if (!isDragging) {
        if (Math.abs(velY) > 0.0001 || Math.abs(velX) > 0.0001) {
          earthGroup.rotation.y += velY * dtScale;
          earthGroup.rotation.x = Math.max(-1.45, Math.min(1.45, earthGroup.rotation.x + velX * dtScale));
          const decay = Math.pow(0.93, dtScale);
          velY *= decay;
          velX *= decay;
        } else if (autoSpinRef.current && !prefersReduced && now > pauseSpinUntilRef.current) {
          earthGroup.rotation.y += 0.0018 * dtScale;
          const targetTilt = 0.24 + Math.sin(t * 0.14) * 0.08;
          earthGroup.rotation.x += (targetTilt - earthGroup.rotation.x) * (1 - Math.pow(0.996, dtScale));
        }
      }

      if (!prefersReduced) {
        cloudMesh.rotation.y += 0.00055 * dtScale;
        satOrbit.rotation.y += 0.0075 * dtScale;
        stars.rotation.y += 0.0001 * dtScale;
      }

      if (uniforms.uFullDaylight.value > 0.5) {
        sunLocalVec.set(0.55, 0.36, 0.75).normalize();
        sunGlowSprite.visible = false;
      } else {
        const spVec = latLonToVector3(currentSubsolar.lat, currentSubsolar.lon, 1);
        sunLocalVec.set(spVec.x, spVec.y, spVec.z).applyQuaternion(earthGroup.quaternion).normalize();
        sunGlowSprite.visible = true;
        sunGlowSprite.position.copy(sunLocalVec).multiplyScalar(4.8);
      }
      uniforms.uSunDir.value.copy(sunLocalVec);

      const pulseScale = prefersReduced ? 1.2 : 1 + (Math.sin(t * 3.8) * 0.5 + 0.5) * 1.45;
      pulseMesh.scale.set(pulseScale, pulseScale, 1);
      pulseMat.opacity = prefersReduced ? 0.65 : Math.max(0.14, 1 - (pulseScale - 1) / 1.45);

      earthGroup.updateMatrixWorld();
      renderer.render(scene, camera);

      if (now - lastLabelFrame > labelThrottleMs) {
        lastLabelFrame = now;
        projectLabels();
      }
    };
    if (isTabVisible && isOnScreen) animId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      borderAbort.abort();
      clearTimeout(borderTimer);
      if (animId !== null) cancelAnimationFrame(animId);
      if (sunTimer) clearInterval(sunTimer);
      resizeObs?.disconnect();
      intObs?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('keydown', onCanvasKeyDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      uniforms.uDayMap.value?.dispose();
      uniforms.uNightMap.value?.dispose();
      uniforms.uBumpMap.value?.dispose();
      cloudMat.map?.dispose();
      graticuleRef.current?.geometry.dispose();
      graticuleRef.current?.material.dispose();
      bordersRef.current?.geometry.dispose();
      bordersRef.current?.material.dispose();
      satMesh.geometry.dispose();
      satMesh.material.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      markerGeo.dispose();
      markerMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      sunGlowTex?.dispose();
      sunGlowSprite.material.dispose();
      renderer.dispose();
    };
  }, []);

  const focusRegion = (lat, lon, zoom = 2.05) => {
    const p = latLonToVector3(lat, lon, 1);
    targetRotRef.current = { x: Math.max(-0.95, Math.min(0.95, (lat * Math.PI) / 180)), y: -Math.atan2(p.x, p.z) };
    targetZoomRef.current = zoom;
    pauseSpinUntilRef.current = performance.now() + 4500;
  };

  const handleLabelClick = (item) => {
    if (item.kind === 'city' && onSelectCity) {
      onSelectCity(item);
      targetZoomRef.current = 2.0;
    } else {
      focusRegion(item.latitude, item.longitude, 2.35);
    }
  };

  return (
    <div className="relative h-[470px] max-h-[54dvh] min-h-[380px] w-full overflow-hidden bg-gradient-to-b from-[#010914] via-[#021428] to-[#011829] sm:h-[540px] sm:max-h-[64dvh] lg:h-[600px] lg:max-h-none 2xl:h-[670px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/15 blur-[100px]"
      />

      {/* WebGL Canvas */}
      {webglError ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-cyan-200">
          <p className="text-sm font-semibold">3D WebGL is unavailable in this browser — use city search or cards below.</p>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="h-full w-full"
          aria-label="Interactive 3D relief terrain Earth with real mountain heights, country borders, and clickable city labels"
        />
      )}

      {/* Projected 3D Surface Place Labels (Backface culled + Collision culled!) */}
      {showLabels && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {projectedLabels.map((item) => {
            const opacity = Math.min(1, Math.max(0.28, (item.facing - 0.16) * 1.45));

            if (item.kind === 'continent' || item.kind === 'country') {
              return (
                <button
                  key={item.id}
                  type="button"
                  tabIndex={-1}
                  onClick={() => handleLabelClick(item)}
                  style={{
                    left: `${item.x}px`,
                    top: `${item.y}px`,
                    opacity,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`pointer-events-auto absolute whitespace-nowrap font-extrabold uppercase tracking-[0.2em] transition-opacity ${
                    item.kind === 'country'
                      ? 'text-[11px] text-amber-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] hover:text-white'
                      : 'text-[10px] text-cyan-100/80 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] hover:text-cyan-200'
                  }`}
                >
                  {item.name}
                </button>
              );
            }

            if (item.kind === 'ocean' || item.kind === 'mountain') {
              return (
                <span
                  key={item.id}
                  style={{
                    left: `${item.x}px`,
                    top: `${item.y}px`,
                    opacity: opacity * 0.85,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className={`absolute whitespace-nowrap font-mono text-[10px] font-semibold drop-shadow-[0_1px_5px_rgba(0,0,0,0.95)] ${
                    item.kind === 'mountain' ? 'text-white/90' : 'italic text-sky-300/75'
                  }`}
                >
                  {item.name}
                </span>
              );
            }

            // Clickable City Pin Label with Live AQI Dot!
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                onClick={() => handleLabelClick(item)}
                style={{
                  left: `${item.x}px`,
                  top: `${item.y}px`,
                  opacity,
                  transform: 'translate(-50%, -50%)',
                }}
                className={`pointer-events-auto absolute inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold backdrop-blur-md transition hover:scale-110 ${
                  item.isActive
                    ? 'z-20 border-cyan-300 bg-slate-950/90 text-white shadow-[0_0_16px_rgba(34,211,238,0.65)]'
                    : 'border-white/25 bg-slate-950/65 text-white/95 hover:border-cyan-300 hover:bg-slate-950/90'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.dotColor,
                    boxShadow: `0 0 8px ${item.dotColor}`,
                  }}
                />
                <span>{item.name}</span>
                {item.aqiVal !== null && (
                  <span className="font-mono text-[10px] font-bold text-cyan-200">
                    {item.aqiVal}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Responsive Top HUD Row (flex layout guarantees zero overlap from 320px foldables to 4K!) */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 sm:inset-x-5 sm:top-4">
        {/* Left: Real-Time Sun / Hover Coordinate Badge */}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <div className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-400/35 bg-slate-950/75 px-2.5 py-1.5 font-mono text-[10px] font-bold text-amber-200 backdrop-blur-md sm:px-3 sm:text-[11px]">
            <Sun className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">
              {fullDaylight
                ? '3D Daylight'
                : `Sun Sync • ${formatCoordinates(solarInfo.lat, solarInfo.lon)}`}
            </span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-cyan-400/30 bg-slate-950/70 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 backdrop-blur-md sm:inline-flex">
            {hoverInfo ? (
              <>
                <span className="font-mono">{formatCoordinates(hoverInfo.lat, hoverInfo.lon)}</span>
                {hoverInfo.near && <span className="text-cyan-300">• {hoverInfo.near}</span>}
              </>
            ) : (
              <span>Drag to spin • Pinch / Ctrl+scroll to zoom • Click any spot</span>
            )}
          </div>
        </div>

        {/* Right: Toolbar + Vertical Zoom/Layer Stack nested cleanly below (never collides!) */}
        <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => focusRegion(22.5, 80.5, 1.98)}
              className="min-h-[36px] rounded-full border border-cyan-400/35 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-bold text-cyan-100 backdrop-blur-md transition hover:border-cyan-300 hover:bg-cyan-500/25 sm:px-3"
            >
              India
            </button>
            <button
              type="button"
              onClick={() => setFullDaylight((d) => !d)}
              title={fullDaylight ? 'Switch to real-time Sun day/night terminator' : 'Illuminate full 3D terrain'}
              aria-label={fullDaylight ? 'Switch to Sun Sync' : 'Switch to Daylight view'}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-bold backdrop-blur-md transition sm:px-3 ${
                fullDaylight
                  ? 'border-amber-400/45 bg-amber-500/20 text-amber-100'
                  : 'border-cyan-400/35 bg-slate-950/75 text-cyan-100'
              }`}
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">{fullDaylight ? 'Daylight' : 'Sun Sync'}</span>
            </button>
            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              aria-label={autoSpin ? 'Pause Earth spin' : 'Resume Earth spin'}
              title={autoSpin ? 'Pause spin' : 'Auto-spin Earth'}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/35 bg-slate-950/75 text-cyan-100 backdrop-blur-md transition hover:bg-cyan-500/25"
            >
              {autoSpin ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onLocateMe}
              disabled={locating}
              aria-label="Locate me on Earth"
              title="Locate me"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-400/35 bg-slate-950/75 text-cyan-100 backdrop-blur-md transition hover:bg-cyan-500/25 disabled:opacity-60"
            >
              <LocateFixed className={`h-4 w-4 ${locating ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="flex flex-col gap-1 rounded-2xl border border-white/15 bg-slate-950/70 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => {
                targetZoomRef.current = Math.max(1.5, targetZoomRef.current - 0.32);
              }}
              aria-label="Zoom in to terrain"
              title="Zoom in closer"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-cyan-100 transition hover:bg-white/15"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                targetZoomRef.current = Math.min(3.6, targetZoomRef.current + 0.32);
              }}
              aria-label="Zoom out to full globe"
              title="Zoom out"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-cyan-100 transition hover:bg-white/15"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <div className="mx-1 h-px bg-white/15" />
            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              aria-label="Toggle place labels"
              title="Toggle city & continent names"
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                showLabels ? 'bg-cyan-500/30 text-cyan-200' : 'text-slate-400 hover:bg-white/10'
              }`}
            >
              <Tag className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowBorders((v) => !v)}
              aria-label="Toggle country borders"
              title="Toggle country borders"
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                showBorders ? 'bg-cyan-500/30 text-cyan-200' : 'text-slate-400 hover:bg-white/10'
              }`}
            >
              <MapIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              aria-label="Toggle latitude/longitude grid"
              title="Toggle lat/lon grid"
              className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
                showGrid ? 'bg-cyan-500/30 text-cyan-200' : 'text-slate-400 hover:bg-white/10'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
          </div>

          {/* 3D Terrain Mountain Relief Slider */}
          <label
            title="Adjust 3D mountain relief height"
            className="hidden items-center gap-2 rounded-full border border-cyan-400/25 bg-slate-950/70 px-3 py-1.5 text-[11px] font-bold text-cyan-100 backdrop-blur-md sm:flex"
          >
            <Mountain className="h-3.5 w-3.5 text-cyan-300" />
            <span>3D Relief</span>
            <input
              type="range"
              aria-label="3D mountain relief height"
              min="0"
              max="0.11"
              step="0.005"
              value={reliefAmount}
              onChange={(e) => setReliefAmount(Number(e.target.value))}
              className="h-1.5 w-16 cursor-pointer accent-cyan-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
