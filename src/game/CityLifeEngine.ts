import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CityAudio } from './audio';
import { buildCityDistrict, type BuiltCity } from './cityBuilder';
import { getCheatVehicle } from './cheatCodes';
import type { EnterableHouse } from './enterableHouses';
import {
  createAirplaneRig,
  createSportsCarRig,
  type AirplaneRig,
  type SportsCarRig,
} from './heroVehicles';
import { createSportsBikeRig, type SportsBikeRig } from './sportsBike';
import { MultiplayerClient } from './multiplayer';
import {
  disposePedestrians,
  killPedestrianByImpact,
  spawnPedestrians,
  updatePedestrians,
  type PedestrianAgent,
} from './pedestrians';
import { sampleStationHeight, type ManagedTruck } from './newCityBuilder';
import type { ParkedAirlinerDef, ParkedInteractiveVehicle } from './gtaWorldBuilder';
import {
  CARGO_CONTRACTS,
  FLEET_TRUCKS,
  TRUCK_UPGRADES,
  TRANSPORT_DOCKS,
  computeDeliveryPayout,
  computeFleetIncomePerTick,
  createInitialTransportState,
  detectNewCityRegion,
  getTruckSpeedMultiplier,
  resolveTruckHumanCollision,
  sampleBridgeHeight,
  type TransportBusinessState,
} from './transportSystemLogic';
import { createBicycleRig, type BicycleRig, type ManagedAirliner } from './megaWorldBuilder';
import {
  computeHighwayKmMarker,
  detectMegaLandmarkRegion,
  findBuildingPlayerIsInside,
  sampleHighwayBridgeHeight,
} from './megaWorldLogic';
import { detectEmpireRegion } from './empireWorldLogic';
import {
  RUPEE_BUSINESSES,
  SHOPKEEPER_MISSIONS,
  SHOPKEEPER_NPCS,
  detectMegaCityRegion,
  formatINR,
  type MissionHistoryEntry,
  type ShopMissionDef,
  type ShopkeeperDef,
} from './infiniteWorldLogic';
import {
  BANK_HEIST_HIDEOUT,
  CINEMA_HALL_COMPLEX,
  HOSPITAL_COMPLEX,
  MISSION_CONTACTS,
  OPEN_SHOPS_CATALOG,
  PRISON_COMPLEX,
  RESERVE_BANK,
  RIVAL_TARGETS_SPAWNS,
  STORY_CHAPTERS,
  getActiveStoryCheckpoint,
  resolvePoliceBribe,
  resolveStoryEnding,
  sampleGtaBridgeHeight,
  type GraphicsQuality,
  type NikunjSaveData,
  type StoryCheckpoint,
} from './gtaUpdateLogic';
import {
  DECOR_ITEMS_CATALOG,
  DINING_HOTELS_CATALOG,
  PROPERTIES_CATALOG,
  ULTIMATE_MISSIONS_100,
  resolveVirtualCasinoSpin,
  type CatalogMissionDef,
} from './ultimateWorldLogic';
import { createPlayerRig, type PlayerRig } from './playerRig';
import {
  createRemoteAvatar,
  updateRemoteAvatars,
  type RemoteAvatar,
} from './remotePlayers';
import { createCityTexturePack, type CityTexturePack } from './textures';
import { sampleMountainHeight } from './dubaiExpansion';
import { createPoliceSystem, type PoliceSystem } from './policeSystem';
import { createHelicopterRig, type HelicopterRig } from './helicopterRig';
import { detectIndianWorldRegion } from './indianWorldBiomes';
import {
  BUSINESS_PROPERTIES,
  CITY_MISSIONS,
  GUN_CATALOG,
  type BuildableStructure,
  type BusinessProperty,
  type GunItem,
  type OutfitItem,
  type ShopFoodItem,
  type ShowroomVehicle,
  type TimeOfDayMode,
  type WeatherMode,
  type WorldGameMode,
} from './indianWorldData';
import {
  COIN_REWARDS,
  type ActiveVehicle,
  type CameraPreset,
  type GameMode,
  type GamePhase,
  type HudSnapshot,
  type RewardToast,
  type VirtualInputState,
} from './types';
import { spawnTraffic, type VehicleInstance } from './vehicleBuilder';

const STORAGE_BEST_KEY = 'city_life_best_coins_v1';
const STORAGE_REWARDS_KEY = 'city_life_rewards_v1';
const STORAGE_NAME_KEY = 'city_life_player_name_v1';
const STORAGE_SAVE_KEY = 'nikunj_city_empire_save_v1';
const RUSH_DURATION_SEC = 60;
const MAX_HP = 100;
const PLAYER_RADIUS = 0.42;
const CAR_RADIUS = 1.45;
const GRAVITY = 22.0;
const JUMP_VELOCITY = 9.2;
const COMBO_WINDOW = 3.2;

// Module-scope reusable scratch vectors (zero GC in render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _tipPos = new THREE.Vector3();

interface CoinEntity {
  group: THREE.Group;
  ring: THREE.Mesh;
  halo: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phaseOffset: number;
  isSkyCoin: boolean;
  collected: boolean;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  ownerId?: string;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class CityLifeEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: CityTexturePack;
  private city!: BuiltCity;
  private playerRig!: PlayerRig;
  private carRig!: SportsCarRig;
  private bikeRig!: SportsBikeRig;
  private bicycleRig!: BicycleRig;
  private planeRig!: AirplaneRig;
  private helicopterRig!: HelicopterRig;
  private ambientPlane!: AirplaneRig;
  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private rainPoints!: THREE.Points;
  private snowPoints!: THREE.Points;
  private vehicles: VehicleInstance[] = [];
  private pedestrians: PedestrianAgent[] = [];
  private coinsList: CoinEntity[] = [];
  private sparks: SparkParticle[] = [];
  private trailPuffs: SparkParticle[] = [];
  private bolts: SparkParticle[] = [];
  private boltGeo?: THREE.CylinderGeometry;
  private boltMat?: THREE.MeshBasicMaterial;
  private audio = new CityAudio();

  private isSoftwareGl = false;
  private frameId = 0;
  private disposed = false;
  private lastTimestamp = 0;
  private elapsed = 0;
  private lastHudPush = 0;
  private trailCooldown = 0;

  // ACityPlayer public-mirrored state (faithful to user's C++ header)
  public WalkSpeed = 600.0;
  public SprintSpeed = 1000.0;
  public Coins = 0;
  public IsGamePaused = false;

  // Extra simulation state (direct instant start per user request!)
  private phase: GamePhase = 'playing';
  private mode: GameMode = 'roam';
  private activeVehicle: ActiveVehicle = 'foot';
  private nearbyVehicle: 'car' | 'bicycle' | 'truck' | 'plane' | 'airliner' | 'train' | null = null;
  private nearbyVehicleName: string | null = null;
  private nearbyTruck: ManagedTruck | null = null;
  private nearbyParkedVehicle: ParkedInteractiveVehicle | null = null;
  private nearbyParkedAirliner: ParkedAirlinerDef | null = null;
  private dockedAirlinerRef: ParkedAirlinerDef | null = null;
  private airlinerViewMode: 'window_left' | 'window_right' | 'cockpit' = 'window_left';
  private airlinerAutoFlight = false;
  private activeTruck: ManagedTruck | null = null;
  private activeAirliner: ManagedAirliner | null = null;
  private insideBuildingLabel: string | null = null;
  private highwayKm: number | null = null;
  private saveTimer = 5.0;
  private transportState: TransportBusinessState = createInitialTransportState();
  private fleetIncomeTimer = 12.0;
  private hitstopTimer = 0;
  private cameraPreset: CameraPreset = 'chase';
  private bestCoins = 0;
  private unlockedRewards: string[] = [];
  private latestReward: RewardToast | null = null;
  private rewardToastTimer = 0;
  private rewardToastSeq = 0;
  private wave = 1;
  private waveCollected = 0;
  private combo = 0;
  private comboTimer = 0;
  private timeRemaining = RUSH_DURATION_SEC;
  private runElapsed = 0;
  private lastCoinTime = 0;
  private hitFlash = 0;
  private hurtFlash = 0;
  private hurtCooldown = 0;
  private hp = MAX_HP;
  private turboRemainingSec = 0;
  private turboCooldownSec = 0;
  private flyingMode = false;
  private ammo = 24;
  private readonly maxAmmo = 24;
  private reloadTimer = 0;
  private hpBarGroup!: THREE.Group;
  private hpBarFill!: THREE.Mesh;
  private hpBarFillMat!: THREE.MeshBasicMaterial;
  private insideHouse: EnterableHouse | null = null;
  private police!: PoliceSystem;
  private bustedFlash = 0;
  private cityShotHeat = 0;
  private cameraShake = 0;
  private bumpCooldown = 0;
  private portraitBlocked = false;
  private isScoped = false;
  private isRidingBike = false;
  private isFlyingHelicopter = false;
  private isDancing = false;
  private firstPersonManual = true;
  private worldMode: WorldGameMode = 'free_roam';
  private currentRegion = 'Metro Central · Downtown';
  private ownedBusinesses: string[] = [];
  private businessIncomeTimer = 10.0;
  private bankBalance = 20;
  private bankInterestTimer = 30.0;
  private ownedGuns: string[] = [];
  private equippedGunId: string | null = null;
  private completedMissions: string[] = [];
  private timeMode: TimeOfDayMode = 'auto';
  private weatherMode: WeatherMode = 'clear';
  private cheatSpeedBonus = 1.0;
  // ₹ Rupee Wallet & Shopkeeper Mission Empire
  private rupees = 50_000;
  private nearbyShopkeeper: ShopkeeperDef | null = null;
  private activeShopMission: ShopMissionDef | null = null;
  private completedShopMissionIds: string[] = [];
  private missionHistory: MissionHistoryEntry[] = [];
  private pendingMissionReward: {
    id: string;
    title: string;
    difficulty: string;
    rewardInr: number;
  } | null = null;
  private ownedRupeeBusinessIds: string[] = [];
  private rupeeIncomeTimer = 15.0;
  // GTA Story Mode, Open Shops, Central Prison & Auto-Save Resume
  private hasSavedGame = false;
  private lastSavedAt: number | null = null;
  private graphicsQuality: GraphicsQuality = 'medium';
  private emaFrameMs = 16.6;
  private dynamicPr = 1.25;
  private lastPrAdjustTime = 0;
  private lastShadowAnchorX = Infinity;
  private lastShadowAnchorZ = Infinity;
  private lastShadowUpdateAt = 0;
  private lastSunElevShadow = -999;
  private lastSkyHex = -1;
  private lastSunHex = -1;
  private storyChapterIndex = 0;
  private completedStoryCheckpointIds: string[] = [];
  private storyActive = false;
  private purchasedItemIds: string[] = [];
  private shopkeeperEarnings: Record<string, number> = {};
  private nearbyOpenShopId: string | null = null;
  private nearbyOpenShopName: string | null = null;
  private inPrison = false;
  private prisonWorkProgress = 0;
  private prisonRemainingSec = PRISON_COMPLEX.totalSentenceSec;
  private prisonEscapeActive = false;
  // Ultimate World: Story Choices/Endings, Cutscenes, Properties, Decor, Employees, 105 Missions & Ads
  private storyChoices: Record<string, string> = {};
  private storyScores = { civic: 0, syndicate: 0, shadow: 0 };
  private storyVoiceEnabled = true;
  private activeCutsceneState: {
    chapterNumber: number;
    checkpoint: StoryCheckpoint;
    lineIndex: number;
    mode: 'intro' | 'outro';
  } | null = null;
  private ownedPropertyIds: string[] = [];
  private ownedDecorIds: string[] = [];
  private hiredEmployees: Record<string, number> = {};
  private completedCatalogMissionIds: string[] = [];
  private activeCatalogMission: CatalogMissionDef | null = null;
  private gangName = 'Nikunj Crew';
  private adSeq = 0;
  private activeAd: {
    id: number;
    reason: 'purchase' | 'interval' | 'manual';
    sponsorName: string;
    sponsorTagline: string;
    rewardInr: number;
    durationSec: number;
  } | null = null;
  private nextAdTimerSec = 210; // First timed ad between 3–5 minutes (180–300s)
  private casinoSeed = 17;
  // Auto-approaching Mission Giver NPC & 3D Floating Destination Arrow
  private missionArrowGroup: THREE.Group | null = null;
  private missionGiverGroup: THREE.Group | null = null;
  private missionGiverActive = false;
  private missionGiverX = 0;
  private missionGiverZ = 0;
  private missionGiverSpawnTimer = 10.0;
  private incomingMissionOffer: {
    id: string;
    giverName: string;
    giverRole: string;
    title: string;
    briefing?: string;
    targetName: string;
    targetX: number;
    targetZ: number;
    rewardInr: number;
    difficulty: string;
    catalogId?: string;
    shopMissionId?: string;
    contactId?: 'bank_boss' | 'rival_chief' | 'truck_chief';
  } | null = null;
  // Active real gameplay challenges (NO click-to-win free money!)
  private activeChallenge: 'bank_heist' | 'rivals' | 'truck_run' | null = null;
  private bankHeistStage: 'vault' | 'escape' = 'vault';
  private bankVaultDrillSec = 0;
  private rivalsDefeatedIds: string[] = [];
  private nearContactId: string | null = null;
  private declinedContactCooldown = new Map<string, number>();
  // Phone Friends & 3D Companion Avatar (follows behind on foot + rides inside car/truck!)
  private friendIds: string[] = [];
  private activeCompanionId: string | null = null;
  private companionGroup: THREE.Group | null = null;
  private companionShirtMat: THREE.MeshStandardMaterial | null = null;
  private handleAutoSaveEvent = (): void => {
    this.saveFullGame();
  };
  private multiplayer: MultiplayerClient | null = null;
  private remoteAvatars = new Map<string, RemoteAvatar>();
  private netSyncTimer = 0;
  private multiplayerConnected = false;
  private onlinePlayers = 1;
  private roomId = 'city-main';
  private playerName = 'Player';

  // Player (on foot) kinematics
  private playerX = 0;
  private playerY = 0.1;
  private playerZ = 12.2;
  private velX = 0;
  private velY = 0;
  private velZ = 0;
  private playerYaw = Math.PI;
  private isGrounded = true;
  private currentSpeedMeters = 0;
  private isSprinting = false;

  // Sports Car kinematics
  private carX = -6.8;
  private carY = 0.1;
  private carZ = 13.8;
  private carYaw = -Math.PI * 0.35;
  private carSpeed = 0; // m/s forward
  private carVelY = 0;
  private carGrounded = true;
  private carSteerAngle = 0;
  private carRoll = 0;

  // Airplane kinematics
  private planeX = 72;
  private planeY = 0.06;
  private planeZ = 28;
  private planeYaw = Math.PI; // facing North down runway (-Z)
  private planeSpeed = 0; // m/s
  private planeThrottle = 0; // 0..1
  private planePitch = 0; // radians
  private planeRoll = 0; // radians
  private planeAirborne = false;

  // Camera rig state
  private camYaw = Math.PI;
  private camPitch = 0.25;
  private isDraggingCamera = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Input state
  private keys = new Set<string>();
  private virtualInput: VirtualInputState = {
    moveX: 0,
    moveZ: 0,
    sprint: false,
    jumpQueued: false,
    climb: false,
    descend: false,
  };
  private jumpQueued = false;
  private webglError: string | null = null;

  // Shared coin / particle geometries & materials
  private coinRimGeo?: THREE.CylinderGeometry;
  private coinCoreGeo?: THREE.CylinderGeometry;
  private coinHaloGeo?: THREE.RingGeometry;
  private coinGoldMat?: THREE.MeshStandardMaterial;
  private coinRimMat?: THREE.MeshStandardMaterial;
  private coinHaloMat?: THREE.MeshBasicMaterial;
  private sparkGeo?: THREE.BoxGeometry;
  private sparkMat?: THREE.MeshBasicMaterial;
  private puffGeo?: THREE.SphereGeometry;
  private puffMat?: THREE.MeshBasicMaterial;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    try {
      const saved = window.localStorage.getItem(STORAGE_BEST_KEY);
      if (saved) this.bestCoins = Math.max(0, parseInt(saved, 10) || 0);
      const savedRewards = window.localStorage.getItem(STORAGE_REWARDS_KEY);
      if (savedRewards) {
        const parsed = JSON.parse(savedRewards);
        if (Array.isArray(parsed)) {
          const validIds = new Set(COIN_REWARDS.map((r) => r.id));
          this.unlockedRewards = parsed.filter(
            (id): id is string => typeof id === 'string' && validIds.has(id)
          );
        }
      }
      const savedName = window.localStorage.getItem(STORAGE_NAME_KEY);
      if (savedName) this.playerName = savedName.slice(0, 16);
      const urlRoom = new URLSearchParams(window.location.search).get('room');
      if (urlRoom) this.roomId = urlRoom.slice(0, 24);
      const savedEmpire = window.localStorage.getItem(STORAGE_SAVE_KEY);
      if (savedEmpire) {
        const data = JSON.parse(savedEmpire) as Record<string, unknown>;
        if (typeof data.coins === 'number') this.Coins = Math.max(0, data.coins);
        if (typeof data.bankBalance === 'number') this.bankBalance = Math.max(0, data.bankBalance);
        if (Array.isArray(data.ownedBusinesses)) this.ownedBusinesses = data.ownedBusinesses.filter((x): x is string => typeof x === 'string');
        if (Array.isArray(data.ownedGuns)) this.ownedGuns = data.ownedGuns.filter((x): x is string => typeof x === 'string');
        if (Array.isArray(data.completedMissions)) this.completedMissions = data.completedMissions.filter((x): x is string => typeof x === 'string');
        if (typeof data.equippedGunId === 'string') this.equippedGunId = data.equippedGunId;
        if (data.transportState && typeof data.transportState === 'object') {
          const ts = data.transportState as Partial<TransportBusinessState>;
          if (Array.isArray(ts.ownedFleetIds)) this.transportState.ownedFleetIds = ts.ownedFleetIds.filter((x): x is string => typeof x === 'string');
          if (typeof ts.engineLevel === 'number') this.transportState.engineLevel = ts.engineLevel;
          if (typeof ts.cargoLevel === 'number') this.transportState.cargoLevel = ts.cargoLevel;
          if (typeof ts.deliveriesCompleted === 'number') this.transportState.deliveriesCompleted = ts.deliveriesCompleted;
          if (typeof ts.totalEarned === 'number') this.transportState.totalEarned = ts.totalEarned;
        }
        if (typeof data.rupees === 'number') this.rupees = Math.max(0, data.rupees);
        if (Array.isArray(data.completedShopMissionIds)) {
          this.completedShopMissionIds = data.completedShopMissionIds.filter((x): x is string => typeof x === 'string');
        }
        if (Array.isArray(data.ownedRupeeBusinessIds)) {
          this.ownedRupeeBusinessIds = data.ownedRupeeBusinessIds.filter((x): x is string => typeof x === 'string');
        }
        if (Array.isArray(data.missionHistory)) {
          this.missionHistory = data.missionHistory.slice(0, 40) as MissionHistoryEntry[];
        }
        if (typeof data.storyChapterIndex === 'number') this.storyChapterIndex = Math.max(0, Math.min(5, data.storyChapterIndex));
        if (Array.isArray(data.completedStoryCheckpointIds)) {
          this.completedStoryCheckpointIds = data.completedStoryCheckpointIds.filter((x): x is string => typeof x === 'string');
        }
        if (Array.isArray(data.purchasedItemIds)) {
          this.purchasedItemIds = data.purchasedItemIds.filter((x): x is string => typeof x === 'string');
        }
        if (data.shopkeeperEarnings && typeof data.shopkeeperEarnings === 'object') {
          this.shopkeeperEarnings = data.shopkeeperEarnings as Record<string, number>;
        }
        if (data.graphicsQuality === 'low' || data.graphicsQuality === 'medium' || data.graphicsQuality === 'high') {
          this.graphicsQuality = data.graphicsQuality;
        }
        if (data.storyChoices && typeof data.storyChoices === 'object') {
          this.storyChoices = data.storyChoices as Record<string, string>;
        }
        if (data.storyScores && typeof data.storyScores === 'object') {
          const s = data.storyScores as { civic?: number; syndicate?: number; shadow?: number };
          this.storyScores = {
            civic: Number(s.civic ?? 0),
            syndicate: Number(s.syndicate ?? 0),
            shadow: Number(s.shadow ?? 0),
          };
        }
        if (Array.isArray(data.ownedPropertyIds)) {
          this.ownedPropertyIds = data.ownedPropertyIds.filter((x): x is string => typeof x === 'string');
        }
        if (Array.isArray(data.ownedDecorIds)) {
          this.ownedDecorIds = data.ownedDecorIds.filter((x): x is string => typeof x === 'string');
        }
        if (data.hiredEmployees && typeof data.hiredEmployees === 'object') {
          this.hiredEmployees = data.hiredEmployees as Record<string, number>;
        }
        if (Array.isArray(data.completedCatalogMissionIds)) {
          this.completedCatalogMissionIds = data.completedCatalogMissionIds.filter((x): x is string => typeof x === 'string');
        }
        if (typeof data.gangName === 'string' && data.gangName.trim()) {
          this.gangName = data.gangName.trim().slice(0, 24);
        }
        if (typeof data.savedAt === 'number') {
          this.lastSavedAt = data.savedAt;
          this.hasSavedGame = true;
        } else {
          this.hasSavedGame = true;
        }
      }
      window.addEventListener('beforeunload', this.handleAutoSaveEvent);
      window.addEventListener('pagehide', this.handleAutoSaveEvent);
      document.addEventListener('visibilitychange', this.handleAutoSaveEvent);
    } catch {
      // ignore storage errors
    }

    this.initScene();
  }

  private initScene(): void {
    this.isSoftwareGl = detectSoftwareGl();

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      this.webglError = 'WebGL is unavailable in this browser context.';
      this.pushHud(true);
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;
    const maxPr = this.isSoftwareGl
      ? 1
      : this.graphicsQuality === 'low'
        ? 1
        : this.graphicsQuality === 'medium'
          ? Math.min(window.devicePixelRatio || 1, 1.5)
          : Math.min(window.devicePixelRatio || 1, 2.0);
    this.dynamicPr = maxPr;
    this.renderer.setPixelRatio(maxPr);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.graphicsQuality !== 'low';
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.shadowMap.type =
      this.graphicsQuality === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;

    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.container.appendChild(this.renderer.domElement);

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbeafe);
    // Crisp winter clarity — fog pushed far back so buildings, roads & mountains are razor-sharp (never blurry!)
    const fogNear = this.graphicsQuality === 'low' ? 650 : this.graphicsQuality === 'high' ? 1350 : 1000;
    const fogFar = this.graphicsQuality === 'low' ? 2400 : this.graphicsQuality === 'high' ? 4600 : 3600;
    this.scene.fog = new THREE.Fog(0xe8f2fc, fogNear, fogFar);

    // Studio PMREM reflection map (required for metallic lacquer, glass, coins)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Extended crisp camera far plane
    const camFar = this.graphicsQuality === 'low' ? 2800 : this.graphicsQuality === 'high' ? 5200 : 4200;
    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.1, camFar);
    this.camera.position.set(0, 6.2, 22.5);
    this.camera.lookAt(-2, 1.5, 4);

    // Balanced Golden Afternoon 3-Point Outdoor Lighting Rig (animated by Day/Night cycle)
    this.hemiLight = new THREE.HemisphereLight(0x93cbff, 0x7d6c58, 0.94);
    this.hemiLight.position.set(0, 60, 0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0d4, 2.25);
    this.sunLight.position.set(42, 56, 36);
    this.sunLight.castShadow = !this.isSoftwareGl && this.graphicsQuality !== 'low';
    const smSize = this.graphicsQuality === 'high' ? 1536 : 1024;
    this.sunLight.shadow.mapSize.set(smSize, smSize);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 140;
    const d = 46;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const rimLight = new THREE.DirectionalLight(0xb2d4ff, 0.65);
    rimLight.position.set(-34, 24, -40);
    this.scene.add(rimLight);

    // Lightweight 3D Rain Particles following camera during Rain / Storm weather
    const rainCount = 900;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 90;
      rainPositions[i * 3 + 1] = Math.random() * 38;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xbde0ff,
      size: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    this.rainPoints = new THREE.Points(rainGeo, rainMat);
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    // Soft Winter Snowfall drifting gently all around the player across the whole city!
    const snowCount = 950;
    const snowPositions = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 110;
      snowPositions[i * 3 + 1] = Math.random() * 42;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 110;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.42,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowPoints.visible = true;
    this.scene.add(this.snowPoints);

    // Procedural Textures & City
    this.textures = createCityTexturePack(this.renderer);
    this.city = buildCityDistrict(this.textures);
    this.scene.add(this.city.root);

    // ACityPlayer Character Rig
    this.playerRig = createPlayerRig(this.textures.contactShadow);
    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.scene.add(this.playerRig.root);

    // 3D Overhead Glowing Mission Guidance Arrow (points straight to active mission destination!)
    const arrowGrp = new THREE.Group();
    const arrowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.55), arrowMat);
    shaft.position.set(0, 0, -0.35);
    arrowGrp.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.15, 4), arrowMat);
    tip.rotation.x = Math.PI / 2;
    tip.rotation.y = Math.PI / 4;
    tip.position.set(0, 0, 0.85);
    arrowGrp.add(tip);
    arrowGrp.visible = false;
    this.missionArrowGroup = arrowGrp;
    this.scene.add(arrowGrp);

    // Auto-Approaching Mission Giver Courier NPC (comes straight to the player!)
    const giverGrp = new THREE.Group();
    const gBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.9, 0.36),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.55 })
    );
    gBody.position.y = 1.2;
    giverGrp.add(gBody);
    const gLegs = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.78, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 })
    );
    gLegs.position.y = 0.4;
    giverGrp.add(gLegs);
    const gHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.42, 0.42),
      new THREE.MeshStandardMaterial({ color: 0xe0ac69, roughness: 0.65 })
    );
    gHead.position.y = 1.88;
    giverGrp.add(gHead);
    // Glowing green exclamation beacon above Mission Giver's head!
    const gMarker = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.7, 6),
      new THREE.MeshBasicMaterial({ color: 0x4ade80 })
    );
    gMarker.rotation.x = Math.PI;
    gMarker.position.y = 2.65;
    giverGrp.add(gMarker);
    giverGrp.visible = false;
    this.missionGiverGroup = giverGrp;
    this.scene.add(giverGrp);

    // Hero Drivable Sports Car
    this.carRig = createSportsCarRig(this.textures.contactShadow);
    this.carRig.root.position.set(this.carX, this.carY, this.carZ);
    this.carRig.root.rotation.y = this.carYaw;
    this.scene.add(this.carRig.root);

    // Spawnable 3D Sports Bike (activated via cheat codes 51–90 in Phone!)
    this.bikeRig = createSportsBikeRig(this.textures.contactShadow);
    this.bikeRig.root.visible = false;
    this.scene.add(this.bikeRig.root);

    // Rideable 3D City & Mountain Bicycle (bigger, more detailed per upgrade!)
    this.bicycleRig = createBicycleRig(0x22c55e, this.textures.contactShadow);
    this.bicycleRig.root.scale.setScalar(1.32);
    this.bicycleRig.root.visible = false;
    this.scene.add(this.bicycleRig.root);

    // Floating 3D Health Bar above player character (shows when HP < 100)
    this.hpBarGroup = new THREE.Group();
    const hpBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.16),
      new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide })
    );
    this.hpBarGroup.add(hpBg);
    this.hpBarFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });
    this.hpBarFill = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.1), this.hpBarFillMat);
    this.hpBarFill.position.z = 0.01;
    this.hpBarGroup.add(this.hpBarFill);
    this.hpBarGroup.position.y = 2.45;
    this.hpBarGroup.visible = false;
    this.playerRig.root.add(this.hpBarGroup);

    // Hero Flyable Propeller Airplane on East Runway
    this.planeRig = createAirplaneRig(this.textures.contactShadow, 'hero');
    this.planeRig.root.position.set(this.planeX, this.planeY, this.planeZ);
    this.planeRig.root.rotation.y = this.planeYaw;
    this.scene.add(this.planeRig.root);

    // Flyable Sky Helicopter (swaps cleanly with airplane in Pilot/Showroom mode!)
    this.helicopterRig = createHelicopterRig(this.textures.contactShadow);
    this.helicopterRig.root.visible = false;
    this.scene.add(this.helicopterRig.root);

    // Ambient High-Altitude Sky Plane gliding above the skyline
    this.ambientPlane = createAirplaneRig(this.textures.contactShadow, 'ambient');
    this.ambientPlane.shadowMesh.visible = false;
    this.ambientPlane.blurDiscMat.opacity = 0.35;
    this.scene.add(this.ambientPlane.root);

    // Moving Ring-Road Traffic & Walking City Pedestrians + Homeowner Guards + Police Response
    this.vehicles = spawnTraffic(this.scene, this.city.roadLoops, this.textures.contactShadow);
    this.pedestrians = spawnPedestrians(this.scene, this.city.houses.houses);
    this.police = createPoliceSystem(this.scene);

    // Connect real-time multiplayer room over WebSocket
    this.initMultiplayer();

    // Collectible Coins & Particle Pools
    this.initCoins();
    this.initParticles();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    document.body.dataset.state = 'title';
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      this.StartGame();
    } else {
      this.pushHud(true);
    }

    this.lastTimestamp = performance.now();
    this.scheduleNextFrame();
  }

  private initCoins(): void {
    this.coinRimGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24);
    this.coinRimGeo.rotateX(Math.PI / 2);
    this.coinCoreGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.16, 18);
    this.coinCoreGeo.rotateX(Math.PI / 2);
    this.coinHaloGeo = new THREE.RingGeometry(0.28, 0.58, 20);
    this.coinHaloGeo.rotateX(-Math.PI / 2);

    this.coinRimMat = new THREE.MeshStandardMaterial({
      color: 0xe6a825,
      emissive: 0x6b4506,
      emissiveIntensity: 0.38,
      roughness: 0.2,
      metalness: 0.92,
    });
    this.coinGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffd564,
      emissive: 0x99650b,
      emissiveIntensity: 0.48,
      roughness: 0.15,
      metalness: 0.95,
    });
    this.coinHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf4c34c,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    this.city.coinSpawns.forEach((pt, idx) => {
      const isSkyCoin = pt.y > 10;
      const group = new THREE.Group();
      group.position.set(pt.x, pt.y, pt.z);

      const scale = isSkyCoin ? 2.4 : 1.0;
      const ring = new THREE.Mesh(this.coinRimGeo!, this.coinRimMat!);
      ring.scale.setScalar(scale);
      ring.castShadow = !isSkyCoin;
      group.add(ring);

      const core = new THREE.Mesh(this.coinCoreGeo!, this.coinGoldMat!);
      ring.add(core);

      const halo = new THREE.Mesh(this.coinHaloGeo!, this.coinHaloMat!);
      if (isSkyCoin) {
        // Vertical glowing ring halo around sky coins so pilots spot them easily
        halo.rotation.x = Math.PI / 2;
        halo.scale.setScalar(3.2);
        halo.position.y = 0;
        ring.add(halo);
      } else {
        halo.position.y = -pt.y + 0.06;
        group.add(halo);
      }

      this.scene.add(group);
      this.coinsList.push({
        group,
        ring,
        halo,
        baseX: pt.x,
        baseY: pt.y,
        baseZ: pt.z,
        phaseOffset: idx * 0.45,
        isSkyCoin,
        collected: false,
      });
    });
  }

  private initParticles(): void {
    this.sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd666 });

    for (let i = 0; i < 40; i++) {
      const mesh = new THREE.Mesh(this.sparkGeo, this.sparkMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.sparks.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.5,
      });
    }

    // Reusable soft puffs for car tire dust & airplane wingtip contrails
    this.puffGeo = new THREE.SphereGeometry(0.28, 7, 6);
    this.puffMat = new THREE.MeshBasicMaterial({
      color: 0xf4f7fa,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    for (let i = 0; i < 44; i++) {
      const mesh = new THREE.Mesh(this.puffGeo, this.puffMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.trailPuffs.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.7,
      });
    }

    // Blaster bolt projectile pool
    this.boltGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8);
    this.boltGeo.rotateX(Math.PI / 2);
    this.boltMat = new THREE.MeshBasicMaterial({ color: 0xffd65c });
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(this.boltGeo, this.boltMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.bolts.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.2,
      });
    }
  }

  private emitCoinBurst(x: number, y: number, z: number): void {
    let spawned = 0;
    for (const s of this.sparks) {
      if (s.life > 0) continue;
      const angle = (spawned / 10) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 2.8 + Math.random() * 3.4;
      s.mesh.position.set(x, y, z);
      s.vel.set(Math.cos(angle) * spd, 2.8 + Math.random() * 3.4, Math.sin(angle) * spd);
      s.life = 0.45 + Math.random() * 0.22;
      s.maxLife = s.life;
      s.mesh.visible = true;
      s.mesh.scale.setScalar(1);
      spawned++;
      if (spawned >= 10) break;
    }
  }

  private emitTrailPuff(x: number, y: number, z: number, scale = 0.85, life = 0.65): void {
    for (const p of this.trailPuffs) {
      if (p.life > 0) continue;
      p.mesh.position.set(x, y, z);
      p.vel.set((Math.random() - 0.5) * 0.6, 0.5 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6);
      p.life = life;
      p.maxLife = life;
      p.mesh.scale.setScalar(scale);
      p.mesh.visible = true;
      break;
    }
  }

  private resetCoinsWave(): void {
    this.waveCollected = 0;
    this.coinsList.forEach((c) => {
      c.collected = false;
      c.group.visible = true;
      c.group.scale.setScalar(1);
    });
  }

  // ==========================================================
  // ACityPlayer UFUNCTION(BlueprintCallable) API
  // ==========================================================

  public StartGame(): void {
    this.audio.unlock();
    this.audio.playUiTick(523.25);

    if (this.phase === 'finished') {
      this.RestartGame();
      return;
    }

    this.IsGamePaused = false;
    this.phase = 'playing';
    document.body.dataset.state = 'playing';
    this.pushHud(true);
  }

  public PauseGame(): void {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.audio.unlock();
    this.IsGamePaused = !this.IsGamePaused;
    this.phase = this.IsGamePaused ? 'paused' : 'playing';
    document.body.dataset.state = this.IsGamePaused ? 'paused' : 'playing';
    if (this.IsGamePaused) {
      this.audio.updateVehicleLoops(false, 'foot', 0);
    }
    this.audio.playUiTick(this.IsGamePaused ? 320 : 480);
    this.pushHud(true);
  }

  public RestartGame(): void {
    this.audio.unlock();
    this.Coins = 0;
    this.wave = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.timeRemaining = RUSH_DURATION_SEC;
    this.runElapsed = 0;
    this.IsGamePaused = false;
    this.phase = 'playing';
    this.hitFlash = 0;
    this.hurtFlash = 0;
    this.hurtCooldown = 0;
    this.hp = MAX_HP;
    this.insideHouse = null;
    this.bustedFlash = 0;
    this.cityShotHeat = 0;
    this.police.resetWanted();
    this.cameraShake = 0;
    this.bumpCooldown = 0;

    // Reset player
    this.playerX = 0;
    this.playerY = 0.1;
    this.playerZ = 12.2;
    this.velX = 0;
    this.velY = 0;
    this.velZ = 0;
    this.playerYaw = Math.PI;
    this.isGrounded = true;
    this.currentSpeedMeters = 0;
    this.playerRig.root.visible = true;
    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;
    this.playerRig.setHitFlash(0);

    // Reset hero sports car
    this.carX = -6.8;
    this.carY = 0.1;
    this.carZ = 13.8;
    this.carYaw = -Math.PI * 0.35;
    this.carSpeed = 0;
    this.carVelY = 0;
    this.carGrounded = true;
    this.carSteerAngle = 0;
    this.carRoll = 0;
    this.carRig.root.position.set(this.carX, this.carY, this.carZ);
    this.carRig.root.rotation.set(0, this.carYaw, 0);

    // Reset hero airplane
    this.planeX = 72;
    this.planeY = 0.06;
    this.planeZ = 28;
    this.planeYaw = Math.PI;
    this.planeSpeed = 0;
    this.planeThrottle = 0;
    this.planePitch = 0;
    this.planeRoll = 0;
    this.planeAirborne = false;
    this.planeRig.root.position.set(this.planeX, this.planeY, this.planeZ);
    this.planeRig.root.rotation.set(0, this.planeYaw, 0);
    this.planeRig.airframe.rotation.set(0, 0, 0);

    this.activeVehicle = 'foot';
    this.nearbyVehicle = null;
    this.camYaw = Math.PI;
    this.audio.updateVehicleLoops(false, 'foot', 0);

    this.resetCoinsWave();
    this.audio.playUiTick(587.33);
    this.pushHud(true);
  }

  public CollectCoin(): void {
    if (this.IsGamePaused || this.phase !== 'playing') return;

    this.Coins += 1;
    this.waveCollected += 1;
    this.lastCoinTime = this.elapsed;

    if (this.comboTimer > 0) {
      this.combo = Math.min(this.combo + 1, 12);
    } else {
      this.combo = 1;
    }
    this.comboTimer = COMBO_WINDOW;

    if (this.Coins > this.bestCoins) {
      this.bestCoins = this.Coins;
      try {
        window.localStorage.setItem(STORAGE_BEST_KEY, String(this.bestCoins));
      } catch {
        // ignore
      }
    }

    this.audio.playCoin(this.combo);

    if (this.Coins >= 5) {
      this.completeMission('m_coins_5');
    }

    if (this.waveCollected >= this.coinsList.length) {
      this.wave += 1;
      const waveBonus = 15;
      this.Coins += waveBonus;
      if (this.Coins > this.bestCoins) {
        this.bestCoins = this.Coins;
        try {
          window.localStorage.setItem(STORAGE_BEST_KEY, String(this.bestCoins));
        } catch {
          // ignore
        }
      }
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: `Wave ${this.wave - 1} Cleared`,
        bonusCoins: waveBonus,
      };
      this.rewardToastTimer = 3.2;
      this.resetCoinsWave();
      this.audio.playWaveClear();
    }

    this.checkCoinMilestones();
    this.pushHud(true);
  }

  private unlockReward(id: string): void {
    if (this.unlockedRewards.includes(id)) return;
    const def = COIN_REWARDS.find((r) => r.id === id);
    if (!def) return;

    this.unlockedRewards.push(id);
    try {
      window.localStorage.setItem(STORAGE_REWARDS_KEY, JSON.stringify(this.unlockedRewards));
    } catch {
      // ignore
    }

    this.Coins += def.bonusCoins;
    if (this.Coins > this.bestCoins) {
      this.bestCoins = this.Coins;
      try {
        window.localStorage.setItem(STORAGE_BEST_KEY, String(this.bestCoins));
      } catch {
        // ignore
      }
    }

    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: def.title,
      bonusCoins: def.bonusCoins,
    };
    this.rewardToastTimer = 3.2;
    this.audio.playWaveClear();
    this.checkCoinMilestones();
    this.pushHud(true);
  }

  private checkCoinMilestones(): void {
    if (this.Coins >= 10) this.unlockReward('coins_10');
    if (this.Coins >= 25) this.unlockReward('coins_25');
    if (this.Coins >= 50) this.unlockReward('coins_50');
    if (this.Coins >= 100) this.unlockReward('coins_100');
  }

  public setActiveVehicle(target: ActiveVehicle, explicitTruck?: ManagedTruck): void {
    this.audio.unlock();
    if (this.activeVehicle === target && (!explicitTruck || explicitTruck === this.activeTruck)) return;

    const prev = this.activeVehicle;
    if (prev === 'car') {
      this.playerX = this.carX + Math.cos(this.carYaw) * 2.5;
      this.playerZ = this.carZ - Math.sin(this.carYaw) * 2.5;
      this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
      this.carSpeed *= 0.25;
    } else if (prev === 'truck' && this.activeTruck) {
      const tr = this.activeTruck;
      tr.isPlayerControlled = false;
      tr.parkedByPlayer = true;
      // Step player safely out beside the driver cab door
      this.playerX = tr.x + Math.cos(tr.yaw) * 3.1 + Math.sin(tr.yaw) * 3.2;
      this.playerZ = tr.z - Math.sin(tr.yaw) * 3.1 + Math.cos(tr.yaw) * 3.2;
      this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
      tr.speed *= 0.15;
      this.activeTruck = null;
    } else if (prev === 'plane') {
      if (this.planeY < 3.0) {
        this.playerX = this.planeX + 3.8;
        this.playerZ = this.planeZ;
        this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
      } else {
        this.playerX = 64;
        this.playerZ = 18;
        this.playerY = 0.1;
      }
      this.planeThrottle = 0;
    }

    if (target === 'truck') {
      const chosen =
        explicitTruck ??
        this.nearbyTruck ??
        this.city.newCities.trucks.find((t) => t.id === 'player_starter_truck') ??
        this.city.newCities.trucks[0];
      if (!chosen) return;
      chosen.isPlayerControlled = true;
      chosen.parkedByPlayer = false;
      this.activeTruck = chosen;
      this.playerX = chosen.x;
      this.playerY = chosen.y;
      this.playerZ = chosen.z;
      this.camYaw = chosen.yaw + Math.PI;
      this.audio.playVehicleSwitch(true);
      this.unlockReward('first_truck');
      this.completeMission('m_drive_car');
    }

    this.activeVehicle = target;
    this.isScoped = false;
    this.playerRig.root.visible = target === 'foot';
    if (this.bikeRig) {
      this.bikeRig.riderGroup.visible = target === 'car' && this.isRidingBike;
    }
    if (target === 'car') {
      this.carRig.root.visible = !this.isRidingBike;
      if (this.bikeRig) this.bikeRig.root.visible = this.isRidingBike;
    } else if (target === 'foot') {
      if (!this.isRidingBike) this.carRig.root.visible = true;
    }
    this.virtualInput.moveX = 0;
    this.virtualInput.moveZ = 0;
    this.virtualInput.sprint = false;
    this.virtualInput.climb = false;
    this.virtualInput.descend = false;

    if (target === 'car') {
      this.camYaw = this.carYaw + Math.PI;
      this.audio.playVehicleSwitch(true);
    } else if (target === 'plane') {
      if (this.planeY < 0.8) {
        this.planeThrottle = 0.72;
        this.planeSpeed = Math.max(this.planeSpeed, 14);
      }
      this.camYaw = this.planeYaw + Math.PI;
      this.audio.playVehicleSwitch(true);
    } else if (target === 'bicycle') {
      this.bikeRig.root.visible = false;
      this.bicycleRig.root.visible = true;
      this.bicycleRig.riderGroup.visible = true;
      this.bicycleRig.root.position.set(this.carX, this.carY, this.carZ);
      this.camYaw = this.carYaw + Math.PI;
      this.audio.playVehicleSwitch(true);
    } else if (target === 'airliner') {
      const parked = this.dockedAirlinerRef ?? this.city.gtaWorld.parkedAirliners[0] ?? null;
      this.airlinerViewMode = 'window_left';
      if (parked && !this.airlinerAutoFlight) {
        this.dockedAirlinerRef = parked;
        this.activeAirliner = null;
        this.playerX = parked.x;
        this.playerY = parked.y;
        this.playerZ = parked.z;
        this.camYaw = parked.yaw + Math.PI;
      } else {
        this.activeAirliner = this.city.megaWorld.airliners[0] ?? null;
        this.airlinerAutoFlight = Boolean(this.activeAirliner);
        if (this.activeAirliner) {
          this.playerX = this.activeAirliner.x;
          this.playerY = this.activeAirliner.y;
          this.playerZ = this.activeAirliner.z;
          this.camYaw = this.activeAirliner.yaw + Math.PI;
        }
      }
      this.audio.playVehicleSwitch(true);
      this.completeMission('m_fly_air');
    } else if (prev === 'train') {
      const ts = this.city.newCities.getTrainState();
      this.playerX = ts.x - ts.dir * 26;
      this.playerZ = ts.z + 10.5;
      this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
    } else if (target === 'train') {
      const ts = this.city.newCities.getTrainState();
      this.playerX = ts.x - ts.dir * 28;
      this.playerZ = ts.z;
      this.playerY = 1.65;
      this.camYaw = ts.dir === 1 ? -Math.PI / 2 : Math.PI / 2;
      this.audio.playVehicleSwitch(true);
    } else if (target === 'foot') {
      if (this.bicycleRig) this.bicycleRig.root.visible = false;
      if (prev === 'airliner' && this.dockedAirlinerRef) {
        this.playerX = this.dockedAirlinerRef.doorX;
        this.playerZ = this.dockedAirlinerRef.doorZ;
        this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
      } else if (prev === 'airliner' && this.activeAirliner) {
        // Exit smoothly onto the snowy airport apron near the parked jets
        this.playerX = 86;
        this.playerZ = -284;
        this.playerY = this.getGroundHeight(this.playerX, this.playerZ);
      }
      this.activeAirliner = null;
      this.airlinerAutoFlight = false;
      this.velX = 0;
      this.velZ = 0;
      this.velY = 0;
      this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.audio.playVehicleSwitch(false);
    }

    if (this.phase === 'title') {
      this.StartGame();
    }
    if (target === 'car') {
      this.unlockReward('first_car');
      this.completeMission('m_drive_car');
    } else if (target === 'plane') {
      this.unlockReward('first_plane');
      this.completeMission('m_fly_air');
    }
    this.pushHud(true);
  }

  public boardBigFlight(flightIndex = 0): void {
    this.audio.unlock();
    if (this.phase === 'title') this.StartGame();
    const list = this.city.megaWorld.airliners;
    if (list.length === 0) return;
    this.activeAirliner = list[flightIndex % list.length];
    this.airlinerAutoFlight = true;
    this.airlinerViewMode = 'window_left';
    this.activeVehicle = 'airliner';
    this.playerRig.root.visible = false;
    if (this.bicycleRig) this.bicycleRig.root.visible = false;
    this.camYaw = this.activeAirliner.yaw + Math.PI;
    this.completeMission('m_fly_air');
    this.audio.playVehicleSwitch(true);
    this.pushHud(true);
  }

  public boardParkedAirlinerFree(jet: ParkedAirlinerDef): void {
    this.audio.unlock();
    if (this.phase === 'title') this.StartGame();
    this.dockedAirlinerRef = jet;
    this.activeAirliner = null;
    this.airlinerAutoFlight = false;
    this.airlinerViewMode = 'window_left';
    this.setActiveVehicle('airliner');
  }

  public setAirlinerViewMode(mode: 'window_left' | 'window_right' | 'cockpit'): void {
    this.audio.unlock();
    this.airlinerViewMode = mode;
    this.audio.playUiTick(mode === 'cockpit' ? 520 : 420);
    this.pushHud(true);
  }

  public toggleAirlinerAutoFlight(): void {
    this.audio.unlock();
    if (this.activeVehicle !== 'airliner') return;
    if (!this.airlinerAutoFlight) {
      const list = this.city.megaWorld.airliners;
      if (list.length === 0) return;
      this.activeAirliner = list[0];
      this.airlinerAutoFlight = true;
      this.audio.playVehicleSwitch(true);
    } else {
      this.airlinerAutoFlight = false;
      this.activeAirliner = null;
      if (!this.dockedAirlinerRef) {
        this.dockedAirlinerRef = this.city.gtaWorld.parkedAirliners[0] ?? null;
      }
      this.audio.playVehicleSwitch(false);
    }
    this.pushHud(true);
  }

  public enterOrExitNearbyVehicle(): void {
    if (this.activeVehicle !== 'foot') {
      this.setActiveVehicle('foot');
    } else if (this.nearbyVehicle === 'airliner' && this.nearbyParkedAirliner) {
      this.boardParkedAirlinerFree(this.nearbyParkedAirliner);
    } else if (this.nearbyVehicle === 'train') {
      this.setActiveVehicle('train');
    } else if (this.nearbyVehicle === 'truck' && this.nearbyTruck) {
      this.setActiveVehicle('truck', this.nearbyTruck);
    } else if (this.nearbyParkedVehicle) {
      const pv = this.nearbyParkedVehicle;
      this.carX = pv.x;
      this.carZ = pv.z;
      this.carY = this.getGroundHeight(this.carX, this.carZ);
      this.carYaw = pv.yaw;
      this.carSpeed = 0;
      this.isRidingBike = false;
      this.carRig.lacquerMat.color.setHex(pv.colorHex);
      this.nearbyParkedVehicle = null;
      this.setActiveVehicle('car');
    } else if (this.nearbyVehicle === 'bicycle') {
      this.carX = this.playerX;
      this.carZ = this.playerZ;
      this.carY = this.getGroundHeight(this.carX, this.carZ);
      this.carYaw = this.playerYaw;
      this.carSpeed = 0;
      this.setActiveVehicle('bicycle');
    } else if (this.nearbyVehicle) {
      this.setActiveVehicle(this.nearbyVehicle);
    }
  }

  public honkTruckHorn(): void {
    this.audio.unlock();
    this.audio.playUiTick(196);
    window.setTimeout(() => this.audio.playUiTick(164), 95);
    // Briefly scatter nearby living pedestrians aside only slightly? No, horn just warns audibly.
  }

  public teleportToLocation(x: number, z: number, yaw = Math.PI / 2, putInTruck = false): void {
    this.audio.unlock();
    if (this.phase === 'title') this.StartGame();

    if (putInTruck) {
      const starter =
        this.city.newCities.trucks.find((t) => t.id === 'player_starter_truck') ??
        this.city.newCities.trucks[0];
      if (starter) {
        starter.x = x;
        starter.z = z;
        starter.y = this.getGroundHeight(x, z);
        starter.yaw = yaw;
        starter.speed = 0;
        starter.rig.root.position.set(starter.x, starter.y, starter.z);
        starter.rig.root.rotation.y = yaw;
        this.setActiveVehicle('truck', starter);
        this.camYaw = yaw + Math.PI;
        this.pushHud(true);
        return;
      }
    }

    if (this.activeVehicle === 'truck' && this.activeTruck) {
      this.activeTruck.x = x;
      this.activeTruck.z = z;
      this.activeTruck.y = this.getGroundHeight(x, z);
      this.activeTruck.yaw = yaw;
      this.activeTruck.speed = 0;
    } else if (this.activeVehicle === 'car') {
      this.carX = x;
      this.carZ = z;
      this.carY = this.getGroundHeight(x, z);
      this.carYaw = yaw;
      this.carSpeed = 0;
    } else if (this.activeVehicle === 'plane') {
      this.planeX = x;
      this.planeZ = z;
      this.planeY = Math.max(this.getGroundHeight(x, z) + 28, 32);
      this.planeYaw = yaw;
    } else {
      this.playerX = x;
      this.playerZ = z;
      this.playerY = this.getGroundHeight(x, z);
      this.playerYaw = yaw;
      this.velX = 0;
      this.velY = 0;
      this.velZ = 0;
    }
    this.playerX = x;
    this.playerZ = z;
    this.playerY = this.getGroundHeight(x, z);
    // Clear any stale interior label when fast-traveling across the world
    this.insideHouse = null;
    this.insideBuildingLabel = null;
    this.camYaw = yaw + Math.PI;
    // Snap camera immediately behind teleport destination so players never clip through hills mid-swoop
    const snapDist = putInTruck ? 17.5 : 10.5;
    const snapH = putInTruck ? 7.2 : 4.2;
    this.camera.position.set(
      x + Math.sin(this.camYaw) * snapDist,
      this.playerY + snapH,
      z + Math.cos(this.camYaw) * snapDist
    );
    this.camera.lookAt(x, this.playerY + (putInTruck ? 2.6 : 1.65), z);
    this.audio.playUiTick(520);
    this.pushHud(true);
  }

  public acceptShopMission(missionId: string): void {
    const mission = SHOPKEEPER_MISSIONS.find((m) => m.id === missionId);
    if (!mission) return;
    this.audio.unlock();
    if (this.phase === 'title') this.StartGame();
    this.activeShopMission = mission;
    this.city.infiniteWorld.setMissionBeacon(true, mission.targetX, mission.targetZ, 0xfacc15);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Mission Accepted: ${mission.title}`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.8;
    this.audio.playUiTick(640);
    this.pushHud(true);
  }

  public cancelShopMission(): void {
    this.activeShopMission = null;
    this.city.infiniteWorld.setMissionBeacon(false);
    this.pushHud(true);
  }

  public completeShopMissionWithReward(mission: ShopMissionDef): void {
    this.rupees += mission.rewardInr;
    if (!this.completedShopMissionIds.includes(mission.id)) {
      this.completedShopMissionIds.push(mission.id);
    }
    const entry: MissionHistoryEntry = {
      id: `${mission.id}_${Date.now()}`,
      missionId: mission.id,
      title: mission.title,
      type: mission.type,
      difficulty: mission.difficulty,
      rewardInr: mission.rewardInr,
      completedAt: Date.now(),
    };
    this.missionHistory = [entry, ...this.missionHistory].slice(0, 40);
    this.pendingMissionReward = {
      id: entry.id,
      title: mission.title,
      difficulty: mission.difficulty,
      rewardInr: mission.rewardInr,
    };
    this.activeShopMission = null;
    this.city.infiniteWorld.setMissionBeacon(false);
    this.audio.playWaveClear();
    this.pushHud(true);
  }

  public dismissMissionReward(): void {
    this.pendingMissionReward = null;
    this.pushHud(true);
  }

  public buyRupeeBusiness(businessId: string): boolean {
    const biz = RUPEE_BUSINESSES.find((b) => b.id === businessId);
    if (!biz || this.ownedRupeeBusinessIds.includes(biz.id)) return false;
    if (this.rupees < biz.costInr) return false;
    this.rupees -= biz.costInr;
    this.ownedRupeeBusinessIds.push(biz.id);
    this.audio.playWaveClear();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Bought ${biz.name}! (+${formatINR(biz.incomePerTickInr)}/15s)`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.2;
    this.saveFullGame();
    this.pushHud(true);
    this.triggerAd('purchase', 35_000);
    return true;
  }

  public saveFullGame(): void {
    try {
      const now = Date.now();
      const payload: NikunjSaveData = {
        version: 2,
        savedAt: now,
        playerX: this.playerX,
        playerY: this.playerY,
        playerZ: this.playerZ,
        playerYaw: this.playerYaw,
        activeVehicle: this.activeVehicle,
        rupees: this.rupees,
        coins: this.Coins,
        bankBalance: this.bankBalance,
        ownedBusinesses: this.ownedBusinesses,
        ownedRupeeBusinessIds: this.ownedRupeeBusinessIds,
        purchasedItemIds: this.purchasedItemIds,
        shopkeeperEarnings: this.shopkeeperEarnings,
        completedShopMissionIds: this.completedShopMissionIds,
        missionHistory: this.missionHistory,
        storyChapterIndex: this.storyChapterIndex,
        completedStoryCheckpointIds: this.completedStoryCheckpointIds,
        activeStoryCheckpointId: this.storyActive
          ? getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds)?.checkpoint.id ?? null
          : null,
        storyChoices: { ...this.storyChoices },
        storyScores: { ...this.storyScores },
        ownedPropertyIds: this.ownedPropertyIds.slice(),
        ownedDecorIds: this.ownedDecorIds.slice(),
        hiredEmployees: { ...this.hiredEmployees },
        completedCatalogMissionIds: this.completedCatalogMissionIds.slice(),
        gangName: this.gangName,
        ownedGuns: this.ownedGuns,
        equippedGunId: this.equippedGunId,
        completedMissions: this.completedMissions,
        graphicsQuality: this.graphicsQuality,
        inPrison: this.inPrison,
        prisonWorkProgress: this.prisonWorkProgress,
        prisonRemainingSec: this.prisonRemainingSec,
      };
      window.localStorage.setItem(
        STORAGE_SAVE_KEY,
        JSON.stringify({
          ...payload,
          transportState: {
            ownedFleetIds: this.transportState.ownedFleetIds,
            engineLevel: this.transportState.engineLevel,
            cargoLevel: this.transportState.cargoLevel,
            deliveriesCompleted: this.transportState.deliveriesCompleted,
            totalEarned: this.transportState.totalEarned,
          },
        })
      );
      this.hasSavedGame = true;
      this.lastSavedAt = now;
    } catch {
      // ignore storage errors
    }
  }

  public loadFullGame(): boolean {
    try {
      const raw = window.localStorage.getItem(STORAGE_SAVE_KEY);
      if (!raw) return false;
      const d = JSON.parse(raw) as Partial<NikunjSaveData>;
      if (typeof d.rupees === 'number') this.rupees = Math.max(0, d.rupees);
      if (typeof d.coins === 'number') this.Coins = Math.max(0, d.coins);
      if (typeof d.bankBalance === 'number') this.bankBalance = Math.max(0, d.bankBalance);
      if (Array.isArray(d.ownedBusinesses)) this.ownedBusinesses = d.ownedBusinesses;
      if (Array.isArray(d.ownedRupeeBusinessIds)) this.ownedRupeeBusinessIds = d.ownedRupeeBusinessIds;
      if (Array.isArray(d.purchasedItemIds)) this.purchasedItemIds = d.purchasedItemIds;
      if (d.shopkeeperEarnings && typeof d.shopkeeperEarnings === 'object') this.shopkeeperEarnings = d.shopkeeperEarnings;
      if (Array.isArray(d.completedShopMissionIds)) this.completedShopMissionIds = d.completedShopMissionIds;
      if (Array.isArray(d.completedStoryCheckpointIds)) this.completedStoryCheckpointIds = d.completedStoryCheckpointIds;
      if (typeof d.storyChapterIndex === 'number') this.storyChapterIndex = d.storyChapterIndex;
      if (d.graphicsQuality) this.setGraphicsQuality(d.graphicsQuality);
      if (typeof d.inPrison === 'boolean') this.inPrison = d.inPrison;
      if (typeof d.prisonWorkProgress === 'number') this.prisonWorkProgress = d.prisonWorkProgress;
      if (typeof d.prisonRemainingSec === 'number') this.prisonRemainingSec = d.prisonRemainingSec;
      if (typeof d.savedAt === 'number') this.lastSavedAt = d.savedAt;
      if (typeof d.playerX === 'number' && typeof d.playerZ === 'number') {
        this.teleportToLocation(d.playerX, d.playerZ, d.playerYaw ?? Math.PI, false);
      }
      this.hasSavedGame = true;
      this.pushHud(true);
      return true;
    } catch {
      return false;
    }
  }

  public continueSavedGame(): void {
    this.loadFullGame();
    this.StartGame();
    if (this.storyActive) {
      const active = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
      if (active) {
        this.city.infiniteWorld.setMissionBeacon(true, active.checkpoint.targetX, active.checkpoint.targetZ, 0xf0b43c);
      }
    }
  }

  public startNewGameFresh(): void {
    this.storyChapterIndex = 0;
    this.completedStoryCheckpointIds = [];
    this.storyActive = true;
    this.inPrison = false;
    this.prisonWorkProgress = 0;
    this.prisonEscapeActive = false;
    this.rupees = 50_000;
    this.purchasedItemIds = [];
    this.StartGame();
    const first = getActiveStoryCheckpoint(0, []);
    if (first) {
      this.city.infiniteWorld.setMissionBeacon(true, first.checkpoint.targetX, first.checkpoint.targetZ, 0xf0b43c);
    }
    this.saveFullGame();
    this.pushHud(true);
  }

  public returnToMainMenu(): void {
    this.saveFullGame();
    this.phase = 'title';
    this.IsGamePaused = false;
    this.pushHud(true);
  }

  public setGraphicsQuality(quality: GraphicsQuality): void {
    this.graphicsQuality = quality;
    if (this.renderer) {
      const maxPr = this.isSoftwareGl
        ? 1
        : quality === 'low'
          ? 1
          : quality === 'medium'
            ? Math.min(window.devicePixelRatio || 1, 1.5)
            : Math.min(window.devicePixelRatio || 1, 2.0);
      this.dynamicPr = maxPr;
      this.renderer.setPixelRatio(maxPr);
      this.renderer.shadowMap.enabled = !this.isSoftwareGl && quality !== 'low';
      this.renderer.shadowMap.autoUpdate = false;
      this.renderer.shadowMap.needsUpdate = true;
      this.renderer.shadowMap.type =
        quality === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      if (this.sunLight) {
        this.sunLight.castShadow = !this.isSoftwareGl && quality !== 'low';
        const smSize = quality === 'high' ? 2048 : 1024;
        if (this.sunLight.shadow.mapSize.x !== smSize) {
          this.sunLight.shadow.mapSize.set(smSize, smSize);
          this.sunLight.shadow.map?.dispose();
          this.sunLight.shadow.map = null;
        }
      }
      if (this.scene?.fog instanceof THREE.Fog) {
        this.scene.fog.near = quality === 'low' ? 650 : quality === 'medium' ? 1000 : 1350;
        this.scene.fog.far = quality === 'low' ? 2400 : quality === 'medium' ? 3600 : 4600;
      }
      if (this.camera) {
        this.camera.far = quality === 'low' ? 2800 : quality === 'medium' ? 4200 : 5200;
        this.camera.updateProjectionMatrix();
      }
    }
    this.saveFullGame();
    this.pushHud(true);
  }

  public startStoryChapter(chapterIndex: number): void {
    this.storyChapterIndex = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, chapterIndex));
    this.storyActive = true;
    if (this.phase === 'title') this.StartGame();
    const active = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
    if (active) {
      this.city.infiniteWorld.setMissionBeacon(true, active.checkpoint.targetX, active.checkpoint.targetZ, 0xf0b43c);
      this.triggerStoryCutscene(active.chapter.number, active.checkpoint, 'intro');
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: `Story Ch ${active.chapter.number}: ${active.checkpoint.title}`,
        bonusCoins: 0,
      };
      this.rewardToastTimer = 3.0;
    }
    this.saveFullGame();
    this.pushHud(true);
  }

  public triggerStoryCutscene(chapterNumber: number, checkpoint: StoryCheckpoint, mode: 'intro' | 'outro'): void {
    const lines = mode === 'outro' ? (checkpoint.outroDialogue ?? checkpoint.dialogue) : checkpoint.dialogue;
    if (!lines || lines.length === 0) return;
    this.activeCutsceneState = {
      chapterNumber,
      checkpoint,
      lineIndex: 0,
      mode,
    };
    this.speakDialogueLine(lines[0].text);
    this.pushHud(true);
  }

  private speakDialogueLine(text: string): void {
    if (!this.storyVoiceEnabled) return;
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.rate = 1.02;
        utt.pitch = 1.0;
        window.speechSynthesis.speak(utt);
      }
    } catch {
      // speech unavailable
    }
  }

  public toggleStoryVoice(): void {
    this.storyVoiceEnabled = !this.storyVoiceEnabled;
    if (!this.storyVoiceEnabled) {
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    }
    this.pushHud(true);
  }

  public advanceCutscene(): void {
    const cs = this.activeCutsceneState;
    if (!cs) return;
    const lines = cs.mode === 'outro' ? (cs.checkpoint.outroDialogue ?? cs.checkpoint.dialogue) : cs.checkpoint.dialogue;
    if (cs.lineIndex + 1 < lines.length) {
      cs.lineIndex += 1;
      this.speakDialogueLine(lines[cs.lineIndex].text);
    } else if (cs.checkpoint.choice && !this.storyChoices[cs.checkpoint.id]) {
      // Hold cutscene open on the final line so the player selects a branching choice!
      return;
    } else {
      this.activeCutsceneState = null;
      try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    }
    this.pushHud(true);
  }

  public skipCutscene(): void {
    this.activeCutsceneState = null;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    this.pushHud(true);
  }

  public selectStoryChoice(optionId: string): void {
    const cs = this.activeCutsceneState;
    if (!cs || !cs.checkpoint.choice) return;
    const opt = cs.checkpoint.choice.options.find((o) => o.id === optionId);
    if (!opt) return;
    this.storyChoices[cs.checkpoint.id] = opt.id;
    this.storyScores.civic += opt.factionDelta.civic;
    this.storyScores.syndicate += opt.factionDelta.syndicate;
    this.storyScores.shadow += opt.factionDelta.shadow;
    this.rupees += opt.bonusInr;
    this.audio.playWaveClear();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `${opt.label}! +${formatINR(opt.bonusInr)}`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.2;
    this.activeCutsceneState = null;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    this.saveFullGame();
    this.pushHud(true);
  }

  public triggerAd(reason: 'purchase' | 'interval' | 'manual', bonusInr?: number): void {
    if (this.activeAd) return;
    const sponsors = [
      { name: 'Nikunj Super Cars', tagline: 'Drive G-Wagon, Lambo & Monster Trucks on the 1000 km Highway!' },
      { name: 'Grand Horizon 5-Star', tagline: 'Book rooftop suites, pool cabanas & royal dinners in virtual ₹.' },
      { name: 'Royal NH-1000 Dhaba', tagline: 'Hot parathas & kulhad chai at every highway stop!' },
      { name: 'Apex 5G Mobile Hub', tagline: 'Upgrade to Nikunj Ultra 5G Pro — full satellite city map.' },
      { name: 'Monster Truck Arena', tagline: 'Huge jumps, crush cars & stadium championships daily!' },
    ];
    const sp = sponsors[Math.floor(Math.random() * sponsors.length)];
    const reward = bonusInr ?? (reason === 'purchase' ? 25_000 : reason === 'interval' ? 75_000 : 50_000);
    this.activeAd = {
      id: ++this.adSeq,
      reason,
      sponsorName: sp.name,
      sponsorTagline: sp.tagline,
      rewardInr: reward,
      durationSec: 5,
    };
    this.pushHud(true);
  }

  public claimActiveAdReward(skipped: boolean): void {
    if (!this.activeAd) return;
    const earned = skipped ? Math.round(this.activeAd.rewardInr * 0.25) : this.activeAd.rewardInr;
    this.rupees += earned;
    this.activeAd = null;
    // Reset interval timer randomly between 3 and 5 minutes (180s - 300s)
    this.nextAdTimerSec = 180 + Math.floor(Math.random() * 121);
    this.audio.playCoin(3);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Ad Reward Collected: +${formatINR(earned)}!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.8;
    this.saveFullGame();
    this.pushHud(true);
  }

  public buyProperty(propertyId: string): boolean {
    const prop = PROPERTIES_CATALOG.find((p) => p.id === propertyId);
    if (!prop || this.ownedPropertyIds.includes(prop.id)) return false;
    if (this.rupees < prop.priceInr) return false;
    this.rupees -= prop.priceInr;
    this.ownedPropertyIds.push(prop.id);
    this.audio.playWaveClear();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Bought ${prop.name}!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.0;
    this.saveFullGame();
    this.triggerAd('purchase', 35_000);
    return true;
  }

  public buyDecorItem(decorId: string): boolean {
    const item = DECOR_ITEMS_CATALOG.find((d) => d.id === decorId);
    if (!item || this.ownedDecorIds.includes(item.id)) return false;
    if (this.rupees < item.priceInr) return false;
    this.rupees -= item.priceInr;
    this.ownedDecorIds.push(item.id);
    this.audio.playCoin(2);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Added ${item.name} to your home!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.6;
    this.saveFullGame();
    this.triggerAd('purchase', 20_000);
    return true;
  }

  public orderVenueFood(venueId: string, itemId: string): boolean {
    const venue = DINING_HOTELS_CATALOG.find((v) => v.id === venueId);
    const meal = venue?.menu.find((m) => m.id === itemId);
    if (!venue || !meal) return false;
    if (this.rupees < meal.priceInr) return false;
    this.rupees -= meal.priceInr;
    this.hp = Math.min(MAX_HP, this.hp + meal.hpRestore);
    this.audio.playCoin(1);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `${venue.waiterName} served ${meal.item}! (+${meal.hpRestore} HP)`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.8;
    this.saveFullGame();
    this.triggerAd('purchase', 15_000);
    return true;
  }

  public hireBusinessEmployee(bizId: string): boolean {
    const cost = 50_000;
    if (this.rupees < cost) return false;
    const current = this.hiredEmployees[bizId] ?? 0;
    if (current >= 10) return false;
    this.rupees -= cost;
    this.hiredEmployees[bizId] = current + 1;
    this.audio.playCoin(2);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Hired Staff #${current + 1} (+20% Income)!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.6;
    this.saveFullGame();
    this.triggerAd('purchase', 20_000);
    return true;
  }

  public playVirtualCasinoGame(
    game: 'lucky_wheel' | 'virtual_poker' | 'dice_duel',
    betInr: number
  ): { ok: boolean; label: string; deltaInr: number } {
    if (this.rupees < betInr) return { ok: false, label: 'Not enough virtual ₹', deltaInr: 0 };
    this.casinoSeed += 13;
    const res = resolveVirtualCasinoSpin(betInr, game, this.casinoSeed + Date.now() % 97);
    this.rupees = Math.max(0, this.rupees + res.deltaInr);
    if (res.won) this.audio.playWaveClear();
    else this.audio.playUiTick(280);
    this.saveFullGame();
    this.pushHud(true);
    return { ok: true, label: res.outcomeLabel, deltaInr: res.deltaInr };
  }

  public acceptCatalogMission(missionId: string): void {
    const m = ULTIMATE_MISSIONS_100.find((x) => x.id === missionId);
    if (!m) return;
    this.activeCatalogMission = m;
    if (this.phase === 'title') this.StartGame();
    this.city.infiniteWorld.setMissionBeacon(true, m.targetX, m.targetZ, 0x38bdf8);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Mission #${m.number}: ${m.title}`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.0;
    this.saveFullGame();
    this.pushHud(true);
  }

  public setGangName(name: string): void {
    const clean = name.trim().slice(0, 24);
    if (clean) {
      this.gangName = clean;
      this.saveFullGame();
      this.pushHud(true);
    }
  }

  public bribePolice(amountInr: number): boolean {
    const res = resolvePoliceBribe(amountInr, this.rupees);
    if (!res.accepted) {
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: res.message,
        bonusCoins: 0,
      };
      this.rewardToastTimer = 2.6;
      this.pushHud(true);
      return false;
    }
    this.rupees = Math.max(0, this.rupees - res.paidInr);
    this.police.resetWanted();
    if (this.inPrison) {
      this.releaseFromPrison(res.message);
      return true;
    }
    this.audio.playCoin(2);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: res.message,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.2;
    this.saveFullGame();
    this.pushHud(true);
    return true;
  }

  public nudgeCameraLook(dYaw: number, dPitch: number): void {
    this.camYaw += dYaw;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dPitch, -0.88, 1.22);
  }

  public resetCameraLook(): void {
    this.camPitch = 0.22;
    if (this.activeVehicle === 'car') {
      this.camYaw = this.carYaw + Math.PI;
    } else if (this.activeVehicle === 'foot') {
      this.camYaw = this.playerYaw + Math.PI;
    }
  }

  public callMissionGiverNow(): void {
    if (this.phase === 'title') this.StartGame();
    const angle = this.playerYaw + (Math.random() - 0.5) * 0.9;
    this.missionGiverX = this.playerX + Math.sin(angle) * 16;
    this.missionGiverZ = this.playerZ + Math.cos(angle) * 16;
    this.missionGiverActive = true;
    if (this.missionGiverGroup) {
      this.missionGiverGroup.visible = true;
      this.missionGiverGroup.position.set(this.missionGiverX, this.getGroundHeight(this.missionGiverX, this.missionGiverZ), this.missionGiverZ);
    }
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: 'Mission Giver aapke paas aa raha hai!',
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  private deliverIncomingMissionOffer(): void {
    this.missionGiverActive = false;
    const pool = ULTIMATE_MISSIONS_100.filter((m) => !this.completedCatalogMissionIds.includes(m.id));
    const pick = pool[Math.floor(Math.random() * Math.min(pool.length, 25))] ?? ULTIMATE_MISSIONS_100[0];
    const givers = [
      { name: 'Rohan Mehta', role: 'City Coordinator' },
      { name: 'Suresh Yadav', role: 'Transport Boss' },
      { name: 'Meera Nair', role: 'Mission Dispatch' },
      { name: 'Inspector Rao', role: 'Police Chief' },
    ];
    const gv = givers[Math.floor(Math.random() * givers.length)];
    this.incomingMissionOffer = {
      id: pick.id,
      giverName: gv.name,
      giverRole: gv.role,
      title: pick.title,
      targetName: pick.targetName,
      targetX: pick.targetX,
      targetZ: pick.targetZ,
      rewardInr: pick.rewardInr,
      difficulty: pick.difficulty,
      catalogId: pick.id,
    };
    this.audio.playCoin(2);
    this.pushHud(true);
  }

  public addFriend(contactId: string): void {
    if (!this.friendIds.includes(contactId)) {
      this.friendIds.push(contactId);
      this.audio.playUiTick(700);
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: 'Naya Dost Ban Gaya! (Phone → Saath Bulao)',
        bonusCoins: 0,
      };
      this.rewardToastTimer = 2.6;
      this.pushHud(true);
    }
  }

  public summonCompanion(contactId: string | null): void {
    this.activeCompanionId = contactId;
    if (!contactId) {
      if (this.companionGroup) this.companionGroup.visible = false;
      this.pushHud(true);
      return;
    }
    const palette: Record<string, number> = {
      c_rohan: 0x60a5fa,
      c_meera: 0x38bdf8,
      c_priya: 0xe879f9,
      c_vikram: 0xfacc15,
      c_suresh: 0x4ade80,
      c_raju: 0xf97316,
      c_rao: 0x3b82f6,
      c_ananya: 0xf472b6,
    };
    const shirtHex = palette[contactId] ?? 0x4ade80;
    if (!this.companionGroup) {
      const grp = new THREE.Group();
      this.companionShirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.62 });
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.34), this.companionShirtMat);
      torso.position.y = 1.2;
      grp.add(torso);
      const legs = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.78, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 })
      );
      legs.position.y = 0.4;
      grp.add(legs);
      const head = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.38, 0.38),
        new THREE.MeshStandardMaterial({ color: 0xdba984, roughness: 0.65 })
      );
      head.position.y = 1.88;
      grp.add(head);
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.46, 16),
        new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide })
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.y = 2.38;
      grp.add(halo);
      this.companionGroup = grp;
      this.scene.add(grp);
    } else if (this.companionShirtMat) {
      this.companionShirtMat.color.setHex(shirtHex);
    }
    this.companionGroup.visible = true;
    this.companionGroup.position.set(this.playerX - 1.8, this.playerY, this.playerZ - 1.8);
    this.audio.playWaveClear();
    this.pushHud(true);
  }

  public acceptIncomingMissionOffer(): void {
    const offer = this.incomingMissionOffer;
    if (!offer) return;
    this.incomingMissionOffer = null;
    if (this.missionGiverGroup) this.missionGiverGroup.visible = false;
    if (offer.contactId === 'bank_boss') {
      this.activeChallenge = 'bank_heist';
      this.bankHeistStage = 'vault';
      this.bankVaultDrillSec = 0;
      this.city.gtaWorld.setVaultOpen(0);
      this.city.gtaWorld.setHideoutVisible(false);
      this.city.infiniteWorld.setMissionBeacon(true, RESERVE_BANK.vaultX, RESERVE_BANK.vaultZ, 0xfacc15);
      this.latestReward = { id: ++this.rewardToastSeq, title: 'Challenge Active: Bank Vault mein 8s Drill karo!', bonusCoins: 0 };
      this.rewardToastTimer = 3.4;
    } else if (offer.contactId === 'rival_chief') {
      this.activeChallenge = 'rivals';
      this.rivalsDefeatedIds = [];
      for (const rv of RIVAL_TARGETS_SPAWNS) this.city.gtaWorld.setRivalDown(rv.id, false);
      this.city.infiniteWorld.setMissionBeacon(true, 108, -18, 0xef4444);
      this.latestReward = { id: ++this.rewardToastSeq, title: 'Challenge Active: 3 Rival Enforcers down karo!', bonusCoins: 0 };
      this.rewardToastTimer = 3.4;
    } else if (offer.contactId === 'truck_chief') {
      this.activeChallenge = 'truck_run';
      this.city.infiniteWorld.setMissionBeacon(true, 130, -242, 0xf97316);
      this.latestReward = { id: ++this.rewardToastSeq, title: 'Challenge Active: Khud chalakar Airport pahuncho!', bonusCoins: 0 };
      this.rewardToastTimer = 3.4;
    } else if (offer.catalogId) {
      this.acceptCatalogMission(offer.catalogId);
    } else if (offer.shopMissionId) {
      this.acceptShopMission(offer.shopMissionId);
    }
    this.pushHud(true);
  }

  public declineIncomingMissionOffer(): void {
    const cid = this.incomingMissionOffer?.contactId;
    if (cid) this.declinedContactCooldown.set(cid, this.elapsed + 12.0);
    this.incomingMissionOffer = null;
    this.missionGiverActive = false;
    if (this.missionGiverGroup) this.missionGiverGroup.visible = false;
    this.missionGiverSpawnTimer = 45.0;
    this.pushHud(true);
  }

  private getCurrentArrowTarget(): {
    name: string;
    x: number;
    z: number;
    rewardInr: number;
    progressLabel?: string | null;
    progressPct?: number | null;
  } | null {
    if (this.activeChallenge === 'bank_heist') {
      if (this.bankHeistStage === 'vault') {
        const pct = Math.min(100, (this.bankVaultDrillSec / RESERVE_BANK.drillDurationSec) * 100);
        return {
          name: 'Nikunj Reserve Bank Vault',
          x: RESERVE_BANK.vaultX,
          z: RESERVE_BANK.vaultZ,
          rewardInr: RESERVE_BANK.rewardInr,
          progressLabel: pct > 0 ? `Drilling Vault: ${Math.round(pct)}%` : 'Enter Bank Vault & Hold 8s',
          progressPct: pct,
        };
      }
      return {
        name: BANK_HEIST_HIDEOUT.name,
        x: BANK_HEIST_HIDEOUT.x,
        z: BANK_HEIST_HIDEOUT.z,
        rewardInr: RESERVE_BANK.rewardInr,
        progressLabel: 'Escape Police → Hideout!',
        progressPct: 100,
      };
    }
    if (this.activeChallenge === 'rivals') {
      const alive = RIVAL_TARGETS_SPAWNS.find((r) => !this.rivalsDefeatedIds.includes(r.id));
      const pos = alive ? this.city.gtaWorld.getRivalWorldPos(alive.id) : null;
      return {
        name: alive ? alive.name : 'East Lot Enforcers',
        x: pos?.x ?? 108,
        z: pos?.z ?? -18,
        rewardInr: 250_000,
        progressLabel: `Rivals Down: ${this.rivalsDefeatedIds.length}/${RIVAL_TARGETS_SPAWNS.length}`,
        progressPct: (this.rivalsDefeatedIds.length / RIVAL_TARGETS_SPAWNS.length) * 100,
      };
    }
    if (this.activeChallenge === 'truck_run') {
      return {
        name: 'Nikunj Intl Airport Terminal',
        x: 130,
        z: -242,
        rewardInr: 300_000,
        progressLabel: 'Drive Yourself to Airport',
        progressPct: null,
      };
    }
    if (this.inPrison && this.prisonEscapeActive) {
      return {
        name: PRISON_COMPLEX.escapeTarget.name,
        x: PRISON_COMPLEX.escapeTarget.x,
        z: PRISON_COMPLEX.escapeTarget.z,
        rewardInr: 0,
      };
    }
    if (this.activeShopMission) {
      return {
        name: this.activeShopMission.targetName,
        x: this.activeShopMission.targetX,
        z: this.activeShopMission.targetZ,
        rewardInr: this.activeShopMission.rewardInr,
      };
    }
    if (this.activeCatalogMission) {
      return {
        name: this.activeCatalogMission.targetName,
        x: this.activeCatalogMission.targetX,
        z: this.activeCatalogMission.targetZ,
        rewardInr: this.activeCatalogMission.rewardInr,
      };
    }
    if (this.storyActive) {
      const st = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
      if (st) {
        return {
          name: st.checkpoint.targetName,
          x: st.checkpoint.targetX,
          z: st.checkpoint.targetZ,
          rewardInr: st.checkpoint.rewardInr,
        };
      }
    }
    return null;
  }

  public restartCurrentMission(): void {
    if (this.activeShopMission) {
      this.city.infiniteWorld.setMissionBeacon(true, this.activeShopMission.targetX, this.activeShopMission.targetZ, 0xfacc15);
      this.teleportToLocation(0, 14, Math.PI, false);
    } else if (this.activeCatalogMission) {
      this.city.infiniteWorld.setMissionBeacon(true, this.activeCatalogMission.targetX, this.activeCatalogMission.targetZ, 0x38bdf8);
      this.teleportToLocation(0, 14, Math.PI, false);
    } else {
      const active = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
      if (active) {
        this.storyActive = true;
        this.city.infiniteWorld.setMissionBeacon(true, active.checkpoint.targetX, active.checkpoint.targetZ, 0xf0b43c);
        this.teleportToLocation(0, 14, Math.PI, false);
      }
    }
    this.IsGamePaused = false;
    this.phase = 'playing';
    this.pushHud(true);
  }

  public buyShopProduct(shopId: string, productId: string): boolean {
    const shop = OPEN_SHOPS_CATALOG.find((s) => s.id === shopId);
    const prod = shop?.products.find((p) => p.id === productId);
    if (!shop || !prod) return false;
    if (this.rupees < prod.priceInr) return false;
    this.rupees -= prod.priceInr;
    if (!this.purchasedItemIds.includes(prod.id)) {
      this.purchasedItemIds.push(prod.id);
    }
    this.shopkeeperEarnings[shop.id] = (this.shopkeeperEarnings[shop.id] ?? 0) + prod.priceInr;
    if (prod.category === 'Food' || prod.category === 'Hotel' || prod.category === 'Grocery') {
      this.hp = MAX_HP;
    }
    this.audio.playCoin(2);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Purchased ${prod.name}!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.6;
    this.saveFullGame();
    this.pushHud(true);
    // Show rewarded ad after every purchase so player earns bonus ₹ cashback!
    this.triggerAd('purchase', 25_000);
    return true;
  }

  public payPrisonBail(): boolean {
    if (!this.inPrison) return false;
    if (this.rupees < PRISON_COMPLEX.bailAmountInr) return false;
    this.rupees -= PRISON_COMPLEX.bailAmountInr;
    this.releaseFromPrison('Bail Paid — Released from Central Prison!');
    return true;
  }

  public doPrisonWorkTask(taskId: string): void {
    if (!this.inPrison) return;
    const task = PRISON_COMPLEX.workTasks.find((t) => t.id === taskId);
    if (!task) return;
    this.prisonWorkProgress = Math.min(100, this.prisonWorkProgress + task.rewardProgress);
    this.audio.playUiTick(580);
    if (this.prisonWorkProgress >= 100) {
      this.releaseFromPrison('Prison Work Completed — Released!');
    } else {
      this.saveFullGame();
      this.pushHud(true);
    }
  }

  public startPrisonEscapeMission(): void {
    if (!this.inPrison) return;
    this.prisonEscapeActive = true;
    this.city.infiniteWorld.setMissionBeacon(
      true,
      PRISON_COMPLEX.escapeTarget.x,
      PRISON_COMPLEX.escapeTarget.z,
      0xef4444
    );
    this.saveFullGame();
    this.pushHud(true);
  }

  private releaseFromPrison(message: string): void {
    this.inPrison = false;
    this.prisonWorkProgress = 0;
    this.prisonEscapeActive = false;
    this.prisonRemainingSec = PRISON_COMPLEX.totalSentenceSec;
    this.city.infiniteWorld.setMissionBeacon(false);
    this.teleportToLocation(PRISON_COMPLEX.escapeTarget.x + 12, PRISON_COMPLEX.escapeTarget.z, Math.PI / 2, false);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: message,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.2;
    this.saveFullGame();
    this.pushHud(true);
  }

  public startCargoJob(contractId: string): void {
    const job = CARGO_CONTRACTS.find((c) => c.id === contractId);
    if (!job) return;
    this.audio.unlock();
    if (this.phase === 'title') this.StartGame();

    this.transportState.activeJobId = job.id;
    this.transportState.jobStage = 'to_dropoff';
    this.transportState.jobTimeLeft = job.timeLimitSec;

    const pickup = TRANSPORT_DOCKS.find((d) => d.id === job.pickupId);
    const dropoff = TRANSPORT_DOCKS.find((d) => d.id === job.dropoffId);
    if (pickup) {
      // Spawn player right inside the freight truck at pickup dock facing the road!
      this.teleportToLocation(pickup.x, pickup.z, Math.PI / 2, true);
    }
    if (dropoff) {
      this.city.newCities.setWaypointBeacon(dropoff.x, dropoff.z, 0x4ade80, true);
    }
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Cargo Loaded: ${job.title}`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.0;
    this.audio.playCoin(4);
    this.pushHud(true);
  }

  public cancelCargoJob(): void {
    this.transportState.activeJobId = null;
    this.transportState.jobStage = 'idle';
    this.transportState.jobTimeLeft = 0;
    this.city.newCities.setWaypointBeacon(0, 0, 0xfacc15, false);
    this.pushHud(true);
  }

  public buyFleetTruck(fleetId: string): void {
    if (this.transportState.ownedFleetIds.includes(fleetId)) return;
    const def = FLEET_TRUCKS.find((f) => f.id === fleetId);
    if (!def || this.Coins < def.cost) return;
    this.Coins -= def.cost;
    this.transportState.ownedFleetIds.push(def.id);
    this.completeMission('m_buy_biz');
    this.audio.playWaveClear();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Bought ${def.name} (+${def.incomePerTick}c/12s)`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 3.0;
    this.pushHud(true);
  }

  public upgradeTruck(upgradeId: 'engine' | 'cargo'): void {
    const def = TRUCK_UPGRADES.find((u) => u.id === upgradeId);
    if (!def) return;
    const cur = upgradeId === 'engine' ? this.transportState.engineLevel : this.transportState.cargoLevel;
    if (cur >= def.maxLevel) return;
    const cost = def.costPerLevel * (cur + 1);
    if (this.Coins < cost) return;
    this.Coins -= cost;
    if (upgradeId === 'engine') this.transportState.engineLevel += 1;
    else this.transportState.cargoLevel += 1;
    this.audio.playCoin(5);
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `${def.name} Lv.${cur + 1}!`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.6;
    this.pushHud(true);
  }

  public fireBlaster(): void {
    if (this.phase !== 'playing' || this.IsGamePaused || this.activeVehicle !== 'foot') return;
    this.audio.unlock();

    const gun = this.equippedGunId ? GUN_CATALOG.find((g) => g.id === this.equippedGunId) : null;
    if (!gun) {
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: 'Buy a Gun in Hub → Guns!',
        bonusCoins: 0,
      };
      this.rewardToastTimer = 2.2;
      this.pushHud(true);
      return;
    }

    if (this.reloadTimer > 0) return;
    if (this.ammo <= 0) {
      this.reloadGun();
      return;
    }
    this.ammo = Math.max(0, this.ammo - 1);

    // When scoped, snap aim directly along the center reticle camera direction!
    const aimYaw = this.isScoped ? this.camYaw + Math.PI : this.playerYaw;
    if (this.isScoped) {
      this.playerYaw = aimYaw;
      this.playerRig.root.rotation.y = aimYaw;
    }

    this.playerRig.triggerRecoil();
    this.audio.playBlasterShot();
    if (this.ammo === 0) this.reloadGun();

    const pellets = gun.pellets;
    for (let p = 0; p < pellets; p++) {
      const spread = pellets === 1 ? 0 : (p - (pellets - 1) / 2) * 0.09;
      const shotYaw = aimYaw + spread;
      for (const b of this.bolts) {
        if (b.life > 0) continue;
        if (this.isScoped) {
          b.mesh.position.set(this.playerX, this.playerY + 1.48, this.playerZ);
        } else {
          this.playerRig.muzzleAnchor.getWorldPosition(_tipPos);
          b.mesh.position.copy(_tipPos);
        }
        b.mesh.rotation.y = shotYaw;
        const spd = this.isScoped ? Math.max(gun.boltSpeed, 48) : gun.boltSpeed;
        const dirX = Math.sin(shotYaw);
        const dirZ = Math.cos(shotYaw);
        b.vel.set(dirX * spd, this.isScoped ? 0.0 : 0.25, dirZ * spd);
        b.life = 1.4;
        b.maxLife = 1.4;
        b.ownerId = 'local';
        b.mesh.visible = true;
        if (p === 0) {
          this.multiplayer?.sendFire(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z, dirX, dirZ);
        }
        break;
      }
    }

    // Firing repeatedly inside city streets (outside Army Camp range) alerts Police!
    if (this.playerZ > -56) {
      this.cityShotHeat += 1;
      if (this.cityShotHeat >= 2) {
        this.cityShotHeat = 0;
        this.raiseWantedLevel(1);
      }
    }
  }

  private raiseWantedLevel(amount: number): void {
    const prev = this.police.wantedLevel;
    this.police.wantedLevel = Math.min(5, Math.max(prev + amount, 1));
    this.police.wantedTimer = 20.0;
    if (this.police.wantedLevel > prev) {
      this.police.spawnOfficersNear(this.playerX, this.playerZ, this.police.wantedLevel + 1);
      this.pushHud(true);
    }
  }

  private handlePlayerArrested(): void {
    this.bustedFlash = 3.2;
    this.police.resetWanted();
    this.hp = MAX_HP;
    this.inPrison = true;
    this.prisonWorkProgress = 0;
    this.prisonRemainingSec = PRISON_COMPLEX.totalSentenceSec;
    this.prisonEscapeActive = false;
    this.activeVehicle = 'foot';
    this.isScoped = false;
    this.teleportToLocation(PRISON_COMPLEX.centerX - 6, PRISON_COMPLEX.centerZ + 4, Math.PI / 2, false);
    this.audio.playBump();
    this.saveFullGame();
    this.pushHud(true);
  }

  public setScopeActive(active: boolean): void {
    if (this.activeVehicle !== 'foot') {
      this.isScoped = false;
      return;
    }
    this.isScoped = active;
    this.pushHud(true);
  }

  public toggleScope(): void {
    this.setScopeActive(!this.isScoped);
  }

  public toggleDance(): void {
    if (this.activeVehicle !== 'foot') return;
    this.isDancing = !this.isDancing;
    this.pushHud(true);
  }

  public toggleFirstPerson(): void {
    this.firstPersonManual = !this.firstPersonManual;
    this.pushHud(true);
  }

  public zoomCamera(dir: 'in' | 'out'): void {
    const order: CameraPreset[] = ['street', 'chase', 'far', 'overhead'];
    if (this.activeVehicle === 'foot' && dir === 'in') {
      if (this.firstPersonManual) {
        this.pushHud(true);
        return;
      }
      if (this.cameraPreset === 'street') {
        this.firstPersonManual = true;
        this.pushHud(true);
        return;
      }
    }
    if (this.activeVehicle === 'foot' && dir === 'out' && this.firstPersonManual) {
      this.firstPersonManual = false;
      this.cameraPreset = 'street';
      this.pushHud(true);
      return;
    }
    const idx = order.indexOf(this.cameraPreset);
    const nextIdx = dir === 'in' ? Math.max(0, idx - 1) : Math.min(order.length - 1, idx + 1);
    this.cameraPreset = order[nextIdx];
    this.firstPersonManual = false;
    this.pushHud(true);
  }

  public setWorldMode(mode: WorldGameMode): void {
    this.worldMode = mode;
    if (mode === 'driving') {
      this.carX = this.playerX + 3.5;
      this.carZ = this.playerZ;
      this.carY = this.getGroundHeight(this.carX, this.carZ);
      this.isRidingBike = false;
      this.carRig.root.visible = true;
      this.bikeRig.root.visible = false;
      this.setActiveVehicle('car');
    } else if (mode === 'pilot') {
      this.isFlyingHelicopter = false;
      this.helicopterRig.root.visible = false;
      this.planeRig.root.visible = true;
      this.planeX = 72;
      this.planeZ = 34;
      this.planeY = 1.0;
      this.planeYaw = Math.PI;
      this.setActiveVehicle('plane');
    }
    this.pushHud(true);
  }

  public buyFood(item: ShopFoodItem): void {
    if (this.Coins < item.cost) return;
    this.Coins -= item.cost;
    this.hp = Math.min(MAX_HP, this.hp + item.healHp);
    this.audio.playCoin(2);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Ate ${item.label} (+${item.healHp} HP)`, bonusCoins: 0 };
    this.rewardToastTimer = 2.4;
    this.pushHud(true);
    this.triggerAd('purchase', 15_000);
  }

  public buyOutfit(item: OutfitItem): void {
    if (this.Coins < item.cost) return;
    this.Coins -= item.cost;
    this.playerRig.setOutfit(item.jacketHex, item.pantsHex, item.trimHex);
    this.audio.playCoin(3);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Equipped ${item.label}`, bonusCoins: 0 };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
    this.triggerAd('purchase', 15_000);
  }

  public equipBundle(jacketHex: number, pantsHex: number, trimHex: number, label: string): void {
    this.playerRig.setOutfit(jacketHex, pantsHex, trimHex);
    this.audio.playUiTick(660);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Bundle Equipped: ${label}`, bonusCoins: 0 };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  public launchMissionPreset(
    preset: 'free_roam' | 'bank_heist' | 'rivals' | 'truck_run' | 'story_ch1'
  ): void {
    this.StartGame();
    if (preset === 'bank_heist') {
      this.activeChallenge = 'bank_heist';
      this.bankHeistStage = 'vault';
      this.bankVaultDrillSec = 0;
      this.city.gtaWorld.setVaultOpen(0);
      this.city.gtaWorld.setHideoutVisible(false);
      this.city.infiniteWorld.setMissionBeacon(true, RESERVE_BANK.vaultX, RESERVE_BANK.vaultZ, 0xfacc15);
      this.teleportToLocation(-82, -6, Math.PI, false);
    } else if (preset === 'rivals') {
      this.activeChallenge = 'rivals';
      this.rivalsDefeatedIds = [];
      for (const rv of RIVAL_TARGETS_SPAWNS) this.city.gtaWorld.setRivalDown(rv.id, false);
      this.city.infiniteWorld.setMissionBeacon(true, 108, -18, 0xef4444);
      this.teleportToLocation(78, -18, Math.PI / 2, false);
    } else if (preset === 'truck_run') {
      this.activeChallenge = 'truck_run';
      this.city.infiniteWorld.setMissionBeacon(true, 130, -242, 0xf97316);
      this.teleportToLocation(204, 84, Math.PI, false);
    } else if (preset === 'story_ch1') {
      this.startStoryChapter(0);
    } else {
      this.activeChallenge = null;
      this.city.infiniteWorld.setMissionBeacon(false);
    }
    this.pushHud(true);
  }

  public selectShowroomVehicle(v: ShowroomVehicle): void {
    if (this.Coins < v.cost) return;
    this.Coins -= v.cost;
    const fwdX = Math.sin(this.playerYaw);
    const fwdZ = Math.cos(this.playerYaw);
    const sx = THREE.MathUtils.clamp(this.playerX + fwdX * 4.5, -this.city.worldBounds + 8, this.city.worldBounds - 8);
    const sz = THREE.MathUtils.clamp(this.playerZ + fwdZ * 4.5, -this.city.worldBounds + 8, this.city.worldBounds - 8);

    if (v.kind === 'car') {
      this.isRidingBike = false;
      this.isFlyingHelicopter = false;
      this.cheatSpeedBonus = v.speedMult;
      this.carX = sx;
      this.carZ = sz;
      this.carY = this.getGroundHeight(sx, sz) + 0.05;
      this.carYaw = this.playerYaw;
      this.carRig.lacquerMat.color.setHex(v.colorHex);
      this.carRig.root.visible = true;
      this.bikeRig.root.visible = false;
      this.carRig.root.position.set(this.carX, this.carY, this.carZ);
      this.setActiveVehicle('car');
    } else if (v.kind === 'bike') {
      this.isRidingBike = true;
      this.isFlyingHelicopter = false;
      this.cheatSpeedBonus = v.speedMult;
      this.carX = sx;
      this.carZ = sz;
      this.carY = this.getGroundHeight(sx, sz) + 0.05;
      this.carYaw = this.playerYaw;
      this.bikeRig.paintMat.color.setHex(v.colorHex);
      this.bikeRig.root.visible = true;
      this.carRig.root.visible = false;
      this.bikeRig.root.position.set(this.carX, this.carY, this.carZ);
      this.setActiveVehicle('car');
    } else if (v.kind === 'helicopter') {
      this.isFlyingHelicopter = true;
      this.planeX = sx;
      this.planeZ = sz;
      this.planeY = this.getGroundHeight(sx, sz) + 0.2;
      this.planeYaw = this.playerYaw;
      this.helicopterRig.bodyMat.color.setHex(v.colorHex);
      this.helicopterRig.root.visible = true;
      this.planeRig.root.visible = false;
      this.helicopterRig.root.position.set(this.planeX, this.planeY, this.planeZ);
      this.setActiveVehicle('plane');
    } else {
      this.isFlyingHelicopter = false;
      this.planeX = sx;
      this.planeZ = sz;
      this.planeY = Math.max(this.getGroundHeight(sx, sz) + 0.2, 0.2);
      this.planeYaw = this.playerYaw;
      this.helicopterRig.root.visible = false;
      this.planeRig.root.visible = true;
      this.setActiveVehicle('plane');
    }
    this.latestReward = { id: ++this.rewardToastSeq, title: `Spawned ${v.name}!`, bonusCoins: 0 };
    this.rewardToastTimer = 2.6;
    this.pushHud(true);
  }

  public buyBusiness(b: BusinessProperty): void {
    if (this.ownedBusinesses.includes(b.id) || this.Coins < b.cost) return;
    this.Coins -= b.cost;
    this.ownedBusinesses.push(b.id);
    this.completeMission('m_buy_biz');
    this.audio.playCoin(5);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Bought ${b.name}! (+${b.incomePerTick}c/10s)`, bonusCoins: 0 };
    this.rewardToastTimer = 3.0;
    this.pushHud(true);
    this.triggerAd('purchase', 25_000);
  }

  public buildStructure(s: BuildableStructure): void {
    if (this.Coins < s.cost) return;
    this.Coins -= s.cost;
    const dist = s.width * 0.95 + 6;
    const bx = this.playerX + Math.sin(this.playerYaw) * dist;
    const bz = this.playerZ + Math.cos(this.playerYaw) * dist;
    const baseY = this.getGroundHeight(bx, bz);

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(s.width, s.height, s.width),
      new THREE.MeshPhysicalMaterial({
        color: s.colorHex,
        roughness: 0.16,
        metalness: 0.52,
        clearcoat: 0.9,
      })
    );
    mesh.position.set(bx, baseY + s.height / 2, bz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);

    this.city.colliders.push({
      minX: bx - s.width / 2,
      maxX: bx + s.width / 2,
      minZ: bz - s.width / 2,
      maxZ: bz + s.width / 2,
      height: baseY + s.height,
    });
    this.completeMission('m_buy_biz');
    this.audio.playCoin(4);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Built ${s.name}!`, bonusCoins: 0 };
    this.rewardToastTimer = 2.8;
    this.pushHud(true);
  }

  public depositBank(amount: number): void {
    const dep = Math.min(Math.floor(amount), this.Coins);
    if (dep <= 0) return;
    this.Coins -= dep;
    this.bankBalance += dep;
    this.completeMission('m_bank_deposit');
    this.audio.playCoin(3);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Deposited ${dep}c to Bank`, bonusCoins: 0 };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  public withdrawBank(amount: number): void {
    const wd = Math.min(Math.floor(amount), this.bankBalance);
    if (wd <= 0) return;
    this.bankBalance -= wd;
    this.Coins += wd;
    this.bestCoins = Math.max(this.bestCoins, this.Coins);
    this.audio.playCoin(2);
    this.latestReward = { id: ++this.rewardToastSeq, title: `Withdrew ${wd}c from Bank`, bonusCoins: 0 };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  public claimAdReward(): void {
    const bonus = 25;
    this.Coins += bonus;
    this.bestCoins = Math.max(this.bestCoins, this.Coins);
    this.audio.playWaveClear();
    this.latestReward = { id: ++this.rewardToastSeq, title: 'Ad Reward Earned!', bonusCoins: bonus };
    this.rewardToastTimer = 3.0;
    this.pushHud(true);
  }

  public buyOrEquipGun(gun: GunItem): void {
    if (this.ownedGuns.includes(gun.id)) {
      this.equippedGunId = gun.id;
      this.audio.playUiTick(700);
      this.latestReward = { id: ++this.rewardToastSeq, title: `Equipped ${gun.name}`, bonusCoins: 0 };
      this.rewardToastTimer = 2.0;
      this.pushHud(true);
      return;
    }
    if (this.Coins < gun.cost) return;
    this.Coins -= gun.cost;
    this.ownedGuns.push(gun.id);
    this.equippedGunId = gun.id;
    this.completeMission('m_buy_gun');
    this.audio.playWaveClear();
    this.latestReward = { id: ++this.rewardToastSeq, title: `Bought ${gun.name}!`, bonusCoins: 0 };
    this.rewardToastTimer = 2.6;
    this.pushHud(true);
    this.triggerAd('purchase', 20_000);
  }

  private completeMission(id: string): void {
    if (this.completedMissions.includes(id)) return;
    const m = CITY_MISSIONS.find((item) => item.id === id);
    if (!m) return;
    this.completedMissions.push(id);
    this.Coins += m.rewardCoins;
    this.bestCoins = Math.max(this.bestCoins, this.Coins);
    this.audio.playWaveClear();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Mission: ${m.title}`,
      bonusCoins: m.rewardCoins,
    };
    this.rewardToastTimer = 3.2;
  }

  public setTimeMode(t: TimeOfDayMode): void {
    this.timeMode = t;
    this.pushHud(true);
  }

  public setWeatherMode(w: WeatherMode): void {
    this.weatherMode = w;
    this.rainPoints.visible = w === 'rain' || w === 'storm';
    this.pushHud(true);
  }

  public capturePhoto(): string | null {
    if (!this.renderer || this.disposed) return null;
    try {
      this.renderer.render(this.scene, this.camera);
      this.audio.playUiTick(880);
      return this.renderer.domElement.toDataURL('image/png');
    } catch {
      return null;
    }
  }

  public spawnVehicleByCheatCode(code: number): { ok: boolean; message: string } {
    const entry = getCheatVehicle(code);
    if (!entry) {
      return { ok: false, message: 'Use a code from 1 to 100' };
    }
    this.audio.unlock();
    this.cheatSpeedBonus = entry.speedBonus;

    const fwdX = Math.sin(this.playerYaw);
    const fwdZ = Math.cos(this.playerYaw);
    const spawnX = THREE.MathUtils.clamp(this.playerX + fwdX * 3.8, -this.city.worldBounds + 4, this.city.worldBounds - 4);
    const spawnZ = THREE.MathUtils.clamp(this.playerZ + fwdZ * 3.8, -this.city.worldBounds + 4, this.city.worldBounds - 4);
    const spawnY = this.getGroundHeight(spawnX, spawnZ);

    if (entry.kind === 'plane') {
      this.isRidingBike = false;
      this.carRig.root.visible = true;
      this.bikeRig.root.visible = false;
      this.planeX = spawnX;
      this.planeZ = spawnZ;
      this.planeY = spawnY + 0.06;
      this.planeYaw = this.playerYaw;
      this.emitCoinBurst(spawnX, spawnY + 1.5, spawnZ);
      this.setActiveVehicle('plane');
    } else if (entry.kind === 'bike') {
      this.isRidingBike = true;
      this.bikeRig.paintMat.color.setHex(entry.color);
      this.carX = spawnX;
      this.carZ = spawnZ;
      this.carY = spawnY;
      this.carYaw = this.playerYaw;
      this.carSpeed = 0;
      this.carRig.root.visible = false;
      this.bikeRig.root.visible = true;
      this.bikeRig.riderGroup.visible = true;
      this.bikeRig.root.position.set(spawnX, spawnY, spawnZ);
      this.bikeRig.root.rotation.y = this.carYaw;
      this.emitCoinBurst(spawnX, spawnY + 1.2, spawnZ);
      this.setActiveVehicle('car');
    } else {
      this.isRidingBike = false;
      this.carRig.lacquerMat.color.setHex(entry.color);
      this.carX = spawnX;
      this.carZ = spawnZ;
      this.carY = spawnY;
      this.carYaw = this.playerYaw;
      this.carSpeed = 0;
      this.bikeRig.root.visible = false;
      this.carRig.root.visible = true;
      this.carRig.root.position.set(spawnX, spawnY, spawnZ);
      this.carRig.root.rotation.y = this.carYaw;
      this.emitCoinBurst(spawnX, spawnY + 1.2, spawnZ);
      this.setActiveVehicle('car');
    }

    if (entry.code === 100) {
      this.Coins += 10;
      this.bestCoins = Math.max(this.bestCoins, this.Coins);
      this.checkCoinMilestones();
    }

    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Code #${entry.code}: ${entry.name}`,
      bonusCoins: entry.code === 100 ? 10 : 0,
    };
    this.rewardToastTimer = 3.0;
    this.audio.playWaveClear();
    this.pushHud(true);
    return { ok: true, message: `Spawned ${entry.name}!` };
  }

  public joinMultiplayerRoom(roomId: string, name: string): void {
    const cleanName = name.trim().slice(0, 16) || 'Player';
    const cleanRoom = roomId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'city-main';
    this.playerName = cleanName;
    this.roomId = cleanRoom;
    try {
      window.localStorage.setItem(STORAGE_NAME_KEY, cleanName);
    } catch {
      // ignore
    }
    // Clear previous remote avatars immediately before joining new room
    for (const a of this.remoteAvatars.values()) {
      this.scene.remove(a.root);
      a.dispose();
    }
    this.remoteAvatars.clear();
    this.multiplayer?.joinRoom(cleanRoom, cleanName);
    this.pushHud(true);
  }

  private initMultiplayer(): void {
    const fallbackName =
      this.playerName === 'Player'
        ? `Player-${Math.floor(100 + Math.random() * 899)}`
        : this.playerName;
    this.playerName = fallbackName;

    this.multiplayer = new MultiplayerClient(this.roomId, this.playerName, {
      onWelcome: ({ roomId, name, players }) => {
        this.roomId = roomId;
        this.playerName = name;
        for (const a of this.remoteAvatars.values()) {
          this.scene.remove(a.root);
          a.dispose();
        }
        this.remoteAvatars.clear();
        for (const p of players) {
          this.upsertRemoteAvatar(p);
        }
        this.pushHud(true);
      },
      onPlayerJoined: (player) => {
        this.upsertRemoteAvatar(player);
      },
      onPlayerUpdated: (player) => {
        this.upsertRemoteAvatar(player);
      },
      onPlayerLeft: (id) => {
        const avatar = this.remoteAvatars.get(id);
        if (avatar) {
          this.scene.remove(avatar.root);
          avatar.dispose();
          this.remoteAvatars.delete(id);
        }
      },
      onPlayerFired: (shot) => {
        for (const b of this.bolts) {
          if (b.life > 0) continue;
          b.mesh.position.set(shot.x, shot.y, shot.z);
          b.mesh.rotation.y = Math.atan2(shot.dirX, shot.dirZ);
          const spd = 34;
          b.vel.set(shot.dirX * spd, 0.25, shot.dirZ * spd);
          b.life = 1.1;
          b.maxLife = 1.1;
          b.ownerId = shot.id;
          b.mesh.visible = true;
          break;
        }
      },
      onLocalHit: (_fromId, damage) => {
        this.applyPlayerDamage(damage, this.playerX + 1, this.playerZ);
      },
      onStatusChange: (connected, count, roomId) => {
        this.multiplayerConnected = connected;
        this.onlinePlayers = count;
        this.roomId = roomId;
        this.pushHud(true);
      },
    });

    this.multiplayer.connect({
      x: this.playerX,
      y: this.playerY,
      z: this.playerZ,
      yaw: this.playerYaw,
      vehicle: this.activeVehicle,
      hp: this.hp,
      coins: this.Coins,
    });
  }

  private upsertRemoteAvatar(state: {
    id: string;
    name: string;
    color: string;
    x: number;
    y: number;
    z: number;
    yaw: number;
    vehicle: ActiveVehicle;
    speed: number;
    airborne: boolean;
    hp: number;
    coins: number;
  }): void {
    let avatar = this.remoteAvatars.get(state.id);
    if (!avatar) {
      avatar = createRemoteAvatar(state, this.textures.contactShadow);
      this.scene.add(avatar.root);
      this.remoteAvatars.set(state.id, avatar);
    }
    avatar.targetPos.set(state.x, state.y, state.z);
    avatar.targetYaw = state.yaw;
    avatar.vehicle = state.vehicle;
    avatar.speed = state.speed;
    avatar.airborne = state.airborne;
    avatar.hp = state.hp;
  }

  private applyPlayerDamage(damage: number, fromX: number, fromZ: number): void {
    if (this.phase !== 'playing' || this.IsGamePaused || this.hurtCooldown > 0) return;
    this.hp = Math.max(0, this.hp - damage);
    this.hurtFlash = 1.0;
    this.hurtCooldown = 0.65;
    this.cameraShake = 0.55;
    this.audio.playBump();

    // Auto-dispatch Emergency Ambulance from Hospital whenever player is injured or crashes!
    if (this.hp <= 82) {
      this.city.gtaWorld.dispatchAmbulance(this.playerX, this.playerZ);
    }

    if (this.activeVehicle === 'foot') {
      const dx = this.playerX - fromX;
      const dz = this.playerZ - fromZ;
      const dist = Math.hypot(dx, dz) || 1;
      this.velX = (dx / dist) * 8.5;
      this.velZ = (dz / dist) * 8.5;
    }

    if (this.hp <= 0) {
      if (this.police.wantedLevel > 0) {
        this.handlePlayerArrested();
        return;
      }
      // Friendly respawn outside My Home with full HP (keeps coins & rewards)
      this.hp = MAX_HP;
      this.playerX = 42;
      this.playerY = 0.1;
      this.playerZ = 34;
      this.velX = 0;
      this.velY = 0;
      this.velZ = 0;
      this.activeVehicle = 'foot';
      this.playerRig.root.visible = true;
      this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
      this.latestReward = {
        id: ++this.rewardToastSeq,
        title: 'Respawned at My Home',
        bonusCoins: 0,
      };
      this.rewardToastTimer = 2.6;
    }
    this.pushHud(true);
  }

  public activateTurbo(): void {
    if (this.phase !== 'playing' || this.IsGamePaused) return;
    if (this.turboRemainingSec > 0 || this.turboCooldownSec > 0) return;
    this.turboRemainingSec = 10.0;
    this.cameraShake = Math.max(this.cameraShake, 0.35);
    this.audio.playJump();
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: 'TURBO BOOST! 10s MAX SPEED',
      bonusCoins: 0,
    };
    this.rewardToastTimer = 1.8;
    this.pushHud(true);
  }

  public toggleFlyingMode(): void {
    if (this.phase !== 'playing' || this.IsGamePaused) return;
    this.flyingMode = !this.flyingMode;
    if (this.flyingMode && this.playerY < 2.2) {
      this.playerY = 4.5;
      this.velY = 0;
    }
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: this.flyingMode ? 'Flying Mode ON (Space=UP, Shift=DOWN)' : 'Flying Mode OFF',
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  public reloadGun(): void {
    if (this.reloadTimer > 0 || this.ammo >= this.maxAmmo) return;
    this.reloadTimer = 1.1;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: 'Reloading...',
      bonusCoins: 0,
    };
    this.rewardToastTimer = 1.1;
    this.pushHud(true);
  }

  public depositToBank(amount: number): boolean {
    const safe = Math.floor(Math.max(0, amount));
    if (safe <= 0 || this.rupees < safe) return false;
    this.rupees -= safe;
    this.bankBalance += safe;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Deposited ${formatINR(safe)} to Reserve Bank`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.0;
    this.pushHud(true);
    return true;
  }

  public withdrawFromBank(amount: number): boolean {
    const safe = Math.floor(Math.max(0, amount));
    if (safe <= 0 || this.bankBalance < safe) return false;
    this.bankBalance -= safe;
    this.rupees += safe;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Withdrew ${formatINR(safe)} cash`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.0;
    this.pushHud(true);
    return true;
  }

  public healFullAtHospital(): void {
    this.hp = MAX_HP;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: 'Hospital Care: 100 HP Restored!',
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.2;
    this.pushHud(true);
  }

  public sellPurchasedItem(itemId: string, originalPrice: number): boolean {
    const idx = this.purchasedItemIds.indexOf(itemId);
    if (idx === -1) return false;
    this.purchasedItemIds.splice(idx, 1);
    const refund = Math.round(originalPrice * 0.75);
    this.rupees += refund;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: `Sold for ${formatINR(refund)} (75% value)`,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.4;
    this.pushHud(true);
    return true;
  }

  public grantElectionReward(amount: number, label: string): void {
    this.rupees += amount;
    this.latestReward = {
      id: ++this.rewardToastSeq,
      title: label,
      bonusCoins: 0,
    };
    this.rewardToastTimer = 2.4;
    this.pushHud(true);
  }

  public spendRupeesAndHeal(cost: number, healAmount: number, purchaseId?: string): boolean {
    const safeCost = Math.max(0, Math.floor(cost));
    if (this.rupees < safeCost) return false;
    this.rupees -= safeCost;
    if (healAmount > 0) {
      this.hp = Math.min(MAX_HP, this.hp + healAmount);
    }
    if (purchaseId && !this.purchasedItemIds.includes(purchaseId)) {
      this.purchasedItemIds.push(purchaseId);
    }
    this.pushHud(true);
    return true;
  }

  // Configuration setters called by ControlDock
  public setWalkSpeed(val: number): void {
    this.WalkSpeed = THREE.MathUtils.clamp(Math.round(val), 250, 1200);
    if (this.SprintSpeed < this.WalkSpeed + 100) {
      this.SprintSpeed = Math.min(1800, this.WalkSpeed + 150);
    }
    this.pushHud(true);
  }

  public setSprintSpeed(val: number): void {
    this.SprintSpeed = THREE.MathUtils.clamp(Math.round(val), this.WalkSpeed + 50, 1800);
    this.pushHud(true);
  }

  public setMode(mode: GameMode): void {
    this.mode = mode;
    if (this.phase === 'finished') {
      this.RestartGame();
      return;
    }
    if (mode === 'rush' && this.phase === 'playing' && this.timeRemaining <= 0) {
      this.timeRemaining = RUSH_DURATION_SEC;
    }
    this.pushHud(true);
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.cameraPreset = preset;
    this.pushHud(true);
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
    this.pushHud(true);
  }

  public setPortraitBlocked(blocked: boolean): void {
    this.portraitBlocked = blocked;
    if (blocked) {
      this.audio.updateVehicleLoops(false, 'foot', 0);
    }
  }

  public setVirtualInput(partial: Partial<VirtualInputState>): void {
    Object.assign(this.virtualInput, partial);
    if (partial.jumpQueued) {
      this.jumpQueued = true;
      this.virtualInput.jumpQueued = false;
    }
  }

  // ==========================================================
  // Event Binding
  // ==========================================================

  private handleResize = (): void => {
    if (this.disposed || !this.renderer) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) &&
      document.activeElement?.tagName !== 'INPUT'
    ) {
      e.preventDefault();
    }

    if (document.activeElement?.tagName === 'INPUT') return;

    this.keys.add(code);

    if (code === 'Space' && this.phase === 'playing' && !this.IsGamePaused) {
      if (this.activeVehicle === 'foot') this.jumpQueued = true;
    } else if (code === 'KeyG' && this.phase === 'playing' && !this.IsGamePaused) {
      this.fireBlaster();
    } else if (code === 'KeyV' && this.phase === 'playing' && !this.IsGamePaused) {
      this.toggleScope();
    } else if (code === 'KeyB' && this.phase === 'playing' && !this.IsGamePaused) {
      this.toggleDance();
    } else if (code === 'KeyI' && this.phase === 'playing' && !this.IsGamePaused) {
      this.toggleFirstPerson();
    } else if (code === 'KeyF' && this.phase === 'playing' && !this.IsGamePaused) {
      this.enterOrExitNearbyVehicle();
    } else if (code === 'KeyT' && this.phase === 'playing' && !this.IsGamePaused) {
      this.activateTurbo();
    } else if (code === 'KeyH' && this.phase === 'playing' && !this.IsGamePaused) {
      this.toggleFlyingMode();
    } else if ((code === 'KeyP' || code === 'Escape') && (this.phase === 'playing' || this.phase === 'paused')) {
      this.PauseGame();
    } else if (code === 'KeyR' && this.phase === 'playing' && !this.IsGamePaused) {
      this.reloadGun();
    } else if (code === 'Enter' && this.phase === 'title') {
      this.StartGame();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.audio.unlock();
    this.isDraggingCamera = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isDraggingCamera) return;
    const dx = e.clientX - this.lastPointerX;
    const dy = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.camYaw -= dx * 0.006;
    this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0055, -0.88, 1.22);
  };

  private handlePointerUp = (): void => {
    this.isDraggingCamera = false;
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private handleContextRestored = (): void => {
    this.lastTimestamp = performance.now();
    this.scheduleNextFrame();
  };

  private handleOrientationChange = (): void => {
    window.setTimeout(this.handleResize, 120);
    window.setTimeout(this.handleResize, 320);
  };

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleOrientationChange);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
  }

  // ==========================================================
  // Simulation Loop (with Software-WebGL afterDraw pacing)
  // ==========================================================

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync?.(sync);
        return;
      }
      const state = sync && gl.getSyncParameter?.(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync?.(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDtMs = now - this.lastTimestamp;
    const rawDt = rawDtMs / 1000;
    this.lastTimestamp = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    // Crisp A1 adaptive pixel-ratio guard — never drops below 1.0 so screen stays razor-sharp!
    if (!this.isSoftwareGl && rawDtMs > 2 && rawDtMs < 250) {
      this.emaFrameMs = this.emaFrameMs * 0.9 + rawDtMs * 0.1;
      if (now - this.lastPrAdjustTime > 900) {
        const cap =
          this.graphicsQuality === 'low'
            ? 1
            : this.graphicsQuality === 'medium'
              ? Math.min(window.devicePixelRatio || 1, 1.5)
              : Math.min(window.devicePixelRatio || 1, 2.0);
        let nextPr = this.dynamicPr;
        if (this.emaFrameMs > 25 && this.dynamicPr > 1.0) {
          nextPr = Math.max(1.0, +(this.dynamicPr - 0.12).toFixed(2));
        } else if (this.emaFrameMs < 15.5 && this.dynamicPr < cap) {
          nextPr = Math.min(cap, +(this.dynamicPr + 0.1).toFixed(2));
        }
        if (nextPr !== this.dynamicPr) {
          this.dynamicPr = nextPr;
          this.renderer.setPixelRatio(nextPr);
          this.lastPrAdjustTime = now;
        }
      }
    }

    this.update(dt);
    this.renderer.render(this.scene, this.camera);

    // Throttled HUD sync reduces React reconciliation overhead while keeping controls instant
    const hudInterval = this.currentSpeedMeters > 0.5 ? 180 : 260;
    if (now - this.lastHudPush > hudInterval) {
      this.pushHud(false);
    }

    this.scheduleNextFrame();
  };

  private update(dt: number): void {
    if (this.portraitBlocked) {
      this.audio.updateVehicleLoops(false, 'foot', 0);
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.cameraShake = Math.max(0, this.cameraShake - dt * 2.2);
      this.updateCamera(dt);
      return;
    }

    if (!this.IsGamePaused) {
      this.elapsed += dt;
      this.updateAmbientWorld(dt);
      this.updateTraffic(dt);
    }

    this.updateCoins(dt);
    this.updateParticles(dt);

    if (this.phase === 'title') {
      // Gentle scenic orbit showcasing ACityPlayer, Sports Car, Plaza & Ambient Plane
      this.camYaw = Math.PI + 0.35 + Math.sin(this.elapsed * 0.2) * 0.45;
      this.playerRig.updateAnimation(
        dt,
        this.elapsed,
        0,
        this.WalkSpeed / 100,
        this.SprintSpeed / 100,
        true,
        0,
        0,
        0
      );
      this.planeRig.propellerHub.rotation.z += dt * 8;
      this.updateCamera(dt);
      return;
    }

    if (this.IsGamePaused || this.phase === 'finished') {
      this.audio.updateVehicleLoops(false, 'foot', 0);
      this.updateCamera(dt);
      return;
    }

    this.runElapsed += dt;

    // 10-second Turbo Boost countdown & automatic 10-second cooldown
    if (this.turboRemainingSec > 0) {
      this.turboRemainingSec = Math.max(0, this.turboRemainingSec - dt);
      if (this.turboRemainingSec === 0) {
        this.turboCooldownSec = 10.0;
      }
    } else if (this.turboCooldownSec > 0) {
      this.turboCooldownSec = Math.max(0, this.turboCooldownSec - dt);
    }

    // Gun Reload Timer
    if (this.reloadTimer > 0) {
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      if (this.reloadTimer === 0) {
        this.ammo = this.maxAmmo;
        this.pushHud(true);
      }
    }

    // Smooth auto-healing inside Nikunj Multi-Speciality Hospital!
    const distHosp = Math.hypot(
      this.playerX - HOSPITAL_COMPLEX.centerX,
      this.playerZ - HOSPITAL_COMPLEX.centerZ
    );
    if (distHosp < HOSPITAL_COMPLEX.healRadius && this.hp < MAX_HP) {
      this.hp = Math.min(MAX_HP, this.hp + dt * 36);
    }

    // Update Floating 3D Health Bar above player character
    if (this.hpBarGroup) {
      const ratio = THREE.MathUtils.clamp(this.hp / MAX_HP, 0.02, 1);
      this.hpBarGroup.visible = this.hp < MAX_HP && this.activeVehicle === 'foot';
      if (this.hpBarGroup.visible) {
        this.hpBarGroup.lookAt(this.camera.position);
        this.hpBarFill.scale.x = ratio;
        this.hpBarFill.position.x = -(1 - ratio) * 0.53;
        this.hpBarFillMat.color.setHex(ratio > 0.55 ? 0x22c55e : ratio > 0.25 ? 0xfacc15 : 0xef4444);
      }
    }

    if (this.rewardToastTimer > 0) {
      this.rewardToastTimer = Math.max(0, this.rewardToastTimer - dt);
      if (this.rewardToastTimer === 0 && this.latestReward) {
        this.latestReward = null;
        this.pushHud(true);
      }
    }

    if (this.comboTimer > 0) {
      this.comboTimer = Math.max(0, this.comboTimer - dt);
      if (this.comboTimer === 0) this.combo = 0;
    }
    this.hitFlash = Math.max(0, this.hitFlash - dt * 3.2);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt * 2.4);
    this.hurtCooldown = Math.max(0, this.hurtCooldown - dt);
    this.cameraShake = Math.max(0, this.cameraShake - dt * 2.8);
    this.bumpCooldown = Math.max(0, this.bumpCooldown - dt);
    this.trailCooldown = Math.max(0, this.trailCooldown - dt);
    this.playerRig.setHitFlash(Math.max(this.hitFlash, this.hurtFlash));

    if (this.activeVehicle === 'foot') {
      this.updatePlayerOnFoot(dt);
      this.planeRig.propellerHub.rotation.z += dt * 6;
      this.audio.updateVehicleLoops(true, 'foot', 0);
    } else if (this.activeVehicle === 'car') {
      this.updateSportsCar(dt);
      this.planeRig.propellerHub.rotation.z += dt * 6;
      this.audio.updateVehicleLoops(true, 'car', Math.abs(this.carSpeed) / 22);
    } else if (this.activeVehicle === 'bicycle') {
      this.updateSportsCar(dt);
      this.bicycleRig.root.visible = true;
      this.bicycleRig.riderGroup.visible = true;
      this.bicycleRig.root.position.set(this.carX, this.carY, this.carZ);
      this.bicycleRig.root.rotation.y = this.carYaw;
      this.bicycleRig.frontFork.rotation.y = this.carSteerAngle * 0.85;
      this.bicycleRig.crankPivot.rotation.x += this.carSpeed * dt * 2.4;
      for (const w of this.bicycleRig.wheelSpinners) w.rotation.x += (this.carSpeed * dt) / 0.36;
      this.carRig.root.visible = false;
      this.audio.updateVehicleLoops(true, 'foot', 0);
    } else if (this.activeVehicle === 'truck') {
      this.updateHeavyTruck(dt);
      this.planeRig.propellerHub.rotation.z += dt * 6;
      this.audio.updateVehicleLoops(true, 'car', Math.abs(this.activeTruck?.speed ?? 0) / 24);
    } else if (this.activeVehicle === 'train') {
      const ts = this.city.newCities.getTrainState();
      this.playerX = ts.x - ts.dir * 28;
      this.playerY = 2.0;
      this.playerZ = ts.z;
      this.currentSpeedMeters = 20;
      this.audio.updateVehicleLoops(true, 'car', 0.35);
    } else if (this.activeVehicle === 'airliner') {
      if (this.airlinerAutoFlight && this.activeAirliner) {
        this.playerX = this.activeAirliner.x;
        this.playerY = this.activeAirliner.y;
        this.playerZ = this.activeAirliner.z;
        this.currentSpeedMeters = this.activeAirliner.route.speed;
        this.audio.updateVehicleLoops(true, 'plane', 0.55);
      } else if (this.dockedAirlinerRef) {
        this.playerX = this.dockedAirlinerRef.x;
        this.playerY = this.dockedAirlinerRef.y;
        this.playerZ = this.dockedAirlinerRef.z;
        this.currentSpeedMeters = 0;
        this.audio.updateVehicleLoops(true, 'foot', 0);
      }
    } else {
      this.updateAirplane(dt);
      this.audio.updateVehicleLoops(true, 'plane', this.planeThrottle);
    }

    // Detect if player walked inside any enterable house, OR any of the 240+ new-city buildings / showrooms / stadiums!
    let currentHouse: EnterableHouse | null = null;
    let buildingLabel: string | null = null;
    if (this.activeVehicle === 'foot') {
      for (const h of this.city.houses.houses) {
        const b = h.insideBounds;
        if (
          this.playerX >= b.minX &&
          this.playerX <= b.maxX &&
          this.playerZ >= b.minZ &&
          this.playerZ <= b.maxZ
        ) {
          currentHouse = h;
          buildingLabel = h.name;
          break;
        }
      }
      if (!buildingLabel) {
        const insideMega = findBuildingPlayerIsInside(this.playerX, this.playerZ, this.city.newCities.layout);
        if (insideMega) buildingLabel = insideMega.name;
      }
    }
    this.insideHouse = currentHouse;
    this.insideBuildingLabel = buildingLabel;
    for (const h of this.city.houses.houses) {
      h.roofGroup.visible = h !== currentHouse;
    }
    if (currentHouse?.isPlayerHome && this.hp < MAX_HP) {
      this.hp = Math.min(MAX_HP, this.hp + dt * 24);
    }

    // Broadcast local state to multiplayer room (~16 Hz)
    this.netSyncTimer -= dt;
    if (this.netSyncTimer <= 0) {
      this.netSyncTimer = 0.06;
      const yaw =
        this.activeVehicle === 'car'
          ? this.carYaw
          : this.activeVehicle === 'plane'
          ? this.planeYaw
          : this.playerYaw;
      this.multiplayer?.sendUpdate({
        x: this.playerX,
        y: this.playerY,
        z: this.playerZ,
        yaw,
        vehicle: this.activeVehicle,
        speed: this.currentSpeedMeters,
        airborne: this.activeVehicle === 'plane' && this.planeAirborne,
        hp: Math.round(this.hp),
        coins: this.Coins,
      });
    }

    this.updateCamera(dt);
  }

  private updateAmbientWorld(dt: number): void {
    // Fountain ripple
    const pulse = 0.85 + Math.sin(this.elapsed * 3.2) * 0.25;
    this.city.fountainWaterRing.scale.setScalar(pulse);

    // Windsock gentle breeze wave
    this.city.windsockCone.rotation.y = Math.sin(this.elapsed * 2.1) * 0.16;

    // Drifting clouds overhead
    for (const c of this.city.clouds) {
      const spd = (c.userData.driftSpeed as number) || 1;
      c.position.x += spd * dt;
      if (c.position.x > 130) c.position.x = -130;
    }

    // Ambient high-altitude airplane circling gracefully above the skyline
    const ang = this.elapsed * 0.22;
    const rx = 68;
    const rz = 56;
    const ax = Math.cos(ang) * rx;
    const az = Math.sin(ang) * rz;
    const ay = 33 + Math.sin(ang * 2) * 2.2;
    const dx = -Math.sin(ang) * rx;
    const dz = Math.cos(ang) * rz;
    this.ambientPlane.root.position.set(ax, ay, az);
    this.ambientPlane.root.rotation.y = Math.atan2(dx, dz);
    this.ambientPlane.airframe.rotation.z = 0.28;
    this.ambientPlane.propellerHub.rotation.z += dt * 36;

    // Walking city pedestrians + hostile homeowner NPCs
    _vecA.set(this.playerX, this.playerY, this.playerZ);
    updatePedestrians(
      this.pedestrians,
      dt,
      this.elapsed,
      _vecA,
      this.phase === 'playing' && !this.IsGamePaused && this.activeVehicle === 'foot',
      this.insideHouse?.id ?? null,
      (damage, fromX, fromZ) => this.applyPlayerDamage(damage, fromX, fromZ)
    );

    // Smoothly interpolate live multiplayer players
    updateRemoteAvatars(this.remoteAvatars, dt, this.elapsed);

    // Automatic hinged double doors on all 6 houses + Police Station + City Shop
    for (const h of this.city.houses.houses) {
      const d = h.door;
      const dx = this.playerX - d.doorWorldPos.x;
      const dz = this.playerZ - d.doorWorldPos.z;
      let someoneNear = this.activeVehicle === 'foot' && dx * dx + dz * dz < 25.0;
      if (!someoneNear) {
        for (const r of this.remoteAvatars.values()) {
          if (r.vehicle === 'foot') {
            const rdx = r.root.position.x - d.doorWorldPos.x;
            const rdz = r.root.position.z - d.doorWorldPos.z;
            if (rdx * rdx + rdz * rdz < 25.0) {
              someoneNear = true;
              break;
            }
          }
        }
      }
      const target = someoneNear ? 1 : 0;
      d.openAmount = THREE.MathUtils.damp(d.openAmount, target, 7.5, dt);
      const swing = d.openAmount * d.openAngle * (d.invertSwing ? -1 : 1);
      d.leftPivot.rotation.y = swing;
      d.rightPivot.rotation.y = -swing;
    }

    // Police Station alternating red/blue siren lightbar
    const sirenRedOn = Math.sin(this.elapsed * 9) > 0;
    this.city.landmarks.policeRedLight.emissiveIntensity = sirenRedOn ? 2.4 : 0.25;
    this.city.landmarks.policeBlueLight.emissiveIntensity = sirenRedOn ? 0.25 : 2.4;

    // Businessman friendly wave outside City Shop
    this.city.landmarks.businessmanArm.rotation.z = 2.4 + Math.sin(this.elapsed * 4.2) * 0.28;

    // Respawn knocked-down Army Camp targets after 4 seconds
    for (const t of this.city.landmarks.targets) {
      if (t.downTimer > 0) {
        t.downTimer = Math.max(0, t.downTimer - dt);
        t.pivot.rotation.x = THREE.MathUtils.damp(t.pivot.rotation.x, -Math.PI / 2, 10, dt);
      } else {
        t.pivot.rotation.x = THREE.MathUtils.damp(t.pivot.rotation.x, 0, 8, dt);
      }
    }

    // Animate Express Train, Shuttle Bus, ATC Radar, Dubai Trucks/JCBs, Indian Biomes, 10 New Cities, 4 Stadiums, 1000km Highway, 3 Airliners & 20 Cities!
    this.city.transit.update(dt, this.elapsed);
    this.city.dubai.update(dt, this.elapsed);
    this.city.biomes.update(dt, this.elapsed);
    this.city.newCities.update(dt, this.elapsed, this.playerX, this.playerZ);
    this.city.megaWorld.update(dt, this.elapsed);
    this.city.empireWorld.update(dt, this.elapsed);
    this.city.infiniteWorld.update(dt, this.elapsed);
    this.city.gtaWorld.update(dt, this.elapsed);

    // Detect nearby Open Shop / Mall / Hotel / Restaurant / Dhaba for entering & shopping
    let nearShopId: string | null = null;
    let nearShopName: string | null = null;
    let bestShopDist = 11.5;
    for (const s of OPEN_SHOPS_CATALOG) {
      const sd = Math.hypot(this.playerX - s.x, this.playerZ - s.z);
      if (sd < bestShopDist) {
        bestShopDist = sd;
        nearShopId = s.id;
        nearShopName = s.name;
      }
    }
    this.nearbyOpenShopId = nearShopId;
    this.nearbyOpenShopName = nearShopName;

    // Auto-complete active GTA Story Mode checkpoint on arrival (28m radius)
    if (this.phase === 'playing' && !this.IsGamePaused && this.storyActive) {
      const activeStory = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
      if (activeStory) {
        const sd = Math.hypot(
          this.playerX - activeStory.checkpoint.targetX,
          this.playerZ - activeStory.checkpoint.targetZ
        );
        if (sd < 28) {
          this.completedStoryCheckpointIds.push(activeStory.checkpoint.id);
          this.rupees += activeStory.checkpoint.rewardInr;
          this.pendingMissionReward = {
            id: `${activeStory.checkpoint.id}_${Date.now()}`,
            title: `Ch ${activeStory.chapter.number}: ${activeStory.checkpoint.title}`,
            difficulty: 'special',
            rewardInr: activeStory.checkpoint.rewardInr,
          };
          const nextStory = getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds);
          if (nextStory) {
            this.storyChapterIndex = nextStory.chapter.number - 1;
            this.city.infiniteWorld.setMissionBeacon(true, nextStory.checkpoint.targetX, nextStory.checkpoint.targetZ, 0xf0b43c);
          } else {
            this.storyActive = false;
            this.city.infiniteWorld.setMissionBeacon(false);
          }
          this.audio.playWaveClear();
          this.saveFullGame();
          this.pushHud(true);
        }
      }
    }

    // Central Prison timer & Escape checkpoint check
    if (this.phase === 'playing' && !this.IsGamePaused && this.inPrison) {
      this.prisonRemainingSec = Math.max(0, this.prisonRemainingSec - dt);
      if (this.prisonRemainingSec <= 0) {
        this.releaseFromPrison('Sentence Complete — Released from Prison!');
      } else if (this.prisonEscapeActive) {
        const ed = Math.hypot(
          this.playerX - PRISON_COMPLEX.escapeTarget.x,
          this.playerZ - PRISON_COMPLEX.escapeTarget.z
        );
        if (ed < 11) {
          this.releaseFromPrison('Escaped Central Prison! (+Freedom Bonus)');
        }
      }
    }

    // Track live 1000 KM Highway odometer
    this.highwayKm = computeHighwayKmMarker(this.playerX, this.playerZ, 26);

    // Detect nearest interactive Shopkeeper NPC across shops, hotels, showrooms, malls & garages
    let nearestSk: ShopkeeperDef | null = null;
    let bestSkDist = 11.5;
    for (const sk of SHOPKEEPER_NPCS) {
      const d = Math.hypot(this.playerX - sk.x, this.playerZ - sk.z);
      if (d < bestSkDist) {
        bestSkDist = d;
        nearestSk = sk;
      }
    }
    this.nearbyShopkeeper = nearestSk;

    // Auto-complete active Shopkeeper Mission on reaching target marker (26m radius)
    if (this.phase === 'playing' && !this.IsGamePaused && this.activeShopMission) {
      const dist = Math.hypot(
        this.playerX - this.activeShopMission.targetX,
        this.playerZ - this.activeShopMission.targetZ
      );
      if (dist < 26) {
        this.completeShopMissionWithReward(this.activeShopMission);
        this.saveFullGame();
      }
    }

    // Passive ₹ Rupee Business Empire income every 15 seconds
    if (this.phase === 'playing' && !this.IsGamePaused && this.ownedRupeeBusinessIds.length > 0) {
      this.rupeeIncomeTimer -= dt;
      if (this.rupeeIncomeTimer <= 0) {
        this.rupeeIncomeTimer = 15.0;
        let earned = 0;
        for (const id of this.ownedRupeeBusinessIds) {
          const b = RUPEE_BUSINESSES.find((rb) => rb.id === id);
          if (b) {
            const staff = this.hiredEmployees[id] ?? 0;
            earned += Math.round(b.incomePerTickInr * (1 + staff * 0.2));
          }
        }
        if (earned > 0) {
          this.rupees += earned;
          this.latestReward = {
            id: ++this.rewardToastSeq,
            title: `Business Income: +${formatINR(earned)}`,
            bonusCoins: 0,
          };
          this.rewardToastTimer = 2.6;
          this.pushHud(true);
        }
      }
    }

    // Auto-complete active 105-mission catalog quest on reaching target marker
    if (this.phase === 'playing' && !this.IsGamePaused && this.activeCatalogMission) {
      const dist = Math.hypot(
        this.playerX - this.activeCatalogMission.targetX,
        this.playerZ - this.activeCatalogMission.targetZ
      );
      if (dist < 30) {
        const cm = this.activeCatalogMission;
        this.activeCatalogMission = null;
        if (!this.completedCatalogMissionIds.includes(cm.id)) {
          this.completedCatalogMissionIds.push(cm.id);
        }
        this.rupees += cm.rewardInr;
        this.pendingMissionReward = {
          id: `${cm.id}_${Date.now()}`,
          title: `Mission #${cm.number}: ${cm.title}`,
          difficulty: cm.difficulty.toLowerCase(),
          rewardInr: cm.rewardInr,
        };
        this.city.infiniteWorld.setMissionBeacon(false);
        this.audio.playWaveClear();
        this.saveFullGame();
        this.pushHud(true);
      }
    }

    // Timed popup ads disabled per user request for a clean, uninterrupted experience!

    // Update 3D Overhead Mission Guidance Arrow pointing straight to active mission destination
    const arrowTarget = this.getCurrentArrowTarget();
    if (this.missionArrowGroup) {
      if (arrowTarget && this.phase === 'playing') {
        this.missionArrowGroup.visible = true;
        const bob = Math.sin(this.elapsed * 4.2) * 0.25;
        const baseY = this.activeVehicle === 'truck' ? 5.6 : this.activeVehicle === 'car' ? 3.5 : 3.4;
        const ax = this.activeVehicle === 'car' || this.activeVehicle === 'bicycle' ? this.carX : this.playerX;
        const az = this.activeVehicle === 'car' || this.activeVehicle === 'bicycle' ? this.carZ : this.playerZ;
        this.missionArrowGroup.position.set(ax, this.playerY + baseY + bob, az);
        this.missionArrowGroup.rotation.y = Math.atan2(arrowTarget.x - ax, arrowTarget.z - az);
      } else {
        this.missionArrowGroup.visible = false;
      }
    }

    // 3D Phone Friend Companion: follows smoothly behind on foot & rides right inside your car/truck!
    if (this.companionGroup && this.activeCompanionId) {
      this.companionGroup.visible = true;
      if (this.activeVehicle === 'car' || this.activeVehicle === 'bicycle') {
        // Passenger seat right next to player inside car!
        const seatX = this.carX + Math.cos(this.carYaw) * 0.62;
        const seatZ = this.carZ - Math.sin(this.carYaw) * 0.62;
        this.companionGroup.position.set(seatX, this.carY + 0.15, seatZ);
        this.companionGroup.rotation.y = this.carYaw;
      } else if (this.activeVehicle === 'truck' && this.activeTruck) {
        const seatX = this.activeTruck.x + Math.cos(this.activeTruck.yaw) * 0.9;
        const seatZ = this.activeTruck.z - Math.sin(this.activeTruck.yaw) * 0.9;
        this.companionGroup.position.set(seatX, this.activeTruck.y + 1.15, seatZ);
        this.companionGroup.rotation.y = this.activeTruck.yaw;
      } else {
        const targetX = this.playerX - Math.sin(this.playerYaw) * 2.1;
        const targetZ = this.playerZ - Math.cos(this.playerYaw) * 2.1;
        const cdx = targetX - this.companionGroup.position.x;
        const cdz = targetZ - this.companionGroup.position.z;
        const cdist = Math.hypot(cdx, cdz);
        if (cdist > 18) {
          this.companionGroup.position.set(targetX, this.playerY, targetZ);
        } else if (cdist > 0.35) {
          const step = Math.min(cdist, 7.2 * dt);
          this.companionGroup.position.x += (cdx / cdist) * step;
          this.companionGroup.position.z += (cdz / cdist) * step;
          this.companionGroup.position.y = this.getGroundHeight(this.companionGroup.position.x, this.companionGroup.position.z);
          this.companionGroup.rotation.y = Math.atan2(cdx, cdz);
        }
      }
    }

    // Walk-Up Standing Mission Contacts (YOU walk to THEM — NO spam popups!)
    if (this.phase === 'playing' && !this.IsGamePaused && !this.activeChallenge) {
      let hitContact = null;
      for (const mc of MISSION_CONTACTS) {
        const cd = Math.hypot(this.playerX - mc.x, this.playerZ - mc.z);
        if (cd < 5.2) {
          hitContact = mc;
          break;
        }
      }
      if (hitContact) {
        const cdUntil = this.declinedContactCooldown.get(hitContact.id) ?? 0;
        if (this.elapsed >= cdUntil && this.nearContactId !== hitContact.id && !this.incomingMissionOffer) {
          this.nearContactId = hitContact.id;
          this.incomingMissionOffer = {
            id: hitContact.id,
            giverName: hitContact.name,
            giverRole: hitContact.role,
            title: hitContact.title,
            briefing: hitContact.briefing,
            targetName: hitContact.targetName,
            targetX: hitContact.targetX,
            targetZ: hitContact.targetZ,
            rewardInr: hitContact.rewardInr,
            difficulty: 'challenge',
            contactId: hitContact.id,
          };
          this.audio.playUiTick(620);
          this.pushHud(true);
        }
      } else if (this.nearContactId) {
        const prev = MISSION_CONTACTS.find((m) => m.id === this.nearContactId);
        if (!prev || Math.hypot(this.playerX - prev.x, this.playerZ - prev.z) > 8.5) {
          this.nearContactId = null;
          if (this.incomingMissionOffer?.contactId) {
            this.incomingMissionOffer = null;
            this.pushHud(true);
          }
        }
      }
    }

    // Active Real Gameplay Challenges (Earn ₹ ONLY by completing the real 3D task!)
    if (this.phase === 'playing' && !this.IsGamePaused) {
      if (this.activeChallenge === 'bank_heist') {
        if (this.bankHeistStage === 'vault') {
          const vd = Math.hypot(this.playerX - RESERVE_BANK.vaultX, this.playerZ - RESERVE_BANK.vaultZ);
          if (vd < 5.8) {
            this.bankVaultDrillSec += dt;
            const frac = Math.min(1, this.bankVaultDrillSec / RESERVE_BANK.drillDurationSec);
            this.city.gtaWorld.setVaultOpen(frac);
            if (this.bankVaultDrillSec >= RESERVE_BANK.drillDurationSec) {
              this.bankHeistStage = 'escape';
              this.raiseWantedLevel(3);
              this.city.gtaWorld.setHideoutVisible(true);
              this.city.infiniteWorld.setMissionBeacon(true, BANK_HEIST_HIDEOUT.x, BANK_HEIST_HIDEOUT.z, 0x4ade80);
              this.audio.playWaveClear();
              this.latestReward = {
                id: ++this.rewardToastSeq,
                title: 'Vault Open! Police aa rahi hai — Hideout bhaago!',
                bonusCoins: 0,
              };
              this.rewardToastTimer = 3.6;
              this.pushHud(true);
            }
          }
        } else if (this.bankHeistStage === 'escape') {
          if (this.inPrison) {
            this.activeChallenge = null;
            this.city.gtaWorld.setHideoutVisible(false);
            this.city.gtaWorld.setVaultOpen(0);
            this.city.infiniteWorld.setMissionBeacon(false);
          } else if (Math.hypot(this.playerX - BANK_HEIST_HIDEOUT.x, this.playerZ - BANK_HEIST_HIDEOUT.z) < 16) {
            this.activeChallenge = null;
            this.bankVaultDrillSec = 0;
            this.city.gtaWorld.setHideoutVisible(false);
            this.city.gtaWorld.setVaultOpen(0);
            this.city.infiniteWorld.setMissionBeacon(false);
            this.rupees += RESERVE_BANK.rewardInr;
            this.pendingMissionReward = {
              id: `bank_heist_${Date.now()}`,
              title: 'Bank Heist Escape Complete!',
              difficulty: 'special',
              rewardInr: RESERVE_BANK.rewardInr,
            };
            this.audio.playWaveClear();
            this.saveFullGame();
            this.pushHud(true);
          }
        }
      } else if (this.activeChallenge === 'rivals') {
        // Allow vehicle bump takedowns against the 3 Rival Syndicate Enforcers too!
        if (this.activeVehicle === 'car' || this.activeVehicle === 'truck') {
          const vx = this.activeVehicle === 'car' ? this.carX : this.activeTruck?.x ?? this.playerX;
          const vz = this.activeVehicle === 'car' ? this.carZ : this.activeTruck?.z ?? this.playerZ;
          for (const rv of RIVAL_TARGETS_SPAWNS) {
            if (this.rivalsDefeatedIds.includes(rv.id)) continue;
            const pos = this.city.gtaWorld.getRivalWorldPos(rv.id);
            if (pos && Math.hypot(vx - pos.x, vz - pos.z) < 3.4) {
              this.markRivalDefeated(rv.id, pos.x, pos.z);
            }
          }
        }
      } else if (this.activeChallenge === 'truck_run') {
        if (Math.hypot(this.playerX - 130, this.playerZ - -242) < 22) {
          this.activeChallenge = null;
          this.city.infiniteWorld.setMissionBeacon(false);
          this.rupees += 300_000;
          this.pendingMissionReward = {
            id: `truck_run_${Date.now()}`,
            title: 'Mega Airport Cargo Delivery!',
            difficulty: 'hard',
            rewardInr: 300_000,
          };
          this.audio.playWaveClear();
          this.saveFullGame();
          this.pushHud(true);
        }
      }
    }

    // Auto-dismiss mission offer immediately if the player walks away from a called Mission Giver
    if (this.incomingMissionOffer && this.missionGiverActive) {
      const distAway = Math.hypot(this.playerX - this.missionGiverX, this.playerZ - this.missionGiverZ);
      if (distAway > 12.0) {
        this.incomingMissionOffer = null;
        this.missionGiverActive = false;
        if (this.missionGiverGroup) this.missionGiverGroup.visible = false;
      }
    }
    // Note: Mission Giver no longer auto-spawns repeatedly on a timer while exploring!
    if (this.missionGiverActive && !arrowTarget && !this.incomingMissionOffer) {
      const dx = this.playerX - this.missionGiverX;
      const dz = this.playerZ - this.missionGiverZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 3.6 && dist < 32) {
        const runSpeed = 6.2;
        this.missionGiverX += (dx / dist) * runSpeed * dt;
        this.missionGiverZ += (dz / dist) * runSpeed * dt;
        if (this.missionGiverGroup) {
          this.missionGiverGroup.visible = true;
          this.missionGiverGroup.position.set(
            this.missionGiverX,
            this.getGroundHeight(this.missionGiverX, this.missionGiverZ),
            this.missionGiverZ
          );
          this.missionGiverGroup.rotation.y = Math.atan2(dx, dz);
        }
      } else if (dist <= 3.6) {
        this.deliverIncomingMissionOffer();
      } else {
        this.missionGiverActive = false;
        if (this.missionGiverGroup) this.missionGiverGroup.visible = false;
      }
    }

    // Auto-save empire progress every 5 seconds
    this.saveTimer -= dt;
    if (this.saveTimer <= 0 && this.phase === 'playing') {
      this.saveTimer = 5.0;
      this.saveFullGame();
    }

    // Solid Truck-to-Human physical collision & fatality checks (zero clipping / teleporting!)
    this.checkTruckHumanCollisions();

    // Update active Transport Business cargo delivery job
    if (this.phase === 'playing' && !this.IsGamePaused && this.transportState.activeJobId) {
      const job = CARGO_CONTRACTS.find((c) => c.id === this.transportState.activeJobId);
      if (job) {
        this.transportState.jobTimeLeft = Math.max(0, this.transportState.jobTimeLeft - dt);
        const dropoff = TRANSPORT_DOCKS.find((d) => d.id === job.dropoffId);
        if (dropoff) {
          const dist = Math.hypot(this.playerX - dropoff.x, this.playerZ - dropoff.z);
          if (dist < 14.5) {
            const payout = computeDeliveryPayout(job, this.transportState, this.transportState.jobTimeLeft);
            this.Coins += payout;
            this.transportState.deliveriesCompleted += 1;
            this.transportState.totalEarned += payout;
            this.bestCoins = Math.max(this.bestCoins, this.Coins);
            this.transportState.activeJobId = null;
            this.transportState.jobStage = 'idle';
            this.transportState.jobTimeLeft = 0;
            this.city.newCities.setWaypointBeacon(0, 0, 0xfacc15, false);
            this.unlockReward('first_delivery');
            this.completeMission('m_buy_biz');
            this.audio.playWaveClear();
            this.latestReward = {
              id: ++this.rewardToastSeq,
              title: `Delivered: ${job.title}!`,
              bonusCoins: payout,
            };
            this.rewardToastTimer = 3.6;
            this.pushHud(true);
          }
        }
      }
    }

    // Passive Fleet Trucks income every 12 seconds
    if (this.phase === 'playing' && !this.IsGamePaused && this.transportState.ownedFleetIds.length > 0) {
      this.fleetIncomeTimer -= dt;
      if (this.fleetIncomeTimer <= 0) {
        this.fleetIncomeTimer = 12.0;
        const fleetPay = computeFleetIncomePerTick(this.transportState.ownedFleetIds);
        if (fleetPay > 0) {
          this.Coins += fleetPay;
          this.transportState.totalEarned += fleetPay;
          this.bestCoins = Math.max(this.bestCoins, this.Coins);
          this.latestReward = {
            id: ++this.rewardToastSeq,
            title: 'Transport Fleet Income',
            bonusCoins: fleetPay,
          };
          this.rewardToastTimer = 2.4;
          this.pushHud(true);
        }
      }
    }

    // Detect region discovery across ALL 52 Huge Cities, Nikunj Tower, Police HQ, Military Base, 4 Borders, 4 Stadiums, 1000km Highway & Showrooms!
    const newRegion =
      detectMegaCityRegion(this.playerX, this.playerZ) ??
      detectEmpireRegion(this.playerX, this.playerZ) ??
      detectMegaLandmarkRegion(this.playerX, this.playerZ) ??
      detectNewCityRegion(this.playerX, this.playerZ) ??
      detectIndianWorldRegion(this.playerX, this.playerZ);
    if (newRegion !== this.currentRegion) {
      this.currentRegion = newRegion;
      if (newRegion.includes('Railway')) this.completeMission('m_visit_station');
      if (
        newRegion.includes('Desert') ||
        newRegion.includes('Beach') ||
        newRegion.includes('Village')
      ) {
        this.completeMission('m_explore_biome');
      }
      if (this.phase === 'playing') {
        this.latestReward = { id: ++this.rewardToastSeq, title: newRegion, bonusCoins: 0 };
        this.rewardToastTimer = 2.4;
      }
      this.pushHud(true);
    }

    // Bank savings interest (5% every 30 seconds!)
    if (this.phase === 'playing' && !this.IsGamePaused && this.bankBalance > 0) {
      this.bankInterestTimer -= dt;
      if (this.bankInterestTimer <= 0) {
        this.bankInterestTimer = 30.0;
        const interest = Math.max(1, Math.floor(this.bankBalance * 0.05));
        this.bankBalance += interest;
        this.latestReward = {
          id: ++this.rewardToastSeq,
          title: `Bank Interest (+${interest}c)`,
          bonusCoins: 0,
        };
        this.rewardToastTimer = 2.0;
        this.pushHud(true);
      }
    }

    // Passive business income every 10 seconds!
    if (this.phase === 'playing' && !this.IsGamePaused && this.ownedBusinesses.length > 0) {
      this.businessIncomeTimer -= dt;
      if (this.businessIncomeTimer <= 0) {
        this.businessIncomeTimer = 10.0;
        let earn = 0;
        for (const id of this.ownedBusinesses) {
          const prop = BUSINESS_PROPERTIES.find((b) => b.id === id);
          if (prop) earn += prop.incomePerTick;
        }
        if (earn > 0) {
          this.Coins += earn;
          this.bestCoins = Math.max(this.bestCoins, this.Coins);
          this.latestReward = { id: ++this.rewardToastSeq, title: 'Business Income', bonusCoins: earn };
          this.rewardToastTimer = 2.2;
          this.pushHud(true);
        }
      }
    }

    // Dynamic Day & Night Cycle Lighting
    let sunFrac = 0.25; // bright midday default
    if (this.timeMode === 'auto') {
      sunFrac = (this.elapsed * 0.012) % 1;
    } else if (this.timeMode === 'day') {
      sunFrac = 0.25;
    } else if (this.timeMode === 'sunset') {
      sunFrac = 0.52;
    } else {
      sunFrac = 0.78;
    }
    const sunElev = Math.sin(sunFrac * Math.PI * 2);
    const isNight = sunElev < -0.1;
    const isSunset = Math.abs(sunElev) <= 0.25 && sunElev >= -0.1;
    const stormDim = this.weatherMode === 'storm' ? 0.55 : this.weatherMode === 'rain' ? 0.78 : 1.0;

    // Texel-snapped moving shadow anchor around the active player (paced to avoid double-rendering every frame)
    const anchorX = Math.round(this.playerX / 2) * 2;
    const anchorZ = Math.round(this.playerZ / 2) * 2;
    const shadowMoved =
      anchorX !== this.lastShadowAnchorX ||
      anchorZ !== this.lastShadowAnchorZ ||
      Math.abs(sunElev - this.lastSunElevShadow) > 0.008;
    if (shadowMoved) {
      this.lastShadowAnchorX = anchorX;
      this.lastShadowAnchorZ = anchorZ;
      this.lastSunElevShadow = sunElev;
      this.sunLight.target.position.set(anchorX, 0, anchorZ);
      this.sunLight.target.updateMatrixWorld();
      this.sunLight.position.set(
        anchorX + Math.cos(sunFrac * Math.PI * 2) * 80,
        Math.max(sunElev * 90, 12),
        anchorZ + 42
      );
    }
    if (this.renderer.shadowMap.enabled) {
      const nowMs = performance.now();
      const refreshMs = this.currentSpeedMeters > 1 ? 65 : 220;
      if (shadowMoved || nowMs - this.lastShadowUpdateAt > refreshMs) {
        this.renderer.shadowMap.needsUpdate = true;
        this.lastShadowUpdateAt = nowMs;
      }
    }
    this.sunLight.intensity = (isNight ? 0.42 : isSunset ? 1.5 : 2.25) * stormDim;

    const targetSunHex = isNight ? 0x7ba4e8 : isSunset ? 0xff9e5e : 0xfff0d4;
    if (targetSunHex !== this.lastSunHex) {
      this.lastSunHex = targetSunHex;
      this.sunLight.color.setHex(targetSunHex);
    }
    this.hemiLight.intensity = (isNight ? 0.35 : 0.92) * stormDim;

    if (this.scene.background instanceof THREE.Color) {
      const targetSky = isNight ? 0x0b1526 : isSunset ? 0xe08f62 : this.weatherMode === 'storm' ? 0x455363 : 0xcce0f0;
      if (targetSky !== this.lastSkyHex) {
        this.lastSkyHex = targetSky;
        this.scene.background.setHex(targetSky);
        if (this.scene.fog instanceof THREE.Fog) {
          this.scene.fog.color.setHex(targetSky);
        }
      }
    }

    // Animate 3D Rain / Storm streaks falling smoothly around player
    if (this.rainPoints.visible) {
      const posAttr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
      const fallSpd = this.weatherMode === 'storm' ? 38 : 26;
      const windX = this.weatherMode === 'storm' ? 8 : 2;
      for (let i = 0; i < posAttr.count; i++) {
        let rx = posAttr.getX(i) + windX * dt;
        let ry = posAttr.getY(i) - fallSpd * dt;
        if (ry < 0) ry = 36;
        if (rx > 45) rx = -45;
        posAttr.setX(i, rx);
        posAttr.setY(i, ry);
      }
      posAttr.needsUpdate = true;
      this.rainPoints.position.set(this.playerX, this.playerY, this.playerZ);
    }

    // Always-on Winter Snowflakes drifting gently across the whole city around the player!
    if (this.snowPoints?.visible) {
      const sAttr = this.snowPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sAttr.count; i++) {
        let sx = sAttr.getX(i) + Math.sin(this.elapsed * 0.9 + i * 0.13) * 1.4 * dt;
        let sy = sAttr.getY(i) - 3.6 * dt;
        if (sy < -1) sy = 40;
        if (sx > 55) sx = -55;
        else if (sx < -55) sx = 55;
        sAttr.setX(i, sx);
        sAttr.setY(i, sy);
      }
      sAttr.needsUpdate = true;
      this.snowPoints.position.set(this.playerX, this.playerY, this.playerZ);
    }

    // Decay Busted banner flash
    if (this.bustedFlash > 0) {
      this.bustedFlash = Math.max(0, this.bustedFlash - dt);
    }

    // Active Police Wanted & Chase AI
    if (this.phase === 'playing' && !this.IsGamePaused) {
      this.police.update(
        dt,
        this.elapsed,
        this.playerX,
        this.playerY,
        this.playerZ,
        this.activeVehicle === 'foot',
        (ox, oy, oz, dirX, dirZ) => {
          for (const b of this.bolts) {
            if (b.life > 0) continue;
            b.mesh.position.set(ox, oy, oz);
            b.mesh.rotation.y = Math.atan2(dirX, dirZ);
            b.vel.set(dirX * 30, 0, dirZ * 30);
            b.life = 1.1;
            b.maxLife = 1.1;
            b.ownerId = 'police';
            b.mesh.visible = true;
            this.audio.playBlasterShot();
            break;
          }
        },
        () => this.handlePlayerArrested()
      );
    }
  }

  private readMoveAxes(): { x: number; z: number } {
    let inputX = this.virtualInput.moveX;
    let inputZ = this.virtualInput.moveZ;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inputZ += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inputZ -= 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inputX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inputX += 1;
    const len = Math.hypot(inputX, inputZ);
    if (len > 1) {
      inputX /= len;
      inputZ /= len;
    }
    return { x: inputX, z: inputZ };
  }

  private updatePlayerOnFoot(dt: number): void {
    if (this.keys.has('KeyQ')) this.camYaw += 2.0 * dt;
    if (this.keys.has('KeyE')) this.camYaw -= 2.0 * dt;

    const { x: inputX, z: inputZ } = this.readMoveAxes();
    const inputLen = Math.hypot(inputX, inputZ);

    const wantsSprint =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.sprint;
    this.isSprinting = wantsSprint && inputLen > 0.1;

    const walkM = this.WalkSpeed / 100.0;
    const sprintM = this.SprintSpeed / 100.0;
    const targetSpeed = this.isSprinting ? sprintM : walkM;

    _vecA.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    _vecB.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    _vecC.set(0, 0, 0).addScaledVector(_vecA, inputZ).addScaledVector(_vecB, inputX);

    const accelRate = this.isGrounded ? 13.5 : 5.5;
    this.velX = THREE.MathUtils.damp(this.velX, _vecC.x * targetSpeed, accelRate, dt);
    this.velZ = THREE.MathUtils.damp(this.velZ, _vecC.z * targetSpeed, accelRate, dt);

    if (this.flyingMode) {
      const flySpeed = this.isSprinting ? 48.0 : 28.0;
      this.velX = THREE.MathUtils.damp(this.velX, _vecC.x * flySpeed, 8, dt);
      this.velZ = THREE.MathUtils.damp(this.velZ, _vecC.z * flySpeed, 8, dt);
      const ascend = this.keys.has('Space') || this.virtualInput.climb;
      const descend = this.keys.has('ShiftLeft') || this.keys.has('KeyC') || this.virtualInput.descend;
      const vy = ascend ? 18 : descend ? -18 : 0;
      this.velY = THREE.MathUtils.damp(this.velY, vy, 8, dt);
      this.jumpQueued = false;
      this.playerX = THREE.MathUtils.clamp(this.playerX + this.velX * dt, -this.city.worldBounds, this.city.worldBounds);
      this.playerZ = THREE.MathUtils.clamp(this.playerZ + this.velZ * dt, -this.city.worldBounds, this.city.worldBounds);
      const groundY = this.getGroundHeight(this.playerX, this.playerZ);
      this.playerY = THREE.MathUtils.clamp(this.playerY + this.velY * dt, groundY + 0.5, 210);
      this.isGrounded = false;
    } else {
      if (this.jumpQueued && this.isGrounded) {
        this.velY = JUMP_VELOCITY;
        this.isGrounded = false;
        this.audio.playJump();
      }
      this.jumpQueued = false;

      this.velY -= GRAVITY * dt;

      const nextX = THREE.MathUtils.clamp(
        this.playerX + this.velX * dt,
        -this.city.worldBounds,
        this.city.worldBounds
      );
      if (!this.collidesWithWorld(nextX, this.playerZ, this.playerY, PLAYER_RADIUS)) {
        this.playerX = nextX;
      } else {
        this.velX *= 0.2;
      }

      const nextZ = THREE.MathUtils.clamp(
        this.playerZ + this.velZ * dt,
        -this.city.worldBounds,
        this.city.worldBounds
      );
      if (!this.collidesWithWorld(this.playerX, nextZ, this.playerY, PLAYER_RADIUS)) {
        this.playerZ = nextZ;
      } else {
        this.velZ *= 0.2;
      }

      const groundY = this.getGroundHeight(this.playerX, this.playerZ);
      const wasAir = !this.isGrounded;
      this.playerY += this.velY * dt;
      if (this.playerY <= groundY) {
        this.playerY = groundY;
        if (wasAir && this.velY < -3.0) this.audio.playLand();
        this.velY = 0;
        this.isGrounded = true;
      }
    }

    this.currentSpeedMeters = Math.hypot(this.velX, this.velZ);

    let turnRate = 0;
    if (this.currentSpeedMeters > 0.25) {
      const targetYaw = Math.atan2(this.velX, this.velZ);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      turnRate = diff;
      this.playerYaw += diff * Math.min(dt * 12, 1);
    }

    // Traffic bumps on foot
    if (this.bumpCooldown <= 0 && this.playerY < 1.35) {
      for (const v of this.vehicles) {
        const dx = this.playerX - v.group.position.x;
        const dz = this.playerZ - v.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < v.halfWidth + 0.85) {
          const inv = dist > 0.01 ? 1 / dist : 1;
          this.velX = dx * inv * 11;
          this.velZ = dz * inv * 11;
          this.velY = 4.2;
          this.isGrounded = false;
          this.hitFlash = 1.0;
          this.cameraShake = 0.5;
          this.bumpCooldown = 0.9;
          this.combo = 0;
          this.comboTimer = 0;
          this.audio.playBump();
          break;
        }
      }
    }

    // SOLID PUSH-OUT COLLISION with parked Sports Car — never walk through! Walk into it -> auto-enter!
    const distCar = Math.hypot(this.playerX - this.carX, this.playerZ - this.carZ);
    if (distCar < 2.25 && this.playerY < 1.8) {
      const inv = distCar > 0.01 ? 1 / distCar : 1;
      this.playerX = this.carX + (this.playerX - this.carX) * inv * 2.28;
      this.playerZ = this.carZ + (this.playerZ - this.carZ) * inv * 2.28;
      if (this.bumpCooldown <= 0 && this.currentSpeedMeters > 1.2) {
        this.bumpCooldown = 0.6;
        this.setActiveVehicle('car');
        return;
      }
    }

    const distPlane = Math.hypot(this.playerX - this.planeX, this.playerZ - this.planeZ);
    let closestTruck: ManagedTruck | null = null;
    let closestTruckDist = 9.5;
    for (const tr of this.city.newCities.trucks) {
      const d = Math.hypot(this.playerX - tr.x, this.playerZ - tr.z);
      if (d < 3.4 && this.playerY < 2.8) {
        const inv = d > 0.01 ? 1 / d : 1;
        this.playerX = tr.x + (this.playerX - tr.x) * inv * 3.42;
        this.playerZ = tr.z + (this.playerZ - tr.z) * inv * 3.42;
      }
      if (d < closestTruckDist) {
        closestTruckDist = d;
        closestTruck = tr;
      }
    }
    this.nearbyTruck = closestTruck;

    // Also check parked Army Tanks, Police Cars, Ambulances & Army Cargo Trucks — SOLID + enterable!
    let nearParked: ParkedInteractiveVehicle | null = null;
    let nearParkedDist = 6.2;
    for (const pv of this.city.gtaWorld.parkedVehicles) {
      const d = Math.hypot(this.playerX - pv.x, this.playerZ - pv.z);
      if (d < pv.radius && this.playerY < 2.5) {
        const inv = d > 0.01 ? 1 / d : 1;
        this.playerX = pv.x + (this.playerX - pv.x) * inv * (pv.radius + 0.05);
        this.playerZ = pv.z + (this.playerZ - pv.z) * inv * (pv.radius + 0.05);
      }
      if (d < nearParkedDist) {
        nearParkedDist = d;
        nearParked = pv;
      }
    }
    this.nearbyParkedVehicle = nearParked;

    // Check Express Train automatic open doors near player!
    const ts = this.city.newCities.getTrainState();
    const nearTrain =
      Math.abs(this.playerZ - ts.z) < 8.5 &&
      Math.abs(this.playerX - (ts.x - ts.dir * 52)) < 68;

    // Check parked Airport Passenger Airliners (FREE no-ticket boarding via stair doorway!)
    let nearAirliner: ParkedAirlinerDef | null = null;
    let nearAirlinerDist = 8.2;
    for (const jet of this.city.gtaWorld.parkedAirliners) {
      const dDoor = Math.hypot(this.playerX - jet.doorX, this.playerZ - jet.doorZ);
      const dSide = Math.hypot(this.playerX - (jet.x - 3.8), this.playerZ - (jet.z - 2.5));
      const d = Math.min(dDoor, dSide);
      if (d < nearAirlinerDist) {
        nearAirlinerDist = d;
        nearAirliner = jet;
      }
    }
    this.nearbyParkedAirliner = nearAirliner;

    // Also check nearby showroom display cars, motorbikes & bicycles so player can press F inside ANY showroom!
    let nearShowroomSlot = null as { category: 'car' | 'bike' | 'bicycle'; name: string; colorHex: number; speedMult: number; x: number; z: number; yaw: number } | null;
    let nearSrDist = 5.4;
    for (const sv of this.city.megaWorld.showroomVehicles) {
      const d = Math.hypot(this.playerX - sv.slot.x, this.playerZ - sv.slot.z);
      if (d < nearSrDist) {
        nearSrDist = d;
        nearShowroomSlot = sv.slot;
      }
    }

    if (nearAirliner) {
      this.nearbyVehicle = 'airliner';
      this.nearbyVehicleName = `${nearAirliner.name} (Free)`;
    } else if (nearTrain && ts.doorsOpen > 0.35) {
      this.nearbyVehicle = 'train';
      this.nearbyVehicleName = 'Express Train (Gate Open!)';
    } else if (nearParked) {
      this.nearbyVehicle = 'car';
      this.nearbyVehicleName = nearParked.name;
    } else if (closestTruck && closestTruckDist <= Math.min(distCar, distPlane, nearSrDist) + 1.2) {
      this.nearbyVehicle = 'truck';
      this.nearbyVehicleName = closestTruck.name;
    } else if (nearShowroomSlot) {
      if (nearShowroomSlot.category === 'bicycle') {
        this.nearbyVehicle = 'bicycle';
        this.nearbyVehicleName = nearShowroomSlot.name;
      } else {
        this.nearbyVehicle = 'car';
        this.nearbyVehicleName = nearShowroomSlot.name;
        this.carRig.lacquerMat.color.setHex(nearShowroomSlot.colorHex);
        this.isRidingBike = nearShowroomSlot.category === 'bike';
      }
    } else if (distCar < 6.4) {
      this.nearbyVehicle = 'car';
      this.nearbyVehicleName = 'Sports Car';
    } else if (distPlane < 7.8 && this.planeY < 2.8) {
      this.nearbyVehicle = 'plane';
      this.nearbyVehicleName = 'Airplane';
    } else {
      this.nearbyVehicle = null;
      this.nearbyVehicleName = null;
    }

    this.playerRig.root.position.set(this.playerX, this.playerY, this.playerZ);
    this.playerRig.root.rotation.y = this.playerYaw;

    const animGroundY = this.getGroundHeight(this.playerX, this.playerZ);
    const anim = this.playerRig.updateAnimation(
      dt,
      this.elapsed,
      this.currentSpeedMeters,
      walkM,
      sprintM,
      this.isGrounded,
      this.velY,
      turnRate,
      this.playerY - animGroundY,
      this.isDancing && this.currentSpeedMeters < 0.4
    );
    if (anim.footstepTriggered) {
      this.audio.playFootstep(this.isSprinting);
    }
  }

  private updateSportsCar(dt: number): void {
    const { x: steerInput, z: throttleInput } = this.readMoveAxes();
    const boost =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.sprint;
    this.isSprinting = boost && Math.abs(throttleInput) > 0.1;

    const turboActive = this.turboRemainingSec > 0;
    const baseMax = boost ? 44.0 : 32.0; // SUPER FAST vehicles (~115–160+ km/h!)
    const turboMult = turboActive ? 1.85 : 1.0; // Massive 10-second Turbo surge (~220–290+ km/h!)
    const maxSpeed = baseMax * turboMult * this.cheatSpeedBonus;
    const effectiveThrottle = turboActive && Math.abs(throttleInput) < 0.05 ? 1.0 : throttleInput;
    const targetSpeed = effectiveThrottle * maxSpeed;

    // Punchy acceleration, sharp braking & smooth drifting damping
    const accelDamp = turboActive ? 6.4 : Math.abs(effectiveThrottle) > 0.05 ? 4.8 : 3.2;
    this.carSpeed = THREE.MathUtils.damp(this.carSpeed, targetSpeed, accelDamp, dt);

    // Steering responds smoothly to velocity (reverses steering when backing up)
    const targetSteer = -steerInput * 0.48;
    this.carSteerAngle = THREE.MathUtils.damp(this.carSteerAngle, targetSteer, 12, dt);

    const speedFactor = THREE.MathUtils.clamp(Math.abs(this.carSpeed) / 7.5, 0, 1);
    const dirSign = this.carSpeed >= -0.2 ? 1 : -1;
    const yawRate = this.carSteerAngle * 3.35 * speedFactor * dirSign;
    this.carYaw += yawRate * dt;

    // Move along facing vector (+Z forward)
    const moveX = Math.sin(this.carYaw) * this.carSpeed;
    const moveZ = Math.cos(this.carYaw) * this.carSpeed;

    const nextX = THREE.MathUtils.clamp(
      this.carX + moveX * dt,
      -this.city.worldBounds,
      this.city.worldBounds
    );
    if (!this.collidesWithWorld(nextX, this.carZ, this.carY, CAR_RADIUS)) {
      this.carX = nextX;
    } else {
      if (Math.abs(this.carSpeed) > 16) this.applyPlayerDamage(5, nextX, this.carZ);
      this.carSpeed *= -0.28;
      this.cameraShake = 0.35;
      this.audio.playBump();
    }

    const nextZ = THREE.MathUtils.clamp(
      this.carZ + moveZ * dt,
      -this.city.worldBounds,
      this.city.worldBounds
    );
    if (!this.collidesWithWorld(this.carX, nextZ, this.carY, CAR_RADIUS)) {
      this.carZ = nextZ;
    } else {
      if (Math.abs(this.carSpeed) > 16) this.applyPlayerDamage(5, this.carX, nextZ);
      this.carSpeed *= -0.28;
      this.cameraShake = 0.35;
      this.audio.playBump();
    }

    // Realistic Vehicle-to-Vehicle Collision Physics (no passing through traffic!)
    for (const v of this.vehicles) {
      const dx = this.carX - v.group.position.x;
      const dz = this.carZ - v.group.position.z;
      const minDist = CAR_RADIUS + v.halfWidth + 1.0;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.01 && dist < minDist) {
        const nx = dx / dist;
        const nz = dz / dist;
        const push = minDist - dist + 0.15;
        this.carX += nx * push;
        this.carZ += nz * push;
        const impactSpeed = Math.abs(this.carSpeed);
        if (impactSpeed > 14 && this.hurtCooldown <= 0) {
          this.applyPlayerDamage(Math.min(14, Math.round(impactSpeed * 0.25)), v.group.position.x, v.group.position.z);
        }
        this.emitTrailPuff(v.group.position.x, this.carY + 0.85, v.group.position.z, 1.15, 0.45);
        this.carSpeed *= -0.3;
        this.cameraShake = Math.max(this.cameraShake, 0.42);
        this.audio.playBump();
        break;
      }
    }

    // Ground & Stunt Ramp elevation
    const rampY = this.getGroundHeight(this.carX, this.carZ);
    const prevGround = this.carY;
    this.carVelY -= GRAVITY * dt;
    this.carY += this.carVelY * dt;
    if (this.carY <= rampY) {
      if (this.carGrounded && rampY - prevGround > 0.08 && Math.abs(this.carSpeed) > 10) {
        // Gentle ramp launch pop!
        this.carVelY = Math.min(Math.abs(this.carSpeed) * 0.36, 9.5);
        this.carGrounded = false;
      } else {
        this.carY = rampY;
        this.carVelY = 0;
        this.carGrounded = true;
      }
    }

    // Smooth body roll during sharp turns
    const targetRoll = THREE.MathUtils.clamp(-steerInput * speedFactor * 0.075, -0.09, 0.09);
    this.carRoll = THREE.MathUtils.damp(this.carRoll, targetRoll, 9, dt);
    const pitchTilt = this.carGrounded
      ? THREE.MathUtils.clamp(-throttleInput * 0.028, -0.04, 0.04)
      : THREE.MathUtils.clamp(-this.carVelY * 0.035, -0.25, 0.25);

    this.carRig.root.position.set(this.carX, this.carY, this.carZ);
    this.carRig.root.rotation.y = this.carYaw;
    this.carRig.bodyGroup.rotation.z = this.carRoll;
    this.carRig.bodyGroup.rotation.x = pitchTilt;

    // Spin & steer wheels
    this.carRig.frontSteerPivots.forEach((p) => {
      p.rotation.y = this.carSteerAngle;
    });
    const wheelDelta = (this.carSpeed * dt) / 0.42;
    this.carRig.wheelSpinners.forEach((w) => {
      w.rotation.x += wheelDelta;
    });

    // Mirror transform onto spawned 3D Sports Bike when riding a bike cheat code
    if (this.isRidingBike && this.bikeRig) {
      this.bikeRig.root.position.set(this.carX, this.carY, this.carZ);
      this.bikeRig.root.rotation.y = this.carYaw;
      this.bikeRig.bodyGroup.rotation.z = -steerInput * speedFactor * 0.28;
      this.bikeRig.bodyGroup.rotation.x = pitchTilt * 1.4;
      this.bikeRig.frontFork.rotation.y = this.carSteerAngle * 0.85;
      this.bikeRig.wheelSpinners.forEach((w) => {
        w.rotation.x += wheelDelta * 1.15;
      });
    }

    // Brighten brake lights when slowing down or reversing
    const isBraking = throttleInput < -0.05;
    this.carRig.brakeLightMats.forEach((m) => {
      m.emissiveIntensity = isBraking ? 2.1 : 0.75;
    });

    // Tire dust puffs during hard turns / boost
    if (
      this.carGrounded &&
      this.trailCooldown <= 0 &&
      Math.abs(this.carSpeed) > 10 &&
      (Math.abs(steerInput) > 0.5 || boost)
    ) {
      this.trailCooldown = 0.06;
      const rearX = this.carX - Math.sin(this.carYaw) * 2.1;
      const rearZ = this.carZ - Math.cos(this.carYaw) * 2.1;
      this.emitTrailPuff(rearX, this.carY + 0.25, rearZ, boost ? 0.95 : 0.7, 0.52);
    }

    // Keep player synced inside car
    this.playerX = this.carX;
    this.playerY = this.carY;
    this.playerZ = this.carZ;
    this.currentSpeedMeters = Math.abs(this.carSpeed);
    this.nearbyVehicle = null;

    // Gently follow behind car yaw when moving
    if (Math.abs(this.carSpeed) > 1.2 && !this.isDraggingCamera) {
      const targetCamYaw = this.carYaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(dt * 4.5, 1);
    }
  }

  private updateHeavyTruck(dt: number): void {
    const tr = this.activeTruck;
    if (!tr) {
      this.setActiveVehicle('foot');
      return;
    }
    const { x: steerInput, z: throttleInput } = this.readMoveAxes();
    const boost =
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || this.virtualInput.sprint;
    this.isSprinting = boost && Math.abs(throttleInput) > 0.1;

    const engMult = getTruckSpeedMultiplier(this.transportState.engineLevel);
    const maxSpeed = (boost ? 28.0 : 21.5) * engMult; // weighty but fast highway semi!
    const targetSpeed = throttleInput * maxSpeed;

    const accelDamp = Math.abs(throttleInput) > 0.05 ? 2.4 : 1.9;
    tr.speed = THREE.MathUtils.damp(tr.speed, targetSpeed, accelDamp, dt);

    const targetSteer = -steerInput * 0.36;
    tr.steerAngle = THREE.MathUtils.damp(tr.steerAngle, targetSteer, 8, dt);

    const speedFactor = THREE.MathUtils.clamp(Math.abs(tr.speed) / 8.0, 0, 1);
    const dirSign = tr.speed >= -0.2 ? 1 : -1;
    tr.yaw += tr.steerAngle * 2.5 * speedFactor * dirSign * dt;

    const moveX = Math.sin(tr.yaw) * tr.speed;
    const moveZ = Math.cos(tr.yaw) * tr.speed;

    const nextX = THREE.MathUtils.clamp(tr.x + moveX * dt, -this.city.worldBounds, this.city.worldBounds);
    if (!this.collidesWithWorld(nextX, tr.z, tr.y, 1.85)) {
      tr.x = nextX;
    } else {
      tr.speed *= 0.25;
      this.cameraShake = 0.4;
    }
    const nextZ = THREE.MathUtils.clamp(tr.z + moveZ * dt, -this.city.worldBounds, this.city.worldBounds);
    if (!this.collidesWithWorld(tr.x, nextZ, tr.y, 1.85)) {
      tr.z = nextZ;
    } else {
      tr.speed *= 0.25;
      this.cameraShake = 0.4;
    }

    const groundY = this.getGroundHeight(tr.x, tr.z);
    tr.y = THREE.MathUtils.damp(tr.y, groundY, 12, dt);
    const aheadY = this.getGroundHeight(tr.x + Math.sin(tr.yaw) * 4, tr.z + Math.cos(tr.yaw) * 4);
    const slopePitch = -Math.atan2(aheadY - groundY, 4);

    tr.roll = THREE.MathUtils.damp(tr.roll, THREE.MathUtils.clamp(-steerInput * speedFactor * 0.055, -0.07, 0.07), 7, dt);
    tr.rig.root.position.set(tr.x, tr.y, tr.z);
    tr.rig.root.rotation.y = tr.yaw;
    tr.rig.bodyGroup.rotation.z = tr.roll;
    tr.rig.bodyGroup.rotation.x = slopePitch;

    tr.rig.frontSteerPivots.forEach((p) => {
      p.rotation.y = tr.steerAngle;
    });
    const wDelta = (tr.speed * dt) / 0.58;
    tr.rig.wheelSpinners.forEach((w) => {
      w.rotation.x += wDelta;
    });
    const braking = throttleInput < -0.05;
    tr.rig.brakeLightMats.forEach((m) => {
      m.emissiveIntensity = braking ? 2.4 : 0.75;
    });
    tr.rig.beaconMat.color.setHex(Math.sin(this.elapsed * 9) > 0 ? 0xfbbf24 : 0x78350f);

    if (this.trailCooldown <= 0 && Math.abs(tr.speed) > 9 && (boost || Math.abs(steerInput) > 0.5)) {
      this.trailCooldown = 0.07;
      this.emitTrailPuff(tr.x - Math.sin(tr.yaw) * 5.8, tr.y + 0.35, tr.z - Math.cos(tr.yaw) * 5.8, 1.0, 0.55);
    }

    // Keep player seated inside driver cab
    this.playerX = tr.x;
    this.playerY = tr.y + 1.8;
    this.playerZ = tr.z;
    this.playerYaw = tr.yaw;
    this.currentSpeedMeters = Math.abs(tr.speed);
    this.nearbyVehicle = null;

    if (Math.abs(tr.speed) > 1.0 && !this.isDraggingCamera) {
      const targetCamYaw = tr.yaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(dt * 4.0, 1);
    }
  }

  private checkTruckHumanCollisions(): void {
    const trucks = this.city.newCities.trucks;
    for (const tr of trucks) {
      // Check against all living pedestrians across Old City & all 10 New Cities
      for (const npc of this.pedestrians) {
        if (npc.isDead || npc.downTimer > 0) continue;
        // Fast bounding-circle rejection before exact OBB test
        const rx = npc.group.position.x - tr.x;
        const rz = npc.group.position.z - tr.z;
        if (rx * rx + rz * rz > 75) continue;

        const res = resolveTruckHumanCollision(
          {
            x: tr.x,
            z: tr.z,
            yaw: tr.yaw,
            halfWidth: tr.halfWidth,
            halfLength: tr.halfLength,
            speed: tr.speed,
          },
          npc.group.position.x,
          npc.group.position.z,
          PLAYER_RADIUS,
          4.2
        );
        if (!res.collided) continue;

        if (res.lethal) {
          killPedestrianByImpact(
            npc,
            res.pushX,
            res.pushZ,
            res.knockVx,
            res.knockVy,
            res.knockVz
          );
          this.transportState.roadFatalities += 1;
          this.emitCoinBurst(res.pushX, tr.y + 1.0, res.pushZ);
          if (tr.isPlayerControlled || Math.hypot(this.playerX - tr.x, this.playerZ - tr.z) < 42) {
            this.audio.playBump();
          }
          if (tr.isPlayerControlled) {
            this.hitstopTimer = 0.035;
            this.cameraShake = 0.65;
            this.hitFlash = 0.7;
            this.raiseWantedLevel(1);
          }
        } else {
          // Non-lethal push strictly outside the hull (never inside/teleporting!)
          npc.group.position.x = res.pushX;
          npc.group.position.z = res.pushZ;
        }
      }

      // Check solid truck-to-player collision when player is on foot (never clip inside a truck!)
      if (this.activeVehicle === 'foot' && this.playerY < tr.y + 3.8) {
        const px = this.playerX - tr.x;
        const pz = this.playerZ - tr.z;
        if (px * px + pz * pz <= 75) {
          const res = resolveTruckHumanCollision(
            {
              x: tr.x,
              z: tr.z,
              yaw: tr.yaw,
              halfWidth: tr.halfWidth,
              halfLength: tr.halfLength,
              speed: tr.speed,
            },
            this.playerX,
            this.playerZ,
            PLAYER_RADIUS,
            4.2
          );
          if (res.collided) {
            this.playerX = res.pushX;
            this.playerZ = res.pushZ;
            if (res.lethal && this.bumpCooldown <= 0) {
              this.velX = res.knockVx;
              this.velY = Math.max(4.5, res.knockVy);
              this.velZ = res.knockVz;
              this.isGrounded = false;
              this.bumpCooldown = 1.0;
              this.hitstopTimer = 0.04;
              this.applyPlayerDamage(42, tr.x, tr.z);
            }
          }
        }
      }
    }
  }

  private updateAirplane(dt: number): void {
    const { x: steerInput, z: throttleInput } = this.readMoveAxes();
    const climbKey = this.keys.has('Space') || this.virtualInput.climb;
    const descendKey =
      this.keys.has('ShiftLeft') ||
      this.keys.has('ShiftRight') ||
      this.keys.has('KeyC') ||
      this.virtualInput.descend;

    // Smooth auto-cruise forward thrust so flying with ONLY the Plane Steering Yoke feels effortless!
    let targetThrottle = 0.72;
    if (throttleInput > 0.1) targetThrottle = 1.0;
    else if (throttleInput < -0.1) targetThrottle = this.planeAirborne ? 0.45 : 0.25;

    this.planeThrottle = THREE.MathUtils.damp(this.planeThrottle, targetThrottle, 3.2, dt);
    const maxAirSpeed = 34.0;
    const targetSpeed = this.planeThrottle * maxAirSpeed;
    this.planeSpeed = THREE.MathUtils.damp(this.planeSpeed, targetSpeed, 2.5, dt);

    // Smooth bank & turn steering (with auto wing leveling)
    const targetRoll = THREE.MathUtils.clamp(-steerInput * 0.62, -0.65, 0.65);
    this.planeRoll = THREE.MathUtils.damp(this.planeRoll, targetRoll, 5.5, dt);

    const turnStrength = this.planeAirborne ? 1.55 : 1.05;
    this.planeYaw += -steerInput * turnStrength * dt;

    // Auto gentle climb once takeoff speed is reached on runway
    let verticalRate = 0;
    if (climbKey) verticalRate = 11.5;
    else if (descendKey) verticalRate = -10.5;
    else if (!this.planeAirborne && this.planeSpeed > 15) verticalRate = 6.2;

    const targetPitch = THREE.MathUtils.clamp(-verticalRate * 0.032, -0.36, 0.36);
    this.planePitch = THREE.MathUtils.damp(this.planePitch, targetPitch, 5.5, dt);

    // Forward flight integration
    this.planeX += Math.sin(this.planeYaw) * this.planeSpeed * dt;
    this.planeZ += Math.cos(this.planeYaw) * this.planeSpeed * dt;
    this.planeY += verticalRate * dt;

    // Soft altitude floor/ceiling cushion
    if (this.planeY <= 0.06) {
      this.planeY = 0.06;
      this.planeAirborne = false;
      this.planeRoll = THREE.MathUtils.damp(this.planeRoll, 0, 8, dt);
      this.planePitch = THREE.MathUtils.damp(this.planePitch, 0, 8, dt);
    } else if (this.planeY > 2.2) {
      this.planeAirborne = true;
    }
    if (this.planeY > 165) {
      this.planeY = 165;
    }

    // Soft world perimeter gentle bank-back across Old City + Dubai + Grand Bridge + ALL 10 New Cities!
    const airCenterX = 360;
    const airBound = 920;
    if (Math.hypot(this.planeX - airCenterX, this.planeZ) > airBound) {
      const toCenterYaw = Math.atan2(airCenterX - this.planeX, -this.planeZ);
      let diff = toCenterYaw - this.planeYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.planeYaw += diff * Math.min(dt * 2.2, 1);
      this.planeRoll = THREE.MathUtils.damp(this.planeRoll, THREE.MathUtils.clamp(-diff * 0.5, -0.5, 0.5), 4, dt);
    }

    // Sync Helicopter mesh transform & spinning rotors when flying helicopter
    if (this.isFlyingHelicopter) {
      this.helicopterRig.root.position.set(this.planeX, this.planeY, this.planeZ);
      this.helicopterRig.root.rotation.y = this.planeYaw;
      this.helicopterRig.root.rotation.x = this.planePitch * 0.7;
      this.helicopterRig.root.rotation.z = this.planeRoll * 0.65;
      this.helicopterRig.mainRotor.rotation.y += dt * (18 + this.planeThrottle * 26);
      this.helicopterRig.tailRotor.rotation.x += dt * 36;
      this.helicopterRig.shadowMesh.position.y = -this.planeY + 0.08;
    }

    // Apply transform & spinning propeller
    this.planeRig.root.position.set(this.planeX, this.planeY, this.planeZ);
    this.planeRig.root.rotation.y = this.planeYaw;
    this.planeRig.airframe.rotation.x = this.planePitch;
    this.planeRig.airframe.rotation.z = this.planeRoll;
    this.planeRig.propellerHub.rotation.z += dt * (14 + this.planeThrottle * 42);
    this.planeRig.blurDiscMat.opacity = 0.14 + this.planeThrottle * 0.34;

    // Grounded contact shadow follows underneath airplane & fades gracefully with altitude
    this.planeRig.shadowMesh.position.y = -this.planeY + 0.08;
    const altScale = THREE.MathUtils.clamp(1 - this.planeY * 0.018, 0.45, 1.0);
    this.planeRig.shadowMesh.scale.setScalar(altScale);
    this.planeRig.shadowMat.opacity = 0.65 * altScale;

    // Delicate wingtip vapor contrails while airborne at speed
    if (this.planeAirborne && this.planeSpeed > 18 && this.trailCooldown <= 0) {
      this.trailCooldown = 0.045;
      this.planeRig.leftTipWorld.getWorldPosition(_tipPos);
      this.emitTrailPuff(_tipPos.x, _tipPos.y, _tipPos.z, 0.55, 0.72);
      this.planeRig.rightTipWorld.getWorldPosition(_tipPos);
      this.emitTrailPuff(_tipPos.x, _tipPos.y, _tipPos.z, 0.55, 0.72);
    }

    // Sync player coordinates
    this.playerX = this.planeX;
    this.playerY = this.planeY;
    this.playerZ = this.planeZ;
    this.currentSpeedMeters = this.planeSpeed;
    this.isSprinting = this.planeThrottle > 0.85;
    this.nearbyVehicle = null;

    // Smooth camera auto-align behind aircraft
    if (!this.isDraggingCamera) {
      const targetCamYaw = this.planeYaw + Math.PI;
      let diff = targetCamYaw - this.camYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.camYaw += diff * Math.min(dt * 4.2, 1);
    }
  }

  private getGroundHeight(x: number, z: number): number {
    // Grand Railway Station platforms & walkable staircases (0 -> 1.35m)
    const stationH = sampleStationHeight(x, z);
    if (stationH !== null) return stationH;
    // Grand Long Suspension Bridge, 1000km Highway River Bridges & GTA Suspension/Expressway/Railway Bridges
    const gtaBridgeH = sampleGtaBridgeHeight(x, z);
    if (gtaBridgeH !== null) return gtaBridgeH;
    const bridgeH = sampleBridgeHeight(x, z);
    if (bridgeH !== null) return bridgeH;
    const hwBridgeH = sampleHighwayBridgeHeight(x, z);
    if (hwBridgeH !== null) return hwBridgeH;
    // Check drive-up stunt ramps first
    for (const r of this.city.ramps) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        const len = r.maxZ - r.minZ;
        // slopeDir === -1 means height rises going toward minZ
        const t = r.slopeDir === -1 ? (r.maxZ - z) / len : (z - r.minZ) / len;
        return THREE.MathUtils.clamp(t, 0, 1) * r.maxHeight;
      }
    }
    // Check climbable mountain peaks heightfield (exact match to 3D meshes!)
    const mountainH = sampleMountainHeight(x, z);
    if (mountainH > 0.05) return mountainH;
    // Central Sun Plaza slab
    if (Math.abs(x) <= 18 && Math.abs(z) <= 18) return 0.1;
    // Outer city block sidewalks
    const inBlockX = Math.abs(Math.abs(x) - 42) <= 11 || Math.abs(x) <= 11;
    const inBlockZ = Math.abs(Math.abs(z) - 42) <= 11 || Math.abs(z) <= 11;
    if (inBlockX && inBlockZ && !(Math.abs(x) <= 11 && Math.abs(z) <= 11)) return 0.1;
    return 0.0;
  }

  private collidesWithWorld(x: number, z: number, y: number, radius: number): boolean {
    for (const box of this.city.colliders) {
      if (y > box.height) continue;
      if (
        x + radius > box.minX &&
        x - radius < box.maxX &&
        z + radius > box.minZ &&
        z - radius < box.maxZ
      ) {
        return true;
      }
    }
    return false;
  }

  private updateTraffic(dt: number): void {
    for (const v of this.vehicles) {
      const loop = this.city.roadLoops[v.loopIndex];
      const pts = loop.points;
      const p0 = pts[v.segmentIndex];
      const nextIdx = (v.segmentIndex + 1) % pts.length;
      const p1 = pts[nextIdx];

      const segLen = Math.max(p0.distanceTo(p1), 1);
      v.t += (v.speed * dt) / segLen;
      if (v.t >= 1) {
        v.t -= 1;
        v.segmentIndex = nextIdx;
      }

      const a = pts[v.segmentIndex];
      const b = pts[(v.segmentIndex + 1) % pts.length];
      v.group.position.lerpVectors(a, b, v.t);

      const targetYaw = Math.atan2(b.x - a.x, b.z - a.z);
      let diff = targetYaw - v.group.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v.group.rotation.y += diff * Math.min(dt * 8, 1);

      const wheelRot = (v.speed * dt) / 0.38;
      for (const w of v.wheels) {
        w.rotation.x += wheelRot;
      }
    }
  }

  private updateCoins(dt: number): void {
    const magnetRadius =
      this.activeVehicle === 'plane'
        ? 5.8
        : this.activeVehicle === 'car'
        ? 3.1
        : this.isSprinting
        ? 2.55
        : 1.75;

    for (const c of this.coinsList) {
      if (c.collected) continue;

      if (!this.IsGamePaused) {
        c.ring.rotation.y += dt * 2.4;
        c.group.position.y = c.baseY + Math.sin(this.elapsed * 3.0 + c.phaseOffset) * 0.16;
        if (!c.isSkyCoin) {
          const hScale = 0.88 + Math.sin(this.elapsed * 3.0 + c.phaseOffset) * 0.14;
          c.halo.scale.setScalar(hScale);
          c.halo.position.y = -c.group.position.y + this.getGroundHeight(c.baseX, c.baseZ) + 0.05;
        }
      }

      if (this.phase === 'playing' && !this.IsGamePaused) {
        const dx = this.playerX - c.baseX;
        const dy = this.playerY + (this.activeVehicle === 'foot' ? 0.95 : 1.35) - c.group.position.y;
        const dz = this.playerZ - c.baseZ;
        const dist = Math.hypot(dx, dy * (c.isSkyCoin ? 0.9 : 0.8), dz);

        if (dist < magnetRadius) {
          c.collected = true;
          c.group.visible = false;
          this.emitCoinBurst(c.baseX, c.group.position.y, c.baseZ);
          this.CollectCoin();
        }
      }
    }
  }

  private updateParticles(dt: number): void {
    for (const s of this.sparks) {
      if (s.life <= 0) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.mesh.visible = false;
        continue;
      }
      s.vel.y -= 10.5 * dt;
      s.mesh.position.addScaledVector(s.vel, dt);
      s.mesh.rotation.x += dt * 8;
      s.mesh.rotation.y += dt * 6;
      s.mesh.scale.setScalar(s.life / s.maxLife);
    }

    for (const p of this.trailPuffs) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.addScaledVector(p.vel, dt);
      const lifeRatio = p.life / p.maxLife;
      p.mesh.scale.setScalar((1.5 - lifeRatio * 0.7) * 0.85);
    }

    // Active blaster bolts & hits (targets, NPCs, remote players)
    for (const b of this.bolts) {
      if (b.life <= 0) continue;
      b.life -= dt;
      if (b.life <= 0) {
        b.mesh.visible = false;
        continue;
      }
      b.mesh.position.addScaledVector(b.vel, dt);

      if (b.ownerId === 'police') {
        const pdx = b.mesh.position.x - this.playerX;
        const pdy = b.mesh.position.y - (this.playerY + 1.05);
        const pdz = b.mesh.position.z - this.playerZ;
        if (Math.hypot(pdx, pdz) < 0.72 && Math.abs(pdy) < 1.2) {
          b.life = 0;
          b.mesh.visible = false;
          this.applyPlayerDamage(11, b.mesh.position.x, b.mesh.position.z);
        }
        continue;
      }

      if (b.ownerId !== 'local') continue;

      // Check hit against shooting range targets in Army Camp
      let hit = false;
      for (const t of this.city.landmarks.targets) {
        if (t.downTimer > 0) continue;
        if (b.mesh.position.distanceTo(t.hitCenter) < 1.35) {
          t.downTimer = 4.0;
          b.life = 0;
          b.mesh.visible = false;
          this.emitCoinBurst(t.hitCenter.x, t.hitCenter.y, t.hitCenter.z);
          this.audio.playTargetHit();
          this.CollectCoin();
          this.unlockReward('first_target');
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // Check hit against chasing Police Officers
      for (const o of this.police.officers) {
        if (!o.active || o.downTimer > 0) continue;
        const odx = b.mesh.position.x - o.group.position.x;
        const ody = b.mesh.position.y - (o.group.position.y + 1.05);
        const odz = b.mesh.position.z - o.group.position.z;
        if (Math.hypot(odx, odz) < 0.78 && Math.abs(ody) < 1.2) {
          b.life = 0;
          b.mesh.visible = false;
          o.hp -= 1;
          o.hitFlash = 1.0;
          this.raiseWantedLevel(1);
          this.emitCoinBurst(o.group.position.x, o.group.position.y + 1.2, o.group.position.z);
          this.audio.playTargetHit();
          if (o.hp <= 0) {
            o.downTimer = 10.0;
            this.CollectCoin();
            this.CollectCoin();
            this.CollectCoin();
          }
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // Check hit against Rival Syndicate Enforcers (active challenge!)
      for (const rv of RIVAL_TARGETS_SPAWNS) {
        if (this.rivalsDefeatedIds.includes(rv.id)) continue;
        const pos = this.city.gtaWorld.getRivalWorldPos(rv.id);
        if (!pos) continue;
        const rdx = b.mesh.position.x - pos.x;
        const rdz = b.mesh.position.z - pos.z;
        if (Math.hypot(rdx, rdz) < 1.05 && b.mesh.position.y < 2.6) {
          b.life = 0;
          b.mesh.visible = false;
          this.markRivalDefeated(rv.id, pos.x, pos.z);
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // Check hit against citizens & homeowners (ONLY turn hostile when player attacks them!)
      for (const npc of this.pedestrians) {
        if (npc.downTimer > 0) continue;
        const dx = b.mesh.position.x - npc.group.position.x;
        const dy = b.mesh.position.y - (npc.group.position.y + 1.05);
        const dz = b.mesh.position.z - npc.group.position.z;
        if (Math.hypot(dx, dz) < 0.72 && Math.abs(dy) < 1.15) {
          b.life = 0;
          b.mesh.visible = false;
          npc.hp -= 1;
          npc.hitFlash = 1.0;
          npc.hostile = true;
          npc.aggroTimer = 10.0;
          this.raiseWantedLevel(1);
          this.emitCoinBurst(npc.group.position.x, npc.group.position.y + 1.2, npc.group.position.z);
          this.audio.playTargetHit();
          if (npc.hp <= 0) {
            npc.downTimer = 12.0;
            this.CollectCoin();
            this.CollectCoin();
          }
          hit = true;
          break;
        }
      }
      if (hit) continue;

      // Check PvP tag against live multiplayer players
      for (const [id, remote] of this.remoteAvatars.entries()) {
        if (remote.vehicle !== 'foot') continue;
        const dx = b.mesh.position.x - remote.root.position.x;
        const dy = b.mesh.position.y - (remote.root.position.y + 1.05);
        const dz = b.mesh.position.z - remote.root.position.z;
        if (Math.hypot(dx, dz) < 0.75 && Math.abs(dy) < 1.2) {
          b.life = 0;
          b.mesh.visible = false;
          this.raiseWantedLevel(1);
          this.emitCoinBurst(remote.root.position.x, remote.root.position.y + 1.2, remote.root.position.z);
          this.audio.playTargetHit();
          this.multiplayer?.sendHit(id, 12);
          break;
        }
      }
    }
  }

  private updateCamera(dt: number): void {
    // Cinematic orbiting camera during GTA Story cutscenes!
    if (this.activeCutsceneState && this.phase === 'playing') {
      const cp = this.activeCutsceneState.checkpoint;
      const focusX = this.playerX * 0.35 + cp.targetX * 0.65;
      const focusZ = this.playerZ * 0.35 + cp.targetZ * 0.65;
      const orbitDist = cp.cameraHint === 'aerial' ? 38 : cp.cameraHint === 'skyline' ? 28 : 16;
      const orbitH = cp.cameraHint === 'aerial' ? 22 : cp.cameraHint === 'low_hero' ? 4.2 : 11;
      const ang = this.elapsed * 0.28;
      _camTargetPos.set(focusX + Math.sin(ang) * orbitDist, orbitH, focusZ + Math.cos(ang) * orbitDist);
      this.camera.position.lerp(_camTargetPos, Math.min(1, dt * 2.5));
      this.camera.lookAt(focusX, cp.cameraHint === 'skyline' ? 14 : 3.2, focusZ);
      return;
    }

    const preset = this.cameraPreset;
    let dist = 9.2;
    let height = 4.2 + Math.sin(this.camPitch) * 3.4;
    let lookHeight = 1.65;
    let targetFov = 58;

    if (this.activeVehicle === 'car') {
      dist = preset === 'street' ? 7.2 : preset === 'overhead' ? 20 : 10.8;
      height = preset === 'street' ? 3.2 : preset === 'overhead' ? 20 : 4.6;
      lookHeight = 1.3;
      targetFov = 60 + Math.min(Math.abs(this.carSpeed) * 0.42, 13);
    } else if (this.activeVehicle === 'truck') {
      dist = preset === 'street' ? 12.5 : preset === 'overhead' ? 34 : 17.5;
      height = preset === 'street' ? 5.2 : preset === 'overhead' ? 30 : 7.2;
      lookHeight = 2.6;
      targetFov = 62 + Math.min(Math.abs(this.activeTruck?.speed ?? 0) * 0.35, 11);
    } else if (this.activeVehicle === 'bicycle') {
      dist = preset === 'street' ? 4.8 : preset === 'overhead' ? 16 : 6.8;
      height = preset === 'street' ? 2.2 : preset === 'overhead' ? 14 : 3.2;
      lookHeight = 1.25;
      targetFov = 62;
    } else if (this.activeVehicle === 'train') {
      // Crisp inside-coach window view riding smoothly down the snowy 930m Express Railway!
      const ts = this.city.newCities.getTrainState();
      this.camera.position.set(ts.x - ts.dir * 28, 3.0, ts.z + 0.2);
      this.camera.lookAt(ts.x + ts.dir * 28, 2.7, ts.z + 2.2);
      if (Math.abs(this.camera.fov - 68) > 0.2) {
        this.camera.fov = 68;
        this.camera.updateProjectionMatrix();
      }
      return;
    } else if (this.activeVehicle === 'airliner') {
      const src =
        this.airlinerAutoFlight && this.activeAirliner
          ? this.activeAirliner
          : this.dockedAirlinerRef;
      if (src) {
        const fwdX = Math.sin(src.yaw);
        const fwdZ = Math.cos(src.yaw);
        // Right-handed Y-up: fwd × up = (-cos(yaw), 0, sin(yaw)) = RIGHT; opposite = LEFT
        const rightX = -Math.cos(src.yaw);
        const rightZ = Math.sin(src.yaw);
        const isCockpit = this.airlinerViewMode === 'cockpit';
        const isRight = this.airlinerViewMode === 'window_right';
        const sideSign = isRight ? 1 : -1;

        let cx = src.x;
        let cy = src.y + 1.55;
        let cz = src.z;
        let lx = src.x + fwdX * 42;
        let ly = src.y - 1.8;
        let lz = src.z + fwdZ * 42;
        let desiredFov = 70;

        if (isCockpit) {
          // Pilot cockpit windshield looking straight down the flight path / runway
          cx = src.x + fwdX * 12.8;
          cy = src.y + 1.65;
          cz = src.z + fwdZ * 12.8;
          lx = src.x + fwdX * 72;
          ly = src.y - (this.airlinerAutoFlight ? 4.2 : 1.0);
          lz = src.z + fwdZ * 72;
          desiredFov = 72;
        } else {
          // Direct panoramic passenger Window Seat framing the jet wing, engine & snowy city below
          cx = src.x + fwdX * 2.2 + rightX * sideSign * 2.28;
          cy = src.y + 0.78;
          cz = src.z + fwdZ * 2.2 + rightZ * sideSign * 2.28;
          lx = src.x + fwdX * 16 + rightX * sideSign * 28;
          ly = src.y - (this.airlinerAutoFlight ? 4.6 : 0.8);
          lz = src.z + fwdZ * 16 + rightZ * sideSign * 28;
          desiredFov = 68;
        }

        const k = Math.min(1, dt * 8);
        this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, cx, k);
        this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, cy, k);
        this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, cz, k);
        this.camera.lookAt(lx, ly, lz);
        if (Math.abs(this.camera.fov - desiredFov) > 0.2) {
          this.camera.fov = desiredFov;
          this.camera.updateProjectionMatrix();
        }
      }
      return;
    } else if (this.activeVehicle === 'plane') {
      dist = preset === 'street' ? 10.5 : preset === 'overhead' ? 26 : 14.5;
      height = preset === 'street' ? 3.8 : preset === 'overhead' ? 24 : 5.6;
      lookHeight = 1.8;
      targetFov = 62 + this.planeThrottle * 14;
    } else {
      if (this.insideHouse) {
        // Clear elevated dollhouse view inside houses with roof hidden
        dist = 7.4;
        height = 7.6;
        lookHeight = 1.0;
      } else if (preset === 'street') {
        dist = 4.6;
        height = 2.15 + Math.sin(this.camPitch) * 1.1;
        lookHeight = 1.55;
      } else if (preset === 'far') {
        dist = 18.5;
        height = 7.4 + Math.sin(this.camPitch) * 4.5;
        lookHeight = 1.5;
      } else if (preset === 'overhead') {
        dist = 32.0;
        height = 34.0;
        lookHeight = 0.6;
      }
      if (this.isSprinting && this.phase === 'playing') targetFov = 67;
      if (this.turboRemainingSec > 0 && this.phase === 'playing') targetFov = 80;
    }

    if (this.phase === 'title') {
      dist = 13.8;
      height = 5.8;
      lookHeight = 1.5;
      targetFov = 58;
    }

    // First-person eye-level view inside ANY house/building OR manually toggled!
    const useFirstPersonEyes =
      this.activeVehicle === 'foot' &&
      this.phase === 'playing' &&
      (this.isScoped || this.insideHouse !== null || this.firstPersonManual);

    if (this.activeVehicle === 'foot') {
      this.playerRig.root.visible = !useFirstPersonEyes;
    }

    if (useFirstPersonEyes) {
      const forwardX = -Math.sin(this.camYaw);
      const forwardZ = -Math.cos(this.camYaw);
      _camTargetPos.set(
        this.playerX + forwardX * (this.isScoped ? 0.55 : 0.22),
        this.playerY + 1.56,
        this.playerZ + forwardZ * (this.isScoped ? 0.55 : 0.22)
      );
      _camLookAt.set(
        this.playerX + forwardX * 28,
        this.playerY + 1.56 - Math.sin(this.camPitch) * 26,
        this.playerZ + forwardZ * 28
      );
      targetFov = this.isScoped ? 28 : 72;
    } else {
      // Full 360° Up/Down/Left/Right spherical orbit so looking UP shows sky/towers and DOWN shows streets/rooftops!
      const horizDist = Math.max(2.6, dist * Math.cos(this.camPitch * 0.75));
      const orbitY = this.camPitch < 0
        ? Math.max(0.85, 2.3 + Math.sin(this.camPitch) * 1.45)
        : height + Math.sin(this.camPitch) * Math.max(3.5, dist * 0.45);
      _camTargetPos.set(
        this.playerX + Math.sin(this.camYaw) * horizDist,
        this.playerY + orbitY,
        this.playerZ + Math.cos(this.camYaw) * horizDist
      );

      if (this.cameraShake > 0.01) {
        const s = this.cameraShake * 0.28;
        _camTargetPos.x += (Math.random() - 0.5) * s;
        _camTargetPos.y += (Math.random() - 0.5) * s;
      }

      const lookUpOffset = this.camPitch < 0 ? -Math.sin(this.camPitch) * 16 : 0;
      _camLookAt.set(this.playerX, this.playerY + lookHeight + lookUpOffset, this.playerZ);
    }

    const smooth = useFirstPersonEyes ? 28 : (this.isSoftwareGl ? 10 : 8.5);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camTargetPos.x, smooth, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camTargetPos.y, smooth, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camTargetPos.z, smooth, dt);

    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 7, dt);
      this.camera.updateProjectionMatrix();
    }

    this.camera.lookAt(_camLookAt);
  }

  private pushHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 65) return;
    this.lastHudPush = now;

    const activeJob = this.transportState.activeJobId
      ? CARGO_CONTRACTS.find((c) => c.id === this.transportState.activeJobId) ?? null
      : null;
    const dropoffDock = activeJob
      ? TRANSPORT_DOCKS.find((d) => d.id === activeJob.dropoffId) ?? null
      : null;
    const jobDist = dropoffDock
      ? Math.round(Math.hypot(this.playerX - dropoffDock.x, this.playerZ - dropoffDock.z))
      : 0;
    const jobPayout = activeJob
      ? computeDeliveryPayout(activeJob, this.transportState, this.transportState.jobTimeLeft)
      : 0;

    const activeStory = this.storyActive
      ? getActiveStoryCheckpoint(this.storyChapterIndex, this.completedStoryCheckpointIds)
      : null;

    this.onHudUpdate({
      phase: this.phase,
      mode: this.mode,
      worldMode: this.worldMode,
      currentRegion: this.currentRegion,
      ownedBusinesses: this.ownedBusinesses.slice(),
      timeMode: this.timeMode,
      weatherMode: this.weatherMode,
      isDancing: this.isDancing,
      isFlyingHelicopter: this.isFlyingHelicopter,
      firstPersonManual: this.firstPersonManual,
      bankBalance: this.bankBalance,
      ownedGuns: this.ownedGuns.slice(),
      equippedGunId: this.equippedGunId,
      completedMissions: this.completedMissions.slice(),
      activeVehicle: this.activeVehicle,
      nearbyVehicle: this.nearbyVehicle,
      nearbyVehicleName: this.nearbyVehicleName,
      isGamePaused: this.IsGamePaused,
      coins: this.Coins,
      wave: this.wave,
      waveCollected: this.waveCollected,
      waveTotal: this.coinsList.length,
      bestCoins: this.bestCoins,
      speedCmPerSec: Math.round(this.currentSpeedMeters * 100),
      speedKmh: Math.round(this.currentSpeedMeters * 3.6),
      altitudeMeters: Math.max(0, Math.round(this.planeY)),
      throttle: this.planeThrottle,
      isSprinting: this.isSprinting,
      isGrounded: this.activeVehicle === 'car' ? this.carGrounded : this.activeVehicle === 'plane' ? !this.planeAirborne : this.isGrounded,
      combo: this.combo,
      comboTimer: this.comboTimer / COMBO_WINDOW,
      timeRemaining: this.timeRemaining,
      elapsedTime: this.runElapsed,
      walkSpeed: this.WalkSpeed,
      sprintSpeed: this.SprintSpeed,
      cameraPreset: this.cameraPreset,
      muted: this.audio.isMuted(),
      lastCoinTime: this.lastCoinTime,
      hitFlash: this.hitFlash,
      hurtFlash: this.hurtFlash,
      hp: Math.round(this.hp),
      maxHp: MAX_HP,
      wantedLevel: this.police.wantedLevel,
      bustedFlash: this.bustedFlash,
      insideHouseName: this.insideBuildingLabel,
      highwayKm: this.highwayKm,
      activeAirlinerName: this.airlinerAutoFlight
        ? (this.activeAirliner?.route.name ?? 'Auto-Flight Airliner')
        : (this.dockedAirlinerRef?.name ?? this.activeAirliner?.route.name ?? null),
      airlinerViewMode: this.airlinerViewMode,
      airlinerAutoFlight: this.airlinerAutoFlight,
      multiplayerConnected: this.multiplayerConnected,
      onlinePlayers: this.onlinePlayers,
      roomId: this.roomId,
      playerName: this.playerName,
      isScoped: this.isScoped,
      isRidingBike: this.isRidingBike,
      activeJobId: this.transportState.activeJobId,
      activeJobTitle: activeJob?.title ?? null,
      activeJobCargo: activeJob?.cargo ?? null,
      activeJobStage: this.transportState.jobStage,
      activeJobTargetName: dropoffDock?.shortName ?? null,
      activeJobDistanceM: jobDist,
      activeJobTimeLeft: Math.round(this.transportState.jobTimeLeft),
      activeJobPayout: jobPayout,
      ownedFleetIds: this.transportState.ownedFleetIds.slice(),
      truckEngineLevel: this.transportState.engineLevel,
      truckCargoLevel: this.transportState.cargoLevel,
      deliveriesCompleted: this.transportState.deliveriesCompleted,
      transportTotalEarned: this.transportState.totalEarned,
      roadFatalities: this.transportState.roadFatalities,
      rupees: this.rupees,
      playerX: Math.round(this.playerX),
      playerZ: Math.round(this.playerZ),
      nearbyShopkeeperId: this.nearbyShopkeeper?.id ?? null,
      nearbyShopkeeperName: this.nearbyShopkeeper?.name ?? null,
      nearbyShopkeeperRole: this.nearbyShopkeeper?.role ?? null,
      nearbyShopkeeperBuilding: this.nearbyShopkeeper?.buildingName ?? null,
      activeShopMissionId: this.activeShopMission?.id ?? null,
      activeShopMissionTitle: this.activeShopMission?.title ?? null,
      activeShopMissionType: this.activeShopMission?.type ?? null,
      activeShopMissionDifficulty: this.activeShopMission?.difficulty ?? null,
      activeShopMissionRewardInr: this.activeShopMission?.rewardInr ?? 0,
      activeShopMissionTargetName: this.activeShopMission?.targetName ?? null,
      activeShopMissionTargetX: this.activeShopMission?.targetX ?? 0,
      activeShopMissionTargetZ: this.activeShopMission?.targetZ ?? 0,
      activeShopMissionDistanceM: this.activeShopMission
        ? Math.round(
            Math.hypot(
              this.playerX - this.activeShopMission.targetX,
              this.playerZ - this.activeShopMission.targetZ
            )
          )
        : 0,
      completedShopMissionIds: this.completedShopMissionIds.slice(),
      missionHistory: this.missionHistory.slice(),
      pendingMissionReward: this.pendingMissionReward,
      ownedRupeeBusinessIds: this.ownedRupeeBusinessIds.slice(),
      hasSavedGame: this.hasSavedGame,
      lastSavedAt: this.lastSavedAt,
      graphicsQuality: this.graphicsQuality,
      storyChapterIndex: this.storyChapterIndex,
      completedStoryCheckpointIds: this.completedStoryCheckpointIds.slice(),
      activeStoryChapterTitle: activeStory?.chapter.title ?? null,
      activeStoryCheckpointTitle: activeStory?.checkpoint.title ?? null,
      activeStoryTargetName: activeStory?.checkpoint.targetName ?? null,
      activeStoryTargetX: activeStory?.checkpoint.targetX ?? 0,
      activeStoryTargetZ: activeStory?.checkpoint.targetZ ?? 0,
      activeStoryDistanceM: activeStory
        ? Math.round(
            Math.hypot(
              this.playerX - activeStory.checkpoint.targetX,
              this.playerZ - activeStory.checkpoint.targetZ
            )
          )
        : 0,
      purchasedItemIds: this.purchasedItemIds.slice(),
      shopkeeperEarnings: { ...this.shopkeeperEarnings },
      nearbyOpenShopId: this.nearbyOpenShopId,
      nearbyOpenShopName: this.nearbyOpenShopName,
      inPrison: this.inPrison,
      prisonWorkProgress: this.prisonWorkProgress,
      prisonRemainingSec: Math.round(this.prisonRemainingSec),
      prisonEscapeActive: this.prisonEscapeActive,
      storyChoices: { ...this.storyChoices },
      storyScores: { ...this.storyScores },
      storyEndingTitle: resolveStoryEnding(this.storyScores).title,
      storyVoiceEnabled: this.storyVoiceEnabled,
      activeCutscene: this.activeCutsceneState
        ? (() => {
            const cs = this.activeCutsceneState!;
            const lines = cs.mode === 'outro' ? (cs.checkpoint.outroDialogue ?? cs.checkpoint.dialogue) : cs.checkpoint.dialogue;
            const line = lines[Math.min(cs.lineIndex, lines.length - 1)];
            const showChoice = cs.lineIndex === lines.length - 1 && Boolean(cs.checkpoint.choice) && !this.storyChoices[cs.checkpoint.id];
            return {
              chapterNumber: cs.chapterNumber,
              missionTitle: cs.checkpoint.title,
              speaker: line.speaker,
              role: line.role,
              text: line.text,
              lineIndex: cs.lineIndex,
              totalLines: lines.length,
              isTwist: Boolean(cs.checkpoint.isTwist),
              choicePrompt: showChoice ? cs.checkpoint.choice!.prompt : null,
              choiceOptions: showChoice
                ? cs.checkpoint.choice!.options.map((o) => ({
                    id: o.id,
                    label: o.label,
                    description: o.description,
                    bonusInr: o.bonusInr,
                  }))
                : [],
            };
          })()
        : null,
      ownedPropertyIds: this.ownedPropertyIds.slice(),
      ownedDecorIds: this.ownedDecorIds.slice(),
      hiredEmployees: { ...this.hiredEmployees },
      completedCatalogMissionIds: this.completedCatalogMissionIds.slice(),
      activeCatalogMissionId: this.activeCatalogMission?.id ?? null,
      activeCatalogMissionTitle: this.activeCatalogMission?.title ?? null,
      activeCatalogMissionRewardInr: this.activeCatalogMission?.rewardInr ?? 0,
      activeCatalogMissionTargetName: this.activeCatalogMission?.targetName ?? null,
      activeCatalogMissionDistanceM: this.activeCatalogMission
        ? Math.round(
            Math.hypot(
              this.playerX - this.activeCatalogMission.targetX,
              this.playerZ - this.activeCatalogMission.targetZ
            )
          )
        : 0,
      gangName: this.gangName,
      activeAd: this.activeAd,
      nextAdInSec: Math.max(0, Math.round(this.nextAdTimerSec)),
      ...(() => {
        const at = this.getCurrentArrowTarget();
        if (!at) {
          return {
            missionArrowAngleRad: null,
            missionArrowTargetName: null,
            missionArrowDistanceM: 0,
            missionArrowRewardInr: 0,
            missionProgressLabel: null,
            missionProgressPct: null,
          };
        }
        const dx = at.x - this.playerX;
        const dz = at.z - this.playerZ;
        const worldBearing = Math.atan2(dx, dz);
        const rel = this.camYaw + Math.PI - worldBearing;
        return {
          missionArrowAngleRad: rel,
          missionArrowTargetName: at.name,
          missionArrowDistanceM: Math.round(Math.hypot(dx, dz)),
          missionArrowRewardInr: at.rewardInr,
          missionProgressLabel: at.progressLabel ?? null,
          missionProgressPct: typeof at.progressPct === 'number' ? at.progressPct : null,
        };
      })(),
      missionGiverApproaching: this.missionGiverActive,
      missionGiverDistanceM: this.missionGiverActive
        ? Math.round(Math.hypot(this.playerX - this.missionGiverX, this.playerZ - this.missionGiverZ))
        : 0,
      incomingMissionOffer: this.incomingMissionOffer,
      activeCompanionId: this.activeCompanionId,
      friendIds: this.friendIds.slice(),
      turboRemainingSec: Number(this.turboRemainingSec.toFixed(1)),
      turboCooldownSec: Number(this.turboCooldownSec.toFixed(1)),
      flyingMode: this.flyingMode,
      ammo: this.ammo,
      maxAmmo: this.maxAmmo,
      reloading: this.reloadTimer > 0,
      nearHospital:
        Math.hypot(this.playerX - HOSPITAL_COMPLEX.centerX, this.playerZ - HOSPITAL_COMPLEX.centerZ) <
        HOSPITAL_COMPLEX.healRadius + 6,
      nearCinema:
        Math.hypot(this.playerX - CINEMA_HALL_COMPLEX.centerX, this.playerZ - CINEMA_HALL_COMPLEX.centerZ) <
        CINEMA_HALL_COMPLEX.enterRadius + 6,
      nearBankAtm:
        Math.hypot(this.playerX - RESERVE_BANK.centerX, this.playerZ - RESERVE_BANK.centerZ) < 26,
      unlockedRewards: this.unlockedRewards.slice(),
      latestReward: this.latestReward,
      webglError: this.webglError,
    });
  }

  private markRivalDefeated(id: string, x: number, z: number): void {
    if (this.rivalsDefeatedIds.includes(id)) return;
    this.rivalsDefeatedIds.push(id);
    this.city.gtaWorld.setRivalDown(id, true);
    this.emitCoinBurst(x, 1.3, z);
    this.audio.playTargetHit();
    this.raiseWantedLevel(1);
    if (this.rivalsDefeatedIds.length >= RIVAL_TARGETS_SPAWNS.length) {
      this.activeChallenge = null;
      this.city.infiniteWorld.setMissionBeacon(false);
      this.rupees += 250_000;
      this.pendingMissionReward = {
        id: `rivals_${Date.now()}`,
        title: 'All 3 Syndicate Enforcers Defeated!',
        difficulty: 'hard',
        rewardInr: 250_000,
      };
      this.audio.playWaveClear();
      this.saveFullGame();
    }
    this.pushHud(true);
  }

  public dispose(): void {
    this.disposed = true;
    this.saveFullGame();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('beforeunload', this.handleAutoSaveEvent);
    window.removeEventListener('pagehide', this.handleAutoSaveEvent);
    document.removeEventListener('visibilitychange', this.handleAutoSaveEvent);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleOrientationChange);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);

    if (this.renderer) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('webglcontextlost', this.handleContextLost);
      dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
      if (dom.parentElement === this.container) {
        this.container.removeChild(dom);
      }
      this.renderer.dispose();
    }

    this.coinRimGeo?.dispose();
    this.coinCoreGeo?.dispose();
    this.coinHaloGeo?.dispose();
    this.coinGoldMat?.dispose();
    this.coinRimMat?.dispose();
    this.coinHaloMat?.dispose();
    this.sparkGeo?.dispose();
    this.sparkMat?.dispose();
    this.puffGeo?.dispose();
    this.puffMat?.dispose();
    this.boltGeo?.dispose();
    this.boltMat?.dispose();

    this.multiplayer?.dispose();
    for (const a of this.remoteAvatars.values()) {
      a.dispose();
    }
    this.remoteAvatars.clear();
    disposePedestrians(this.pedestrians);
    this.police?.dispose();
    this.playerRig?.dispose();
    this.carRig?.dispose();
    this.bikeRig?.dispose();
    this.planeRig?.dispose();
    this.helicopterRig?.dispose();
    this.ambientPlane?.dispose();
    this.city?.dispose();
    this.textures?.dispose();
    this.audio.dispose();
  }
}
