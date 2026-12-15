import {cargoPositions,entryFrame} from './cargoPositions.js';
import AlgecoShell from './AlgecoShell.jsx';
import React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Line, OrbitControls } from "@react-three/drei";

export default function Container3DView({ container, load, result, spacing, mode = "inside", doorsOpen = false, demo, run, onPlaced }) {
  const maxDim = Math.max(container.usableLength, container.usableWidth, container.usableHeight);
  const cameraPosition = demo==="front" ? [3.2,2.5,8.1] : demo==="top" ? [4.6,4.3,5.4] : mode !== "inside" ? [3.7, 2.75, 4.25] : [container.usableWidth * 1.65, Math.max(container.usableHeight * 2.1, maxDim * 0.72), container.usableLength * 1.35];
  const sceneKey = `${container.usableLength}-${container.usableHeight}-${load.packKey}-${result.selectedOrientation}`;

  return (
    <Canvas key={sceneKey+demo} dpr={[1, 1.75]} camera={{ position: cameraPosition, fov: 42, near: 0.05, far: 100 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#b9f5ed", "#15262c", 1.15]} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} castShadow />
      {mode === "inside" && !container.bk2 ? <ContainerMesh container={container} /> : <AlgecoShell container={container} mode={mode} doorsOpen={doorsOpen} />}
      {demo ? <EntryDemo key={[run,result.itemLength,result.itemWidth,load.size.height,result.compatible,spacing,result.rows,result.cols].join("-")} demo={demo} load={load} result={result} container={container} spacing={spacing} onPlaced={onPlaced}/> : <CargoGrid load={load} result={result} spacing={spacing} />}
      {mode === "inside" && result.compatible && <ClearanceGuides container={container} result={result} />}
      {mode === "inside" && result.compatible && !container.bk2 && <OpeningComparison container={container} result={result} />}
      <OrbitControls makeDefault target={demo==="front"?[0,.55,1.45]:demo==="top"?[0,1.35,0]:[0, container.usableHeight * 0.34, 0]} enableDamping dampingFactor={0.08} minDistance={maxDim * 0.7} maxDistance={maxDim * 4.5} maxPolarAngle={Math.PI * 0.49} />
    </Canvas>
  );
}

function ClearanceGuides({ container, result }) {
  const widthStart = result.usedWidth / 2;
  const widthEnd = container.usableWidth / 2;
  const lengthStart = result.usedLength / 2;
  const lengthEnd = container.usableLength / 2;
  if(container.bk2){
    const y=result.usedHeight,x=widthStart,z=lengthStart
    const points=[[x,y,z],[-x,y,z],[-x,y,-z],[x,y,-z],[x,y,z]]
    return <group>
      <Line points={points} dashed dashSize={.04} gapSize={.035} color="#a7c5d5" lineWidth={1.2}/>
      {[[[x,y,0],[widthEnd,y,0]],[[0,y,z],[0,y,lengthEnd]],[[x,y,z],[x,container.usableHeight,z]]].map(([a,b],i)=>{
        const gap=Math.hypot(...a.map((v,j)=>v-b[j]))
        const color=gap<.05?"#ffbf55":"#70f0d5"
        return <group key={i}>{gap>1e-7&&<Line points={[a,b]} color={color} lineWidth={3}/>}
          {[a,b].map((p,j)=><mesh key={j} position={p}><sphereGeometry args={[.018,12,8]}/><meshBasicMaterial color={color}/></mesh>)}</group>
      })}
    </group>
  }
  const guideY = Math.min(container.usableHeight - 0.04, result.usedHeight + 0.12);

  return (
    <group>
      <MeasureLine
        start={[widthStart, guideY, -result.usedLength / 2]}
        end={[widthEnd, guideY, -result.usedLength / 2]}
      />
      <MeasureLine
        start={[-result.usedWidth / 2, 0.08, lengthStart]}
        end={[-result.usedWidth / 2, 0.08, lengthEnd]}
      />
      <MeasureLine
        start={[Math.min(widthEnd - 0.05, result.usedWidth / 2 + 0.08), result.usedHeight, result.usedLength / 2]}
        end={[Math.min(widthEnd - 0.05, result.usedWidth / 2 + 0.08), container.usableHeight, result.usedLength / 2]}
      />
    </group>
  );
}

function OpeningComparison({ container, result }) {
  const { usableWidth: width, usableHeight: height, usableLength: length } = container;
  const top = result.topAccess;
  const front = result.frontAccess;

  return (
    <group>
      {top.complete && <group>
        <RectangleLine width={container.topOpeningWidth} height={container.topOpeningLength} position={[0, height + 0.035, 0]} rotation={[Math.PI / 2, 0, 0]} color="#f6b84a" />
        <RectangleLine width={result.itemWidth} height={result.itemLength} position={[0, height + 0.055, 0]} rotation={[Math.PI / 2, 0, 0]} color={top.compatible ? "#69d4ff" : "#ff725f"} />
      </group>}
      {front.complete && <group>
        <RectangleLine width={container.doorOpeningWidth} height={container.doorOpeningHeight} position={[0, container.doorOpeningHeight / 2, length / 2 + 0.035]} color="#f6b84a" />
        <RectangleLine width={result.itemWidth} height={result.usedHeight} position={[0, result.usedHeight / 2, length / 2 + 0.055]} color={front.compatible ? "#69d4ff" : "#ff725f"} />
      </group>}
    </group>
  );
}

function RectangleLine({ width, height, position, rotation = [0, 0, 0], color }) {
  const points = [
    [-width / 2, -height / 2, 0],
    [width / 2, -height / 2, 0],
    [width / 2, height / 2, 0],
    [-width / 2, height / 2, 0],
    [-width / 2, -height / 2, 0]
  ];
  return <Line points={points} position={position} rotation={rotation} color={color} lineWidth={2.2} />;
}

function MeasureLine({ start, end }) {
  return <Line points={[start, end]} color="#7fffe3" lineWidth={3} />;
}

function ContainerMesh({ container }) {
  const { usableWidth: width, usableHeight: height, usableLength: length } = container;
  const post = Math.min(0.055, width * 0.024);

  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, length]} />
        <meshPhysicalMaterial color="#3a9aa0" transparent opacity={0.085} roughness={0.18} metalness={0.05} depthWrite={false} side={2} />
        <Edges scale={1.001} threshold={15} color="#64e1d2" />
      </mesh>
      <mesh position={[0, -0.018, 0]} receiveShadow>
        <boxGeometry args={[width, 0.036, length]} />
        <meshStandardMaterial color="#21494d" transparent opacity={0.72} roughness={0.72} metalness={0.15} />
        <Edges color="#4bbeb7" />
      </mesh>
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([xSide, zSide]) => (
        <mesh key={`${xSide}-${zSide}`} position={[xSide * (width / 2 - post / 2), height / 2, zSide * (length / 2 - post / 2)]}>
          <boxGeometry args={[post, height, post]} />
          <meshStandardMaterial color="#3fc6b5" metalness={0.62} roughness={0.3} />
        </mesh>
      ))}
      {[-0.25, 0, 0.25].map((fraction) => (
        <mesh key={fraction} position={[fraction * width, height / 2, length / 2 + 0.008]}>
          <boxGeometry args={[post * 0.28, height * 0.94, post * 0.22]} />
          <meshStandardMaterial color="#72e6d8" transparent opacity={0.72} metalness={0.45} />
        </mesh>
      ))}
      {container.hardTop && <HardTopEndFrames container={container} width={width} height={height} length={length} />}
      {(container.roofIntrusions || []).map((intrusion, index) => (
        <HardTopSideProfile key={`${intrusion.side}-${index}`} intrusion={intrusion} width={width} height={height} length={length} />
      ))}
      <gridHelper args={[Math.max(width, length) * 1.7, 18, "#23474c", "#183239"]} position={[0, -0.045, 0]} />
    </group>
  );
}

function HardTopEndFrames({ container, width, height, length }) {
  const openingLength = container.topOpeningLength || Math.max(0, length - 0.12);
  const endInset = Math.max(0.045, (length - openingLength) / 2);
  const railDepth = Math.min(0.08, endInset);
  const railHeight = 0.07;

  return (
    <group>
      {[-1, 1].map((zSide) => (
        <mesh key={zSide} position={[0, height - railHeight / 2, zSide * (length / 2 - railDepth / 2)]} castShadow>
          <boxGeometry args={[width, railHeight, railDepth]} />
          <meshStandardMaterial color="#cf8b3d" transparent opacity={0.86} metalness={0.58} roughness={0.3} />
          <Edges scale={1.002} color="#ffe0a6" />
        </mesh>
      ))}
    </group>
  );
}

function HardTopSideProfile({ intrusion, width, height, length }) {
  const intrusionWidth = Math.min(intrusion.inwardDepth ?? intrusion.width, width);
  const intrusionDrop = intrusion.verticalDrop ?? intrusion.drop;
  const offset = intrusion.offsetFromWall || 0;
  const sideDirection = intrusion.side === "left" ? -1 : 1;
  const lipWidth = Math.min(intrusion.lipDetailApprox || 0.086, intrusionWidth * 0.86);
  const lowerBoxDepth = Math.min(intrusion.lowerBoxDepth || 0.065, intrusionWidth * 0.72);
  const topRailHeight = Math.max(0.045, intrusionDrop);
  const topRailWidth = intrusionWidth;
  const topRailX = sideDirection * (width / 2 - offset - topRailWidth / 2);
  const lipX = sideDirection * (width / 2 - offset - intrusionWidth + lipWidth / 2);
  const lipY = height - topRailHeight - 0.018;
  const dropX = sideDirection * (width / 2 - offset - intrusionWidth + 0.018);
  const lowerX = sideDirection * (width / 2 - offset - intrusionWidth + lowerBoxDepth / 2);
  const diagonalX = sideDirection * (width / 2 - offset - intrusionWidth * 0.58);
  const diagonalAngle = sideDirection * -0.58;

  return (
    <group>
      <mesh position={[topRailX, height - topRailHeight / 2, 0]} castShadow>
        <boxGeometry args={[topRailWidth, topRailHeight, length]} />
        <meshStandardMaterial color="#d79a45" transparent opacity={0.85} metalness={0.58} roughness={0.3} />
        <Edges scale={1.002} color="#ffd58a" />
      </mesh>
      <mesh position={[lipX, lipY, 0]} castShadow>
        <boxGeometry args={[lipWidth, 0.026, length]} />
        <meshStandardMaterial color="#efbd66" transparent opacity={0.88} metalness={0.5} roughness={0.32} />
        <Edges scale={1.002} color="#ffe6b8" />
      </mesh>
      <mesh position={[dropX, height - topRailHeight - 0.055, 0]} castShadow>
        <boxGeometry args={[0.036, 0.110, length]} />
        <meshStandardMaterial color="#bd7834" transparent opacity={0.9} metalness={0.62} roughness={0.28} />
        <Edges scale={1.002} color="#ffe0a6" />
      </mesh>
      <mesh position={[diagonalX, height - topRailHeight - 0.102, 0]} rotation={[0, 0, diagonalAngle]} castShadow>
        <boxGeometry args={[0.030, 0.135, length]} />
        <meshStandardMaterial color="#c88138" transparent opacity={0.88} metalness={0.58} roughness={0.31} />
        <Edges scale={1.002} color="#ffe0a6" />
      </mesh>
      <mesh position={[lowerX, height - topRailHeight - 0.158, 0]} castShadow>
        <boxGeometry args={[lowerBoxDepth, 0.050, length]} />
        <meshStandardMaterial color="#a8642e" transparent opacity={0.9} metalness={0.65} roughness={0.27} />
        <Edges scale={1.002} color="#ffd58a" />
      </mesh>
    </group>
  );
}

function CargoGrid({ load, result, spacing }) {
  return <group>{cargoPositions(result,spacing).map((position,i)=>
    <CargoMesh key={i} load={load} result={result} position={position} incompatible={!result.compatible}/>
  )}</group>;
}

// Amentum RPT-0003, figures 1 and 4. Dimensions in metres.
function Kokille({position,rotated,warning}) {
  function piece(key,x,y,z,w,h,l) {
    return <mesh key={key} position={[x,y-.45,z]} castShadow receiveShadow>
      <boxGeometry args={[w,h,l]}/>
      <meshStandardMaterial color={warning?"#da8264":"#c4c0b5"} roughness={.96}/>
      <Edges color={warning?"#95351c":"#847e73"} threshold={25}/>
    </mesh>;
  }
  return <group position={position} rotation={[0,rotated?Math.PI/2:0,0]}>
    {piece("base",0,.15,0,.8,.1,1.2)}
    {[-1,1].map(k=>piece("foot"+k,k*.35,.05,0,.1,.1,1.2))}
    {[-1,1].map(k=>piece("wall"+k,k*.35,.55,0,.1,.7,1.2))}
    {[-1,1].map(k=>piece("end"+k,0,.55,k*.55,.6,.7,.1))}
  </group>;
}

function Drum210({position,warning,rotated}) {
  // Nominal envelope Ø610 x 877. The closure projects 20 mm on one side.
  const paint=warning?"#cf593e":"#279b86";
  const metal=warning?"#ff9870":"#c2d0d5";
  return <group position={position} rotation={[0,rotated?Math.PI/2:0,0]}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[.289,.289,.852,64]}/>
      <meshStandardMaterial color={paint} metalness={.35} roughness={.5}/>
    </mesh>
    {[-.4305,.4265,-.143,.143].map((y,i)=>
      <mesh key={i} position={[0,y,0]} castShadow>
        <cylinderGeometry args={[i===0?.296:.305,i===0?.296:.305,i===0?.016:i===1?.024:.028,64]}/>
        <meshStandardMaterial color={i===1?metal:paint} metalness={.48} roughness={.38}/>
      </mesh>)}
    {[-.173,-.115,.115,.173].map(y=>
      <mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}>
        <torusGeometry args={[.29,.006,8,64]}/>
        <meshStandardMaterial color={paint} metalness={.32}/>
      </mesh>)}
    <mesh position={[0,.436,0]}>
      <cylinderGeometry args={[.284,.284,.005,64]}/>
      <meshStandardMaterial color={paint} metalness={.35}/>
    </mesh>
    <mesh position={[.311,.422,0]}>
      <boxGeometry args={[.028,.032,.084]}/>
      <meshStandardMaterial color={metal} metalness={.6}/>
    </mesh>
  </group>;
}

function CargoMesh({load,result,position,incompatible=false}){
  if(!result.pallet)return <UnitMesh {...{load,result,position,incompatible}}/>;
  const {width:w,length:l}=result.pallet;
  const board=(key,x,y,z,width,height,length)=><mesh key={key} position={[x,y,z]} castShadow receiveShadow>
    <boxGeometry args={[width,height,length]}/><meshStandardMaterial color={incompatible?"#da8d72":"#cf9b61"} roughness={.9}/></mesh>;
  return <group position={position}>
    <group position={[0,-result.usedHeight/2,0]}>
      {board("deck",0,.132,0,w,.024,l)}
      {[-1,0,1].map(i=>board("rail"+i,i*(w-.11)/2,.011,0,.11,.022,l))}
      {[-1,0,1].flatMap(i=>[-1,0,1].map(j=>board(i+":"+j,i*(w-.11)/2,.071,j*(l-.11)/2,.11,.098,.11)))}
    </group>
    {result.pair?[-1,1].map(i=><Drum210 key={i} rotated={w>l} position={w>l?[i*result.offset,.072,0]:[0,.072,i*result.offset]} warning={incompatible}/>):<UnitMesh load={load} result={{...result,itemWidth:result.cargoWidth,itemLength:result.cargoLength}} position={[0,.072,0]} incompatible={incompatible}/>}
  </group>;
}

function UnitMesh({ load, result, position, incompatible = false }) {
  const rotated=result.selectedOrientation==="rotated";
  if(load.packKey==="kokille")return <Kokille position={position} rotated={rotated} warning={incompatible}/>;
  if(load.packKey==="drum")return <Drum210 position={position} rotated={rotated} warning={incompatible}/>;
  const color = incompatible ? "#d5674f" : "#4f83bd";
  const edgeColor = incompatible ? "#ffb3a3" : load.packKey === "kokille" ? "#ffd17a" : "#a5d4ff";
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={[result.itemWidth, load.size.height, result.itemLength]} />
      <meshStandardMaterial color={color} transparent={incompatible} opacity={incompatible ? 0.78 : 1} metalness={0.34} roughness={0.46} />
      <Edges scale={1.002} color={edgeColor} />
    </mesh>
  );
}


function EntryDemo({demo,load,result,container,spacing,onPlaced}) {
  const refs=React.useRef([]), elapsed=React.useRef(0), last=React.useRef(-1);
  const reduced=React.useMemo(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,[]);
  const top=demo==="top";
  const pass=result.compatible && (top?result.topAccess:result.frontAccess).compatible;
  const h=result.usedHeight/2;
  const slots=React.useMemo(()=>pass?cargoPositions(top?result:{...result,cols:result.frontCols},spacing):[[0,h,0]],[pass,result,spacing,h,top]);
  const stop=top?1.38+h:1.60+result.itemLength/2;
  const start=stop+0.72;
  const duration=!pass?1.2:load.packKey==="drum"?.48:1.35;
  const clamp=(v,span)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,span/2));
  useFrame((_,dt)=>{
    if(last.current===slots.length)return;
    elapsed.current+=Math.min(dt,.1);
    const {done,progress}=entryFrame(reduced?Infinity:elapsed.current-(top?.25:.95),slots.length,duration);
    if(last.current!==done){
      onPlaced(pass?done:0);
      last.current=done;
    }
    slots.forEach(([x,y,z],i)=>{
      const mesh=refs.current[i];
      mesh.visible=i<=done;
      if(i>done)return;
      const u=i<done?1:progress;
      const t=!top&&pass&&result.lift?Math.min(1,u/.82):u;
      const end=pass?(top?y:z):stop;
      const axis=start+(end-start)*t;
      // Stay within the opening until the trailing edge clears the frame.
      const free=top?container.usableHeight-h:container.usableLength/2-result.itemLength/2;
      const slide=pass && free>end?Math.max(0,Math.min(1,(free-axis)/(free-end))):0;
      const blend=(dest,span)=>dest*slide+clamp(dest,span)*(1-slide);
      const xx=blend(x,(top?container.topOpeningWidth:container.doorOpeningWidth)-result.itemWidth);
      mesh.position.set(top?xx:x,top?axis:y+result.lift*(pass?Math.min(1,(1-u)/.18):1),top?blend(z,container.topOpeningLength-result.itemLength):axis);
    });
  });
  const color=pass?"#43f1ce":"#ff765e";
  return <>
    {slots.map((_,i)=><group key={i} ref={el=>{refs.current[i]=el}} visible={false}>
      <CargoMesh load={load} result={result} position={[0,0,0]} incompatible={!pass}/>
    </group>)}
    {top?<RectangleLine width={container.topOpeningWidth} height={container.topOpeningLength} position={[0,1.30,0]} rotation={[Math.PI/2,0,0]} color={color}/>:<RectangleLine width={container.doorOpeningWidth} height={container.doorOpeningHeight} position={[0,.521,1.51]} rotation={[0,0,0]} color={color}/>}
  </>;
}
