import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CameraView, PowerUpState, PlayerSkin } from '../types';
import { sound } from '../utils/audio';

interface ParkourCanvasProps {
  isPaused: boolean;
  isPlaying: boolean;
  cameraView: CameraView;
  activeSkin: PlayerSkin;
  magnetLevel: number;
  shieldLevel: number;
  multiplierLevel: number;
  slowMoLevel: number;
  onScoreUpdate: (score: number, distance: number, combo: number) => void;
  onCoinCollect: (coins: number) => void;
  onPowerUpStateChange: (state: PowerUpState) => void;
  onGameOver: (finalScore: number, finalDistance: number, coinsCollected: number) => void;
  onActionTriggered: (action: 'jump' | 'slide' | 'wallrun') => void;
}

const LANE_X = [-3.4, 0, 3.4];
const BASE_SPEED = 18;
const MAX_SPEED = 32;
const ACCELERATION = 0.15;
const GRAVITY = -42;
const JUMP_VELOCITY = 14.5;
const TRAIN_HEIGHT = 3.2;

function getLevelData(distance: number) {
  if (distance < 250) {
    return {
      level: 1,
      name: 'Nível 1: Estação de Origem 🚉',
      progress: distance / 250,
      speedMult: 1.0,
      trainSpeed: 10,
    };
  } else if (distance < 600) {
    return {
      level: 2,
      name: 'Nível 2: Trilhos Expressos 🚆',
      progress: (distance - 250) / 350,
      speedMult: 1.08,
      trainSpeed: 13,
    };
  } else if (distance < 1100) {
    return {
      level: 3,
      name: 'Nível 3: Túnel Cibernético 🌆',
      progress: (distance - 600) / 500,
      speedMult: 1.16,
      trainSpeed: 16,
    };
  } else if (distance < 1750) {
    return {
      level: 4,
      name: 'Nível 4: Viaduto Sem Fim 🌉',
      progress: (distance - 1100) / 650,
      speedMult: 1.24,
      trainSpeed: 18,
    };
  } else if (distance < 2500) {
    return {
      level: 5,
      name: 'Nível 5: Corredor de Néon ⚡',
      progress: (distance - 1750) / 750,
      speedMult: 1.32,
      trainSpeed: 20,
    };
  } else {
    const extra = Math.floor((distance - 2500) / 900);
    const lvl = 6 + extra;
    const prev = 2500 + extra * 900;
    return {
      level: lvl,
      name: `Nível ${lvl}: HiperVelocidade 🔥`,
      progress: (distance - prev) / 900,
      speedMult: Math.min(1.50, 1.40 + extra * 0.05),
      trainSpeed: Math.min(24, 20 + extra * 2),
    };
  }
}

export const ParkourCanvas: React.FC<ParkourCanvasProps> = ({
  isPaused,
  isPlaying,
  cameraView,
  activeSkin,
  magnetLevel,
  shieldLevel,
  multiplierLevel,
  slowMoLevel,
  onScoreUpdate,
  onCoinCollect,
  onPowerUpStateChange,
  onGameOver,
  onActionTriggered,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // State ref for game loop calculations
  const stateRef = useRef({
    isPlaying,
    isPaused,
    cameraView,
    activeSkin,
    targetLane: 1, // 0: Left, 1: Center, 2: Right
    currentX: 0,
    playerY: 0,
    velY: 0,
    isJumping: false,
    isSliding: false,
    slideTimer: 0,
    isWallRunning: false,
    wallRunSide: 0,
    speed: BASE_SPEED,
    distance: 0,
    score: 0,
    coinsInRun: 0,
    combo: 1,

    // PowerUp Timers
    magnetTimer: 0,
    shieldActive: false,
    multiplierTimer: 0,
    slowMoTimer: 0,
    jetpackTimer: 0,
    superSneakersTimer: 0,
    hoverboardActive: false,

    // Upgrades boost
    magnetDuration: 6 + magnetLevel * 1.5,
    multiplierDuration: 6 + multiplierLevel * 1.5,
    slowMoDuration: 4 + slowMoLevel * 1.0,
    jetpackDuration: 7 + magnetLevel * 1.5,
    sneakersDuration: 8 + shieldLevel * 1.5,

    // Map Biomes State
    currentBiomeIndex: 0, // 0: Station, 1: Tunnel, 2: Viaduct
    biomeDistanceCounter: 0,
    targetSkyColor: new THREE.Color(0x0f172a),
    targetFogColor: new THREE.Color(0x0f172a),
    cameraShake: 0,
    lastTapTime: 0,
    gameStartTime: Date.now(),
    currentLevel: 1,
    levelUpTimer: 0,
    levelUpAnnouncement: null as string | null,
  });

  // Keep stateRef synced with props
  useEffect(() => {
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.isPaused = isPaused;
    stateRef.current.cameraView = cameraView;
    stateRef.current.activeSkin = activeSkin;
  }, [isPlaying, isPaused, cameraView, activeSkin]);

  // Activate Hoverboard Handler
  const triggerHoverboard = () => {
    if (stateRef.current.isPlaying && !stateRef.current.isPaused && !stateRef.current.hoverboardActive) {
      stateRef.current.hoverboardActive = true;
      sound.playHoverboard();
    }
  };

  useEffect(() => {
    const handleCustomHoverboard = () => triggerHoverboard();
    window.addEventListener('ACTIVATE_HOVERBOARD', handleCustomHoverboard);
    return () => window.removeEventListener('ACTIVATE_HOVERBOARD', handleCustomHoverboard);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    // --- THREE.JS SCENE INITIALIZATION ---
    const scene = new THREE.Scene();
    const initialSky = new THREE.Color(0x0f172a);
    scene.background = initialSky;
    scene.fog = new THREE.Fog(initialSky, 180, 600);

    const camera = new THREE.PerspectiveCamera(
      70,
      window.innerWidth / window.innerHeight,
      0.1,
      800
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }
    containerRef.current.appendChild(renderer.domElement);

    // Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffae6, 1.4);
    dirLight.position.set(25, 45, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 300;
    scene.add(dirLight);

    // --- PLAYER CREATION (Subway Surfers Runner) ---
    const playerGroup = new THREE.Group();
    scene.add(playerGroup);

    // Skin Material
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeSkin.color),
      roughness: 0.3,
      metalness: 0.6,
      emissive: new THREE.Color(activeSkin.glowColor),
      emissiveIntensity: 0.3,
    });

    const darkClothMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 });

    // Torso / Hoodie
    const torsoGeo = new THREE.BoxGeometry(0.75, 0.95, 0.45);
    const torso = new THREE.Mesh(torsoGeo, bodyMaterial);
    torso.position.y = 1.1;
    torso.castShadow = true;
    playerGroup.add(torso);

    // Head & Cap
    const headGeo = new THREE.SphereGeometry(0.32, 16, 16);
    const headMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.6 });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.82;
    head.castShadow = true;
    playerGroup.add(head);

    // Cap Visor
    const capGeo = new THREE.BoxGeometry(0.42, 0.12, 0.45);
    const cap = new THREE.Mesh(capGeo, bodyMaterial);
    cap.position.set(0, 2.0, -0.05);
    playerGroup.add(cap);

    const visorGeo = new THREE.BoxGeometry(0.4, 0.05, 0.25);
    const visor = new THREE.Mesh(visorGeo, darkClothMat);
    visor.position.set(0, 1.96, -0.3);
    playerGroup.add(visor);

    // Backpack
    const backpackGeo = new THREE.BoxGeometry(0.55, 0.65, 0.3);
    const backpack = new THREE.Mesh(backpackGeo, darkClothMat);
    backpack.position.set(0, 1.25, 0.3);
    playerGroup.add(backpack);

    // Jetpack Thruster Nozzles (Hidden by default, visible during Jetpack)
    const jetpackGroup = new THREE.Group();
    jetpackGroup.position.set(0, 1.25, 0.32);
    jetpackGroup.visible = false;
    playerGroup.add(jetpackGroup);

    const nozzleGeo = new THREE.CylinderGeometry(0.08, 0.14, 0.4, 12);
    const nozzleL = new THREE.Mesh(nozzleGeo, goldMat);
    const nozzleR = new THREE.Mesh(nozzleGeo, goldMat);
    nozzleL.position.set(-0.2, -0.3, 0);
    nozzleR.position.set(0.2, -0.3, 0);
    jetpackGroup.add(nozzleL);
    jetpackGroup.add(nozzleR);

    // Hoverboard Mesh (Hidden by default)
    const boardGroup = new THREE.Group();
    boardGroup.position.y = -0.1;
    boardGroup.visible = false;
    playerGroup.add(boardGroup);

    const boardDeckGeo = new THREE.BoxGeometry(0.7, 0.1, 1.8);
    const boardMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0284c7,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.8,
    });
    const boardDeck = new THREE.Mesh(boardDeckGeo, boardMat);
    boardDeck.position.set(0, 0.05, 0);
    boardGroup.add(boardDeck);

    const boardGlowGeo = new THREE.BoxGeometry(0.65, 0.04, 1.7);
    const boardGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const boardGlow = new THREE.Mesh(boardGlowGeo, boardGlowMat);
    boardGlow.position.set(0, -0.02, 0);
    boardGroup.add(boardGlow);

    // Limbs
    const legLGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
    const legRGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
    const legL = new THREE.Mesh(legLGeo, darkClothMat);
    const legR = new THREE.Mesh(legRGeo, darkClothMat);
    legL.position.set(-0.22, 0.4, 0);
    legR.position.set(0.22, 0.4, 0);
    legL.castShadow = true;
    legR.castShadow = true;
    playerGroup.add(legL);
    playerGroup.add(legR);

    // Sneakers
    const sneakerGeo = new THREE.BoxGeometry(0.26, 0.2, 0.42);
    const sneakerL = new THREE.Mesh(sneakerGeo, whiteMat);
    const sneakerR = new THREE.Mesh(sneakerGeo, whiteMat);
    sneakerL.position.set(-0.22, 0.1, -0.08);
    sneakerR.position.set(0.22, 0.1, -0.08);
    playerGroup.add(sneakerL);
    playerGroup.add(sneakerR);

    const armLGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const armRGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
    const armL = new THREE.Mesh(armLGeo, bodyMaterial);
    const armR = new THREE.Mesh(armRGeo, bodyMaterial);
    armL.position.set(-0.52, 1.15, 0);
    armR.position.set(0.52, 1.15, 0);
    armL.castShadow = true;
    armR.castShadow = true;
    playerGroup.add(armL);
    playerGroup.add(armR);

    // Shield Aura
    const shieldGeo = new THREE.SphereGeometry(1.4, 20, 20);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0,
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.y = 1.0;
    playerGroup.add(shieldMesh);

    // Particle Trail Pool (Dust / Jetpack Flames)
    const particleCount = 60;
    const particlesGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = 0;
      particlePositions[i * 3 + 1] = -100;
      particlePositions[i * 3 + 2] = 0;
      particleColors[i * 3] = 1;
      particleColors[i * 3 + 1] = 0.6;
      particleColors[i * 3 + 2] = 0.2;
    }

    particlesGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.35,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particlesGeo, particleMat);
    scene.add(particleSystem);

    // --- SUBWAY SURFERS MAP GENERATION ENGINE ---
    const chunks: THREE.Group[] = [];
    const chunkLength = 36;
    const initialChunks = 16;
    let nextChunkZ = 0;

    // Helper: Create Realistic Subway Track Segment with Side Walls & Details
    const createSubwayTrackSegment = (chunkGroup: THREE.Group, zOffset: number, isTunnel: boolean) => {
      // Gravel Ground Bed
      const bedGeo = new THREE.BoxGeometry(11.5, 0.4, chunkLength);
      const bedMat = new THREE.MeshStandardMaterial({
        color: isTunnel ? 0x0f172a : 0x1e293b,
        roughness: 0.9,
      });
      const bed = new THREE.Mesh(bedGeo, bedMat);
      bed.position.set(0, -0.2, -zOffset - chunkLength / 2);
      bed.receiveShadow = true;
      chunkGroup.add(bed);

      // Side Walls (Subway Corridor / Brick & Concrete Enclosure - Tightened Realism)
      for (const sideX of [-5.2, 5.2]) {
        // Concrete/Brick Wall
        const wallGeo = new THREE.BoxGeometry(0.6, 9.5, chunkLength);
        const wallMat = new THREE.MeshStandardMaterial({
          color: isTunnel ? 0x090d16 : 0x111827,
          roughness: 0.85,
          metalness: 0.15,
        });
        const wall = new THREE.Mesh(wallGeo, wallMat);
        wall.position.set(sideX, 4.75, -zOffset - chunkLength / 2);
        wall.castShadow = true;
        wall.receiveShadow = true;
        chunkGroup.add(wall);

        // Yellow & Black Hazard Stripes along base of wall
        const stripeGeo = new THREE.BoxGeometry(0.62, 0.45, chunkLength);
        const stripeMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.set(sideX, 0.22, -zOffset - chunkLength / 2);
        chunkGroup.add(stripe);

        // Horizontal Metallic Conduit Pipes & Cables
        for (const pipeY of [2.5, 4.8, 6.5]) {
          const pipeGeo = new THREE.CylinderGeometry(0.09, 0.09, chunkLength, 8);
          const pipeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
          const pipe = new THREE.Mesh(pipeGeo, pipeMat);
          pipe.rotation.x = Math.PI / 2;
          pipe.position.set(sideX + (sideX > 0 ? -0.32 : 0.32), pipeY, -zOffset - chunkLength / 2);
          chunkGroup.add(pipe);
        }

        // Glowing Warning Signal Lamp Box
        for (let s = 0; s < 2; s++) {
          const sigZ = -zOffset - (s * 18 + 9);
          const sigBoxGeo = new THREE.BoxGeometry(0.35, 0.9, 0.4);
          const sigBoxMat = new THREE.MeshStandardMaterial({ color: 0x020617, metalness: 0.8 });
          const sigBox = new THREE.Mesh(sigBoxGeo, sigBoxMat);
          sigBox.position.set(sideX + (sideX > 0 ? -0.35 : 0.35), 4.2, sigZ);

          const lightColor = Math.random() > 0.4 ? 0x22c55e : 0xef4444;
          const lampGeo = new THREE.SphereGeometry(0.12, 12, 12);
          const lampMat = new THREE.MeshBasicMaterial({ color: lightColor });
          const lamp = new THREE.Mesh(lampGeo, lampMat);
          lamp.position.set(sideX + (sideX > 0 ? -0.52 : 0.52), 4.2, sigZ);
          chunkGroup.add(sigBox);
          chunkGroup.add(lamp);
        }

        // Urban Posters & Graffiti
        for (let p = 0; p < 2; p++) {
          const posterZ = -zOffset - (p * 18 + 5);
          const posterGeo = new THREE.BoxGeometry(0.04, 2.2, 3.8);
          const colors = [0x06b6d4, 0xef4444, 0x8b5cf6, 0xf59e0b];
          const posterColor = colors[Math.floor(Math.random() * colors.length)];
          const posterMat = new THREE.MeshStandardMaterial({
            color: posterColor,
            emissive: posterColor,
            emissiveIntensity: 0.35,
            roughness: 0.3,
          });
          const poster = new THREE.Mesh(posterGeo, posterMat);
          poster.position.set(sideX + (sideX > 0 ? -0.32 : 0.32), 3.2, posterZ);
          chunkGroup.add(poster);
        }

        // Structural Pillars
        for (let c = 0; c <= 2; c++) {
          const colZ = -zOffset - c * 18;
          const colGeo = new THREE.BoxGeometry(0.8, 9.5, 0.8);
          const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 });
          const col = new THREE.Mesh(colGeo, colMat);
          col.position.set(sideX + (sideX > 0 ? -0.1 : 0.1), 4.75, colZ);
          chunkGroup.add(col);
        }
      }

      // Overhead Gantry Arch Support Structural Beams
      for (let g = 0; g <= 1; g++) {
        const archZ = -zOffset - (g * 18 + 9);
        const gantryGroup = new THREE.Group();
        gantryGroup.position.set(0, 8.2, archZ);

        // Top Horizontal Steel Beam
        const beamGeo = new THREE.BoxGeometry(11.0, 0.6, 0.6);
        const beamMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.85, roughness: 0.3 });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        gantryGroup.add(beam);

        // Cable Rail Droppers
        for (const lx of [-3.4, 0, 3.4]) {
          const wireGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.2, 8);
          const wireMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9 });
          const wire = new THREE.Mesh(wireGeo, wireMat);
          wire.position.set(lx, -0.6, 0);
          gantryGroup.add(wire);
        }

        chunkGroup.add(gantryGroup);
      }

      // 3 Lanes of Wooden Ties & Metallic Rails
      for (let l = 0; l < 3; l++) {
        const lx = LANE_X[l];

        // Wooden Ties / Sleepers (every 1.5m)
        const tieCount = Math.floor(chunkLength / 1.5);
        for (let t = 0; t < tieCount; t++) {
          const tieZ = -zOffset - t * 1.5;
          const tieGeo = new THREE.BoxGeometry(2.4, 0.12, 0.35);
          const tieMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.8 });
          const tie = new THREE.Mesh(tieGeo, tieMat);
          tie.position.set(lx, 0.02, tieZ);
          chunkGroup.add(tie);
        }

        // Steel Parallel Rails
        for (const rx of [-0.85, 0.85]) {
          const railGeo = new THREE.BoxGeometry(0.1, 0.14, chunkLength);
          const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.95, roughness: 0.2 });
          const rail = new THREE.Mesh(railGeo, railMat);
          rail.position.set(lx + rx, 0.1, -zOffset - chunkLength / 2);
          chunkGroup.add(rail);
        }

        // Yellow Warning Line at lane edge
        const warnGeo = new THREE.BoxGeometry(0.06, 0.02, chunkLength);
        const warnMat = new THREE.MeshBasicMaterial({ color: 0xeab308, opacity: 0.5, transparent: true });
        const warnLine = new THREE.Mesh(warnGeo, warnMat);
        warnLine.position.set(lx + 1.5, 0.01, -zOffset - chunkLength / 2);
        chunkGroup.add(warnLine);
      }

      // Overhead Telegraph / Signal Gantries
      if (Math.random() < 0.6) {
        const gantryGroup = new THREE.Group();
        gantryGroup.position.set(0, 0, -zOffset - chunkLength / 2);

        const poleGeo = new THREE.CylinderGeometry(0.18, 0.22, 6.5);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 });
        const poleL = new THREE.Mesh(poleGeo, poleMat);
        const poleR = new THREE.Mesh(poleGeo, poleMat);
        poleL.position.set(-5.6, 3.25, 0);
        poleR.position.set(5.6, 3.25, 0);

        const archGeo = new THREE.BoxGeometry(11.4, 0.25, 0.3);
        const arch = new THREE.Mesh(archGeo, poleMat);
        arch.position.set(0, 6.2, 0);

        // Signal Traffic Lanterns
        for (let l = 0; l < 3; l++) {
          const signalBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.7, 0.2),
            new THREE.MeshStandardMaterial({ color: 0x0f172a })
          );
          signalBox.position.set(LANE_X[l], 5.6, 0);

          const lightGeo = new THREE.SphereGeometry(0.1, 10, 10);
          const lightMat = new THREE.MeshBasicMaterial({ color: l === 1 ? 0x22c55e : 0xef4444 });
          const light = new THREE.Mesh(lightGeo, lightMat);
          light.position.set(LANE_X[l], 5.6, -0.12);

          gantryGroup.add(signalBox);
          gantryGroup.add(light);
        }

        gantryGroup.add(poleL);
        gantryGroup.add(poleR);
        gantryGroup.add(arch);
        chunkGroup.add(gantryGroup);
      }
    };

    // Helper: Create Detailed Subway Train Wagon
    const createSubwayTrain = (
      chunkGroup: THREE.Group,
      lane: number,
      relZ: number,
      trainLength = 18,
      colorHex = 0xd97706,
      hasRamp = false,
      isMoving = false
    ) => {
      const trainGroup = new THREE.Group();
      if (isMoving) {
        trainGroup.userData = { isMovingTrain: true };
      }
      const x = LANE_X[lane];
      const z = -relZ;
      trainGroup.position.set(x, 0, z);

      // Main Wagon Body
      const bodyGeo = new THREE.BoxGeometry(2.6, TRAIN_HEIGHT, trainLength);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        metalness: 0.7,
        roughness: 0.3,
      });
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      body.position.set(0, TRAIN_HEIGHT / 2, 0);
      body.castShadow = true;
      body.receiveShadow = true;
      trainGroup.add(body);

      // Metallic Roof Cap
      const roofGeo = new THREE.BoxGeometry(2.5, 0.2, trainLength);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(0, TRAIN_HEIGHT + 0.1, 0);
      trainGroup.add(roof);

      // Front Engine Cabin Window & Headlights
      const frontWindowGeo = new THREE.BoxGeometry(2.2, 0.9, 0.1);
      const windowMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 });
      const frontWindow = new THREE.Mesh(frontWindowGeo, windowMat);
      frontWindow.position.set(0, 2.2, trainLength / 2 + 0.02);
      trainGroup.add(frontWindow);

      // Headlight Glows
      for (const hx of [-0.8, 0.8]) {
        const headLight = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xfef08a })
        );
        headLight.position.set(hx, 0.8, trainLength / 2 + 0.05);
        trainGroup.add(headLight);
      }

      // Yellow Side Stripe
      const stripeGeo = new THREE.BoxGeometry(2.62, 0.25, trainLength);
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.position.set(0, 1.4, 0);
      trainGroup.add(stripe);

      // RAMP in front of train
      if (hasRamp) {
        const rampGeo = new THREE.BoxGeometry(2.4, 0.1, 4.5);
        const rampMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8 });
        const ramp = new THREE.Mesh(rampGeo, rampMat);
        ramp.rotation.x = Math.atan2(TRAIN_HEIGHT, 4.5);
        ramp.position.set(0, TRAIN_HEIGHT / 2 - 0.2, trainLength / 2 + 2.0);
        trainGroup.add(ramp);

        ramp.userData = {
          type: 'RAMP',
          lane,
          zStart: z + trainLength / 2 + 4.2,
          zEnd: z + trainLength / 2,
          targetY: TRAIN_HEIGHT,
        };
      }

      // Collision Data attached to train body
      body.userData = {
        type: 'OBSTACLE_TRAIN',
        lane,
        relZ,
        trainLength,
        bounds: {
          minX: x - 1.3,
          maxX: x + 1.3,
          minY: 0,
          maxY: TRAIN_HEIGHT + 0.2,
          roofY: TRAIN_HEIGHT,
        },
      };

      chunkGroup.add(trainGroup);
    };

    // Helper: Chunk Creation Engine
    const createChunk = (chunkZ: number, type: string, biomeIndex: number) => {
      const chunkGroup = new THREE.Group();
      chunkGroup.position.z = chunkZ;

      const isTunnel = biomeIndex === 1;

      // Base Track Rails
      createSubwayTrackSegment(chunkGroup, 0, isTunnel);

      // Tunnel Enclosure (When in Subway Tunnel Biome)
      if (isTunnel) {
        const tunnelGeo = new THREE.BoxGeometry(13, 8, chunkLength);
        const tunnelMat = new THREE.MeshStandardMaterial({
          color: 0x1e293b,
          roughness: 0.9,
          side: THREE.BackSide,
        });
        const tunnel = new THREE.Mesh(tunnelGeo, tunnelMat);
        tunnel.position.set(0, 4, -chunkLength / 2);
        chunkGroup.add(tunnel);

        // Tunnel Neon Side Lamps
        for (let i = 0; i < 3; i++) {
          const lampZ = -i * 12 - 6;
          for (const sideX of [-6.3, 6.3]) {
            const lampMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 0.4), lampMat);
            lamp.position.set(sideX, 3.5, lampZ);
            chunkGroup.add(lamp);
          }
        }
      }

      // Coin Spawns Helper - Straight Line
      const addCoinArc = (lane: number, startZ: number, count = 6, highY = 1.0) => {
        for (let i = 0; i < count; i++) {
          const z = startZ + i * 2.2;
          const y = highY; // Straight horizontal line of coins

          const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16);
          const coinMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0xd97706,
            emissiveIntensity: 0.6,
          });
          const coin = new THREE.Mesh(coinGeo, coinMat);
          coin.rotation.x = Math.PI / 2;
          coin.position.set(LANE_X[lane], y, -z);
          coin.userData = { type: 'COIN', lane, relZ: z, collected: false };
          chunkGroup.add(coin);
        }
      };

      // Floating Sky Coins Helper for Jetpack Flying Mode - Straight Line
      const addSkyCoins = (lane: number, startZ: number, count = 10) => {
        for (let i = 0; i < count; i++) {
          const z = startZ + i * 2.5;
          const y = 11.0; // Straight line in the sky

          const coinGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 16);
          const coinMat = new THREE.MeshStandardMaterial({
            color: 0xfbf1c7,
            metalness: 0.95,
            roughness: 0.1,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.8,
          });
          const coin = new THREE.Mesh(coinGeo, coinMat);
          coin.rotation.x = Math.PI / 2;
          coin.position.set(LANE_X[lane], y, -z);
          coin.visible = false; // Hidden until Jetpack is active!
          coin.userData = { type: 'SKY_COIN', lane, relZ: z, collected: false };
          chunkGroup.add(coin);
        }
      };

      // PowerUp Spawns Helper
      const addPowerUp = (
        lane: number,
        relZ: number,
        pType: 'MAGNET' | 'SHIELD' | 'MULTIPLIER' | 'JETPACK' | 'SNEAKERS'
      ) => {
        const x = LANE_X[lane];
        const z = -relZ;

        let color = 0x3b82f6; // Magnet
        if (pType === 'SHIELD') color = 0xa855f7;
        if (pType === 'MULTIPLIER') color = 0xeab308;
        if (pType === 'JETPACK') color = 0xf97316;
        if (pType === 'SNEAKERS') color = 0x10b981;

        const pGroup = new THREE.Group();
        pGroup.position.set(x, 1.4, z);

        const pGeo = new THREE.OctahedronGeometry(0.48);
        const pMat = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.8,
          roughness: 0.1,
        });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pGroup.add(pMesh);

        pGroup.userData = { type: 'POWERUP', powerType: pType, lane, relZ, collected: false };
        chunkGroup.add(pGroup);
      };

      // Barrier / Hurdle Helper
      const addHurdle = (lane: number, relZ: number, isHigh = false) => {
        const x = LANE_X[lane];
        const z = -relZ;

        if (!isHigh) {
          // Low Barrier (Jump Over)
          const hurdleGeo = new THREE.BoxGeometry(2.5, 0.95, 0.35);
          const hurdleMat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xb91c1c,
            emissiveIntensity: 0.4,
          });
          const hurdle = new THREE.Mesh(hurdleGeo, hurdleMat);
          hurdle.position.set(x, 0.48, z);
          hurdle.castShadow = true;
          hurdle.userData = { type: 'OBSTACLE_LOW', lane, z, bounds: { minY: 0, maxY: 0.95 } };
          chunkGroup.add(hurdle);
        } else {
          // High Barrier (Slide Under)
          const postGeo = new THREE.BoxGeometry(0.2, 3.0, 0.2);
          const beamGeo = new THREE.BoxGeometry(2.6, 1.1, 0.3);
          const mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.4 });

          const postL = new THREE.Mesh(postGeo, mat);
          const postR = new THREE.Mesh(postGeo, mat);
          postL.position.set(x - 1.25, 1.5, z);
          postR.position.set(x + 1.25, 1.5, z);

          const beam = new THREE.Mesh(beamGeo, mat);
          beam.position.set(x, 2.2, z);

          chunkGroup.add(postL);
          chunkGroup.add(postR);
          chunkGroup.add(beam);
          beam.userData = { type: 'OBSTACLE_HIGH', lane, z, bounds: { minY: 1.2, maxY: 2.8 } };
        }
      };

      // Populate Chunk Based on ChunkType
      if (type === 'TRAIN_PARKED') {
        const trainLane = Math.floor(Math.random() * 3);
        const color = Math.random() > 0.5 ? 0xd97706 : 0x2563eb;
        createSubwayTrain(chunkGroup, trainLane, 18, 20, color, true);

        addCoinArc((trainLane + 1) % 3, 6, 6);
        addHurdle((trainLane + 2) % 3, 14, false);
        addSkyCoins(Math.floor(Math.random() * 3), 4, 10);
      } else if (type === 'TRAIN_RAMP') {
        const lane1 = Math.floor(Math.random() * 3);
        const lane2 = (lane1 + 1) % 3;

        createSubwayTrain(chunkGroup, lane1, 16, 20, 0xd97706, true);
        createSubwayTrain(chunkGroup, lane2, 16, 20, 0xd97706, false);

        // Coin arc on top of train!
        addCoinArc(lane1, 10, 6, TRAIN_HEIGHT + 0.8);
        addSkyCoins((lane1 + 2) % 3, 4, 10);
      } else if (type === 'TRAIN_MOVING') {
        const trainLane = Math.floor(Math.random() * 3);
        createSubwayTrain(chunkGroup, trainLane, 32, 20, 0xd97706, false, true);

        addCoinArc((trainLane + 1) % 3, 6, 6);
        addHurdle((trainLane + 2) % 3, 14, true);
        addSkyCoins(Math.floor(Math.random() * 3), 4, 10);
      } else if (type === 'SUBWAY_TUNNEL') {
        addHurdle(0, 10, false);
        addHurdle(1, 18, true);
        addHurdle(2, 26, false);
        addCoinArc(1, 6, 6);
        addSkyCoins(1, 4, 10);
      } else if (type === 'HURDLES') {
        const l1 = Math.floor(Math.random() * 3);
        const l2 = (l1 + 1) % 3;
        addHurdle(l1, 10, false);
        addHurdle(l2, 22, true);
        addCoinArc((l1 + 2) % 3, 8, 6);
        addSkyCoins(l1, 4, 10);
      } else if (type === 'MIXED') {
        const trainLane = Math.floor(Math.random() * 3);
        createSubwayTrain(chunkGroup, trainLane, 18, 18, 0xd97706, Math.random() > 0.5);

        addHurdle((trainLane + 1) % 3, 12, false);
        addCoinArc((trainLane + 2) % 3, 6, 6);
        addSkyCoins((trainLane + 1) % 3, 4, 10);

        // Chance to spawn powerup
        if (Math.random() < 0.6) {
          const pList: Array<'MAGNET' | 'SHIELD' | 'MULTIPLIER' | 'JETPACK' | 'SNEAKERS'> = [
            'MAGNET',
            'SHIELD',
            'MULTIPLIER',
            'JETPACK',
            'SNEAKERS',
          ];
          const randomP = pList[Math.floor(Math.random() * pList.length)];
          addPowerUp((trainLane + 1) % 3, 24, randomP);
        }
      } else {
        // FLAT CHUNK
        addCoinArc(1, 6, 6);
        addSkyCoins(1, 4, 10);
      }

      scene.add(chunkGroup);
      chunks.push(chunkGroup);
    };

    // Initialize Map Chunks (4 Safe Flat Chunks at Respawn)
    createChunk(nextChunkZ, 'FLAT', 0);
    nextChunkZ -= chunkLength;
    createChunk(nextChunkZ, 'FLAT', 0);
    nextChunkZ -= chunkLength;
    createChunk(nextChunkZ, 'FLAT', 0);
    nextChunkZ -= chunkLength;
    createChunk(nextChunkZ, 'FLAT', 0);
    nextChunkZ -= chunkLength;

    const mapTypes = ['TRAIN_PARKED', 'TRAIN_RAMP', 'SUBWAY_TUNNEL', 'HURDLES', 'MIXED'];
    for (let i = 4; i < initialChunks; i++) {
      const randomType = mapTypes[Math.floor(Math.random() * mapTypes.length)];
      createChunk(nextChunkZ, randomType, 0);
      nextChunkZ -= chunkLength;
    }

    // --- CONTROLS HANDLER ---
    const handleKeyDown = (e: KeyboardEvent) => {
      const st = stateRef.current;
      if (!st.isPlaying || st.isPaused) return;

      const key = e.key.toLowerCase();
      if (key === 'arrowleft' || key === 'a') {
        if (st.targetLane > 0) st.targetLane--;
      } else if (key === 'arrowright' || key === 'd') {
        if (st.targetLane < 2) st.targetLane++;
      } else if (key === 'arrowup' || key === 'w') {
        // Jump
        if (!st.isJumping || st.jetpackTimer > 0) {
          st.isJumping = true;
          const jumpImpulse = st.superSneakersTimer > 0 ? JUMP_VELOCITY * 1.55 : JUMP_VELOCITY;
          st.velY = jumpImpulse;
          sound.playJump();
          onActionTriggered('jump');
        }
      } else if (key === 'arrowdown' || key === 's') {
        // Slide
        if (!st.isSliding) {
          st.isSliding = true;
          st.slideTimer = 0.65;
          if (st.isJumping) st.velY = -30; // fast drop
          sound.playSlide();
          onActionTriggered('slide');
        }
      } else if (key === ' ' || key === 'space') {
        e.preventDefault();
        // Prevent accidental activation right on game start/restart
        if (Date.now() - st.gameStartTime < 500) return;
        triggerHoverboard();
      }
    };

    // Double Tap Touch Gesture for Mobile Hoverboard
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;

      const now = Date.now();
      if (now - stateRef.current.lastTapTime < 300) {
        // Double tap detected!
        triggerHoverboard();
      }
      stateRef.current.lastTapTime = now;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      const st = stateRef.current;
      if (!e.changedTouches[0] || !st.isPlaying || st.isPaused) return;

      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = e.changedTouches[0].clientY - touchStartY;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 30 && st.targetLane < 2) st.targetLane++;
        else if (deltaX < -30 && st.targetLane > 0) st.targetLane--;
      } else {
        if (deltaY < -35) {
          if (!st.isJumping) {
            st.isJumping = true;
            st.velY = st.superSneakersTimer > 0 ? JUMP_VELOCITY * 1.55 : JUMP_VELOCITY;
            sound.playJump();
            onActionTriggered('jump');
          }
        } else if (deltaY > 35) {
          if (!st.isSliding) {
            st.isSliding = true;
            st.slideTimer = 0.65;
            if (st.isJumping) st.velY = -30;
            sound.playSlide();
            onActionTriggered('slide');
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const containerElem = containerRef.current;
    containerElem.addEventListener('touchstart', handleTouchStart);
    containerElem.addEventListener('touchend', handleTouchEnd);

    // Resize Observer
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(containerRef.current);

    // --- GAME RENDER LOOP ---
    const clock = new THREE.Clock();
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.1);
      const st = stateRef.current;

      if (!st.isPlaying || st.isPaused) {
        renderer.render(scene, camera);
        return;
      }

      // Time Scale for Slow-Mo
      const dt = delta * (st.slowMoTimer > 0 ? 0.55 : 1.0);

      // Timers Update
      if (st.magnetTimer > 0) st.magnetTimer = Math.max(0, st.magnetTimer - dt);
      if (st.multiplierTimer > 0) st.multiplierTimer = Math.max(0, st.multiplierTimer - dt);
      if (st.slowMoTimer > 0) st.slowMoTimer = Math.max(0, st.slowMoTimer - dt);
      if (st.jetpackTimer > 0) st.jetpackTimer = Math.max(0, st.jetpackTimer - dt);
      if (st.superSneakersTimer > 0) st.superSneakersTimer = Math.max(0, st.superSneakersTimer - dt);

      // Level & Difficulty Calculation
      const lvlData = getLevelData(st.distance);

      if (lvlData.level > st.currentLevel) {
        st.currentLevel = lvlData.level;
        st.levelUpAnnouncement = lvlData.name;
        st.levelUpTimer = 2.0;
        sound.playLevelUp();
      }

      if (st.levelUpTimer > 0) {
        st.levelUpTimer -= dt;
        if (st.levelUpTimer <= 0) {
          st.levelUpAnnouncement = null;
        }
      }

      onPowerUpStateChange({
        magnet: st.magnetTimer,
        shield: st.shieldActive,
        multiplier: st.multiplierTimer,
        slowMo: st.slowMoTimer,
        jetpack: st.jetpackTimer,
        superSneakers: st.superSneakersTimer,
        hoverboard: st.hoverboardActive,
        biomeName: lvlData.name,
        level: lvlData.level,
        levelName: lvlData.name,
        levelProgress: Math.min(1.0, Math.max(0.0, lvlData.progress)),
        levelUpAnnouncement: st.levelUpAnnouncement,
      });

      // Hoverboard Mesh & Jetpack Thrusters Visibility
      boardGroup.visible = st.hoverboardActive;
      jetpackGroup.visible = st.jetpackTimer > 0;
      shieldMat.opacity = st.shieldActive ? 0.6 : 0;

      // Dynamic Speed & Distance Acceleration (Scaled by Level)
      st.speed = Math.min(MAX_SPEED, (BASE_SPEED + (st.distance / 50) * ACCELERATION) * lvlData.speedMult);
      st.distance += st.speed * dt;

      // Dynamic Speed Camera FOV
      const targetFOV = 60 + (st.speed - BASE_SPEED) * 0.22;
      if (Math.abs(camera.fov - targetFOV) > 0.1) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFOV, dt * 2.0);
        camera.updateProjectionMatrix();
      }

      // Score Calculation
      const scoreGain = st.speed * dt * (st.multiplierTimer > 0 ? 2 : 1) * st.combo;
      st.score += scoreGain;
      onScoreUpdate(Math.floor(st.score), Math.floor(st.distance), st.combo);

      // --- PLAYER MOVEMENT & ELEVATION PHYSICS ---
      // Smooth Lane Switching
      const targetX = LANE_X[st.targetLane];
      st.currentX += (targetX - st.currentX) * 16 * dt;

      // Player rotation lean on lane shift
      playerGroup.rotation.z = THREE.MathUtils.lerp(playerGroup.rotation.z, -(st.currentX - targetX) * 0.12, dt * 12);

      // JETPACK FLIGHT ETIQUETTE
      if (st.jetpackTimer > 0) {
        // Ascend smoothly to height Y = 11.0 in the sky!
        st.playerY += (11.0 - st.playerY) * 8 * dt;
        st.velY = 0;
        st.isJumping = false;

        // Thruster Particle Spray (Flames & Smoke shooting downwards)
        const positions = particleSystem.geometry.attributes.position.array as Float32Array;
        const colors = particleSystem.geometry.attributes.color.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          if (Math.random() < 0.4) {
            const side = Math.random() > 0.5 ? -0.22 : 0.22;
            positions[i * 3] = st.currentX + side + (Math.random() - 0.5) * 0.15;
            positions[i * 3 + 1] = st.playerY + 0.9;
            positions[i * 3 + 2] = 0.3 + Math.random() * 0.2;

            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.4 + Math.random() * 0.5;
            colors[i * 3 + 2] = 0.05;
          } else {
            positions[i * 3 + 1] -= dt * 20.0;
            positions[i * 3 + 2] += dt * 12.0;
          }
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
        particleSystem.geometry.attributes.color.needsUpdate = true;
      } else {
        // STANDARD GRAVITY & LANDING ON TRAIN ROOFS
        st.velY += GRAVITY * dt;
        st.playerY += st.velY * dt;

        // Default Ground Y is 0, but can land on TRAIN ROOF (Y = TRAIN_HEIGHT)
        let targetFloorY = 0;

        // Check Ramps & Train Roofs across all active chunks
        chunks.forEach((chunk) => {
          chunk.traverse((child) => {
            if (child.userData.type === 'RAMP') {
              const childWorldPos = new THREE.Vector3();
              child.getWorldPosition(childWorldPos);

              const relPlayerZ = childWorldPos.z; // world Z relative to player (player at Z=0)
              const distToLane = Math.abs(st.currentX - LANE_X[child.userData.lane]);

              // If player is near the ramp Z and in/moving into ramp lane
              if (Math.abs(relPlayerZ) < 3.8 && distToLane < 1.8) {
                // Smoothly elevate player along ramp slope
                // relPlayerZ goes from +3.0 (bottom) down to -1.5 (top)
                const rampProgress = Math.min(1.0, Math.max(0.0, (2.8 - relPlayerZ) / 3.4));
                const rampY = rampProgress * TRAIN_HEIGHT;
                if (st.playerY < rampY) {
                  st.playerY = rampY;
                  st.velY = 0;
                  st.isJumping = false;
                }
              }
            } else if (child.userData.type === 'OBSTACLE_TRAIN') {
              const bounds = child.userData.bounds;
              const childWorldPos = new THREE.Vector3();
              child.getWorldPosition(childWorldPos);

              const relPlayerZ = childWorldPos.z;
              const distToLane = Math.abs(st.currentX - LANE_X[child.userData.lane]);

              // If player is positioned over/near this train roof
              if (
                Math.abs(relPlayerZ) < child.userData.trainLength / 2 + 1.2 &&
                distToLane < 1.8 &&
                st.playerY >= 2.0 // if player is elevated (on roof or climbing ramp)
              ) {
                targetFloorY = Math.max(targetFloorY, bounds.roofY);
              }
            }
          });
        });

        if (st.playerY <= targetFloorY) {
          st.playerY = targetFloorY;
          st.velY = 0;
          st.isJumping = false;
        }
      }

      // Slide Timer
      if (st.isSliding) {
        st.slideTimer -= dt;
        torso.scale.y = 0.55;
        torso.position.y = 0.55;
        head.position.y = 1.05;
        if (st.slideTimer <= 0) {
          st.isSliding = false;
          torso.scale.y = 1.0;
          torso.position.y = 1.1;
          head.position.y = 1.82;
        }
      }

      playerGroup.position.set(st.currentX, st.playerY, 0);

      // Runner Legs Animation
      if (!st.isJumping && !st.isSliding && st.jetpackTimer <= 0) {
        const runCycle = Date.now() * 0.016 * (st.speed / BASE_SPEED);
        legL.rotation.x = Math.sin(runCycle) * 0.85;
        legR.rotation.x = -Math.sin(runCycle) * 0.85;
        armL.rotation.x = -Math.sin(runCycle) * 0.85;
        armR.rotation.x = Math.sin(runCycle) * 0.85;
      } else {
        legL.rotation.x = -0.4;
        legR.rotation.x = 0.4;
      }

      // --- WORLD CHUNKS ADVANCEMENT & RECYCLING ---
      const moveZ = st.speed * dt;

      for (let cIdx = chunks.length - 1; cIdx >= 0; cIdx--) {
        const chunk = chunks[cIdx];
        chunk.position.z += moveZ;

        // Spin Coins & Powerups
        chunk.traverse((child) => {
          if (child.userData.type === 'COIN' || child.userData.type === 'SKY_COIN') {
            if (child.userData.type === 'SKY_COIN') {
              // Sky coins are only visible when jetpack is active!
              child.visible = st.jetpackTimer > 0 && !child.userData.collected;
            }

            child.rotation.z += dt * 4.0;

            // Magnet / Jetpack Magnetization Arc
            if ((st.magnetTimer > 0 || st.jetpackTimer > 0) && !child.userData.collected && child.visible) {
              const coinWorldPos = new THREE.Vector3();
              child.getWorldPosition(coinWorldPos);
              if (coinWorldPos.distanceTo(playerGroup.position) < 18) {
                child.position.x += (st.currentX - coinWorldPos.x) * dt * 16;
                child.position.y += (st.playerY + 1.0 - coinWorldPos.y) * dt * 16;
              }
            }
          } else if (child.userData.type === 'POWERUP') {
            child.rotation.y += dt * 3.0;
          }
        });

        // COLLISION DETECTION
        const playerBox = new THREE.Box3().setFromObject(torso);
        if (st.isSliding) playerBox.max.y = st.playerY + 0.9;

        chunk.traverse((child) => {
          if (!child.userData.type) return;

          const childWorldPos = new THREE.Vector3();
          child.getWorldPosition(childWorldPos);

          if (Math.abs(childWorldPos.z) < 2.2) {
            // Collect Gold Coin (or Sky Coin when flying)
            if ((child.userData.type === 'COIN' || child.userData.type === 'SKY_COIN') && !child.userData.collected && child.visible) {
              if (
                Math.abs(childWorldPos.x - st.currentX) < 1.4 &&
                Math.abs(childWorldPos.y - (st.playerY + 1.0)) < 2.0
              ) {
                child.userData.collected = true;
                child.visible = false;
                st.coinsInRun++;
                sound.playCoin();
                onCoinCollect(st.coinsInRun);
              }
            }

            // Collect Powerup
            if (child.userData.type === 'POWERUP' && !child.userData.collected) {
              if (
                Math.abs(childWorldPos.x - st.currentX) < 1.4 &&
                Math.abs(childWorldPos.y - (st.playerY + 1.0)) < 1.8
              ) {
                child.userData.collected = true;
                child.visible = false;
                sound.playPowerUp();

                const pType = child.userData.powerType;
                if (pType === 'MAGNET') st.magnetTimer = st.magnetDuration;
                if (pType === 'SHIELD') st.shieldActive = true;
                if (pType === 'MULTIPLIER') st.multiplierTimer = st.multiplierDuration;
                if (pType === 'JETPACK') {
                  st.jetpackTimer = st.jetpackDuration;
                  sound.playJetpack();
                }
                if (pType === 'SNEAKERS') st.superSneakersTimer = st.sneakersDuration;
              }
            }

            // Ramp Ascent Trigger
            if (child.userData.type === 'RAMP') {
              if (st.targetLane === child.userData.lane && st.playerY < TRAIN_HEIGHT) {
                st.playerY += (TRAIN_HEIGHT - st.playerY) * dt * 10;
              }
            }

            // Train Frontal Collision or Barrier Hit
            if (child.userData.type === 'OBSTACLE_TRAIN' || child.userData.type === 'OBSTACLE_LOW' || child.userData.type === 'OBSTACLE_HIGH') {
              // If player is elevated on roof/ramp (Y >= 2.2) when encountering a train body, skip fatal hitkill
              const isElevatedOnRoof = child.userData.type === 'OBSTACLE_TRAIN' && st.playerY >= 2.2;
              const isSpawnGracePeriod = Date.now() - st.gameStartTime < 800;

              if (!isElevatedOnRoof && st.jetpackTimer <= 0 && !isSpawnGracePeriod) {
                const obsBox = new THREE.Box3().setFromObject(child);

                if (playerBox.intersectsBox(obsBox)) {
                  // Check Hoverboard Protection First
                  if (st.hoverboardActive) {
                    st.hoverboardActive = false;
                    child.visible = false; // Hoverboard destroys obstacle!
                    sound.playCrash();
                  } else if (st.shieldActive) {
                    st.shieldActive = false;
                    child.visible = false;
                    sound.playCrash();
                  } else {
                    // FATAL CRASH - GAME OVER!
                    sound.playCrash();
                    onGameOver(Math.floor(st.score), Math.floor(st.distance), st.coinsInRun);
                  }
                }
              }
            }
          }
        });

        // Advance Moving Trains
        chunk.traverse((child) => {
          if (child.userData && child.userData.isMovingTrain) {
            child.position.z += dt * lvlData.trainSpeed;
          }
        });

        // Recycles passing chunks (Endless Seamless Loop)
        if (chunk.position.z > 36) {
          scene.remove(chunk);
          chunks.splice(cIdx, 1);

          let minZ = 0;
          for (let k = 0; k < chunks.length; k++) {
            if (chunks[k].position.z < minZ) {
              minZ = chunks[k].position.z;
            }
          }

          const getMapTypesForLevel = (lvl: number) => {
            if (lvl === 1) return ['FLAT', 'TRAIN_PARKED', 'TRAIN_RAMP', 'HURDLES'];
            if (lvl === 2) return ['TRAIN_PARKED', 'TRAIN_RAMP', 'TRAIN_MOVING', 'HURDLES', 'SUBWAY_TUNNEL'];
            if (lvl === 3) return ['TRAIN_PARKED', 'TRAIN_RAMP', 'TRAIN_MOVING', 'HURDLES', 'SUBWAY_TUNNEL', 'MIXED'];
            return ['TRAIN_RAMP', 'TRAIN_MOVING', 'TRAIN_MOVING', 'HURDLES', 'SUBWAY_TUNNEL', 'MIXED'];
          };

          const mapTypes = getMapTypesForLevel(st.currentLevel);
          const randomType = mapTypes[Math.floor(Math.random() * mapTypes.length)];
          createChunk(minZ - chunkLength, randomType, st.currentBiomeIndex);
        }
      }

      // --- DYNAMIC CAMERA CONTROLS ---
      if (st.cameraView === '3RD_CLOSE') {
        const targetCamY = st.jetpackTimer > 0 ? st.playerY + 4.5 : st.playerY + 3.8;
        const targetCamZ = st.jetpackTimer > 0 ? 9.0 : 7.2;
        camera.position.set(st.currentX * 0.35, targetCamY, targetCamZ);
        camera.lookAt(st.currentX * 0.15, st.playerY + 1.8, -18);
      } else if (st.cameraView === '3RD_FAR') {
        camera.position.set(st.currentX * 0.25, st.playerY + 6.2, 13.0);
        camera.lookAt(st.currentX * 0.1, st.playerY + 2.0, -22);
      } else {
        // First Person POV
        camera.position.set(st.currentX, st.playerY + 1.82, -0.2);
        camera.lookAt(st.currentX, st.playerY + 1.7, -35);
      }

      renderer.render(scene, camera);
    };

    clock.start();
    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      if (containerElem) {
        containerElem.removeEventListener('touchstart', handleTouchStart);
        containerElem.removeEventListener('touchend', handleTouchEnd);
      }
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative cursor-pointer touch-none select-none bg-slate-950 overflow-hidden"
    />
  );
};
