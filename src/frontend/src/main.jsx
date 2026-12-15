import {checkDoor} from './checkDoor.js';
import DoorStudy from './DoorStudy.jsx';
import TransportIndex from './TransportIndex.jsx';
import {loosePlan,steelEntry,arkGrid,arkRooms,arkDefaults,arkLoads,distributeArk} from "./arkPlan.js";

import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertTriangle,
  Boxes,
  FileDown,
  Gauge,
  HelpCircle,
  Layers,
  Minus,
  Package,
  Plus,
  Ruler,
  RotateCw,
  Scale,
  Settings2,
  Shield,
  Warehouse,
  X
} from "lucide-react";
import "./styles.css";
import "./ark.css";

const Container3DScene = lazy(() => import("./Container3DView.jsx"));

const loadTypes = {
  drum210: {
    label: "210L tønner",
    shortLabel: "210L",
    dimensions: "Ø610 x H877 mm",
    size: { length: 0.61, width: 0.61, height: 0.877 },
    drumEq: 1,
    defaultWeight: 330,
    defaultDose: 0.12,
    packKey: "drum",
    shareKey: "drum"
  },
  steel1: {
    label: "Stålkasse variant 1",
    shortLabel: "V1",
    dimensions: "2.8 x 1.35 x 1.1 m",
    size: { length: 2.8, width: 1.35, height: 1.1 },
    drumEq: 6,
    defaultWeight: 3000,
    defaultDose: 0.35,
    packKey: "steel",
    shareKey: "steel"
  },
  steel2: {
    label: "Stålkasse variant 2",
    shortLabel: "V2",
    dimensions: "2.1 x 1.35 x 1.1 m",
    size: { length: 2.1, width: 1.35, height: 1.1 },
    drumEq: 5,
    defaultWeight: 3000,
    defaultDose: 0.35,
    packKey: "steel",
    shareKey: "steel"
  },
  steel3: {
    label: "Stålkasse variant 3",
    shortLabel: "V3",
    dimensions: "2.1 x 2.7 x 1.1 m",
    size: { length: 2.1, width: 2.7, height: 1.1 },
    drumEq: 8,
    defaultWeight: 3000,
    defaultDose: 0.35,
    packKey: "steel",
    shareKey: "steel"
  },
  steel4: {
    label: "Stålkasse variant 4",
    shortLabel: "V4",
    dimensions: "2.4 x 2.1 x 1.1 m",
    size: { length: 2.4, width: 2.1, height: 1.1 },
    drumEq: 7,
    defaultWeight: 3000,
    defaultDose: 0.35,
    packKey: "steel",
    shareKey: "steel"
  },
  kokille: {
    label: "Kokille",
    shortLabel: "Kokille",
    dimensions: "1.2 x 0.8 x 0.9 m",
    size: { length: 1.2, width: 0.8, height: 0.9 },
    drumEq: 2,
    defaultWeight: 1800,
    defaultDose: 0.8,
    packKey: "kokille",
    shareKey: "kokille"
  }
};

const containerTypes = {
  iso20: {
    label: "20' ISO",
    shortLabel: "20' ISO",
    length: 6.058,
    width: 2.438,
    height: 2.591,
    usableLength: 5.867,
    usableWidth: 2.350,
    usableHeight: 2.390,
    tare: 2200
  },
  iso10: {
    label: "10' ISO",
    shortLabel: "10' ISO",
    length: 2.991,
    width: 2.438,
    height: 2.591,
    usableLength: 2.831,
    usableWidth: 2.350,
    usableHeight: 2.390,
    tare: 1300
  },
  algeco10htbk2: {
    label: "10' Hard Top BK2",
    shortLabel: "10' HT BK2",
    length: 3.029,
    width: 2.438,
    height: 2.591,
    usableLength: 2.900,
    usableWidth: 2.350,
    usableHeight: 2.251,
    tare: 1350,
    topOpeningLength: 2.713,
    topOpeningWidth: 2.230,
    payloadEstimateMin: 8000,
    payloadEstimateMax: 10000,
    roofIntrusions: [
      { side: "left", width: 0.100, drop: 0.065, offsetFromWall: 0 },
      { side: "right", width: 0.100, drop: 0.065, offsetFromWall: 0 }
    ],
    notes: "Foreløpig modell basert på leverandørtegning. Payload og detaljer må verifiseres mot fabrikkdata."
  },
  hardtop10hhbk2: {
    label: "10' HH Hard Top BK2",
    shortLabel: "10' HH BK2",
    length: 2.991,
    width: 2.438,
    height: 1.450,
    usableLength: 2.831,
    usableWidth: 2.350,
    usableHeight: 1.223,
    tare: 1520,
    maxGross: 10160,
    payload: 8640,
    stackingTestLoad: 36576,
    stackingTestLoadPerPost: 36576,
    maxCertifiedStackHeight: 9,
    insideCubicCapacity: 8.13,
    topOpeningWidth: 2.230,
    topOpeningLength: 2.713,
    doorOpeningWidth: 2.338,
    doorOpeningHeight: 1.042,
    doorOpeningTolerance: 0.005,
    hardTop: true,
    bk2: true,
    halfHeight: true,
    drawingBased: true,
    specification: "TOC-568-1, July 21, 2026",
    roofIntrusions: [
      { side: "left", inwardDepth: 0.100, verticalDrop: 0.065, openingInsetApprox: 0.060, lipDetailApprox: 0.086 },
      { side: "right", inwardDepth: 0.100, verticalDrop: 0.065, openingInsetApprox: 0.060, lipDetailApprox: 0.086 }
    ],
    notes: "Mål og vektdata er hentet fra Technical Specification TOC-568-1. Innlastingsmetode, laststabling og løfteredskap må verifiseres for faktisk drift."
  },
  hardtop10hh: {
    label: "10' HH Hard Top",
    shortLabel: "10' HH HT",
    length: 2.991,
    width: 2.438,
    height: 1.450,
    usableLength: 2.831,
    usableWidth: 2.350,
    usableHeight: 1.223,
    tare: 1300,
    maxGross: 10000,
    payload: 8700,
    topOpeningLength: 2.713,
    topOpeningWidth: 2.230,
    doorOpeningWidth: 2.340,
    doorOpeningHeight: 0.850,
    hardTop: true,
    halfHeight: true,
    drawingBased: true,
    roofProfile: "hardtop10hh",
    roofIntrusions: [
      { side: "left", inwardDepth: 0.100, verticalDrop: 0.065, openingInsetApprox: 0.060, lipDetailApprox: 0.086, lowerBoxDepth: 0.065 },
      { side: "right", inwardDepth: 0.100, verticalDrop: 0.065, openingInsetApprox: 0.060, lipDetailApprox: 0.086, lowerBoxDepth: 0.065 }
    ],
    notes: "Basert på leverandørens 10ft Half Height Container with hard top GA drawing. Endelige data må verifiseres mot leverandør."
  },
  iso15: {
    label: "15' spesial",
    shortLabel: "15' spesial",
    length: 4.572,
    width: 2.438,
    height: 2.591,
    usableLength: 4.380,
    usableWidth: 2.350,
    usableHeight: 2.390,
    tare: 1700
  },
  iso15hh: {
    label: "15' half-height spesial",
    shortLabel: "15' HH",
    length: 4.572,
    width: 2.438,
    height: 0.990,
    usableLength: 4.380,
    usableWidth: 2.350,
    usableHeight: 0.880,
    tare: 1400
  },
  iso10hh: {
    label: "10' half-height",
    shortLabel: "10' HH",
    length: 2.991,
    width: 2.438,
    height: 0.990,
    usableLength: 2.831,
    usableWidth: 2.350,
    usableHeight: 0.880,
    tare: 1150
  }
};

const optionalConstraints = {
  grossWeight: { label: "Maks bruttovekt per container" },
  dose: { label: "Scenario · sum kontaktdoserater" },
  trailer: { label: "Maks trailerlast" },
  drumPacking: { label: "Maks 210L per container" },
  steelPacking: { label: "Maks stålkasser per container" },
  kokillePacking: { label: "Maks kokiller per container" }
};

const separatorWidth = 0.5;
const settingsStoragePrefix = "lagerbygg-iii:v1:";

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const savedValue = window.localStorage.getItem(`${settingsStoragePrefix}${key}`);
      return savedValue === null ? initialValue : JSON.parse(savedValue);
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(`${settingsStoragePrefix}${key}`, JSON.stringify(value));
    } catch {
      // Simulatoren skal fortsatt fungere dersom nettleseren blokkerer lokal lagring.
    }
  }, [key, value]);

  return [value, setValue];
}

const rooms = [
  {
    key: "lager1",
    label: "Lager 1",
    x: 0,
    width: 16.85,
    baseLength: 24.115,
    usableLength: 24.115,
    obstructions: [
      { key: "personsluse1", label: "Personsluse 1", x: 16.85 - 4.85, y: 24.115 - 1.8, width: 4.85, length: 1.8, type: "yellow" }
    ]
  },
  {
    key: "lager2",
    label: "Lager 2",
    x: 16.85 + separatorWidth,
    width: 16.85,
    usableLength: 29,
    extendedLength: 34,
    obstructions: [
      { key: "forrom-sluse", label: "Forrom / sluse", x: 0, y: 34 - 11.985, width: 5.15, length: 11.985, type: "yellow" }
    ],
    extension: { key: "rosa-felt", label: "Rosa felt", x: 0, y: 29, width: 16.85, length: 5, type: "pink" }
  }
];

function rectanglesOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.length &&
    a.y + a.length > b.y
  );
}

function rectangleIntersectionArea(a, b) {
  const overlapWidth = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const overlapLength = Math.max(0, Math.min(a.y + a.length, b.y + b.length) - Math.max(a.y, b.y));
  return overlapWidth * overlapLength;
}

function buildRoomSlotGrid({ room, storageLength, containerPlacement, wallClearance, doorClearance, aisleGap, includeMarkedAreas, transportAisleWidth }) {
  const footprint = { length: containerPlacement.length + aisleGap, width: containerPlacement.width + aisleGap };
  const clearWidth = Math.max(0, room.width - wallClearance * 2);
  const clearLength = Math.max(0, storageLength - doorClearance);
  const cols = Math.max(0, Math.floor(clearLength / footprint.length));
  const boundedAisleWidth = Math.min(clearWidth, Math.max(0, transportAisleWidth));
  const aisleStart = wallClearance + (clearWidth - boundedAisleWidth) / 2;
  const transportAisle = boundedAisleWidth > 0
    ? { x: aisleStart, y: wallClearance, width: boundedAisleWidth, length: clearLength }
    : null;
  const lateralZones = transportAisle
    ? [
        { x: wallClearance, width: Math.max(0, transportAisle.x - wallClearance) },
        { x: transportAisle.x + transportAisle.width, width: Math.max(0, room.width - wallClearance - transportAisle.x - transportAisle.width) }
      ]
    : [{ x: wallClearance, width: clearWidth }];
  const slots = [];
  let rows = 0;

  lateralZones.forEach((zone, zoneIndex) => {
    const zoneRows = Math.max(0, Math.floor(zone.width / footprint.width));
    const centeredOffset = Math.max(0, (zone.width - zoneRows * footprint.width) / 2);
    rows += zoneRows;
    for (let col = 0; col < cols; col += 1) {
      for (let row = 0; row < zoneRows; row += 1) {
        const rectangle = {
          x: zone.x + centeredOffset + row * footprint.width,
          y: wallClearance + col * footprint.length,
          width: containerPlacement.width,
          length: containerPlacement.length
        };
        const blockedBy = (room.obstructions || []).find((obstruction) => rectanglesOverlap(rectangle, obstruction)) || null;
        slots.push({
          key: `${room.key}-${col}-${zoneIndex}-${row}`,
          ...rectangle,
          blockedBy,
          blocked: !includeMarkedAreas && Boolean(blockedBy)
        });
      }
    }
  });

  const effectiveArea = lateralZones.reduce((total, zone) => {
    const zoneArea = { x: zone.x, y: wallClearance, width: zone.width, length: clearLength };
    const obstructedArea = includeMarkedAreas
      ? 0
      : (room.obstructions || []).reduce((sum, obstruction) => sum + rectangleIntersectionArea(zoneArea, obstruction), 0);
    return total + Math.max(0, zone.width * clearLength - obstructedArea);
  }, 0);

  return { slots, cols, rows, clearWidth, clearLength, effectiveArea, transportAisle };
}

const reportWarehouseScenarioDefinitions = [
  {
    key: "basis",
    label: "Basisareal",
    subtitle: "Rosa felt og slusefelt er fratrukket lagerkapasiteten",
    includeMarkedAreas: false,
    useLager2Extension: false
  },
  {
    key: "pink",
    label: "Rosa felt inkludert",
    subtitle: "Rosa felt er lagerareal, mens forrom og personsluse er fratrukket",
    includeMarkedAreas: false,
    useLager2Extension: true
  },
  {
    key: "all",
    label: "Alle markerte felt inkludert",
    subtitle: "Rosa felt, forrom/sluse og personsluse inngår i beregnet lagerareal",
    includeMarkedAreas: true,
    useLager2Extension: true
  }
];

function buildReportWarehouseScenario(container, settings, definition) {
  const transportAisleWidth = settings.reserveAisle
    ? container.width + settings.aisleSideClearance * 2
    : 0;
  const placements = [
    { orientation: "standard", length: container.length, width: container.width },
    { orientation: "rotated", length: container.width, width: container.length }
  ];
  const candidates = placements.map((containerPlacement) => {
    const roomModels = rooms.map((room) => {
      const storageLength = room.key === "lager2" && definition.useLager2Extension ? room.extendedLength : room.usableLength;
      const displayLength = room.key === "lager1" ? room.baseLength : room.extendedLength;
      const grid = buildRoomSlotGrid({
        room,
        storageLength,
        containerPlacement,
        wallClearance: settings.wallClearance,
        doorClearance: settings.doorClearance,
        aisleGap: settings.containerGap,
        includeMarkedAreas: definition.includeMarkedAreas,
        transportAisleWidth
      });
      const blockedSlots = grid.slots.filter((slot) => slot.blocked);
      const floorSlots = grid.slots.length - blockedSlots.length;
      return {
        ...room,
        storageLength,
        displayLength,
        geometricSlots: grid.slots,
        grossSlots: grid.slots.length,
        blockedSlots,
        floorSlots,
        transportAisle: grid.transportAisle,
        effectiveArea: grid.effectiveArea,
        includeMarkedAreas: definition.includeMarkedAreas,
        useLager2Extension: definition.useLager2Extension
      };
    });
    return {
      containerPlacement,
      roomModels,
      totalFloorSlots: roomModels.reduce((sum, room) => sum + room.floorSlots, 0),
      totalGrossSlots: roomModels.reduce((sum, room) => sum + room.grossSlots, 0),
      totalBlockedSlots: roomModels.reduce((sum, room) => sum + room.blockedSlots.length, 0),
      totalEffectiveArea: roomModels.reduce((sum, room) => sum + room.effectiveArea, 0)
    };
  });
  const selected = candidates.reduce((best, candidate) => (
    !best || candidate.totalFloorSlots > best.totalFloorSlots ? candidate : best
  ), null);
  return {
    ...definition,
    ...selected,
    transportAisleWidth,
    planWidth: 16.85 * 2 + separatorWidth,
    planLength: 34
  };
}

function buildArchitecturalWarehouseReport(container, settings) {
  const scenarios = reportWarehouseScenarioDefinitions.map((definition) => buildReportWarehouseScenario(container, settings, definition));
  const referenceDefinition = reportWarehouseScenarioDefinitions[1];
  const buildAisleComparison = (overrides) => ({
    withoutAisle: buildReportWarehouseScenario(container, { ...settings, ...overrides, reserveAisle: false }, referenceDefinition).totalFloorSlots,
    withAisle: buildReportWarehouseScenario(container, { ...settings, ...overrides, reserveAisle: true }, referenceDefinition).totalFloorSlots
  });
  return {
    planWidth: 16.85 * 2 + separatorWidth,
    planLength: 34,
    scenarios,
    wallClearanceSeries: [0.2, 0.5, 1, 1.5].map((clearance) => ({
      label: `${clearance.toFixed(1)} m`,
      value: buildReportWarehouseScenario(container, { ...settings, wallClearance: clearance }, referenceDefinition).totalFloorSlots
    })),
    containerGapSeries: [0.1, 0.25, 0.5, 1].map((gap) => ({
      label: `${gap.toFixed(2)} m`,
      value: buildReportWarehouseScenario(container, { ...settings, containerGap: gap }, referenceDefinition).totalFloorSlots
    })),
    wallClearanceAisleComparison: [0.2, 0.5, 1, 1.5].map((clearance) => ({
      label: `${clearance.toFixed(1)} m`,
      clearance,
      ...buildAisleComparison({ wallClearance: clearance })
    })),
    containerGapAisleComparison: [0.1, 0.25, 0.5, 1].map((gap) => ({
      label: `${gap.toFixed(2)} m`,
      gap,
      ...buildAisleComparison({ containerGap: gap })
    }))
  };
}

function App() {
  const [planningMode, setPlanningMode] = usePersistentState("planningMode", "study");
  return <Simulator key={planningMode==="ark"?"ark":"original"} planningMode={planningMode} setPlanningMode={setPlanningMode}/>;
}
function Simulator({planningMode,setPlanningMode}){
  const ark=planningMode==="ark";
  const types=ark?{...loadTypes,steel2:{...loadTypes.steel2,label:"Nye stålkasser · variant 2",drumEq:6},legacy:{...loadTypes.steel2,label:"Eksisterende stålkasser",shortLabel:"Eks.",drumEq:6}}:loadTypes;
  function useSetting(key,fallback){
    return usePersistentState(ark?"ark2-"+key:key,ark?(arkDefaults[key]??fallback):fallback);
  }
  const [reserved,setReserved]=useSetting("reserved",[]);
  const [showSelection,setShowSelection]=useState(false);
  const [selectedStudyContainers, setSelectedStudyContainers] = useSetting("selectedStudyContainers", ["iso15", "iso15hh"]);
  const [heightLimit, setHeightLimit] = useSetting("heightLimit", 6.3);
  const [stackLimit, setStackLimit] = useSetting("stackLimit", 4);
  const [halfHeightStackLimit, setHalfHeightStackLimit] = useSetting("halfHeightStackLimit", 6);
  const [wallClearance, setWallClearance] = useSetting("wallClearance", 0.5);
  const [doorClearance, setDoorClearance] = useSetting("doorClearance", 0.9);
  const [aisleGap, setAisleGap] = useSetting("aisleGap", 0.8);
  const [reserveTransportAisle, setReserveTransportAisle] = useSetting("reserveTransportAisle", false);
  const [transportAisleSideClearance, setTransportAisleSideClearance] = useSetting("transportAisleSideClearance", 0.5);
  const [useLager2Extension, setUseLager2Extension] = useSetting("useLager2Extension", true);
  const [includeMarkedAreas, setIncludeMarkedAreas] = useSetting("includeMarkedAreas", false);
  const [rotateContainers, setRotateContainers] = useSetting("rotateContainers", false);
  const [containerGrossLimit, setContainerGrossLimit] = useSetting("containerGrossLimit", 24000);
  const [containerDoseLimit, setContainerDoseLimit] = useSetting("containerDoseLimit", 2);
  const [trailerLimit, setTrailerLimit] = useSetting("trailerLimit", 30000);
  const [rotateSteelBoxes, setRotateSteelBoxes] = useSetting("rotateSteelBoxes", false);
  const [optimizeSteelOrientation, setOptimizeSteelOrientation] = useSetting("optimizeSteelOrientation", true);
  const [drumPackLimit, setDrumPackLimit] = useSetting("drumPackLimit", 12);
  const [steelPackLimit, setSteelPackLimit] = useSetting("steelPackLimit", 1);
  const [kokillePackLimit, setKokillePackLimit] = useSetting("kokillePackLimit", 4);
  const [drumWeight, setDrumWeight] = useSetting("drumWeight", 330);
  const [steelWeight, setSteelWeight] = useSetting("steelWeight", 3000);
  const [kokilleWeight, setKokilleWeight] = useSetting("kokilleWeight", 1800);
  const [drumDose, setDrumDose] = useSetting("drumDose", 0.12);
  const [steelDose, setSteelDose] = useSetting("steelDose", 0.35);
  const [kokilleDose, setKokilleDose] = useSetting("kokilleDose", 0.8);
  const [customLoads, setCustomLoads] = useSetting("customLoads", { drum210: 0, steel1: 100, steel2: 20, steel3: 0, steel4: 0, kokille: 0 });
  const [activeConstraints, setActiveConstraints] = useSetting("activeConstraints", []);
  const [showConstraintMenu, setShowConstraintMenu] = useState(false);

  useEffect(() => {
    if (!['study', 'custom', 'stack', 'ark'].includes(planningMode)) setPlanningMode("study");
  }, [planningMode, setPlanningMode]);

  const selectedContainerKeys = selectedStudyContainers.filter((key) => Boolean(studyContainerOptions[key]));
  const selectedContainers = selectedContainerKeys.map((key) => ({ key, ...studyContainerOptions[key] }));
  const toggleStudyContainer = (key) => setSelectedStudyContainers((current) => (
    current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
  ));

  const layoutKey=JSON.stringify([selectedContainerKeys,wallClearance,doorClearance,aisleGap,reserveTransportAisle,transportAisleSideClearance,rotateContainers]);
  const previousLayout=useRef(layoutKey);
  useEffect(()=>{if(ark&&previousLayout.current!==layoutKey)setReserved([]);previousLayout.current=layoutKey},[layoutKey,ark]);
  const model = useMemo(() => {
    const containerCandidates = selectedContainerKeys.length > 0
      ? selectedContainerKeys.map((key) => containerTypes[key])
      : [containerTypes.iso15, containerTypes.iso15hh];
    const container = containerCandidates.reduce((largest, candidate) => (
      candidate.length * candidate.width > largest.length * largest.width ? candidate : largest
    ));
    const containerPlacement = rotateContainers
      ? { length: container.width, width: container.length }
      : { length: container.length, width: container.width };
    const transportContainerWidth = Math.max(...containerCandidates.map((candidate) => candidate.width));
    const transportAisleWidth = reserveTransportAisle
      ? transportContainerWidth + transportAisleSideClearance * 2
      : 0;
    const containerStackLevels = (candidate) => {
      const isHalfHeight = candidate.halfHeight || candidate.height < 1.6;
      const maxForHeight = Math.max(1, Math.floor(heightLimit / candidate.height));
      return Math.max(1, Math.min(isHalfHeight ? halfHeightStackLimit : stackLimit, maxForHeight));
    };
    const levels = containerStackLevels(container);
    const planWidth = 16.85 * 2 + separatorWidth;
    const planLength = 34;

    const roomModels = (ark?arkRooms.filter(r=>r.key!=="lager3"):rooms).map((room) => {
      const storageLength = ark?room.usableLength:room.key === "lager2" && useLager2Extension ? room.extendedLength : room.usableLength;
      const displayLength = ark?room.usableLength:room.key === "lager1" ? room.baseLength : room.extendedLength;
      const grid = (ark?arkGrid:buildRoomSlotGrid)({ room, reserved, storageLength, containerPlacement, wallClearance, doorClearance, aisleGap, includeMarkedAreas, transportAisleWidth });
      const blockedSlots = grid.slots.filter((slot) => slot.blocked);
      const availableSlots = grid.slots.filter((slot) => !slot.blocked);
      const floorSlots = availableSlots.length;
      return {
        ...room,
        storageLength,
        displayLength,
        cols: grid.cols,
        rows: grid.rows,
        geometricSlots: grid.slots,
        grossSlots: grid.slots.length,
        blockedSlots,
        availableSlots,
        floorSlots,
        totalSlots: floorSlots,
        wallClearance,
        doorClearance,
        includeMarkedAreas,
        useLager2Extension,
        transportAisle: grid.transportAisle,
        effectiveArea: grid.effectiveArea,
        leftPct: (room.x / planWidth) * 100,
        topPct: ((planLength - (room.y||0) - displayLength) / planLength) * 100,
        widthPct: (room.width / planWidth) * 100,
        heightPct: (displayLength / planLength) * 100
      };
    });

    const totalFloorSlots = roomModels.reduce((sum, room) => sum + room.floorSlots, 0);
    const totalFootprintArea = roomModels.reduce((sum, room) => sum + room.effectiveArea, 0);
    const customNeed = Object.entries(customLoads).reduce((sum, [key, quantity]) => sum + quantity * types[key].drumEq, 0);
    const totalNeed = customNeed;
    const weights = { drum210: drumWeight, steel1: steelWeight, steel2: steelWeight, steel3: steelWeight, steel4: steelWeight, kokille: kokilleWeight };
    const doses = { drum210: drumDose, steel1: steelDose, steel2: steelDose, steel3: steelDose, steel4: steelDose, kokille: kokilleDose };
    const packLimits = { drum: drumPackLimit, steel: steelPackLimit, kokille: kokillePackLimit };

    const loadRows = Object.entries(types).map(([key, load]) => {
      const packageWeight = weights[key==='legacy'?'steel2':key];
      const packageDose = doses[key==='legacy'?'steel2':key];
      const orientationMode = load.shareKey === "steel"
        ? optimizeSteelOrientation ? "auto" : rotateSteelBoxes ? "rotated" : "straight"
        : "auto";
      const steelArk=ark&&load.shareKey==="steel";
      const loose=steelArk&&containerCandidates.every(c=>!steelEntry(c,load.size).length);
      const evaluateOption = (candidate, heightKind, stackLevels) => {
        const ways=steelArk?steelEntry(candidate,load.size,orientationMode):null;
        const fit = getFit(candidate,load.size,ways?.length===1?ways[0]:orientationMode);
        if(steelArk&&!ways.length){
          fit.compatible=false;
          fit.physicalCount=0;
          fit.reason=loose?"Passer ikke innvendig eller gjennom åpningene":"Endre retning eller containervalg";
        }
        const physicalPackLimit = Number.isFinite(fit.physicalCount) ? fit.physicalCount : packLimits[load.packKey];
        const packingConstraintKey = `${load.packKey}Packing`;
        const usePackingLimit = activeConstraints.includes(packingConstraintKey);
        const useWeightLimit = activeConstraints.includes("grossWeight");
        const useDoseLimit = activeConstraints.includes("dose");
        const packingLimited = fit.compatible && key==='legacy' ? Math.min(1,physicalPackLimit) : fit.compatible ? Math.min(usePackingLimit ? packLimits[load.packKey] : physicalPackLimit, physicalPackLimit) : 0;
        const weightLimited = useWeightLimit
          ? Math.max(0, Math.floor((containerGrossLimit - candidate.tare) / Math.max(1, packageWeight)))
          : Infinity;
        const doseLimited = useDoseLimit
          ? Math.max(0, Math.floor(containerDoseLimit / Math.max(0.01, packageDose)))
          : Infinity;
        const perContainer = Math.max(0, Math.min(packingLimited, weightLimited, doseLimited));
        let limiting = getLimitingConstraint({ fit, packingLimited, weightLimited, doseLimited, perContainer });
        if (!usePackingLimit && limiting.key === "packing") {
          limiting = { key: "packing", label: "Fysisk kapasitet", hint: "Bestemt av innvendige mål og orientering" };
        }
        if (key==="legacy" && perContainer===1) limiting={key:"packing",label:"Eksisterende kasse",hint:"Rev07 forutsetter én per container"};
        const packageVolume = load.size.length * load.size.width * load.size.height;
        const usableVolume = candidate.usableLength * candidate.usableWidth * candidate.usableHeight;
        return {
          container: candidate,
          heightKind,
          stackLevels,
          fit,
          packingLimited,
          weightLimited,
          doseLimited,
          perContainer,
          limiting,
          floorEfficiency: perContainer * stackLevels * load.drumEq,
          volumeEfficiency: usableVolume > 0 ? (perContainer * packageVolume) / usableVolume : 0
        };
      };
      const options = containerCandidates.map((candidate) => {
        const isHalfHeight = candidate.halfHeight || candidate.height < 1.6;
        return evaluateOption(candidate, isHalfHeight ? "half" : "regular", containerStackLevels(candidate));
      });
      const selectedOption = options.sort((a, b) =>
        b.floorEfficiency - a.floorEfficiency || b.volumeEfficiency - a.volumeEfficiency
      )[0];
      const { fit, packingLimited, weightLimited, doseLimited, perContainer, limiting } = selectedOption;
      const packagesNeeded = customLoads[key];
      const requestedDrumEq = packagesNeeded * load.drumEq;
      const containersNeeded = packagesNeeded === 0 ? 0 : perContainer > 0 ? Math.ceil(packagesNeeded / perContainer) : Infinity;
      const floorSlotsNeeded = containersNeeded === 0 ? 0 : Number.isFinite(containersNeeded) ? Math.ceil(containersNeeded / selectedOption.stackLevels) : Infinity;
      const loadedWeight = selectedOption.container.tare + perContainer * packageWeight;
      const loadedDose = perContainer * packageDose;
      const useTrailerLimit = activeConstraints.includes("trailer");
      const containersPerTrailer = useTrailerLimit ? Math.max(0, Math.floor(trailerLimit / Math.max(1, loadedWeight))) : null;
      return {
        key,
        ...load,
        loose, selected: packagesNeeded > 0,
        packageWeight,
        packageDose,
        fit,
        packingLimited,
        weightLimited,
        doseLimited,
        perContainer,
        limiting,
        requestedDrumEq,
        packagesNeeded,
        containersNeeded,
        floorSlotsNeeded,
        containerChoice: selectedOption.container,
        heightKind: selectedOption.heightKind,
        stackLevels: selectedOption.stackLevels,
        floorEfficiency: selectedOption.floorEfficiency,
        volumeEfficiency: selectedOption.volumeEfficiency,
        loadedWeight,
        loadedDose,
        containersPerTrailer,
        capacityDrumEq: totalFloorSlots * selectedOption.floorEfficiency
      };
    });

    const activeLoadRows = loadRows.filter(row=>row.requestedDrumEq>0&&!row.loose);
    const loose=ark?loosePlan(loadRows.filter(r=>r.loose),useLager2Extension,wallClearance,doorClearance,aisleGap,transportAisleWidth,heightLimit):null;
    const requiredContainers = activeLoadRows.reduce((sum, row) => sum + row.containersNeeded, 0);
    const requiredFloorSlots = activeLoadRows.reduce((sum, row) => sum + row.floorSlotsNeeded, 0);
    const queue = buildFloorStackQueue(activeLoadRows, totalFloorSlots);
    const visualQueue = ark?distributeArk(roomModels,queue):queue;
    let visualOffset = 0;
    const visualRoomModels = roomModels.map((room) => {
      const { slots, nextOffset } = buildRoomVisualSlots({
        room,
        container,
        containerRotated: rotateContainers,
        visualQueue,
        offset: visualOffset
      });
      visualOffset = nextOffset;
      return { ...room, visualSlots: slots };
    });
    const limitingCounts = activeLoadRows.reduce((counts, row) => {
      counts[row.limiting.key] = (counts[row.limiting.key] || 0) + 1;
      return counts;
    }, {});
    const dominantLimit = Object.entries(limitingCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "none";

    return {
      container,
      ark, loose, toggleSlot:ark?(key)=>setReserved(old=>old.includes(key)?old.filter(v=>v!==key):[...old,key]):null,
      containerCandidates,
      containerPlacement,
      containerRotated: rotateContainers,
      transportContainerWidth,
      transportAisleWidth,
      levels,
      planWidth,
      planLength,
      roomModels: visualRoomModels,
      totalContainerSlots: totalFloorSlots,
      totalFloorSlots,
      totalFootprintArea,
      totalNeed,
      loadRows,
      activeLoadRows,
      requiredContainers,
      requiredFloorSlots,
      dominantLimit,
      mixedCoverage: ark ? Math.min(requiredFloorSlots?totalFloorSlots/requiredFloorSlots:1,loose.missing?loose.placed.length/loose.requested:Infinity) : totalFloorSlots / Math.max(1, requiredFloorSlots)
    };
  }, [
    ark,reserved,heightLimit,
    stackLimit,
    halfHeightStackLimit,
    selectedContainerKeys,
    customLoads,
    activeConstraints,
    wallClearance,
    doorClearance,
    aisleGap,
    reserveTransportAisle,
    transportAisleSideClearance,
    useLager2Extension,
    includeMarkedAreas,
    rotateContainers,
    containerGrossLimit,
    containerDoseLimit,
    trailerLimit,
    rotateSteelBoxes,
    optimizeSteelOrientation,
    drumPackLimit,
    steelPackLimit,
    kokillePackLimit,
    drumWeight,
    steelWeight,
    kokilleWeight,
    drumDose,
    steelDose,
    kokilleDose
  ]);

  const warnings = buildWarnings({ model, stackLimit, halfHeightStackLimit, drumWeight, steelWeight });
  const regularContainers = model.containerCandidates.filter((candidate) => !(candidate.halfHeight || candidate.height < 1.6));
  const halfHeightContainers = model.containerCandidates.filter((candidate) => candidate.halfHeight || candidate.height < 1.6);
  const maxStackLevel = Math.max(1, ...regularContainers.map((candidate) => Math.floor(heightLimit / candidate.height)));
  const maxHalfStackLevel = halfHeightContainers.length > 0
    ? Math.max(1, ...halfHeightContainers.map((candidate) => Math.floor(heightLimit / candidate.height)))
    : 0;
  const clampedStackLimit = Math.min(stackLimit, maxStackLevel);
  const clampedHalfHeightStackLimit = halfHeightContainers.length > 0 ? Math.min(halfHeightStackLimit, maxHalfStackLevel) : 0;
  const activeSteelRows = model.loadRows.filter((row) =>
    !row.loose && row.shareKey === "steel" && customLoads[row.key] > 0
  );
  const craneHeadCount = new Set(selectedContainers.map((candidate) => getNominalLength(candidate.label))).size;
  const customPackageCount = Object.values(customLoads).reduce((sum, quantity) => sum + quantity, 0);
  const setCustomLoad = (key, value) => setCustomLoads((current) => ({ ...current, [key]: Math.max(0, Math.round(value)) }));
  const addConstraint = (key) => {
    setActiveConstraints((current) => current.includes(key) ? current : [...current, key]);
    setShowConstraintMenu(false);
  };
  const removeConstraint = (key) => setActiveConstraints((current) => current.filter((item) => item !== key));
  const setManualSteelRotation = (value) => {
    setOptimizeSteelOrientation(false);
    setRotateSteelBoxes(value);
  };

  return (
    <main className="app-shell">
      <section className="dashboard">
        <header className="topbar">
          <div>
            <p className="eyebrow">Lagerbygg III</p>
            <h1>Radioaktivt avfall: lager- og containersimulator</h1>
          </div>
          {(planningMode === "custom" || ark) && <div className={model.mixedCoverage >= 1 ? "score good" : "score warn"}>
            <div className="score-label">
              Lastdekning
              <span className="info-dot" tabIndex="0">
                <HelpCircle size={15} />
                <span className="tooltip">{ark?"Viser dekning for containerplasser i Lager 1 og 2, begrenset av eventuell mangel på plass til løse kasser i Lager 3.":"Tilgjengelige gulvplasser delt på nødvendige gulvplasser etter stabling."}</span>
              </span>
            </div>
            <div className="score-value"><Gauge size={20} /><span>{Math.round(model.mixedCoverage * 100)}%</span></div>
          </div>}
        </header>

        <nav className="mode-tabs" aria-label="Planleggingsmodus">
          <button type="button" className={planningMode === "ark" ? "active" : ""} onClick={() => setPlanningMode("ark")}>Fri last – ARK</button>
          <button type="button" className={planningMode === "study" ? "active" : ""} onClick={() => setPlanningMode("study")}>Containerstudie</button>
          <button type="button" className={planningMode === "custom" ? "active" : ""} disabled={!ark && selectedContainerKeys.length === 0} onClick={() => setPlanningMode("custom")}>Fri lastkombinasjon</button>
          <button type="button" className={planningMode === "stack" ? "active" : ""} onClick={() => setPlanningMode("stack")}>Stableanalyse</button>
        </nav>

        {planningMode === "study" ? <ContainerStudy selectedContainerKeys={selectedContainerKeys} onToggleContainer={toggleStudyContainer} onContinue={() => setPlanningMode("custom")} /> : planningMode === "stack" ? <StackingAnalysis /> : <>
        <section className="summary-grid">
          <SummaryCard icon={<Warehouse />} label={ark?"Containerplasser · Lager 1 og 2":"Lagerkapasitet"} value={model.totalFloorSlots} unit="gulvplasser" />
          <SummaryCard icon={<Boxes />} label={ark?"Behov for containerplasser":"Blandet behov"} value={model.requiredFloorSlots} unit="gulvplasser" />
          <SummaryCard icon={<Package />} label="Valgt last" value={customPackageCount} unit="kolli" />
          <SummaryCard icon={<Layers />} label="Stablehøyde" value={model.levels} unit="nivåer" />
        </section>

        <div className="workspace">
          <aside className="controls" aria-label="Simuleringsparametere">
            {ark&&<div className="ark-presets">
              <button onClick={()=>{setCustomLoads(arkLoads);setSelectedStudyContainers(arkDefaults.selectedStudyContainers);setHeightLimit(5.8);setHalfHeightStackLimit(4);setWallClearance(.6);setDoorClearance(.6);setAisleGap(.3);setReserveTransportAisle(false);setRotateContainers(true);setIncludeMarkedAreas(false);setUseLager2Extension(true);setActiveConstraints(arkDefaults.activeConstraints);setSteelPackLimit(2);setKokillePackLimit(4);setDrumPackLimit(12);setOptimizeSteelOrientation(true);setReserved([])}}>Rev07</button>
              <button onClick={()=>setCustomLoads({...arkLoads,drum210:3000,steel2:0,legacy:0,kokille:0})}>3 000 tønner</button>
              <button onClick={()=>setCustomLoads(Object.fromEntries(Object.keys(types).map(k=>[k,0])))}>Tøm last</button>
            </div>}
            <PanelTitle icon={<Settings2 />} title="Bygg og logistikk" />
            <Slider label="Fri stablehøyde" value={heightLimit} min={4.5} max={10} step={0.1} unit="m" onChange={setHeightLimit} />
            <div className="container-note">
              <strong>Ved {formatNumber(heightLimit)} m fri høyde:</strong>
              {selectedContainers.map((candidate) => <div key={candidate.key}>{candidate.shortLabel}: {Math.max(1, Math.floor(heightLimit / candidate.height))} i høyden</div>)}
            </div>
            <Slider label="Maks nivåer, normal høyde" value={clampedStackLimit} min={1} max={maxStackLevel} step={1} unit="stk" onChange={setStackLimit} />
            {halfHeightContainers.length > 0 ? (
              <Slider label="Maks nivåer, half-height" value={clampedHalfHeightStackLimit} min={1} max={maxHalfStackLevel} step={1} unit="stk" onChange={setHalfHeightStackLimit} />
            ) : (
              <div className="container-note">20' half-height er ikke aktivert fordi verifiserte dimensjonsdata mangler.</div>
            )}
            <Slider label="Avstand til personsluser/dører" value={doorClearance} min={0.3} max={2} step={0.1} unit="m" onChange={setDoorClearance} />
            <Slider label="Gang/luft mellom containere" value={aisleGap} min={0.1} max={2.5} step={0.1} unit="m" onChange={setAisleGap} />
            <Toggle label="Reserver sentrert kjøregang i hvert lager" checked={reserveTransportAisle} onChange={setReserveTransportAisle} />
            {reserveTransportAisle && <Slider label="Slingringsmonn i kjøregang, per side" value={transportAisleSideClearance} min={0} max={1.5} step={0.05} unit="m" onChange={setTransportAisleSideClearance} />}
            <div className="container-note">
              <strong>Kjøregang: {reserveTransportAisle ? `${model.transportAisleWidth.toFixed(3)} m` : "ikke reservert"}</strong>
              {reserveTransportAisle && <div>{model.transportContainerWidth.toFixed(3)} m containerbredde + 2 × {transportAisleSideClearance.toFixed(2)} m slingring. Feltet vises i plantegningen og trekkes fra kapasiteten.</div>}
            </div>
            <Slider label="Veggklarering" value={wallClearance} min={0} max={1.5} step={0.1} unit="m" onChange={setWallClearance} />
            <Toggle label={ark?"Ta med Lager 3 for løse stålkasser":"Ta med rosa felt i Lager 2"} checked={useLager2Extension} onChange={setUseLager2Extension} />
            <Toggle label="Ta med gule slusefelt som lagerareal" checked={includeMarkedAreas} onChange={setIncludeMarkedAreas} />

            <PanelTitle icon={<Shield />} title="Container og grenser" />
            <div className="selected-container-summary">
              {selectedContainers.map((candidate) => <div key={candidate.key}><strong>{candidate.label}</strong><small>Utv. {candidate.length.toFixed(3)} × {candidate.width.toFixed(3)} × {candidate.height.toFixed(3)} m · innv. {candidate.usableLength.toFixed(3)} × {candidate.usableWidth.toFixed(3)} × {candidate.usableHeight.toFixed(3)} m</small></div>)}
            </div>
            <button className="edit-container-selection" type="button" onClick={() => ark?setShowSelection(!showSelection):setPlanningMode("study")}><Settings2 size={17} />Endre containervalg</button>
            {ark&&showSelection&&<div className="container-note">{Object.entries(studyContainerOptions).map(([k,c])=><label className="ark-option" key={k}><input type="checkbox" checked={selectedContainerKeys.includes(k)} disabled={selectedContainerKeys.includes(k)&&selectedContainerKeys.length===1} onChange={()=>toggleStudyContainer(k)}/>{c.label}</label>)}</div>}
            <div className="container-note">
              {craneHeadCount === 1 ? "Valget bruker én nominell containerlengde og krever ett kranhode." : `${craneHeadCount} nominelle containerlengder er valgt og krever ${craneHeadCount} kranhoder.`} Simulatoren velger automatisk den mest effektive valgte containeren for hver lasttype.
            </div>
            <Toggle label="Roter containere 90° i lageret" checked={rotateContainers} onChange={setRotateContainers} />
            <div className="container-note">
              Lagerets konservative rutenett bruker største valgte fotavtrykk: {model.containerPlacement.length.toFixed(2)} × {model.containerPlacement.width.toFixed(2)} m ({model.containerRotated ? "90°" : "standard"}).
            </div>

            <>
              <PanelTitle icon={<Package />} title="Legg til last" />
              <div className="load-builder">
                {Object.entries(types).map(([key, load]) => (
                  <QuantityControl key={key} label={load.label} detail={load.dimensions} value={customLoads[key]} onChange={(value) => setCustomLoad(key, value)} />
                ))}
              </div>
              <button className={`optimize-button ${optimizeSteelOrientation ? "active" : ""}`} type="button" onClick={() => setOptimizeSteelOrientation(true)}><RotateCw size={17} />Optimaliser stålkasser i valgt container</button>
              <Toggle label="Bruk 90° manuelt" checked={!optimizeSteelOrientation && rotateSteelBoxes} onChange={setManualSteelRotation} />
              <div className="container-note">
                {optimizeSteelOrientation
                  ? activeSteelRows.length > 0
                    ? activeSteelRows.map((row) => `${row.shortLabel} i ${row.containerChoice.shortLabel}: ${row.fit.orientation === "rotated" ? "90°" : "standard"}, ${row.perContainer} stk`).join(" · ")
                    : "Legg til en stålkassevariant. Simulatoren tester standard og 90° og velger retningen med flest plasser."
                  : `Manuell retning brukes for alle stålkasser: ${rotateSteelBoxes ? "90°" : "standard"}.`}
              </div>

              <PanelTitle icon={<Shield />} title="Valgte begrensninger" />
              <div className="constraint-builder">
                {activeConstraints.length === 0 && <div className="container-note">Ingen valgfrie begrensninger er lagt til. Fysiske mål og fri stablehøyde gjelder fortsatt.</div>}
                {activeConstraints.map((key) => (
                  <ActiveConstraint key={key} constraintKey={key} onRemove={() => removeConstraint(key)} values={{ containerGrossLimit, containerDoseLimit, trailerLimit, drumPackLimit, steelPackLimit, kokillePackLimit }} setters={{ setContainerGrossLimit, setContainerDoseLimit, setTrailerLimit, setDrumPackLimit, setSteelPackLimit, setKokillePackLimit }} />
                ))}
                <button className="add-constraint" type="button" onClick={() => setShowConstraintMenu((current) => !current)}><Plus size={17} />Legg til begrensning</button>
                {showConstraintMenu && <div className="constraint-menu">
                  {Object.entries(optionalConstraints).filter(([key]) => !activeConstraints.includes(key)).map(([key, item]) => <button type="button" key={key} onClick={() => addConstraint(key)}>{item.label}</button>)}
                </div>}
              </div>
            </>

            <PanelTitle icon={<Scale />} title="Lastdata" />
            <Slider label="Tønnevekt" value={drumWeight} min={50} max={700} step={5} unit="kg" onChange={setDrumWeight} />
            <Slider label="Stålkassevekt" value={steelWeight} min={500} max={4000} step={25} unit="kg" onChange={setSteelWeight} />
            <Slider label="Kokillevekt" value={kokilleWeight} min={200} max={5000} step={50} unit="kg" onChange={setKokilleWeight} />
            <div className="container-note">Summen av kontaktdoserater er kun et scenario. Den gir verken TI eller doseraten utenpå en container. Se Transportindeks under planen.</div><Slider label="Dose per tønne" value={drumDose} min={0.01} max={3} step={0.01} unit="mSv/h" onChange={setDrumDose} />
            <Slider label="Dose per stålkasse" value={steelDose} min={0.01} max={8} step={0.05} unit="mSv/h" onChange={setSteelDose} />
            <Slider label="Dose per kokille" value={kokilleDose} min={0.01} max={8} step={0.05} unit="mSv/h" onChange={setKokilleDose} />
          </aside>

          <section className="stage" aria-label="Lageroversikt">
            <div className="stage-header">
              <div>
                <h2>{ark?"Lagerplan · ARK":"Arkitektbasert plassmodell"}</h2>
                {ark&&<p>{formatNumber(model.totalNeed)} tønneekvivalenter · {model.requiredFloorSlots} av {model.totalFloorSlots} containerplasser. Lager 3 har {model.loose.placed.length} av {model.loose.requested} løse kasser. Trykk på en plass for å reservere den.</p>}
                <p>Felles målestokk: total bredde {model.planWidth.toFixed(2)} m, visningslengde {model.planLength.toFixed(2)} m, stablehøyde {formatNumber(model.levels * model.container.height)} m.</p>
              </div>
              <div className="capacity-pill">{formatNumber(model.totalFootprintArea)} m² effektivt areal</div>
            </div>
            <ArchitecturalPlan model={model} includeMarkedAreas={includeMarkedAreas} useLager2Extension={useLager2Extension} />
            <ConstraintPanel model={model} />
            <TransportIndex />
            <div className="results-table">
              <div className="table-row table-head">
                <span>Lasttype</span>
                <span>Passer i valgt container</span>
                <span>Begrensning</span>
                <span>Per container</span>
                <span>Last / trailer etter vekt</span>
              </div>
              {model.loadRows.map((row) => row.loose?<div className="table-row" key={row.key}><span><strong>{row.label}</strong><small>{row.dimensions}</small></span><span>Nei<small>{row.fit.reason}</small></span><span>Lager 3<small>Uten container</small></span><span>{model.loose.placed.filter(b=>b.key===row.key).length} av {row.packagesNeeded} plassert</span><span>{formatNumber(row.packageWeight)} kg/stk</span></div>:( 
                <div className={`table-row ${row.fit.compatible ? "" : "incompatible"} ${row.selected ? "selected-row" : ""}`} key={row.key}>
                  <span><strong>{row.label}</strong><small>{row.dimensions}{row.selected ? " · lagt til" : ""} · valgt {row.containerChoice.shortLabel}</small></span>
                  <span>{row.fit.compatible ? "Ja" : "Nei"}<small>{row.fit.reason}</small></span>
                  <span><Badge type={row.limiting.key}>{row.limiting.label}</Badge><small>{row.limiting.hint}</small></span>
                  <span>{row.perContainer} stk<small>Vekt {formatLimit(row.weightLimited)} · dose {formatLimit(row.doseLimited)} · mønster {row.packingLimited} · {row.stackLevels} nivåer</small></span>
                  <span>{formatNumber(row.loadedWeight)} kg{row.containersPerTrailer === null ? "" : ` / ${row.containersPerTrailer} cont.`}<small>Behov {formatNumber(row.containersNeeded)} cont.</small></span>
                </div>
              ))}
            </div>
            <section className="warnings" aria-label="Begrensninger">{warnings.map((warning) => <div className={`warning ${warning.level}`} key={warning.text}><AlertTriangle size={17} /><span>{warning.text}</span></div>)}</section>
          </section>
        </div>
        </>}
      </section>
    </main>
  );
}

const studyContainerOptions = {
  iso10: containerTypes.iso10,
  algeco10htbk2: containerTypes.algeco10htbk2,
  iso10hh: containerTypes.iso10hh,
  hardtop10hh: containerTypes.hardtop10hh,
  hardtop10hhbk2: containerTypes.hardtop10hhbk2,
  iso15: containerTypes.iso15,
  iso15hh: containerTypes.iso15hh,
  iso20: containerTypes.iso20
};

const customStudyContainerDefaults = {
  usableLength: 4.38,
  usableWidth: 2.35,
  usableHeight: 2.39
};

const containerReportDefaults = {
  warehouseLength: 34,
  warehouseWidth: 16.85,
  roofHeight: 6,
  wallClearance: 0.5,
  containerGap: 0.25,
  doorClearance: 0.9,
  reserveAisle: false,
  aisleSideClearance: 0.5,
  topClearance: 0.2
};

const stackAnalysisInitialLevels = [
  { loadKey: "kokille", quantity: 4 },
  { loadKey: "steel2", quantity: 2 },
  { loadKey: "drum210", quantity: 12 },
  { loadKey: "empty", quantity: 0 }
];

const stackAnalysisDefaultWeights = Object.fromEntries(
  Object.entries(loadTypes).map(([key, load]) => [key, load.defaultWeight])
);

function getStackSpecificationDefaults(containerKey) {
  const container = studyContainerOptions[containerKey] || containerTypes.hardtop10hhbk2;
  const tare = Number.isFinite(container.tare) ? container.tare : 0;
  const payload = Number.isFinite(container.payload)
    ? container.payload
    : Number.isFinite(container.payloadEstimateMin)
      ? container.payloadEstimateMin
      : 0;
  return {
    containerKey,
    tare,
    payload,
    maxGross: Number.isFinite(container.maxGross) ? container.maxGross : tare + payload,
    stackingTestLoad: Number.isFinite(container.stackingTestLoad)
      ? container.stackingTestLoad
      : Number.isFinite(container.stackingTestLoadPerPost)
        ? container.stackingTestLoadPerPost
        : 0,
    certifiedMax: Number.isFinite(container.maxCertifiedStackHeight) ? container.maxCertifiedStackHeight : 0
  };
}

const studyOrientationOptions = {
  auto: { label: "Auto" },
  straight: { label: "Standard" },
  rotated: { label: "90° rotert" }
};

function normalizeStudyDimension(value, fallback) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) && numericValue > 0 ? numericValue : fallback;
}

function buildCustomStudyContainer(customContainer) {
  const usableLength = normalizeStudyDimension(customContainer.usableLength, customStudyContainerDefaults.usableLength);
  const usableWidth = normalizeStudyDimension(customContainer.usableWidth, customStudyContainerDefaults.usableWidth);
  const usableHeight = normalizeStudyDimension(customContainer.usableHeight, customStudyContainerDefaults.usableHeight);

  return {
    label: "Egendefinert container",
    shortLabel: "Custom",
    length: usableLength,
    width: usableWidth,
    height: usableHeight,
    usableLength,
    usableWidth,
    usableHeight,
    tare: 0
  };
}

function evaluatePackingOrientation(container, load, orientation, spacing) {
  const itemLength = orientation === "rotated" ? load.size.width : load.size.length;
  const itemWidth = orientation === "rotated" ? load.size.length : load.size.width;
  const itemHeight = load.size.height;
  const rows = Math.max(0, Math.floor((container.usableLength + spacing) / (itemLength + spacing)));
  const cols = Math.max(0, Math.floor((container.usableWidth + spacing) / (itemWidth + spacing)));
  const heightFits = itemHeight <= container.usableHeight;
  const count = heightFits ? rows * cols : 0;
  const usedLength = rows > 0 ? rows * itemLength + Math.max(0, rows - 1) * spacing : itemLength;
  const usedWidth = cols > 0 ? cols * itemWidth + Math.max(0, cols - 1) * spacing : itemWidth;
  const clearanceLength = container.usableLength - usedLength;
  const clearanceWidth = container.usableWidth - usedWidth;
  const clearanceHeight = container.usableHeight - itemHeight;

  return {
    orientation,
    itemLength,
    itemWidth,
    itemHeight,
    rows,
    cols,
    count,
    usedLength,
    usedWidth,
    usedHeight: itemHeight,
    clearanceLength,
    clearanceWidth,
    clearanceHeight,
    practicalMargin: Math.min(clearanceLength, clearanceWidth)
  };
}

function getPackingStudy(container, load, orientationMode = "auto", spacing = 0.05) {
  const orientationResults = ["straight", "rotated"]
    .map((orientation) => evaluatePackingOrientation(container, load, orientation, spacing));
  const candidates = orientationMode === "auto"
    ? orientationResults
    : orientationResults.filter((candidate) => candidate.orientation === orientationMode);
  const selected = candidates.reduce((best, candidate) => {
    if (!best || candidate.count > best.count) return candidate;
    if (candidate.count < best.count) return best;
    if (candidate.practicalMargin > best.practicalMargin) return candidate;
    return best;
  }, null);
  const heightFails = selected.itemHeight > container.usableHeight;
  const lengthFails = selected.itemLength > container.usableLength;
  const widthFails = selected.itemWidth > container.usableWidth;
  const failures = [heightFails && "høyde", lengthFails && "lengde", widthFails && "bredde"].filter(Boolean);
  const compatible = selected.count > 0;
  const alternativeOrientation = orientationResults.find((candidate) => candidate.orientation !== selected.orientation && candidate.count > 0) || null;
  const floorArea = container.usableLength * container.usableWidth;
  const volume = floorArea * container.usableHeight;
  const loadFloorArea = selected.count * selected.itemLength * selected.itemWidth;
  const loadVolume = loadFloorArea * selected.itemHeight;
  const frontAccess = evaluateFrontAccess(container, selected);
  const topAccess = evaluateTopAccess(container, selected);
  const accessOptions = [frontAccess, topAccess].filter((access) => access.available);
  const verifiedAccess = accessOptions.find((access) => access.compatible) || null;
  const accessBlocked = compatible && accessOptions.length > 0 && accessOptions.every((access) => access.complete) && !verifiedAccess;

  return {
    compatible,
    selectedOrientation: selected.orientation,
    cols: selected.cols,
    rows: selected.rows,
    count: selected.count,
    usedLength: selected.usedLength,
    usedWidth: selected.usedWidth,
    usedHeight: selected.usedHeight,
    clearanceLength: selected.clearanceLength,
    clearanceWidth: selected.clearanceWidth,
    clearanceHeight: selected.clearanceHeight,
    lengthClearancePerSide: selected.clearanceLength / 2,
    widthClearancePerSide: selected.clearanceWidth / 2,
    heightClearanceTop: selected.clearanceHeight,
    itemLength: selected.itemLength,
    itemWidth: selected.itemWidth,
    floorAreaUtilization: compatible ? (loadFloorArea / floorArea) * 100 : 0,
    volumeUtilization: compatible ? (loadVolume / volume) * 100 : 0,
    criticalClearance: compatible ? Math.min(selected.clearanceLength, selected.clearanceWidth, selected.clearanceHeight) : Math.min(selected.clearanceLength, selected.clearanceWidth, selected.clearanceHeight),
    reason: compatible
      ? "Lasten passer innenfor containerens innvendige mål."
      : `Passer ikke på grunn av ${failures.length ? failures.join(" og ") : "tilgjengelig pakkeflate"} i ${selected.orientation === "rotated" ? "90° rotert retning" : "standardretning"}.${alternativeOrientation ? ` ${alternativeOrientation.orientation === "rotated" ? "90° rotert" : "Standardretning"} passer med ${Math.round(alternativeOrientation.clearanceLength * 1000)} mm lengdeklaring, ${Math.round(alternativeOrientation.clearanceWidth * 1000)} mm breddeklaring og ${Math.round(alternativeOrientation.clearanceHeight * 1000)} mm høydeklaring.` : ""}`,
    alternativeOrientation,
    frontAccess,
    topAccess,
    verifiedAccess,
    accessBlocked
  };
}

function evaluateFrontAccess(container, selected) {
  const available = Number.isFinite(container.doorOpeningWidth) || Number.isFinite(container.doorOpeningHeight);
  const complete = Number.isFinite(container.doorOpeningWidth) && Number.isFinite(container.doorOpeningHeight);
  if (!available) return { key: "front", label: "Frontdør", available: false, complete: false, compatible: null };
  const widthClearance = Number.isFinite(container.doorOpeningWidth) ? container.doorOpeningWidth - selected.itemWidth : null;
  const heightClearance = Number.isFinite(container.doorOpeningHeight) ? container.doorOpeningHeight - selected.itemHeight : null;
  const compatible = complete ? widthClearance >= 0 && heightClearance >= 0 : null;
  return {
    key: "front",
    label: "Frontdør",
    available,
    complete,
    compatible,
    widthClearance,
    heightClearance,
    criticalClearance: complete ? Math.min(widthClearance, heightClearance) : null,
    reason: !complete
      ? "Åpningsmål er ufullstendige."
      : compatible
        ? "Lasten kan føres inn gjennom frontdøren i valgt orientering."
        : `Kan ikke frontlastes: ${[widthClearance < 0 && "bredden", heightClearance < 0 && "høyden"].filter(Boolean).join(" og ")} overskrider åpningen.`
  };
}

function evaluateTopAccess(container, selected) {
  const available = Number.isFinite(container.topOpeningLength) || Number.isFinite(container.topOpeningWidth);
  const complete = Number.isFinite(container.topOpeningLength) && Number.isFinite(container.topOpeningWidth);
  if (!available) return { key: "top", label: "Toppåpning", available: false, complete: false, compatible: null };
  const lengthClearance = Number.isFinite(container.topOpeningLength) ? container.topOpeningLength - selected.itemLength : null;
  const widthClearance = Number.isFinite(container.topOpeningWidth) ? container.topOpeningWidth - selected.itemWidth : null;
  const compatible = complete ? lengthClearance >= 0 && widthClearance >= 0 : null;
  return {
    key: "top",
    label: "Toppåpning",
    available,
    complete,
    compatible,
    lengthClearance,
    widthClearance,
    criticalClearance: complete ? Math.min(lengthClearance, widthClearance) : null,
    reason: !complete
      ? "Åpningsmål er ufullstendige."
      : compatible
        ? "Lasten kan senkes gjennom toppåpningen i valgt orientering."
        : `Kan ikke topplastes: ${[lengthClearance < 0 && "lengden", widthClearance < 0 && "bredden"].filter(Boolean).join(" og ")} overskrider åpningen.`
  };
}

function buildContainerReportLoadRows(container, spacing) {
  return Object.entries(loadTypes).map(([key, load]) => {
    const result = getPackingStudy(container, load, "auto", spacing);
    const verticalLayers = result.compatible
      ? Math.max(1, Math.floor((container.usableHeight + spacing) / (load.size.height + spacing)))
      : 0;
    const geometricCount = result.count * verticalLayers;
    const weightLimitCount = Number.isFinite(container.payload) && load.defaultWeight > 0
      ? Math.max(0, Math.floor(container.payload / load.defaultWeight))
      : null;
    const practicalCount = weightLimitCount === null ? geometricCount : Math.min(geometricCount, weightLimitCount);
    const loadedPayloadWeight = practicalCount * load.defaultWeight;
    const status = !result.compatible
      ? "fail"
      : result.accessBlocked
        ? "warn"
        : result.verifiedAccess
          ? "pass"
          : "warn";
    const statusLabel = status === "pass"
      ? "Passer"
      : status === "fail"
        ? "Passer ikke"
        : result.accessBlocked
          ? "Innlasting må verifiseres"
          : "Passer innvendig";

    return {
      key,
      load,
      result,
      verticalLayers,
      geometricCount,
      weightLimitCount,
      practicalCount,
      loadedWeight: loadedPayloadWeight,
      loadedPayloadWeight,
      loadedGrossWeight: (container.tare || 0) + loadedPayloadWeight,
      payloadUtilization: Number.isFinite(container.payload) && container.payload > 0 ? (loadedPayloadWeight / container.payload) * 100 : null,
      maxUnitWeightAtGeometricCount: Number.isFinite(container.payload) && geometricCount > 0 ? container.payload / geometricCount : null,
      status,
      statusLabel
    };
  });
}

async function waitForReportCanvases(elements, timeoutMs = 5000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ready = elements.every((element) => {
      const canvas = element?.querySelector?.("canvas");
      return canvas && canvas.width > 0 && canvas.height > 0;
    });
    if (ready) return;
    await new Promise((resolve) => window.setTimeout(resolve, 80));
  }
}

function bkStudy(container,load,orientation,spacing,settings){
  const {pallet,wide}=settings;
  const pw=pallet?(wide?1.2:.8):0,pl=pallet?(wide?.8:1.2):0;
  const choices=(orientation==="auto"?["straight","rotated"]:[orientation]).map(dir=>{
    const rotated=dir==="rotated";
    const pair=pallet&&load.packKey==="drum"&&!!settings.pair;
    const span=1.28;
    const cargoWidth=pair?(wide?span:.63):rotated?load.size.length:load.size.width;
    const cargoLength=pair?(wide?.63:span):rotated?load.size.width:load.size.length;
    const unit={width:Math.max(cargoWidth,pw),length:Math.max(cargoLength,pl),height:load.size.height+(pallet?.144:0)};
    const r=getPackingStudy(container,{...load,size:unit},"straight",spacing);
    r.selectedOrientation=pair?(wide?"rotated":"straight"):dir;
    r.canPair=load.packKey==="drum";
    r.pair=pair;
    r.overhangMM=pair?Math.round((span-1.2)*500000)/1000:0;
    r.offset=pair?(span-.61)/2:0;
    r.cargoWidth=cargoWidth;r.cargoLength=cargoLength;
    r.pallet=pallet?{width:pw,length:pl}:null;
    r.door=checkDoor(container,load,{...r,itemWidth:cargoWidth,itemLength:cargoLength},settings);
    const d=r.door;
    const ok=!!d?.fits;
    r.lift=d?Number(settings.lift)/1000:0;
    r.frontAccess={...r.frontAccess,complete:!!d,compatible:ok,widthClearance:d?d.freeSide*2/1000:null,heightClearance:d?d.freeTop/1000:null,
      criticalClearance:d?Math.min(d.freeSide,d.freeTop)/1000:null,
      reason:!d?"Kontroller inndata.":ok?"Restklaring etter løft og valgte marginer.":"For liten åpning med valgte mål og marginer."};
    const laneWidth=d?(d.width-2*Number(settings.side))/1000:0;
    r.frontCols=ok?Math.min(r.cols,Math.floor((laneWidth+spacing+1e-9)/(Math.max(unit.width,d.totalW/1000)+spacing))):0;
    r.frontCount=r.compatible?r.rows*r.frontCols:0;
    r.verifiedAccess=[r.frontAccess,r.topAccess].find(a=>a.compatible)||null;
    r.accessBlocked=r.compatible&&!r.verifiedAccess;
    r.alternativeOrientation=null;
    if(!r.compatible)r.reason="Lasten med valgt underlag passer ikke innenfor innvendige mål.";
    return r;
  });
  return choices.sort((a,b)=>Number(!!a.door?.overhang)-Number(!!b.door?.overhang)||b.count-a.count||b.criticalClearance-a.criticalClearance)[0];
}

function ContainerStudy({ selectedContainerKeys, onToggleContainer, onContinue }) {
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [demo,setDemo] = useState(null);
  const [run,setRun] = useState(0);
  const [progress,setProgress] = useState({});

  const [shellMode, setShellMode] = useState("closed");
  const [studyContainerKey, setStudyContainerKey] = usePersistentState("studyContainer", "iso10");
  const [customStudyContainer, setCustomStudyContainer] = usePersistentState("customStudyContainer", customStudyContainerDefaults);
  const [studyLoadKey, setStudyLoadKey] = usePersistentState("studyLoad", "steel1");
  const [studyOrientation, setStudyOrientation] = usePersistentState("studyOrientation", "auto");
  const [studySpacing, setStudySpacing] = usePersistentState("studySpacing", 0.05);
  const [reportSettings, setReportSettings] = usePersistentState("containerReportSettings", containerReportDefaults);
  const [reportStackContainerKey] = usePersistentState("stackAnalysisContainer", "hardtop10hhbk2");
  const [reportStackRoofHeight] = usePersistentState("stackAnalysisRoofHeight", 6);
  const [reportStackTopClearance] = usePersistentState("stackAnalysisTopClearance", 0.2);
  const [reportStackPackageSpacing] = usePersistentState("stackAnalysisPackageSpacing", 0.05);
  const [reportStackLoadWeights] = usePersistentState("stackAnalysisLoadWeights", stackAnalysisDefaultWeights);
  const [reportStackLevels] = usePersistentState("stackAnalysisLevels", stackAnalysisInitialLevels);
  const [reportStackSpecs] = usePersistentState("stackAnalysisSpecs", getStackSpecificationDefaults("hardtop10hhbk2"));
  const [reportState, setReportState] = useState({ generating: false, message: "", error: false, downloadUrl: null, fileName: "" });
  const studyVisualRef = useRef(null);
  const reportPreviewRefs = useRef({});
  const customContainer = useMemo(() => buildCustomStudyContainer(customStudyContainer), [customStudyContainer]);
  const container = studyContainerKey === "custom" ? customContainer : studyContainerOptions[studyContainerKey] || containerTypes.iso10;
  const load = loadTypes[studyLoadKey] || loadTypes.steel1;
  const [truck,setTruck]=useState({pallet:false,wide:false,lift:0,side:0,above:0});
  const bk=studyContainerKey==="hardtop10hhbk2";
  const sequenceId=[JSON.stringify(truck),studyContainerKey,studyLoadKey,studyOrientation,studySpacing,demo,run].join("|");
  const placedCount=progress.id===sequenceId?progress.count:0;
  useEffect(()=>{setProgress({});},[sequenceId]);
  useEffect(()=>setDemo(null),[studyContainerKey]);
  const result = useMemo(() => bk?bkStudy(container,load,studyOrientation,studySpacing,truck):getPackingStudy(container,load,studyOrientation,studySpacing),[bk,container,load,studyOrientation,studySpacing,truck]);
  const countForDemo=demo==="front"?result.frontCount:result.count;
  const truckActive=bk&&(truck.pallet||[truck.side,truck.above,truck.lift].some(v=>v===""||Number(v)!==0));
  const reportLoadRows = useMemo(() => buildContainerReportLoadRows(container, studySpacing), [container, studySpacing]);
  const reportPreviewRows = reportLoadRows;
  const isTight = result.compatible && result.criticalClearance < 0.05;
  const isOpeningTight = [result.frontAccess, result.topAccess].some((access) => access.compatible && access.criticalClearance < 0.05);
  const reserveAisle = reportSettings.reserveAisle ?? containerReportDefaults.reserveAisle;
  const aisleSideClearance = reportSettings.aisleSideClearance ?? containerReportDefaults.aisleSideClearance;
  const calculatedAisleWidth = reserveAisle ? container.width + 2 * aisleSideClearance : 0;
  const updateCustomDimension = (field, value) => setCustomStudyContainer((current) => ({ ...current, [field]: value }));
  const updateReportSetting = (field, value) => setReportSettings((current) => ({ ...containerReportDefaults, ...current, [field]: Number(value) }));
  const updateReportToggle = (field, value) => setReportSettings((current) => ({ ...containerReportDefaults, ...current, [field]: value }));
  const generateReport = async () => {
    setReportState((current) => ({ ...current, generating: true, message: "Bygger PDF-rapport …", error: false }));
    try {
      const previewElements = reportPreviewRows.map((row) => reportPreviewRefs.current[row.key]).filter(Boolean);
      await waitForReportCanvases([studyVisualRef.current, ...previewElements].filter(Boolean));
      const { generateContainerStudyPdf } = await import("./containerStudyReport.js");
      const effectiveReportSettings = { ...containerReportDefaults, ...reportSettings };
      const report = await generateContainerStudyPdf({
        container,
        containerKey: studyContainerKey,
        selectedLoad: load,
        selectedResult: result,
        loadRows: reportLoadRows,
        spacing: studySpacing,
        settings: effectiveReportSettings,
        warehouseAnalysis: buildArchitecturalWarehouseReport(container, effectiveReportSettings),
        stackAnalysis: {
          containerKey: reportStackContainerKey,
          roofHeight: reportStackRoofHeight,
          topClearance: reportStackTopClearance,
          packageSpacing: reportStackPackageSpacing,
          loadWeights: reportStackLoadWeights,
          levels: reportStackLevels,
          specs: reportStackSpecs
        },
        visualElement: reportPreviewRefs.current[studyLoadKey] || studyVisualRef.current,
        previewElements: reportPreviewRows.filter(row=>row.key!==studyLoadKey).map((row) => ({
          key: row.key,
          label: row.load.label,
          status: row.status,
          statusLabel: row.statusLabel,
          result: row.result,
          element: reportPreviewRefs.current[row.key]
        }))
      });
      if (reportState.downloadUrl) URL.revokeObjectURL(reportState.downloadUrl);
      setReportState({ generating: false, message: `${report.fileName} er lastet ned (${report.pages} sider).`, error: false, downloadUrl: report.downloadUrl, fileName: report.fileName });
    } catch (error) {
      console.error(error);
      setReportState((current) => ({ ...current, generating: false, message: "PDF-rapporten kunne ikke genereres. Prøv igjen etter at 3D-visningen er ferdig lastet.", error: true }));
    }
  };

  return (
    <section className="container-study dark-study">
      <div className="study-heading">
        <div><p className="eyebrow">Ren pakkestudie</p><h2>Last i container</h2><p>Innvendige containermål, kollimål og praktiske klaringer – helt uavhengig av lagerbygget.</p></div>
        <div className={`study-status ${!result.compatible || result.accessBlocked || (bk && (result.door?.overhang || (demo==="front"&&!result.frontCount))) ? "fails" : "fits"}`}>
          {!result.compatible ? "Passer ikke" : bk&&result.door?.overhang?"Overheng på pall":bk&&demo==="front"&&!result.frontCount?"Frontinnlasting stopper":result.accessBlocked ? "Innlasting stopper" : result.verifiedAccess ? (bk&&truck.pallet?"Nominell plass med pall":"Passer nominelt uten pall") : "Passer innvendig"}
        </div>
      </div>

      <div className="study-layout">
        <aside className="study-controls">
          <label className="study-field"><span>Container</span><select value={studyContainerKey} onChange={(event) => setStudyContainerKey(event.target.value)}><option value="custom">Egendefinert container</option>{Object.entries(studyContainerOptions).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
          <div className="study-selection" aria-label="Containere valgt til fri lastkombinasjon">
            <div className="study-selection-heading"><span>Ta med videre</span><strong>{selectedContainerKeys.length} valgt</strong></div>
            <div className="study-selection-options">
              {Object.entries(studyContainerOptions).map(([key, item]) => (
                <label key={key} className={selectedContainerKeys.includes(key) ? "selected" : ""}>
                  <input type="checkbox" checked={selectedContainerKeys.includes(key)} onChange={() => onToggleContainer(key)} />
                  <span><strong>{item.label}</strong><small>{getNominalLength(item.label)} · H {item.height.toFixed(3)} m</small></span>
                </label>
              ))}
            </div>
            <button className="study-continue" type="button" disabled={selectedContainerKeys.length === 0} onClick={onContinue}>Bruk valgte i fri lastkombinasjon</button>
            {selectedContainerKeys.length === 0 && <small className="study-selection-warning">Velg minst én container før du går videre.</small>}
          </div>
          {studyContainerKey === "custom" && <div className="study-custom-container" aria-label="Egendefinerte innvendige containermål">
            <span>Innvendige mål</span>
            <label><small>Lengde (m)</small><input type="number" min="0.1" step="0.001" value={customStudyContainer.usableLength} onChange={(event) => updateCustomDimension("usableLength", event.target.value)} /></label>
            <label><small>Bredde (m)</small><input type="number" min="0.1" step="0.001" value={customStudyContainer.usableWidth} onChange={(event) => updateCustomDimension("usableWidth", event.target.value)} /></label>
            <label><small>Høyde (m)</small><input type="number" min="0.1" step="0.001" value={customStudyContainer.usableHeight} onChange={(event) => updateCustomDimension("usableHeight", event.target.value)} /></label>
          </div>}
          <label className="study-field"><span>Lasttype</span><select value={studyLoadKey} onChange={(event) => setStudyLoadKey(event.target.value)}>{Object.entries(loadTypes).map(([key, item]) => <option key={key} value={key}>{item.label} · {item.dimensions}</option>)}</select></label>
          <div className="study-load-dimensions"><span>Valgt lastmål</span><strong>L {load.size.length.toFixed(3)} × B {load.size.width.toFixed(3)} × H {load.size.height.toFixed(3)} m</strong><small>{load.dimensions}</small></div>
          <div className="study-field"><span>Orientering</span><div className="study-segments">{Object.entries(studyOrientationOptions).map(([key, item]) => <button type="button" key={key} className={studyOrientation === key ? "active" : ""} onClick={() => setStudyOrientation(key)}>{item.label}</button>)}</div>{!result.compatible && result.alternativeOrientation && <button type="button" className="study-orientation-suggestion" onClick={() => setStudyOrientation(result.alternativeOrientation.orientation)}><RotateCw size={16} />{result.alternativeOrientation.orientation === "rotated" ? "90° rotert" : "Standardretning"} passer – bruk denne</button>}</div>
          <label className="study-field study-slider"><span><span>{result.pair?"Avstand mellom lastede paller":"Avstand mellom kolli"}</span><strong>{studySpacing.toFixed(2)} m</strong></span><input type="range" min="0" max="0.5" step="0.01" value={studySpacing} onChange={(event) => setStudySpacing(Number(event.target.value))} /></label>
          <div className="study-dimensions">
            <span>Utvendig container</span><strong>L {container.length.toFixed(3)} × B {container.width.toFixed(3)} × H {container.height.toFixed(3)} m</strong>
            <span>Innvendig container</span><strong>L {container.usableLength.toFixed(3)} × B {container.usableWidth.toFixed(3)} × H {container.usableHeight.toFixed(3)} m</strong>
            {(container.topOpeningLength || container.topOpeningWidth) && <><span>Toppåpning</span><strong>{container.topOpeningLength ? `L ${container.topOpeningLength.toFixed(3)} × ` : ""}B {container.topOpeningWidth.toFixed(3)} m</strong></>}
            {(container.doorOpeningWidth || container.doorOpeningHeight) && <><span>Døråpning</span><strong>B {container.doorOpeningWidth.toFixed(3)} × H {container.doorOpeningHeight.toFixed(3)} m{Number.isFinite(container.doorOpeningTolerance) ? ` (+0/−5 mm i begge retninger)` : ""}</strong></>}
            {(container.tare || container.payload || container.maxGross) && <><span>Vektdata</span><strong>{container.tare ? `Tare ca. ${formatNumber(container.tare)} kg` : ""}{container.payload ? ` · Payload ca. ${formatNumber(container.payload)} kg` : ""}{container.maxGross ? ` · Max gross ca. ${formatNumber(container.maxGross)} kg` : ""}</strong></>}
            {container.topOpeningWidth && <><span>Hard-top geometri</span><strong>{container.hardTop ? "Toppinnbygginger er vist i 3D med toppramme, lip, nedheng og skrå støtte." : "Innvendig mål gjelder gulv-/pakkemål. Topprammer i taksone er vist i 3D."}</strong></>}
            {container.notes && <><span>Merknad</span><strong>{container.notes}</strong></>}
            <span>Lastmål</span><strong>L {load.size.length.toFixed(3)} × B {load.size.width.toFixed(3)} × H {load.size.height.toFixed(3)} m</strong>
          </div>
        </aside>

        <div className="study-visual-panel" ref={studyVisualRef}>
          {studyContainerKey === "hardtop10hhbk2" && <div className="ga-tools">
            <div role="group" aria-label="Visning av 10-fots HH BK2">
              {[["closed","Utvendig"],["raised","Løftet tak"],["inside","Last og klaringer"]].map(([key,label]) =>
                <button key={key} type="button" aria-pressed={!demo && shellMode===key} onClick={()=>{setDemo(null);setShellMode(key)}}>{label}</button>)}
              <button type="button" hidden={!!demo} aria-pressed={shellMode!=="inside" && doorsOpen}
                onClick={()=>{
                  if(shellMode==="inside"){setShellMode("closed");setDoorsOpen(true);}
                  else setDoorsOpen(open=>!open);
                }}>{shellMode!=="inside" && doorsOpen?"Lukk frontdører":"Åpne frontdører"}</button>
              <button type="button" aria-pressed={!!demo} onClick={()=>setDemo(demo?null:result.frontAccess.compatible?"front":"top")}>{demo?"Avslutt innlasting":"Vis innlasting"}</button>
            </div>
            {demo && <div role="group" aria-label="Innlastingsvei">
              <button type="button" aria-pressed={demo==="front"} onClick={()=>setDemo("front")}>Gjennom fronten</button>
              <button type="button" aria-pressed={demo==="top"} onClick={()=>setDemo("top")}>Ovenfra</button>
              <button type="button" onClick={()=>setRun(n=>n+1)}>Vis på nytt</button>
            </div>}
            {demo && <small role="status">{demo==="top"?"Toppåpning":"Frontdør"} · {!result.compatible?"Kolliet passer ikke innvendig.":!(demo==="top"?result.topAccess:result.frontAccess).compatible?"Stopp ved åpningen. Sjekk mål, løft og marginer.":(placedCount===countForDemo?"Ferdig":"Innlasting")+" · "+placedCount+" av "+countForDemo+(result.pair?" paller på plass.":" kolli på plass.")} {result.pair?"To tønner per pall. ":truck.pallet?"Én europall per kolli. ":"Uten pall. "}{demo==="front"?"Rett inn med valgte marginer.":"Uten truckmarginer."} Geometri uten løfteredskap og toleranser.</small>}
            <small>10HH GA · Utvendig 2 991 × 2 438 × 1 450 mm · Beslag og farge er illustrative.</small>
          </div>}
          <Container3DView demo={studyContainerKey==="hardtop10hhbk2"?demo:null} run={sequenceId} onPlaced={count=>setProgress({id:sequenceId,count})} doorsOpen={doorsOpen} mode={studyContainerKey === "hardtop10hhbk2" ? shellMode : "inside"} container={container} load={load} result={result} spacing={studySpacing} />
          {bk&&!demo&&shellMode==="inside"&&result.compatible&&<section className="bk-measures">
            <header>Snittvisning · nominell klaring ved sentrert last</header>
            {[["Per side",result.widthClearancePerSide],["Per ende",result.lengthClearancePerSide],["Over last",result.heightClearanceTop]].map(([label,v])=><div key={label} style={v<.05?{borderTopColor:"#ffbf55",color:"#ffcf80"}:undefined}>{label}<b>{formatSceneMillimeters(v)}</b>{v<.05&&<small>Under 50 mm</small>}</div>)}
            <header>Stiplet linje viser lastens yttergrense. Gult markerer under 50 mm, en visningsgrense. Tak, dører og høyre vegg er skjult. Lokale beslag og hjørner kan redusere klaringen.</header>
          </section>}
          {load.packKey==="drum" && !result.pair && <div className="container-note" role="note">Amentum fig. 1 · Ø610 × H877 mm. Bredden over låsen er 630 mm. Beregningen bruker Ø610 mm. {studySpacing<.02?"Valgt avstand er under 20 mm. Låsen kan komme i konflikt med nabotønnen.":"Kontroller låsens retning og klaring mot veggen."}</div>}
          {load.packKey==="kokille" && <div className="container-note">Amentum fig. 4 · Betongkokille vist uten lokk som i snittet. Hulrom 1 000 × 600 × 700 mm. Utsparing under bunnen 100 mm.</div>}
          {studyContainerKey==="hardtop10hhbk2" && <DoorStudy values={truck} set={setTruck} result={result}/> }
          <div className="study-axis"><span>Innvendig L {container.usableLength.toFixed(3)} m</span><span>B {container.usableWidth.toFixed(3)} m</span><span>H {container.usableHeight.toFixed(3)} m</span></div>
          <div className="study-load-axis"><strong>{load.label}</strong><span>L {load.size.length.toFixed(3)} × B {load.size.width.toFixed(3)} × H {load.size.height.toFixed(3)} m</span><small>{result.selectedOrientation === "rotated" ? "90° rotert i containeren" : "Standardretning i containeren"}</small></div>
        </div>
      </div>

      <section className="study-report-panel" aria-label="PDF-rapport for containerstudie">
        <div className="study-report-heading">
          <div><p className="eyebrow">Dokumentasjon</p><h3>PDF-rapport for valgt container</h3><p>Detaljert rapport med samme arkitektmodell som appen, alle lasttyper i 3D, blandet stableanalyse, takhøyde/vekt-diagrammer, tre lageralternativer og klaringer.</p></div>
          <div className="study-report-actions">
            <button type="button" className="study-report-button" onClick={generateReport} disabled={reportState.generating||truckActive}>
              <FileDown size={19} />{reportState.generating ? "Bygger rapport …" : truckActive?"Nullstill pall og marginer for PDF":"Generer PDF-rapport"}
            </button>
            {reportState.downloadUrl && <a className="study-report-redownload" href={reportState.downloadUrl} download={reportState.fileName}>Last ned siste rapport på nytt</a>}
          </div>
        </div>
        <div className="study-report-settings">
          <div className="study-report-calculation active"><span>Arkitektmodell</span><strong>34.200 × 34.000 m</strong><small>Lager 1, Lager 2, forrom/sluse, personsluse og rosa felt</small></div>
          <ReportSetting label="Takhøyde" value={reportSettings.roofHeight ?? containerReportDefaults.roofHeight} min="1" step="0.1" suffix="m" onChange={(value) => updateReportSetting("roofHeight", value)} />
          <ReportSetting label="Fra vegg" value={reportSettings.wallClearance ?? containerReportDefaults.wallClearance} min="0" step="0.05" suffix="m" onChange={(value) => updateReportSetting("wallClearance", value)} />
          <ReportSetting label="Mellom containere" value={reportSettings.containerGap ?? containerReportDefaults.containerGap} min="0" step="0.05" suffix="m" onChange={(value) => updateReportSetting("containerGap", value)} />
          <ReportSetting label="Avstand til sluser/dører" value={reportSettings.doorClearance ?? containerReportDefaults.doorClearance} min="0" step="0.05" suffix="m" onChange={(value) => updateReportSetting("doorClearance", value)} />
          <label className={`study-report-toggle ${reserveAisle ? "active" : ""}`}><input type="checkbox" checked={reserveAisle} onChange={(event) => updateReportToggle("reserveAisle", event.target.checked)} /><span>Reserver kjøregang</span><small>For rett transport av container</small></label>
          {reserveAisle && <ReportSetting label="Slingringsmonn per side" value={aisleSideClearance} min="0" step="0.05" suffix="m" onChange={(value) => updateReportSetting("aisleSideClearance", value)} />}
          <div className={`study-report-calculation ${reserveAisle ? "active" : ""}`}><span>Beregnet kjøregang</span><strong>{reserveAisle ? `${calculatedAisleWidth.toFixed(3)} m` : "Ikke reservert"}</strong><small>{reserveAisle ? `${container.width.toFixed(3)} m containerbredde + 2 × ${aisleSideClearance.toFixed(2)} m` : "Hele lagerbredden brukes til plassering"}</small></div>
          <ReportSetting label="Klaring mot tak" value={reportSettings.topClearance ?? containerReportDefaults.topClearance} min="0" step="0.05" suffix="m" onChange={(value) => updateReportSetting("topClearance", value)} />
        </div>
        <p className={`study-report-message ${reportState.error ? "error" : ""}`} aria-live="polite">{reportState.message || "Lagerkapittelet viser basisareal, rosa felt inkludert og alle markerte felt inkludert. Kjøregang er valgfri og trekkes fra kapasiteten."}</p>
      </section>

      <div className="study-results">
        <article><span>Innvendig kapasitet{result.pallet?" med pall":""}</span><strong>{result.count*(result.pair?2:1)} {result.pair?"tønner":"stk"}</strong><small>{result.pair?result.count+" paller · ":""}{result.rows} rader × {result.cols} kolonner</small></article>
        <article><span>Valgt orientering</span><strong>{result.selectedOrientation === "rotated" ? "90° rotert" : "Standard"}</strong><small>{studyOrientation === "auto" ? "valgt automatisk" : "valgt manuelt"}</small></article>
        <article><span>Gulvareal</span><strong>{(result.count * result.itemLength * result.itemWidth).toFixed(2)} m²</strong><small>{result.floorAreaUtilization.toFixed(1)} % utnyttelse</small></article>
        <article><span>Volumutnyttelse</span><strong>{result.volumeUtilization.toFixed(1)} %</strong><small>av innvendig volum</small></article>
        <article className={isTight ? "tight" : ""}><span>Kritisk minste klaring</span><strong>{formatStudyMeasure(result.criticalClearance)}</strong><small>{result.compatible ? "total restklaring" : "negativ verdi betyr konflikt"}</small></article>
      </div>

      <LoadingAccessPanel result={result} container={container} load={load} isOpeningTight={isOpeningTight} />
      <ClearancePanel result={result} isTight={isTight} />
      <div className="study-report-captures" aria-hidden="true">
        {reportPreviewRows.map((row) => <div className="study-report-capture" key={row.key} ref={(element) => { if (element) reportPreviewRefs.current[row.key] = element; }}><Container3DView container={container} load={row.load} result={row.result} spacing={studySpacing} /></div>)}
      </div>
    </section>
  );
}

function StackingAnalysis() {
  const [containerKey, setContainerKey] = usePersistentState("stackAnalysisContainer", "hardtop10hhbk2");
  const [roofHeight, setRoofHeight] = usePersistentState("stackAnalysisRoofHeight", 6);
  const [topClearance, setTopClearance] = usePersistentState("stackAnalysisTopClearance", 0.2);
  const [packageSpacing, setPackageSpacing] = usePersistentState("stackAnalysisPackageSpacing", 0.05);
  const [loadWeights, setLoadWeights] = usePersistentState("stackAnalysisLoadWeights", stackAnalysisDefaultWeights);
  const [levels, setLevels] = usePersistentState("stackAnalysisLevels", stackAnalysisInitialLevels);
  const [referenceLoadKey, setReferenceLoadKey] = usePersistentState("stackAnalysisReferenceLoad", "drum210");
  const [referenceQuantity, setReferenceQuantity] = usePersistentState("stackAnalysisReferenceQuantity", 12);
  const [specs, setSpecs] = usePersistentState("stackAnalysisSpecs", getStackSpecificationDefaults("hardtop10hhbk2"));
  const container = studyContainerOptions[containerKey] || containerTypes.hardtop10hhbk2;

  useEffect(() => {
    if (specs.containerKey !== containerKey) setSpecs(getStackSpecificationDefaults(containerKey));
  }, [containerKey, specs.containerKey, setSpecs]);

  const safeLevels = Array.isArray(levels) && levels.length > 0 ? levels.slice(0, 12) : stackAnalysisInitialLevels;
  const effectiveLoadWeights = useMemo(() => Object.fromEntries(Object.entries(loadTypes).map(([key, load]) => [
    key,
    Number.isFinite(Number(loadWeights?.[key])) && Number(loadWeights[key]) > 0 ? Number(loadWeights[key]) : load.defaultWeight
  ])), [loadWeights]);
  const loadCapacities = useMemo(() => Object.fromEntries(Object.entries(loadTypes).map(([key, load]) => {
    const packing = getPackingStudy(container, load, "auto", packageSpacing);
    const verticalLayers = packing.compatible
      ? Math.max(1, Math.floor((container.usableHeight + packageSpacing) / (load.size.height + packageSpacing)))
      : 0;
    const geometricCount = packing.count * verticalLayers;
    const payloadCount = specs.payload > 0 ? Math.max(0, Math.floor(specs.payload / effectiveLoadWeights[key])) : null;
    return [key, {
      packing,
      verticalLayers,
      geometricCount,
      payloadCount,
      maxCount: payloadCount === null ? geometricCount : Math.min(geometricCount, payloadCount)
    }];
  })), [container, effectiveLoadWeights, packageSpacing, specs.payload]);

  const levelDetails = safeLevels.map((level, index) => {
    const load = level.loadKey === "empty" ? null : loadTypes[level.loadKey] || loadTypes.drum210;
    const capacity = load ? loadCapacities[level.loadKey] || loadCapacities.drum210 : null;
    const quantity = load ? Math.max(0, Math.round(Number(level.quantity) || 0)) : 0;
    const unitWeight = load ? effectiveLoadWeights[level.loadKey] || load.defaultWeight : 0;
    const payloadWeight = load ? quantity * unitWeight : 0;
    const grossWeight = Math.max(0, specs.tare) + payloadWeight;
    const geometricPass = !load || quantity <= capacity.geometricCount;
    const payloadPass = specs.payload <= 0 || payloadWeight <= specs.payload;
    const grossPass = specs.maxGross <= 0 || grossWeight <= specs.maxGross;
    return {
      ...level,
      index,
      load,
      capacity,
      quantity,
      unitWeight,
      payloadWeight,
      grossWeight,
      geometricPass,
      payloadPass,
      grossPass,
      ownPass: geometricPass && payloadPass && grossPass
    };
  });
  const stackWeight = levelDetails.reduce((sum, level) => sum + level.grossWeight, 0);
  const geometricHeightLimit = Math.max(0, Math.floor((Math.max(0, roofHeight - topClearance)) / container.height));
  const certifiedHeightLimit = specs.certifiedMax > 0 ? Math.floor(specs.certifiedMax) : Infinity;
  const allowedHeightLevels = Math.min(geometricHeightLimit, certifiedHeightLimit);
  const stackHeight = levelDetails.length * container.height;
  const evaluatedLevels = levelDetails.map((level, index) => {
    const loadAbove = levelDetails.slice(index + 1).reduce((sum, upperLevel) => sum + upperLevel.grossWeight, 0);
    const stackingPass = specs.stackingTestLoad > 0 ? loadAbove <= specs.stackingTestLoad : null;
    const stackingMargin = specs.stackingTestLoad > 0 ? specs.stackingTestLoad - loadAbove : null;
    return { ...level, loadAbove, stackingPass, stackingMargin };
  });
  const heightPass = levelDetails.length <= allowedHeightLevels;
  const structuralPass = evaluatedLevels.every((level) => level.stackingPass !== false);
  const loadPass = evaluatedLevels.every((level) => level.ownPass);
  const analysisPass = heightPass && structuralPass && loadPass;
  const baseLevel = evaluatedLevels[0];
  const roofMargin = roofHeight - topClearance - stackHeight;

  const referenceLoad = loadTypes[referenceLoadKey] || loadTypes.drum210;
  const referenceCapacity = loadCapacities[referenceLoadKey] || loadCapacities.drum210;
  const normalizedReferenceQuantity = Math.max(0, Math.round(Number(referenceQuantity) || 0));
  const referencePayload = normalizedReferenceQuantity * (effectiveLoadWeights[referenceLoadKey] || referenceLoad.defaultWeight);
  const referenceGross = Math.max(0, specs.tare) + referencePayload;
  const referenceOwnPass = normalizedReferenceQuantity <= referenceCapacity.geometricCount
    && (specs.payload <= 0 || referencePayload <= specs.payload)
    && (specs.maxGross <= 0 || referenceGross <= specs.maxGross);
  const referenceTestLimit = specs.stackingTestLoad > 0 && referenceGross > 0
    ? 1 + Math.floor(specs.stackingTestLoad / referenceGross)
    : Infinity;
  const referenceMaxLevels = referenceOwnPass
    ? Math.max(0, Math.min(geometricHeightLimit, certifiedHeightLimit, referenceTestLimit))
    : 0;

  const updateSpec = (key, value) => setSpecs((current) => ({ ...current, [key]: Math.max(0, Number(value) || 0) }));
  const updateLoadWeight = (key, value) => setLoadWeights((current) => ({ ...stackAnalysisDefaultWeights, ...current, [key]: Math.max(1, Number(value) || 1) }));
  const updateLevel = (index, changes) => setLevels((current) => {
    const next = (Array.isArray(current) && current.length > 0 ? current : stackAnalysisInitialLevels).slice(0, 12);
    next[index] = { ...next[index], ...changes };
    return next;
  });
  const changeLevelLoad = (index, loadKey) => {
    const defaultQuantity = loadKey === "empty" ? 0 : loadCapacities[loadKey]?.maxCount || 0;
    updateLevel(index, { loadKey, quantity: defaultQuantity });
  };
  const addLevel = () => setLevels((current) => {
    const next = Array.isArray(current) && current.length > 0 ? current : stackAnalysisInitialLevels;
    if (next.length >= 12) return next;
    const previous = next[next.length - 1] || { loadKey: "empty", quantity: 0 };
    return [...next, { ...previous }];
  });
  const removeLevel = (index) => setLevels((current) => {
    const next = (Array.isArray(current) ? current : stackAnalysisInitialLevels).filter((_, itemIndex) => itemIndex !== index);
    return next.length > 0 ? next : [{ loadKey: "empty", quantity: 0 }];
  });
  const moveLevel = (index, direction) => setLevels((current) => {
    const next = [...(Array.isArray(current) ? current : stackAnalysisInitialLevels)];
    const target = index + direction;
    if (target < 0 || target >= next.length) return next;
    [next[index], next[target]] = [next[target], next[index]];
    return next;
  });
  const fillReferenceStack = () => {
    if (referenceMaxLevels <= 0) return;
    setLevels(Array.from({ length: Math.min(12, referenceMaxLevels) }, () => ({ loadKey: referenceLoadKey, quantity: normalizedReferenceQuantity })));
  };

  const heightTicks = Array.from({ length: Math.floor(roofHeight) + 1 }, (_, index) => index);

  return (
    <section className="stack-analysis">
      <div className="stack-analysis-heading">
        <div><p className="eyebrow">Sideoppriss og lastscreening</p><h2>Stableanalyse</h2><p>Bygg en blandet stabel nivå for nivå og kontroller høyde, containervekt og last over hvert bærenivå.</p></div>
        <div className={`stack-analysis-status ${analysisPass ? "pass" : "fail"}`}><Layers size={19} />{analysisPass ? "Stabelen passer i screeningen" : "Én eller flere grenser overskrides"}</div>
      </div>

      <div className="stack-analysis-layout">
        <aside className="stack-analysis-controls" aria-label="Parametere for stableanalyse">
          <label className="stack-select-field"><span>Container</span><select value={containerKey} onChange={(event) => setContainerKey(event.target.value)}>{Object.entries(studyContainerOptions).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
          <Slider label="Fri takhøyde" value={roofHeight} min={2} max={15} step={0.1} unit="m" onChange={setRoofHeight} />
          <Slider label="Klaring mot tak" value={topClearance} min={0} max={1} step={0.05} unit="m" onChange={setTopClearance} />
          <label className="field"><div className="field-label"><span>Avstand mellom kolli</span><strong>{packageSpacing.toFixed(2)} m</strong></div><input type="range" min="0" max="0.5" step="0.01" value={packageSpacing} onChange={(event) => setPackageSpacing(Number(event.target.value))} /></label>

          <div className="stack-specification">
            <div><span>Analyseverdier</span><small>Hentet fra valgt container og kan overstyres for scenarioanalyse.</small></div>
            <label><span>Tare</span><div><input type="number" min="0" step="10" value={specs.tare} onChange={(event) => updateSpec("tare", event.target.value)} /><small>kg</small></div></label>
            <label><span>Maks nyttelast</span><div><input type="number" min="0" step="10" value={specs.payload} onChange={(event) => updateSpec("payload", event.target.value)} /><small>kg</small></div></label>
            <label><span>Max gross</span><div><input type="number" min="0" step="10" value={specs.maxGross} onChange={(event) => updateSpec("maxGross", event.target.value)} /><small>kg</small></div></label>
            <label><span>Stacking test load</span><div><input type="number" min="0" step="10" value={specs.stackingTestLoad} onChange={(event) => updateSpec("stackingTestLoad", event.target.value)} /><small>kg</small></div></label>
            <label><span>Sertifisert maks nivåer</span><div><input type="number" min="0" max="12" step="1" value={specs.certifiedMax} onChange={(event) => updateSpec("certifiedMax", event.target.value)} /><small>stk</small></div></label>
          </div>

          <div className="stack-load-weights">
            <div><span>Lastvekt per kolli</span><small>Bruk faktisk eller konservativ vekt for hver lasttype.</small></div>
            {Object.entries(loadTypes).map(([key, item]) => <label key={key}><span>{item.label}</span><div><input aria-label={`Vekt per ${item.label}`} type="number" min="1" step="10" value={effectiveLoadWeights[key]} onChange={(event) => updateLoadWeight(key, event.target.value)} /><small>kg/stk</small></div></label>)}
          </div>

          <div className="stack-reference-builder">
            <div><strong>Automatisk maksimum</strong><small>Fyll en ensartet referansestabel innenfor registrerte grenser.</small></div>
            <label><span>Lasttype</span><select value={referenceLoadKey} onChange={(event) => {
              const nextKey = event.target.value;
              setReferenceLoadKey(nextKey);
              setReferenceQuantity(loadCapacities[nextKey]?.maxCount || 0);
            }}>{Object.entries(loadTypes).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
            <label><span>Antall per container</span><input type="number" min="0" max={referenceCapacity.geometricCount} value={referenceQuantity} onChange={(event) => setReferenceQuantity(Math.max(0, Math.round(Number(event.target.value) || 0)))} /></label>
            <div className="stack-reference-result"><span>Beregnet maksimum</span><strong>{referenceMaxLevels} nivåer</strong><small>Høyde {geometricHeightLimit} · testlast {Number.isFinite(referenceTestLimit) ? referenceTestLimit : "ikke oppgitt"} · sertifikat {Number.isFinite(certifiedHeightLimit) ? certifiedHeightLimit : "ikke oppgitt"}</small></div>
            <button type="button" onClick={fillReferenceStack} disabled={referenceMaxLevels <= 0}>Fyll maksimal stabel</button>
          </div>
        </aside>

        <div className="stack-analysis-main">
          <section className="stack-side-card" aria-label="Lager og containerstabel sett fra siden">
            <div className="stack-side-heading"><div><h3>Lageret sett fra siden</h3><p>{container.shortLabel} · utvendig L {container.length.toFixed(3)} × H {container.height.toFixed(3)} m</p></div><strong>{levelDetails.length} nivåer · {stackHeight.toFixed(3)} m</strong></div>
            <div className="stack-elevation">
              <div className="stack-elevation-plot">
                {heightTicks.map((tick) => <div className="stack-height-tick" key={tick} style={{ bottom: `${(tick / roofHeight) * 100}%` }}><span>{tick} m</span></div>)}
                <div className="stack-roof-line"><span>Tak</span></div>
                <div className="stack-top-clearance" style={{ height: `${Math.min(100, (topClearance / roofHeight) * 100)}%` }}><span>{topClearance.toFixed(3)} m toppklaring</span></div>
                <div className="stack-floor-line"><span>Gulv ±0,00</span></div>
                <div className="stack-roof-height-dimension"><span>{roofHeight.toFixed(3)} m</span></div>
                <div className="stack-column" style={{ height: `${(stackHeight / roofHeight) * 100}%`, aspectRatio: `${container.length} / ${stackHeight}` }}>
                  {evaluatedLevels.map((level, index) => {
                    const className = level.load?.shareKey || "empty";
                    const levelFails = !level.ownPass || level.stackingPass === false || index >= allowedHeightLevels;
                    return <article className={`stack-level ${className} ${levelFails ? "fails" : ""}`} key={`${level.loadKey}-${index}`} style={{ height: `${100 / levelDetails.length}%`, bottom: `${(index * 100) / levelDetails.length}%` }}>
                      <StackLevelPayload load={level.load} quantity={level.quantity} capacity={level.capacity} container={container} spacing={packageSpacing} />
                      <div><strong>Nivå {index + 1}{index === 0 ? " · bunn" : ""}</strong><span>{level.load ? `${level.quantity} × ${level.load.shortLabel} · L ${level.capacity.packing.itemLength.toFixed(2)} × H ${level.load.size.height.toFixed(2)} m` : "Tom container"}</span></div>
                      <div><strong>{formatNumber(level.grossWeight)} kg</strong><span>over: {formatNumber(level.loadAbove)} kg</span></div>
                    </article>;
                  })}
                  <div className="stack-length-dimension"><span>L {container.length.toFixed(3)} m</span></div>
                  <div className="stack-container-height-dimension" style={{ height: `${100 / levelDetails.length}%` }}><span>H {container.height.toFixed(3)} m</span></div>
                  <div className="stack-total-height-dimension"><span>Stabel {stackHeight.toFixed(3)} m</span></div>
                </div>
                <div className={`stack-roof-margin ${roofMargin < 0 ? "negative" : ""}`}>{roofMargin >= 0 ? `${roofMargin.toFixed(3)} m fri høyde` : `${Math.abs(roofMargin).toFixed(3)} m over takgrensen`}</div>
              </div>
            </div>
          </section>

          <section className="stack-metrics" aria-label="Nøkkeltall for stabelen">
            <article><span>Stabelhøyde</span><strong>{stackHeight.toFixed(3)} m</strong><small>Maks {allowedHeightLevels} nivåer ved valgt tak</small></article>
            <article><span>Samlet vekt</span><strong>{formatNumber(stackWeight)} kg</strong><small>inkludert tare for alle nivåer</small></article>
            <article className={baseLevel?.stackingPass === false ? "fails" : ""}><span>Last over bunnnivå</span><strong>{formatNumber(baseLevel?.loadAbove || 0)} kg</strong><small>{specs.stackingTestLoad > 0 ? `${formatNumber(baseLevel?.stackingMargin || 0)} kg margin mot testlast` : "stacking-testverdi mangler"}</small></article>
            <article className={analysisPass ? "passes" : "fails"}><span>Samlet screening</span><strong>{analysisPass ? "Innenfor" : "Overskredet"}</strong><small>{!heightPass ? "Takhøyde" : !loadPass ? "Nyttelast / max gross / geometri" : !structuralPass ? "Stacking test load" : "Alle registrerte grenser"}</small></article>
          </section>

          <section className="stack-level-editor">
            <div className="stack-level-editor-heading"><div><h3>Lastanalyse per nivå</h3><p>Rekkefølgen er fra gulvet og opp. «Last over» er vekten som bæres av nivået.</p></div><button type="button" onClick={addLevel} disabled={safeLevels.length >= 12}><Plus size={17} />Legg til nivå</button></div>
            <div className="stack-level-table stack-level-head"><span>Nivå</span><span>Lasttype</span><span>Antall</span><span>Nyttelast</span><span>Bruttovekt</span><span>Last over / margin</span><span>Kontroll</span><span>Flytt</span></div>
            {evaluatedLevels.map((level, index) => (
              <div className={`stack-level-table ${!level.ownPass || level.stackingPass === false || index >= allowedHeightLevels ? "fails" : ""}`} key={`editor-${index}`}>
                <span><strong>{index + 1}</strong><small>{index === 0 ? "bunn" : index === evaluatedLevels.length - 1 ? "topp" : "mellom"}</small></span>
                <span><select aria-label={`Lasttype nivå ${index + 1}`} value={level.loadKey} onChange={(event) => changeLevelLoad(index, event.target.value)}><option value="empty">Tom container</option>{Object.entries(loadTypes).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select><small>{level.load ? `Maks ${level.capacity.maxCount} stk · ${formatNumber(level.unitWeight)} kg/stk` : "Kun tarevekt"}</small></span>
                <span><input aria-label={`Antall på nivå ${index + 1}`} type="number" min="0" max={level.capacity?.geometricCount || 0} value={level.quantity} disabled={!level.load} onChange={(event) => updateLevel(index, { quantity: Math.max(0, Math.round(Number(event.target.value) || 0)) })} /></span>
                <span><strong>{formatNumber(level.payloadWeight)} kg</strong><small>{level.payloadPass ? "OK" : "over nyttelast"}</small></span>
                <span><strong>{formatNumber(level.grossWeight)} kg</strong><small>{level.grossPass ? "OK" : "over max gross"}</small></span>
                <span><strong>{formatNumber(level.loadAbove)} kg</strong><small>{level.stackingMargin === null ? "testverdi mangler" : `${formatNumber(level.stackingMargin)} kg margin`}</small></span>
                <span><Badge type={!level.ownPass || level.stackingPass === false || index >= allowedHeightLevels ? "weight" : "none"}>{!level.geometricPass ? "For mange kolli" : !level.payloadPass ? "Nyttelast" : !level.grossPass ? "Max gross" : level.stackingPass === false ? "Testlast" : index >= allowedHeightLevels ? "Takhøyde" : "Innenfor"}</Badge></span>
                <span className="stack-row-actions"><button type="button" aria-label={`Flytt nivå ${index + 1} ned`} disabled={index === 0} onClick={() => moveLevel(index, -1)}>↓</button><button type="button" aria-label={`Flytt nivå ${index + 1} opp`} disabled={index === evaluatedLevels.length - 1} onClick={() => moveLevel(index, 1)}>↑</button><button type="button" aria-label={`Fjern nivå ${index + 1}`} onClick={() => removeLevel(index)}>×</button></span>
              </div>
            ))}
          </section>

          <div className="stack-analysis-note"><AlertTriangle size={18} /><span>Screeningen bruker oppgitt stacking test load som samlet tillatt last over et nivå. Den erstatter ikke leverandørgodkjenning, bæreevnekontroll, gulvlastberegning eller prosjektering av sikring og løft.</span></div>
        </div>
      </div>
    </section>
  );
}

function StackLevelPayload({ load, quantity, capacity, container, spacing }) {
  if (!load || quantity <= 0 || !capacity?.packing?.compatible) return <div className="stack-payload-visual empty" aria-hidden="true" />;
  const { packing, verticalLayers } = capacity;
  const rows = Math.max(1, packing.rows);
  const cols = Math.max(1, packing.cols);
  const slotsPerLayer = rows * cols;
  const floorOffset = Math.max(0, (container.height - container.usableHeight) / 2);
  const symbols = [];

  for (let layer = 0; layer < Math.max(1, verticalLayers); layer += 1) {
    const layerQuantity = Math.min(slotsPerLayer, Math.max(0, quantity - layer * slotsPerLayer));
    if (layerQuantity <= 0) break;
    const occupiedRows = Math.min(rows, Math.ceil(layerQuantity / cols));
    const usedLength = occupiedRows * packing.itemLength + Math.max(0, occupiedRows - 1) * spacing;
    const startLength = Math.max(0, (container.length - usedLength) / 2);
    for (let row = 0; row < occupiedRows; row += 1) {
      const depthCount = Math.min(cols, Math.max(0, layerQuantity - row * cols));
      symbols.push({
        key: `${layer}-${row}`,
        depthCount,
        left: ((startLength + row * (packing.itemLength + spacing)) / container.length) * 100,
        bottom: ((floorOffset + layer * (load.size.height + spacing)) / container.height) * 100,
        width: (packing.itemLength / container.length) * 100,
        height: (load.size.height / container.height) * 100
      });
    }
  }

  return (
    <div className={`stack-payload-visual ${load.shareKey}`} aria-hidden="true">
      {symbols.map((symbol) => <i key={symbol.key} style={{ left: `${symbol.left}%`, bottom: `${symbol.bottom}%`, width: `${symbol.width}%`, height: `${symbol.height}%` }}>{symbol.depthCount > 1 && <em>×{symbol.depthCount}</em>}</i>)}
    </div>
  );
}

function ReportSetting({ label, value, min, step, suffix, onChange }) {
  return <label><span>{label}</span><div><input type="number" min={min} step={step} value={value} onChange={(event) => onChange(event.target.value)} /><small>{suffix}</small></div></label>;
}

function Container3DView({ container, load, result, spacing, mode = "inside", doorsOpen = false, demo, run, onPlaced }) {
  const resetKey = `${container.usableLength}-${container.usableHeight}-${load.size.length}-${load.size.width}-${load.size.height}-${result.selectedOrientation}`;

  return (
    <div className={`study-webgl ${result.compatible ? "" : "incompatible"}`}>
      <ThreeErrorBoundary resetKey={resetKey}>
        <Suspense fallback={<div className="study-webgl-fallback">Laster 3D-visning …</div>}>
          <Container3DScene onPlaced={onPlaced} demo={demo} run={run} doorsOpen={demo?demo==="front":doorsOpen} mode={demo||mode} container={container} load={load} result={result} spacing={spacing} />
        </Suspense>
      </ThreeErrorBoundary>
      {!container.bk2 && !demo && mode === "inside" && result.compatible && <ClearanceOverlay result={result} container={container} />}
      <div className="study-view-hint">Dra for å rotere · rull for å zoome · høyreklikk for å panorere</div>
      {!demo && mode === "inside" && !result.compatible && <div className="study-no-fit"><AlertTriangle size={26} /><strong>Passer ikke</strong><span>{result.reason}</span></div>}
    </div>
  );
}

function ClearanceOverlay({ result, container }) {
  const top = result.topAccess;
  const front = result.frontAccess;
  return (
    <div className="study-clearance-overlay" aria-label="Klaringer i 3D-visningen">
      <strong>Innvendig klaring</strong>
      <span>Side <b>{formatSceneMillimeters(result.widthClearancePerSide)}</b></span>
      <span>Ende <b>{formatSceneMillimeters(result.lengthClearancePerSide)}</b></span>
      <span>Over <b>{formatSceneMillimeters(result.heightClearanceTop)}</b></span>
      {top.available && <>
        <strong>Toppåpning</strong>
        {Number.isFinite(container.topOpeningLength) && <span>Åpning L <b>{container.topOpeningLength.toFixed(3)} m</b></span>}
        {Number.isFinite(container.topOpeningWidth) && <span>Åpning B <b>{container.topOpeningWidth.toFixed(3)} m</b></span>}
        {Number.isFinite(top.lengthClearance) && <span>Klaring L <b>{formatSceneMillimeters(top.lengthClearance, true)}</b></span>}
        {Number.isFinite(top.widthClearance) && <span>Klaring B <b>{formatSceneMillimeters(top.widthClearance, true)}</b></span>}
      </>}
      {front.available && <>
        <strong>Frontdør</strong>
        {Number.isFinite(container.doorOpeningWidth) && <span>Åpning B <b>{container.doorOpeningWidth.toFixed(3)} m</b></span>}
        {Number.isFinite(container.doorOpeningHeight) && <span>Åpning H <b>{container.doorOpeningHeight.toFixed(3)} m</b></span>}
        {Number.isFinite(front.widthClearance) && <span>Klaring B <b>{formatSceneMillimeters(front.widthClearance, true)}</b></span>}
        {Number.isFinite(front.heightClearance) && <span>Klaring H <b>{formatSceneMillimeters(front.heightClearance, true)}</b></span>}
      </>}
    </div>
  );
}

function LoadingAccessPanel({ result, container, load, isOpeningTight }) {
  const accessOptions = [result.frontAccess, result.topAccess].filter((access) => access.available);
  if (accessOptions.length === 0) {
    return <section className="access-panel unknown"><div><h3>Innlastingsåpning</h3><p>Åpningsmål er ikke registrert for denne containeren. Innvendig passform er beregnet, men selve innlastingen er ikke verifisert.</p></div></section>;
  }

  return (
    <section className={`access-panel ${result.accessBlocked ? "blocked" : ""}`}>
      <div className="access-heading">
        <div><h3>Innlastingskontroll</h3><p>{container.drawingBased ? "Åpningsmål fra leverandørens GA-tegning." : "Kontroll mot registrerte åpningsmål."}</p></div>
        <strong>{result.verifiedAccess ? `${result.verifiedAccess.label} kan brukes` : result.accessBlocked ? "Ingen registrert åpning passer" : "Må verifiseres"}</strong>
      </div>
      <div className="access-grid">
        {accessOptions.map((access) => <AccessResult key={access.key} access={access} />)}
      </div>
      {load.shortLabel === "V3" && container.drawingBased && result.topAccess.compatible && <div className="tight-warning"><AlertTriangle size={18} />V3 kan ikke gå gjennom frontdøren i stående orientering. Topplasting er nominelt mulig, men {Math.round(result.topAccess.lengthClearance * 1000)} mm lengdeklaring må verifiseres mot toleranser, løfteredskap og faktisk innføringsvinkel.</div>}
      {isOpeningTight && load.shortLabel !== "V3" && <div className="tight-warning"><AlertTriangle size={18} />Minste åpningsklaring er under 50 mm og må verifiseres mot toleranser og innlastingsmetode.</div>}
    </section>
  );
}

function AccessResult({ access }) {
  const status = !access.complete ? "Ufullstendige data" : access.compatible ? "Passer" : "Passer ikke";
  return <article className={!access.complete ? "unknown" : access.compatible ? "fits" : "fails"}><span>{access.label}</span><strong>{status}</strong><small>{access.reason}</small>{access.key === "front" && <div><span>Breddeklaring</span><b>{formatOptionalStudyMeasure(access.widthClearance)}</b><span>Høydeklaring</span><b>{formatOptionalStudyMeasure(access.heightClearance)}</b></div>}{access.key === "top" && <div><span>Lengdeklaring</span><b>{formatOptionalStudyMeasure(access.lengthClearance)}</b><span>Breddeklaring</span><b>{formatOptionalStudyMeasure(access.widthClearance)}</b></div>}</article>;
}

class ThreeErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidUpdate(previousProps) { if (this.state.failed && previousProps.resetKey !== this.props.resetKey) this.setState({ failed: false }); }
  render() { return this.state.failed ? <div className="study-webgl-fallback">3D-visning kunne ikke lastes. Klaringsdataene under er fortsatt gyldige.</div> : this.props.children; }
}

function ClearancePanel({ result, isTight }) {
  return <section className={`clearance-panel ${!result.compatible ? "incompatible" : ""}`}><div><h3>Klaringer</h3><p>{result.reason}</p></div>{result.compatible && <div className="clearance-grid"><ClearanceValue label="Lengde total" value={result.clearanceLength} /><ClearanceValue label="Lengde per ende" value={result.lengthClearancePerSide} /><ClearanceValue label="Bredde total" value={result.clearanceWidth} /><ClearanceValue label="Bredde per side" value={result.widthClearancePerSide} /><ClearanceValue label="Høyde over last" value={result.heightClearanceTop} /></div>}{isTight && <div className="tight-warning"><AlertTriangle size={18} />Trang klaring – må verifiseres mot faktisk container og innlastingsmetode.</div>}</section>;
}

function ClearanceValue({ label, value }) { return <div className={value < 0.05 ? "tight" : ""}><span>{label}</span><strong>{formatStudyMeasure(value)}</strong></div>; }
function formatStudyMeasure(value) { return `${value.toFixed(3)} m / ${Math.round(value * 1000)} mm`; }
function formatOptionalStudyMeasure(value) { return Number.isFinite(value) ? formatStudyMeasure(value) : "Ikke oppgitt"; }
function formatSceneMillimeters(value, signed = false) { const millimeters = Math.round(value * 1000); return `${signed && millimeters >= 0 ? "+" : ""}${millimeters} mm`; }

function ArchitecturalPlan({ model, includeMarkedAreas, useLager2Extension }) {
  const [detail,setDetail]=useState("");
  return (
    <div className={model.ark?"plan-shell ark-layout":"plan-shell"}>
      <div className="plan-canvas">
        <div className="plan-geometry" style={{ aspectRatio: `${model.planWidth} / ${model.planLength}` }}>
          {model.roomModels.map((room) => <PlanRoom key={room.key} room={room} model={model} setDetail={setDetail} />)}
          <div className="separator" style={{ left: `${(16.85 / model.planWidth) * 100}%`, width: `${(separatorWidth / model.planWidth) * 100}%` }} />
          {model.ark?<><div className="ark-forroom">Forrom 1 · Personalareal</div><div className="ark-forroom second">Forrom 2</div>
          <div className="ark-forroom third loose-room" aria-label="Lager 3 · kun løse stålkasser">
            {model.loose.aisle>0&&<div className="loose-aisle" style={{width:model.loose.aisle/model.loose.room.width*100+"%",left:(1-model.loose.aisle/model.loose.room.width)*50+"%"}}/>}
            {!model.loose.placed.length&&<div className="loose-title">Lager 3<br/>{model.loose.enabled?"Kun løse stålkasser":"Utelatt"}</div>}
            {model.loose.placed.map((box,i)=><div key={i} className="loose-box" title={box.label+" · løs stålkasse"} style={{left:box.x/model.loose.room.width*100+"%",bottom:box.y/model.loose.room.usableLength*100+"%",width:box.width/model.loose.room.width*100+"%",height:box.length/model.loose.room.usableLength*100+"%"}}>{box.label}</div>)}
          </div>
          <div className="plan-measure horizontal overall-width"><span>Innvendig lagerbredde 34 200 mm</span></div></>:<PlanDimensions model={model} />}
        </div>
      </div>
      <div className="room-totals">{model.roomModels.map(r=><div key={r.key}><strong>{r.label} · {r.floorSlots} plasser</strong><small>{r.width.toFixed(2)} × {r.displayLength.toFixed(3)} m · {r.blockedSlots.length} blokkert</small></div>)}{model.ark&&<div><strong>Lager 3 · {model.loose.placed.length} av {model.loose.requested} løse kasser</strong><small>{model.loose.enabled?"Uten containere · ett lag":"Utelatt"}</small></div>}</div>
      {model.ark&&<p className="loose-note">Lager 3 er for stålkasser som ikke passer i noen valgt container. Kjente åpninger og begge retninger kontrolleres. Ukjente åpninger må verifiseres. Løs plassering er en skisse, og krever egen godkjenning.</p>}
      <div className="slot-detail">{detail || "Pek på en plass for å se container, last og antall nivåer."}</div>
      <div className="plan-legend">
        <span><i className="legend-storage" />Lagerareal</span>
        <span><i className="legend-container" />Container</span>
        <span><i className="legend-drum" />Tønner</span>
        <span><i className="legend-steel" />Stålkasser</span>
        <span><i className="legend-kokille" />Kokiller</span>
        <span><i className="legend-blocked" />Gule felt</span>
        <span><i className="legend-transport-aisle" />Kjøregang</span>
        {model.ark?<span className="plan-scale-note">Skisse etter ARK. Rommål og arbeidsfelt er omtrentlige. Endret rutenett nullstiller reservasjoner. Kontroller vekt, adkomst og løftebane separat.</span>:<span><i className="legend-extension" />Utvidet areal</span>}
        <span className="plan-scale-note">Arkitektens utvendige byggmål: B 36 200 × L 36 000 mm. Planmodellen viser innvendig lagergeometri: B 34 200 × maks L 34 000 mm.</span>
        <span className="plan-scale-note">Containere vises med utvendig L × B i samme målestokk som lageret.</span>
      </div>
    </div>
  );
}

function PlanDimensions({ model }) {
  const lager1 = model.roomModels.find((room) => room.key === "lager1");
  const lager2 = model.roomModels.find((room) => room.key === "lager2");
  const separatorLeft = (16.85 / model.planWidth) * 100;
  const separatorWidthPct = (separatorWidth / model.planWidth) * 100;
  const lager2Left = ((16.85 + separatorWidth) / model.planWidth) * 100;
  const lager2BaseTop = ((lager2.displayLength - lager2.usableLength) / lager2.displayLength) * 100;

  return <div className="plan-measures" aria-label="Mållinjer for lagerbygget">
    <div className="plan-measure horizontal width-segment" style={{ left: 0, width: `${separatorLeft}%` }}><span>16 850 mm</span></div>
    <div className="plan-measure horizontal width-segment separator-measure" style={{ left: `${separatorLeft}%`, width: `${separatorWidthPct}%` }}><span>500</span></div>
    <div className="plan-measure horizontal width-segment" style={{ left: `${lager2Left}%`, width: `${lager2.widthPct}%` }}><span>16 850 mm</span></div>
    <div className="plan-measure horizontal overall-width"><span>Innvendig lagerbredde 34 200 mm</span></div>
    <div className="plan-measure vertical lager1-length" style={{ top: `${lager1.topPct}%`, height: `${lager1.heightPct}%` }}><span>Lager 1: 24 115 mm</span></div>
    <div className="plan-measure vertical lager2-length"><span>Lager 2: 34 000 mm</span></div>
    <div className="plan-measure vertical lager2-base-length" style={{ top: `${lager2BaseTop}%`, height: `${100 - lager2BaseTop}%` }}><span>Basis 29 000 mm</span></div>
    <div className="plan-measure vertical lager2-extension-length" style={{ height: `${lager2BaseTop}%` }}><span>Rosa 5 000 mm</span></div>
  </div>;
}

function PlanRoom({ room, model, setDetail }) {
  return (
    <article className={`plan-room ${room.key}`} style={{ left: `${room.leftPct}%`, top: `${room.topPct}%`, width: `${room.widthPct}%`, height: `${room.heightPct}%` }}>
      <div className="plan-room-header"><strong>{room.label}</strong><span>B {room.width.toFixed(3)} × L {room.displayLength.toFixed(3)} m</span></div>
      <div
        className="clearance-frame"
        style={{
          left: `${(room.wallClearance / room.width) * 100}%`,
          right: `${(room.wallClearance / room.width) * 100}%`,
          top: `${(room.doorClearance / room.displayLength) * 100}%`,
          bottom: `${(room.wallClearance / room.displayLength) * 100}%`
        }}
      />
      {(room.obstructions || []).map((obstruction) => (
        <div
          className={`room-obstruction ${room.includeMarkedAreas ? "included" : "excluded"}`}
          key={obstruction.key}
          style={{
            left: `${(obstruction.x / room.width) * 100}%`,
            top: `${((room.displayLength - obstruction.y - obstruction.length) / room.displayLength) * 100}%`,
            width: `${(obstruction.width / room.width) * 100}%`,
            height: `${(obstruction.length / room.displayLength) * 100}%`
          }}
        >
          <span className="short-lock">{obstruction.label}</span><span className="full-lock">{obstruction.label}<br />{obstruction.width.toFixed(2)} x {obstruction.length.toFixed(2)} m<br />{room.includeMarkedAreas ? "inkludert" : "fratrukket"}</span>
        </div>
      ))}
      {room.transportAisle && (
        <div
          className="room-transport-aisle"
          style={{
            left: `${(room.transportAisle.x / room.width) * 100}%`,
            top: `${((room.displayLength - room.transportAisle.y - room.transportAisle.length) / room.displayLength) * 100}%`,
            width: `${(room.transportAisle.width / room.width) * 100}%`,
            height: `${(room.transportAisle.length / room.displayLength) * 100}%`
          }}
        >
          <span>Kjøregang<br />{room.transportAisle.width.toFixed(2)} m</span>
        </div>
      )}
      {room.extension && (
        <div
          className={`room-extension ${room.useLager2Extension ? "included" : "excluded"}`}
          style={{
            left: `${(room.extension.x / room.width) * 100}%`,
            top: `${((room.displayLength - room.extension.y - room.extension.length) / room.displayLength) * 100}%`,
            width: `${(room.extension.width / room.width) * 100}%`,
            height: `${(room.extension.length / room.displayLength) * 100}%`
          }}
        >
          {room.extension.label}<br />{room.useLager2Extension ? "inkludert" : "fratrukket"}
        </div>
      )}
      <div className="container-layer">
        {room.visualSlots.map((slot) => <ContainerFootprint key={slot.key} model={model} slot={slot} setDetail={setDetail} />)}
      </div>
      <div className="plan-room-footer">{room.grossSlots} brutto · {room.blockedSlots.length} blokkert = {room.floorSlots} gulvplasser</div>
    </article>
  );
}

function ContainerFootprint({ model, slot, setDetail }) {
  const load = slot.load;
  const renderedContainer = load?.containerChoice || model.container;
  const loadClass = load ? `load-${load.shareKey}` : "load-empty";
  const containerClass = renderedContainer.height < 1.2 ? "half-height" : renderedContainer.length < 4 ? "iso10" : "iso20";
  return (
    <div
      className={`container-footprint ${containerClass} ${loadClass} ${slot.blocked ? "slot-blocked" : ""} ${slot.mixed ? "mixed-stack" : ""}`}
      style={{ left: `${slot.leftPct}%`, top: `${slot.topPct}%`, width: `${slot.widthPct}%`, height: `${slot.heightPct}%` }}
      title={slot.title} onMouseEnter={()=>setDetail(slot.title)} onMouseLeave={()=>setDetail("")} onFocus={()=>setDetail(slot.title)} onBlur={()=>setDetail("")} tabIndex={0}
      {...(model.ark&&slot.canToggle?{role:"button","aria-label":slot.key,"aria-pressed":slot.blocked,style:{left:slot.leftPct+"%",top:slot.topPct+"%",width:slot.widthPct+"%",height:slot.heightPct+"%",pointerEvents:"auto",cursor:"pointer"},onClick:()=>model.toggleSlot(slot.key),onKeyDown:e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();model.toggleSlot(slot.key)}}}:{})}
    >
      <div className="container-label">
        <span>{slot.blocked ? "Blokkert plass" : `${renderedContainer.label}${model.containerRotated ? " · 90°" : ""}`}</span>
        {slot.stackCount > 1 && <strong>x{slot.stackCount}</strong>}
      </div>
      {slot.blocked ? <span className="empty-label">{slot.blockedBy?.label || "Slusefelt"}</span> : load ? (
        <div className="payload-layer">
          {Array.from({ length: Math.min(slot.packageCount ?? load.perContainer, 24) }).map((_, index) => (
            <span
              key={`${slot.key}-load-${index}`}
              className={`payload-symbol ${load.shareKey} ${load.key}`}
              title={`${load.shortLabel}: ${load.dimensions}${load.shareKey === "steel" ? ` · ${load.fit.orientation === "rotated" ? "90° rotert" : "standardretning"}` : ""}`}
              style={getPayloadStyle({ load, container: renderedContainer, containerRotated: model.containerRotated, index })}
            >
              {load.shareKey === "steel" ? load.shortLabel : null}
            </span>
          ))}
        </div>
      ) : <span className="empty-label">ledig</span>}
    </div>
  );
}

function ConstraintPanel({ model }) {
  return (
    <section className="constraint-panel" aria-label="Dimensjonerende begrensninger">
      <div className="constraint-card main-limit">
        <span>Valgt lastkombinasjon</span>
        <strong>{model.loose?.missing ? "Lager 3 mangler plass" : model.mixedCoverage >= 1 ? "Lageret dekker behovet" : "Lagerplass er begrensningen"}</strong>
        <small>{formatNumber(model.totalFloorSlots)} gulvplasser mot {formatNumber(model.requiredFloorSlots)} nødvendige gulvplasser etter stabling.</small>
      </div>
      {model.activeLoadRows.map((row) => (
        <div className="constraint-card" key={row.key}>
          <span>{row.label}</span>
          <strong>{row.limiting.label}</strong>
          <small>{row.containerChoice.shortLabel} · {row.perContainer} stk/container · {row.stackLevels} nivåer · {row.limiting.hint}</small>
        </div>
      ))}
    </section>
  );
}

function getFootprintFit(container, size, orientationMode = "auto") {
  const orientations = [
    { length: size.length, width: size.width, orientation: "straight" },
    { length: size.width, width: size.length, orientation: "rotated" }
  ];
  const candidates = orientationMode === "auto"
    ? orientations
    : orientations.filter((orientation) => orientation.orientation === orientationMode);

  return candidates.reduce((best, orientation) => {
    const cols = Math.floor(container.usableWidth / orientation.width);
    const rows = Math.floor(container.usableLength / orientation.length);
    const count = Math.max(0, cols * rows);
    return count > best.count ? { ...orientation, cols, rows, count } : best;
  }, { length: size.length, width: size.width, orientation: "straight", cols: 0, rows: 0, count: 0 });
}

function getFit(container, size, orientationMode = "auto") {
  const uprightFits = size.height <= container.usableHeight;
  const footprint = getFootprintFit(container, size, orientationMode);
  const orientationText = footprint.orientation === "rotated" ? "90° rotert" : "standardretning";

  if (uprightFits && footprint.count > 0) {
    return {
      compatible: true,
      physicalCount: footprint.count,
      orientation: footprint.orientation,
      footprint,
      reason: `Mål passer i ${orientationText}`
    };
  }
  if (!uprightFits && footprint.count === 0) return { compatible: false, physicalCount: 0, footprint, reason: "For høy og for stort fotavtrykk" };
  if (!uprightFits) return { compatible: false, physicalCount: 0, footprint, reason: "For høy for valgt container" };
  return { compatible: false, physicalCount: 0, footprint, reason: "Fotavtrykk passer ikke i valgt container" };
}

function buildFloorStackQueue(activeLoadRows, totalFloorSlots) {
  const queue = [];
  for (const row of activeLoadRows) {
    if (!Number.isFinite(row.containersNeeded) || row.perContainer <= 0) continue;
    let remaining = row.containersNeeded;
    let remainingPackages = Math.ceil(row.packagesNeeded);
    while (remaining > 0 && queue.length < totalFloorSlots) {
      const stackCount = Math.min(row.stackLevels, remaining);
      const packageCount = Math.min(row.perContainer, remainingPackages);
      queue.push({ load: row, stackCount, packageCount });
      remaining -= stackCount;
      remainingPackages = Math.max(0, remainingPackages - row.perContainer * stackCount);
    }
    if (queue.length >= totalFloorSlots) break;
  }
  return queue;
}

function buildRoomVisualSlots({ room, container, containerRotated, visualQueue, offset }) {
  const slots = [];
  let nextOffset = offset;
  for (const geometricSlot of room.geometricSlots) {
    const stack = geometricSlot.blocked ? null : visualQueue[nextOffset] || null;
    if (!geometricSlot.blocked) nextOffset += 1;
    const load = stack?.load || null;
    const renderedContainer = load?.containerChoice || container;
    const renderedPlacement = containerRotated
      ? { width: renderedContainer.length, length: renderedContainer.width }
      : { width: renderedContainer.width, length: renderedContainer.length };
    const displayedWidth = geometricSlot.blocked ? geometricSlot.width : renderedPlacement.width;
    const displayedLength = geometricSlot.blocked ? geometricSlot.length : renderedPlacement.length;
    const topMeters = room.displayLength - geometricSlot.y - displayedLength;
    const footprintText = `utvendig L ${renderedContainer.length.toFixed(3)} × B ${renderedContainer.width.toFixed(3)} m`;
    slots.push({
      ...geometricSlot,
      load,
      stackCount: stack?.stackCount || 0,
      packageCount: stack?.packageCount || 0,
      mixed: false,
      leftPct: (geometricSlot.x / room.width) * 100,
      topPct: (Math.max(0, topMeters) / room.displayLength) * 100,
      widthPct: (displayedWidth / room.width) * 100,
      heightPct: (displayedLength / room.displayLength) * 100,
      title: geometricSlot.blocked
        ? `${container.label}: blokkeres av ${geometricSlot.blockedBy.label.toLowerCase()}`
        : load
          ? `${load.containerChoice.label}${containerRotated ? " · 90° i lageret" : ""}, ${footprintText}: ${stack.packageCount} ${load.label.toLowerCase()} i vist container, ${stack.stackCount} nivå(er)`
          : `${container.label}${containerRotated ? " · 90° i lageret" : ""}, ${footprintText}: ledig plass`
    });
  }
  return { slots, nextOffset };
}

function getPayloadStyle({ load, container, containerRotated, index }) {
  const footprint = load.fit.footprint || {
    width: load.size.width,
    length: load.size.length,
    cols: 1
  };
  const viewWidth = containerRotated ? container.usableLength : container.usableWidth;
  const viewLength = containerRotated ? container.usableWidth : container.usableLength;
  const itemWidth = containerRotated ? load.size.length : load.size.width;
  const itemLength = containerRotated ? load.size.width : load.size.length;
  const footprintWidth = containerRotated ? footprint.length : footprint.width;
  const footprintLength = containerRotated ? footprint.width : footprint.length;
  const widthPct = (itemWidth / viewWidth) * 100;
  const heightPct = (itemLength / viewLength) * 100;
  const cellWidthPct = (footprintWidth / viewWidth) * 100;
  const cellHeightPct = (footprintLength / viewLength) * 100;
  const cols = Math.max(1, footprint.cols);
  const originalColumn = index % cols;
  const originalRow = Math.floor(index / cols);
  const column = containerRotated ? originalRow : originalColumn;
  const row = containerRotated ? originalColumn : originalRow;
  const centerX = column * cellWidthPct + cellWidthPct / 2;
  const centerY = row * cellHeightPct + cellHeightPct / 2;
  const left = centerX - widthPct / 2;
  const top = centerY - heightPct / 2;
  return {
    left: `${left}%`,
    top: `${top}%`,
    width: `calc(${widthPct}% - 2px)`,
    height: `calc(${heightPct}% - 2px)`,
    transform: footprint.orientation === "rotated" ? "rotate(90deg)" : "none",
    transformOrigin: "center"
  };
}

function getLimitingConstraint({ fit, packingLimited, weightLimited, doseLimited, perContainer }) {
  if (!fit.compatible) {
    return { key: "fit", label: "Mål passer ikke", hint: "Bytt container eller lastvariant" };
  }

  const candidates = [
    { key: "packing", label: "Pakkemønster", value: packingLimited, hint: "Endre maks stk per container" },
    { key: "weight", label: "Vekt pr container", value: weightLimited, hint: "Endre bruttovekt eller kollivekt" },
    { key: "dose", label: "Doseratescenario", value: doseLimited, hint: "Kun scenario, ikke målt doserate" }
  ];
  const limiting = candidates.find((candidate) => candidate.value === perContainer) || candidates[0];
  return limiting;
}

function buildWarnings({ model, stackLimit, halfHeightStackLimit, drumWeight, steelWeight }) {
  const warnings = [];
  if (model.loose?.missing) warnings.push({level:"critical",text:"Lager 3 mangler plass til "+model.loose.missing+" løse stålkasser."});
  if (model.requiredFloorSlots>model.totalFloorSlots) warnings.push({ level: "critical", text: `Valgt lastkombinasjon mangler ca. ${formatNumber(model.requiredFloorSlots - model.totalFloorSlots)} gulvplasser etter stabling.` });
  if (stackLimit > 4) warnings.push({ level: "warn", text: "5 i høyden er kun testmodus. Nederste kasse/container må kontrolleres for trykkbelastning." });
  if (halfHeightStackLimit > 6) warnings.push({ level: "warn", text: "Mer enn 6 half-height-containere i høyden er testmodus. Stablelast og løfteoperasjon må verifiseres." });
  if (drumWeight > 330) warnings.push({ level: "critical", text: "Tønnevekt overstiger 330 kg UN-/spesifikasjonsgrensen fra rapporten." });
  if (steelWeight > 2500) warnings.push({ level: "warn", text: "Stålkassevekt overstiger 2500 kg truckgrense. Alternativ løftemetode må vurderes." });
  if (steelWeight > 3000) warnings.push({ level: "critical", text: "Stålkassevekt overstiger antatt 3000 kg stålkassegrense." });
  for (const row of model.activeLoadRows) {
    if (row.perContainer === 0) warnings.push({ level: "critical", text: `${row.label} kan ikke pakkes med gjeldende container, mål, vekt- eller dosegrense.` });
    else if (row.packageDose > 2) warnings.push({ level: "warn", text: `${row.label} har dose over 2 mSv/h per kolli og bør håndteres særskilt.` });
    if (row.key === "drum210" && row.heightKind === "half") warnings.push({ level: "warn", text: "210L-tønne i half-height har bare ca. 3 mm nominell høydeklaring. Toleranser og innlastingsmetode må verifiseres før løsningen regnes som gjennomførbar." });
  }
  if (warnings.length === 0) warnings.push({ level: "ok", text: "Ingen åpenbare brudd med gjeldende simuleringsgrenser." });
  return warnings;
}

function QuantityControl({ label, detail, value, onChange }) {
  return (
    <div className="quantity-control">
      <div><strong>{label}</strong><small>{detail}</small></div>
      <div className="quantity-stepper">
        <button type="button" title={`Fjern én ${label}`} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
        <input type="number" min="0" step="1" value={value} aria-label={`Antall ${label}`} onChange={(event) => onChange(Number(event.target.value) || 0)} />
        <button type="button" title={`Legg til én ${label}`} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
      </div>
    </div>
  );
}

function ActiveConstraint({ constraintKey, onRemove, values, setters }) {
  const controls = {
    grossWeight: <Slider label="Maks bruttovekt per container" value={values.containerGrossLimit} min={3000} max={30000} step={500} unit="kg" onChange={setters.setContainerGrossLimit} />,
    dose: <Slider label="Scenario · sum kontaktdoserater" value={values.containerDoseLimit} min={0.2} max={10} step={0.1} unit="mSv/h" onChange={setters.setContainerDoseLimit} />,
    trailer: <Slider label="Maks trailerlast" value={values.trailerLimit} min={8000} max={50000} step={1000} unit="kg" onChange={setters.setTrailerLimit} />,
    drumPacking: <Slider label="Maks 210L per container" value={values.drumPackLimit} min={1} max={24} step={1} unit="stk" onChange={setters.setDrumPackLimit} />,
    steelPacking: <Slider label="Maks stålkasser per container" value={values.steelPackLimit} min={1} max={4} step={1} unit="stk" onChange={setters.setSteelPackLimit} />,
    kokillePacking: <Slider label="Maks kokiller per container" value={values.kokillePackLimit} min={1} max={8} step={1} unit="stk" onChange={setters.setKokillePackLimit} />
  };
  return <div className="active-constraint"><button className="remove-constraint" type="button" title={`Fjern ${optionalConstraints[constraintKey].label}`} onClick={onRemove}><X size={15} /></button>{controls[constraintKey]}</div>;
}

function SummaryCard({ icon, label, value, unit }) {
  return <article className="summary-card">{React.cloneElement(icon, { size: 20 })}<span>{label}</span><strong>{formatNumber(value)}</strong><small>{unit}</small></article>;
}

function Badge({ type, children }) {
  return <strong className={`limit-badge ${type}`}>{children}</strong>;
}

function PanelTitle({ icon, title }) { return <div className="panel-title">{React.cloneElement(icon, { size: 18 })}<strong>{title}</strong></div>; }
function Slider({ label, value, min, max, step, unit, onChange }) { return <label className="field"><div className="field-label"><span>{label}</span><strong>{formatNumber(value)} {unit}</strong></div><input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>; }
function Toggle({ label, checked, onChange }) { return <label className="toggle"><span>{label}</span><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /></label>; }
function getNominalLength(label) {
  const match = label.match(/(10|15|20)'/);
  return match ? `${match[1]}'` : "Egendefinert";
}
function formatNumber(value) { if (!Number.isFinite(value)) return "∞"; return new Intl.NumberFormat("nb-NO", { maximumFractionDigits: value < 10 ? 1 : 0 }).format(value); }
function formatLimit(value) { return Number.isFinite(value) ? formatNumber(value) : "ikke aktiv"; }

createRoot(document.getElementById("root")).render(<App />);
