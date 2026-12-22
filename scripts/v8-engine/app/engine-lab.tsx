'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Box,
  Layers3,
  ScanLine,
  ChevronRight,
  MoveUpRight,
  Info,
  Gauge,
  Wrench,
  BookOpen,
  SlidersHorizontal,
  Maximize2,
  Aperture,
  Film,
  Volume2,
  VolumeX,
  X,
  PanelRight,
  Flame,
  ChevronDown,
  RefreshCw,
  Eye,
  ArrowUpRight,
} from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ORDER, cylinderState, STROKES, COLORS, mod } from '@/lib/mechanics';
import { LESSONS, TOUR, lessonAngle } from '@/lib/learning';
import type { createEngineScene, Layers, Part, View } from './engine-scene';
import type { FlowMode } from './engine-overlays';
import { MotionChart } from './motion-chart';
import { EngineAudio } from './engine-audio';
import { Tachometer } from './tachometer';
import {
  builds,
  rooms,
  initialDrive,
  advanceDrive,
  showcase,
  shots,
  showcaseLength,
  type Build,
  type Room,
  type Effects,
  type Service,
} from '@/lib/dyno';
const panels = [
  ['drive', 'Drive', Gauge],
  ['build', 'Build', Wrench],
  ['learn', 'Learn', BookOpen],
  ['view', 'Display', SlidersHorizontal],
] as const;
type Panel = (typeof panels)[number][0];

const initialLayers: Layers = {
  block: true,
  heads: true,
  pistons: true,
  crankshaft: true,
  valvetrain: true,
};
const initialPart: Part = {
  name: 'Cross-plane V8',
  description:
    'Select a component in the model to explore its role, or select a cylinder below to follow its cycle.',
};
export default function EngineLab() {
  const host = useRef<HTMLDivElement>(null),
    scene = useRef<ReturnType<typeof createEngineScene> | null>(null);
  const [playing, setPlaying] = useState(true),
    [angle, setAngle] = useState(35),
    [speed, setSpeed] = useState(1),
    [view, setView] = useState<View>('cutaway');
  const [layers, setLayers] = useState<Layers>(initialLayers),
    [colors, setColors] = useState(false),
    [transparent, setTransparent] = useState(false);
  const [selected, setSelected] = useState(1),
    [part, setPart] = useState<Part>(initialPart),
    [ready, setReady] = useState(false),
    [error, setError] = useState(''),
    [info, setInfo] = useState(false),
    [camera, setCamera] = useState('perspective');
  const [section, setSection] = useState(-0.12),
    [teaching, setTeaching] = useState(false),
    [isolate, setIsolate] = useState(false),
    [tour, setTour] = useState(-1);
  const [depthOfField, setDepthOfField] = useState(false);
  const [windows, setWindows] = useState(false),
    [combustion, setCombustion] = useState(true),
    [following, setFollowing] = useState(false);
  const [lighting, setLighting] = useState<'studio' | 'technical' | 'dramatic'>('studio');
  const [connected, setConnected] = useState(false),
    [flows, setFlows] = useState<FlowMode>('off'),
    [presentation, setPresentation] = useState(false),
    [charts, setCharts] = useState(false),
    [walkthrough, setWalkthrough] = useState(false),
    [quality, setQuality] = useState<'performance' | 'balanced' | 'ultra'>(() => {
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      return (memory && memory <= 4) ||
        (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
        ? 'performance'
        : 'balanced';
    }),
    [exportStatus, setExportStatus] = useState('');
  const [service, setService] = useState<Service | null>(null);
  const [build, setBuild] = useState<Build>('injection');
  const [room, setRoom] = useState<Room>('studio');
  const [effects, setEffects] = useState<Effects>(() => ({
    gases: true,
    oil: false,
    coolant: false,
    heat: true,
    vibration: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    labels: false,
  }));
  const [panel, setPanel] = useState<Panel>('drive');
  const [collapsed, setCollapsed] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const [clearBank, setClearBank] = useState(false);
  const [sound, setSound] = useState(false);
  const [soundError, setSoundError] = useState('');
  const [volume, setVolume] = useState(42);
  const [pedal, setPedal] = useState(false);
  const [throttle, setThrottle] = useState(0);
  const [telemetry, setTelemetry] = useState({ ...initialDrive });
  const [realTime, setRealTime] = useState(false);
  const [chamber, setChamber] = useState(false);
  const [showTime, setShowTime] = useState<number | null>(null);
  const [hint, setHint] = useState(true);
  const [toolbar, setToolbar] = useState(true);
  const audio = useRef(new EngineAudio());
  const dock = useRef<HTMLElement>(null);
  const showing = showTime !== null;
  const immersive = showing || presentation || chamber;
  const showStage = () => {
    const stage = host.current;
    if (
      stage &&
      window.matchMedia('(max-width: 850px)').matches &&
      stage.getBoundingClientRect().top < -24
    )
      stage.scrollIntoView({
        block: 'start',
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
  };
  const openPanel = (next: Panel) => {
    if (service && next !== 'build') preset('perspective');
    setPanel(next);
    setCollapsed(false);
    dock.current?.scrollTo({ top: 0 });
  };
  const changeSound = async () => {
    setSoundError('');
    if (sound) {
      audio.current.dispose();
      setSound(false);
      return;
    }
    setSound(true);
    setPlaying(true);
    try {
      await audio.current.enable();
    } catch {
      setSound(false);
      setSoundError('Sound needs a browser with Web Audio and a secure connection.');
    }
  };
  const exitImmersive = () => {
    setShowTime(null);
    setPresentation(false);
    setChamber(false);
    if (document.fullscreenElement === host.current?.closest('main'))
      void document.exitFullscreen().catch(() => {});
  };
  const lastInteraction = useRef(0);
  const state = useRef({
    showTime: null as number | null,
    drive: { ...initialDrive },
    room,
    build,
    throttle,
    realTime,
    pedal,
    chamber,
    showReveal,
    clearBank,
    effects,
    service,
    playing,
    angle,
    speed,
    view,
    layers,
    colors,
    transparent,
    section,
    teaching,
    isolate,
    selectedCylinder: selected,
    depthOfField,
    connected,
    flows,
    presentation,
    quality,
    lighting,
    windows,
    combustion,
  });
  useEffect(() => {
    lastInteraction.current = performance.now();
    Object.assign(state.current, {
      room,
      build,
      throttle,
      realTime,
      pedal,
      chamber,
      showReveal,
      clearBank,
      effects,
      service,
      playing,
      speed,
      view,
      layers,
      colors,
      transparent,
      section,
      teaching,
      isolate,
      selectedCylinder: selected,
      depthOfField,
      connected,
      flows,
      presentation,
      quality,
      lighting,
      windows,
      combustion,
    });
  }, [
    room,
    build,
    throttle,
    realTime,
    pedal,
    chamber,
    showReveal,
    clearBank,
    effects,
    service,
    playing,
    speed,
    view,
    layers,
    colors,
    transparent,
    section,
    teaching,
    isolate,
    selected,
    depthOfField,
    connected,
    flows,
    presentation,
    quality,
    lighting,
    windows,
    combustion,
  ]);
  useEffect(() => {
    state.current.showTime = showing ? 0 : null;
  }, [showing]);
  useEffect(() => {
    if (service && playing) {
      setService(null);
      setCamera('perspective');
      scene.current?.preset('perspective');
    }
  }, [service, playing]);
  useEffect(() => {
    if (panel !== 'drive' || immersive || collapsed) setPedal(false);
  }, [panel, immersive, collapsed]);
  useEffect(() => {
    const release = () => setPedal(false);
    const visibility = () => {
      release();
      audio.current.visibility();
    };
    window.addEventListener('blur', release);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('blur', release);
      document.removeEventListener('visibilitychange', visibility);
      audio.current.dispose();
    };
  }, []);
  useEffect(() => {
    if (!ready || !hint) return;
    const timer = setTimeout(() => setHint(false), 6200);
    return () => clearTimeout(timer);
  }, [hint, ready]);
  useEffect(() => {
    if (!immersive) return;
    let timer = 0;
    const wake = () => {
      setToolbar(true);
      clearTimeout(timer);
      if (presentation) timer = window.setTimeout(() => setToolbar(false), 2900);
    };
    const interrupt = (e: Event) => {
      if (showing && e.target === host.current?.querySelector('canvas')) setShowTime(null);
      wake();
    };
    const restore = () => {
      if (!document.fullscreenElement) setPresentation(false);
    };
    wake();
    document.addEventListener('fullscreenchange', restore);
    window.addEventListener('pointerdown', interrupt, true);
    window.addEventListener('wheel', interrupt, true);
    window.addEventListener('pointermove', wake);
    window.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('fullscreenchange', restore);
      window.removeEventListener('pointerdown', interrupt, true);
      window.removeEventListener('wheel', interrupt, true);
      window.removeEventListener('pointermove', wake);
      window.removeEventListener('keydown', wake);
    };
  }, [immersive, showing, presentation]);
  useEffect(() => {
    let cancelled = false,
      frame = 0,
      cleanup: (() => void) | undefined;
    const failed = (e: unknown) => {
      if (cancelled) return;
      console.error(e);
      cancelAnimationFrame(frame);
      setReady(false);
      setPlaying(false);
      audio.current.dispose();
      setSound(false);
      exitImmersive();
      setError(
        'The 3D exhibit could not start. Check that hardware acceleration and WebGL 2 are available, then reload.',
      );
    };
    import('./engine-scene')
      .then(async ({ createEngineScene }) => {
        if (cancelled || !host.current) return;
        const engine = createEngineScene(
          host.current,
          (p) => {
            setPart(p);
            setHint(false);
            if (p.cylinder) setSelected(p.cylinder);
          },
          (x) => {
            state.current.section = x;
            setSection(x);
          },
          setFollowing,
        );
        try {
          await engine.prepare();
        } catch (error) {
          engine.dispose();
          throw error;
        }
        if (cancelled) {
          engine.dispose();
          return;
        }
        scene.current = engine;
        const wake = () => {
          lastInteraction.current = performance.now();
        };
        const events = [
          'pointerdown',
          'pointermove',
          'pointerout',
          'wheel',
          'keydown',
          'resize',
          'input',
          'focus',
        ];
        events.forEach((event) =>
          window.addEventListener(event, wake, { capture: true, passive: true }),
        );
        const observeSize = new ResizeObserver(wake);
        if (host.current) observeSize.observe(host.current);
        cleanup = () => {
          events.forEach((event) => window.removeEventListener(event, wake, true));
          observeSize.disconnect();
          engine.dispose();
        };
        let firstFrame = true;
        let last = performance.now(),
          lastDraw = 0,
          lastUI = 0;
        const animate = (time: number) => {
          const elapsed = document.hidden ? 0 : Math.max(0, (time - last) / 1000);
          const dt = Math.min(elapsed, 0.12);
          last = time;
          const s = state.current;
          // Give the camera and removed parts time to settle before resting.
          // Keep checking input each frame, so an orbit or scrub wakes instantly.
          if (
            document.hidden ||
            (!firstFrame &&
              !s.playing &&
              !s.presentation &&
              s.showTime === null &&
              host.current?.dataset.opening === 'complete' &&
              time - lastInteraction.current > 2200 &&
              time - lastDraw < 500)
          ) {
            frame = requestAnimationFrame(animate);
            return;
          }
          lastDraw = time;
          // Keep the physical shaft angle continuous. Only the four-stroke
          // display wraps, so non-integer accessory ratios cannot jump at 720°.
          if (s.showTime !== null) {
            s.showTime = Math.min(showcaseLength, s.showTime + Math.min(elapsed, 0.5));
            const show = showcase(s.showTime);
            s.angle = show.angle;
            advanceDrive(s.drive, show.throttle, dt);
            if (s.showTime >= showcaseLength) {
              s.showTime = null;
              setShowTime(null);
              setView('exploded');
            }
          } else if (s.playing) {
            advanceDrive(s.drive, s.pedal ? 1 : s.throttle, dt);
            if (s.chamber) {
              // Keep ignition visible in real seconds even at full throttle.
              const a = cylinderState(s.selectedCylinder, s.angle).cycle;
              s.angle += dt * (a < 85 || a > 685 ? 14 : 84);
            } else s.angle += dt * s.drive.rpm * 6 * (s.realTime ? 1 : s.speed / 60);
          }
          try {
            engine.render(s, dt);
            if (firstFrame) {
              firstFrame = false;
              last = performance.now();
              setReady(true);
            }
            audio.current.update(time, s.drive, s.build, s.playing, engine.listener());
          } catch (e) {
            failed(e);
            return;
          }
          if (time - lastUI > 80) {
            setAngle(mod(s.angle));
            if (s.showTime !== null) setShowTime(s.showTime);
            if (s.playing || s.showTime !== null) setTelemetry({ ...s.drive });
            lastUI = time;
          }
          frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
      })
      .catch(failed);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      cleanup?.();
      scene.current = null;
    };
  }, []);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (state.current.showTime !== null && !['Tab', 'Shift'].includes(e.key)) {
        setShowTime(null);
        return;
      }
      if (
        e.code === 'Space' &&
        (e.target === document.body || host.current?.contains(e.target as Node))
      ) {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === 'Escape') {
        setInfo(false);
        exitImmersive();
        setShowReveal(false);
      }
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const scrub = (value: number | readonly number[]) => {
    const a = Array.isArray(value) ? value[0] : (value as number);
    state.current.angle = a;
    setAngle(a);
    setPlaying(false);
  };
  const current = cylinderState(selected, angle);
  const chooseCylinder = (id: number) => {
    if (service) preset('perspective');
    setIsolate(false);
    setConnected(walkthrough);
    scene.current?.select(`Piston ${id}`, teaching);
    setSelected(id);
    setPart({
      name: `Cylinder ${id}`,
      description: `${id % 2 ? 'Left' : 'Right'} bank · ${Math.floor((id - 1) / 2) + 1} from the front. Fires at ${ORDER.indexOf(id) * 90}° in the shared 720° cycle.`,
      cylinder: id,
      material: 'Aluminum piston · steel rod and valves',
    });
  };
  const preset = (name: string) => {
    setService(null);
    setCamera(name);
    scene.current?.preset(name);
  };
  const followCycle = (enabled: boolean) => {
    setTeaching(enabled);
    setIsolate(false);
    setWalkthrough(false);
    setConnected(false);
    if (enabled) {
      setView('cutaway');
      setTransparent(true);
      setLayers(initialLayers);
      scene.current?.select(`Piston ${selected}`);
    }
  };
  const tourStep = (index: number) => {
    setTour(index);
    setIsolate(false);
    setWalkthrough(false);
    setConnected(false);
    if (index < 0) return;
    const step = TOUR[index];
    setLayers(initialLayers);
    setView(step.view);
    setTransparent(index > 0 && index < 6);
    setTeaching(index === 1 || index === 5);
    setSelected(1);
    setPlaying(true);
    setSpeed(0.5);
    setRealTime(false);
    scene.current?.select(step.part, index > 0 && index < 6);
    if (index === 0 || index === 6) preset('perspective');
  };
  const startWalkthrough = () => {
    setWalkthrough(true);
    setTour(-1);
    setTeaching(true);
    setConnected(true);
    setIsolate(false);
    setView('cutaway');
    setTransparent(true);
    setLayers(initialLayers);
    setCharts(true);
    setFlows('off');
    scrub(lessonAngle(selected, 2));
    scene.current?.select(`Piston ${selected}`);
  };
  const stepStroke = (direction: number) => {
    const sequence = [2, 3, 0, 1],
      index = sequence.indexOf(current.stroke);
    scrub(lessonAngle(selected, sequence[(index + direction + 4) % 4]));
  };
  const changeFlow = (value: FlowMode) => {
    setFlows(value);
    if (value !== 'off') {
      setView('cutaway');
      setTransparent(true);
      setIsolate(false);
      setConnected(false);
      setTeaching(false);
      setWalkthrough(false);
      preset('perspective');
    }
  };
  const clearPart = () => {
    setIsolate(false);
    setConnected(false);
    setPart(initialPart);
    scene.current?.deselect();
  };
  const startFeature = (mode: 'show' | 'chamber' | 'presentation') => {
    clearPart();
    setTeaching(false);
    setWalkthrough(false);
    setTour(-1);
    setTransparent(false);
    setColors(false);
    setLayers(initialLayers);
    setFlows('off');
    setShowReveal(false);
    setDepthOfField(false);
    setHint(false);
    setPlaying(true);
    setPedal(false);
    if (mode === 'show') {
      setShowTime(0);
      setView('assembled');
      setWindows(false);
    } else if (mode === 'presentation') {
      setPresentation(true);
      const page = host.current?.closest('main');
      if (page?.requestFullscreen) void page.requestFullscreen().catch(() => {});
    } else {
      setCombustion(true);
      setEffects((e) => ({ ...e, gases: true }));
      state.current.angle = ORDER.indexOf(selected) * 90 + 696;
      setChamber(true);
    }
    preset('perspective');
  };
  const pedalDown = () => {
    setPlaying(true);
    setPedal(true);
  };
  const changeBuild = (v: Build) => {
    showStage();
    clearPart();
    setBuild(v);
    setView('assembled');
    setLayers(initialLayers);
    setWalkthrough(false);
    setTour(-1);
    setTeaching(false);
    setShowReveal(false);
    setTransparent(false);
    setFlows('off');
    preset('perspective');
  };
  const inspectService = (next: Service) => {
    const open = service !== next;
    changeBuild(build);
    if (open) {
      setPlaying(false);
      setService(next);
      setCamera('service');
    }
  };
  const jumpToSpark = () => {
    state.current.angle = ORDER.indexOf(selected) * 90 + 696;
    setPlaying(true);
  };
  const exportImage = async () => {
    if (!scene.current || exportStatus === 'Rendering image…') return;
    setExportStatus('Rendering image…');
    const label = chamber ? 'cylinder-' + selected : view;
    const capturedAngle = Math.round(mod(state.current.angle)) % 720;
    try {
      const blob = await scene.current.capture(),
        url = URL.createObjectURL(blob),
        a = document.createElement('a');
      a.href = url;
      a.download = `v8-${build}-${label}-${capturedAngle}deg.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setExportStatus('PNG downloaded · 3840 px longest edge');
    } catch {
      setExportStatus('Export failed. Try Balanced quality and export again.');
    }
  };
  return (
    <main
      className={`lab dark room-${room} ${immersive ? 'presentation' : ''} ${collapsed ? 'wide' : ''}`}
    >
      {immersive && (
        <div className={`presentation-toolbar ${toolbar ? '' : 'quiet'}`}>
          {showing ? (
            <>
              <span>
                0{showcase(showTime).shot + 1} / 06　{shots[showcase(showTime).shot]}
              </span>
              <div className="film-progress">
                <i style={{ width: (showTime / showcaseLength) * 100 + '%' }} />
              </div>
            </>
          ) : chamber ? (
            <>
              <span>
                CYLINDER {selected}　·　{STROKES[current.stroke]}　{Math.floor(current.cycle)}°
              </span>
              <button onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
              <button onClick={jumpToSpark}>Replay spark</button>
            </>
          ) : (
            <span>JEZ237　/　{builds[build][0]}</span>
          )}
          {!showing && (
            <button onClick={exportImage} disabled={exportStatus === 'Rendering image…'}>
              Save 4K image
            </button>
          )}
          <button onClick={exitImmersive}>
            {showing ? 'End showcase' : chamber ? 'Exit cylinder' : 'Exit showroom'} · Esc
          </button>
          {exportStatus && !showing && <output>{exportStatus}</output>}
          {chamber && (
            <div className="bore-slider">
              <span>Slow motion</span>
              <input
                aria-label="Chamber crank angle"
                type="range"
                min={0}
                max={719}
                value={Math.floor(current.cycle)}
                onChange={(e) => scrub(mod(ORDER.indexOf(selected) * 90 + Number(e.target.value)))}
              />
              <span>720°</span>
            </div>
          )}
        </div>
      )}
      <header className="topbar">
        <a href="../" className="brand" aria-label="Back to website demos">
          <span className="brand-mark">
            V<span>8</span>
          </span>
          <span>ENGINE LABORATORY</span>
        </a>
        <a className="demo-return" href="../">
          All demos
        </a>
        <button className="about-button" aria-label="Engine notes" onClick={() => setInfo(true)}>
          <Info size={16} /> <span>Engine notes</span>
        </button>
        <button
          className="about-button theater"
          aria-label="Fullscreen showroom"
          title="Fullscreen showroom"
          disabled={!ready}
          onClick={() => startFeature('presentation')}
        >
          <Maximize2 size={16} /> <span>Showroom</span>
        </button>
        <button className="film-button" disabled={!ready} onClick={() => startFeature('show')}>
          <Film size={16} /> Auto Showcase
        </button>
        <button
          className="about-button dock-toggle"
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand controls' : 'Collapse controls'}
          title={collapsed ? 'Expand controls' : 'Collapse controls'}
          onClick={() => setCollapsed(!collapsed)}
        >
          <PanelRight size={18} />
        </button>
      </header>
      <div className="workspace">
        <section className="stage" aria-label="Engine exhibit">
          <div className="stage-heading">
            <div className="eyebrow">
              <span className="status-dot" /> {builds[build][0]}
            </div>
            <h1>
              Cross-plane <span>V8</span>
            </h1>
            <p>5.55 L　/　90°　/　16 valves</p>
          </div>
          <div
            className="scene"
            ref={host}
            onPointerDown={() => {
              setHint(false);
              setShowReveal(false);
            }}
            onWheel={() => setHint(false)}
          />
          {!ready && (
            <div className="loading-preview">
              {location.pathname.includes('/demos/v8-engine/') && (
                <img alt="" src="../../assets/home-cards/lab-v8-engine-cover-20261222.webp" />
              )}
            </div>
          )}
          {!ready && !error && (
            <div className="scene-message" role="status">
              Assembling the engine…
            </div>
          )}
          {error && (
            <div className="scene-message error" role="alert">
              {error}
              <button onClick={() => location.reload()}>Reload exhibit</button>
            </div>
          )}
          <div className="view-switch">
            <Tabs
              value={view}
              onValueChange={(v) => {
                if (service) preset('perspective');
                setView(v as View);
                setShowReveal(false);
                setHint(false);
                clearPart();
                setFlows('off');
                setTransparent(false);
                setTour(-1);
                setIsolate(false);
                setConnected(false);
                setWalkthrough(false);
                if (v !== 'cutaway') setTeaching(false);
              }}
            >
              <TabsList aria-label="Engine view">
                <TabsTrigger value="assembled">
                  <Box />
                  Assembled
                </TabsTrigger>
                <TabsTrigger value="cutaway">
                  <ScanLine />
                  Cutaway
                </TabsTrigger>
                <TabsTrigger value="exploded">
                  <Layers3 />
                  Exploded
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="camera-controls" aria-label="Camera presets">
            {[
              ['perspective', '3D'],
              ['front', 'Front'],
              ['side', 'Side'],
              ['top', 'Top'],
            ].map(([v, label]) => (
              <button key={v} className={camera === v ? 'active' : ''} onClick={() => preset(v)}>
                {label}
              </button>
            ))}
            <button
              title="Reset camera"
              aria-label="Reset camera"
              onClick={() => preset('perspective')}
            >
              <RotateCcw size={15} />
            </button>
          </div>
          {view === 'cutaway' && !transparent && (
            <button
              className="reveal-toggle"
              aria-expanded={showReveal}
              onClick={() => {
                setShowReveal(!showReveal);
                clearPart();
              }}
            >
              <ScanLine size={15} /> Interior reveal <ChevronDown size={13} />
            </button>
          )}
          {service && (
            <button className="reveal-toggle" onClick={() => inspectService(service)}>
              Refit part <RotateCcw size={14} />
            </button>
          )}
          {!service && (
            <button
              className="spark-camera"
              disabled={!ready}
              onClick={() => startFeature('chamber')}
            >
              <Aperture size={15} /> Spark cam
            </button>
          )}
          {hint && (
            <div className="stage-footer">
              <span>
                <MoveUpRight size={14} />
                Drag to orbit · Zoom · Select a part
              </span>
            </div>
          )}
        </section>
        {part !== initialPart && (
          <div className="picked-part" aria-live="polite" aria-atomic="true">
            <button className="dismiss-part" aria-label="Dismiss part" onClick={clearPart}>
              <X size={15} />
            </button>
            <strong>{part.name}</strong>
            <p>{part.description}</p>
            <div className="inspection-actions on-model-actions">
              <button
                onClick={() => {
                  openPanel('learn');
                  requestAnimationFrame(() =>
                    dock.current
                      ?.querySelector('.part-section')
                      ?.scrollIntoView({ block: 'nearest' }),
                  );
                }}
              >
                Inspect
              </button>
              <button
                aria-pressed={isolate}
                onClick={() => {
                  setIsolate(!isolate);
                  setConnected(false);
                }}
              >
                {isolate ? 'Show all' : 'Isolate'}
              </button>
            </div>
          </div>
        )}
        {showReveal && view === 'cutaway' && !transparent && (
          <div className="section-control">
            <div className="range-label">
              <span id="section-label">Interior reveal</span>
              <button
                onClick={() => {
                  setSection(-0.12);
                  setWindows(false);
                  setClearBank(false);
                }}
              >
                Reset
              </button>
            </div>
            <label className="learning-toggle">
              <span>Two-cylinder windows</span>
              <Switch
                aria-label="Two-cylinder windows"
                checked={windows}
                onCheckedChange={setWindows}
              />
            </label>
            <label className="learning-toggle">
              <span>Hide near headers & leads</span>
              <Switch
                aria-label="Hide near headers and leads"
                checked={clearBank}
                onCheckedChange={setClearBank}
              />
            </label>
            <Slider
              aria-labelledby="section-label"
              value={[section]}
              min={-0.35}
              max={1.1}
              step={0.05}
              onValueChange={(v) => setSection(Array.isArray(v) ? v[0] : (v as number))}
            />
            <div className="range-ends">
              <span>Open housings</span>
              <span>Close housings</span>
            </div>
            <div className="section-presets" aria-label="Section presets">
              {[
                ['Crankshaft', -0.28],
                ['Pistons', 0.05],
                ['Valves', 0.24],
              ].map(([name, x]) => (
                <button
                  key={name}
                  onClick={() => {
                    setSection(Number(x));
                    setTransparent(false);
                    setTeaching(false);
                    setWalkthrough(false);
                    setIsolate(false);
                    setConnected(false);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
            <p className="subtle">
              {windows
                ? 'Opens two housing windows. All moving parts stay intact.'
                : 'Peels back the outer housings to expose the mechanism. Moving parts and the far bank stay intact.'}
            </p>
          </div>
        )}
        <aside className="inspector" ref={dock}>
          <nav className="panel-tabs" aria-label="Exhibit controls">
            {panels.map(([name, title, Icon]) => (
              <button key={name} aria-pressed={panel === name} onClick={() => openPanel(name)}>
                <Icon size={17} />
                {title}
              </button>
            ))}
          </nav>
          <div hidden={panel !== 'drive'}>
            <section className="control-section drive-controls">
              <div className="section-label">
                <h2>Engine speed</h2>
                <span className={playing ? 'live-tag' : 'paused-tag'}>
                  {playing ? 'RUNNING' : 'PAUSED'}
                </span>
              </div>
              <Tachometer drive={telemetry} playing={playing} />
              <div className="drive-row">
                <button
                  className="play-button"
                  aria-label={playing ? 'Pause engine' : 'Play engine'}
                  onClick={() => setPlaying(!playing)}
                >
                  {playing ? (
                    <Pause size={16} fill="currentColor" />
                  ) : (
                    <Play size={16} fill="currentColor" />
                  )}
                </button>
                <button
                  className="pedal"
                  aria-pressed={pedal}
                  onPointerDown={(e) => {
                    if (e.button === 0) {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      pedalDown();
                    }
                  }}
                  onPointerUp={() => setPedal(false)}
                  onPointerCancel={() => setPedal(false)}
                  onLostPointerCapture={() => setPedal(false)}
                  onBlur={() => setPedal(false)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      pedalDown();
                    }
                  }}
                  onKeyUp={() => setPedal(false)}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <i /> Hold to rev
                </button>
                <button
                  className="sound"
                  aria-label={sound ? 'Mute engine' : 'Enable engine sound'}
                  title={sound ? 'Mute engine' : 'Enable engine sound'}
                  aria-pressed={sound}
                  onClick={changeSound}
                >
                  {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
                </button>
              </div>
              {soundError && <p role="alert">{soundError}</p>}
              {sound && (
                <div className="audio-level">
                  <button
                    onClick={() => {
                      audio.current.start();
                      setPlaying(true);
                    }}
                  >
                    <RefreshCw size={13} /> Restart
                  </button>
                  <input
                    aria-label="Sound volume"
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => {
                      setVolume(+e.target.value);
                      audio.current.setVolume(+e.target.value / 100);
                    }}
                  />
                  <span>{volume}%</span>
                </div>
              )}
              <label className="range-label" htmlFor="throttle">
                Throttle <output>{Math.round(telemetry.throttle * 100)}%</output>
              </label>
              <input
                type="range"
                className="throttle"
                id="throttle"
                min="0"
                max="100"
                value={pedal ? 100 : Math.round(throttle * 100)}
                onChange={(e) => {
                  setThrottle(+e.target.value / 100);
                  setPlaying(true);
                }}
              />
              <div className="load-line">
                <span>
                  {build === 'turbo'
                    ? 'Spool ' + Math.round(telemetry.boost * 100) + '%'
                    : telemetry.rpm > 850
                      ? 'Under load'
                      : 'Idle'}
                </span>
                <span>
                  <Flame size={13} /> Header heat　{Math.round(telemetry.heat * 100)}%
                </span>
              </div>
            </section>
            <section className="control-section playback">
              <div className="section-label">
                <h2>Playback</h2>
                <button
                  className="toggle-rate"
                  aria-pressed={realTime}
                  onClick={() => setRealTime(!realTime)}
                >
                  Real time
                </button>
              </div>
              {!realTime && (
                <>
                  <div className="range-label">
                    <span id="speed-label">Slow motion</span>
                    <output>{speed.toFixed(2)}×</output>
                  </div>
                  <Slider
                    aria-labelledby="speed-label"
                    value={[speed]}
                    min={0.25}
                    max={3}
                    step={0.25}
                    onValueChange={(v) => setSpeed(Array.isArray(v) ? v[0] : (v as number))}
                  />
                </>
              )}
              <p className="subtle">
                {realTime
                  ? 'Full speed. Fast-moving parts may appear to strobe.'
                  : `${((telemetry.rpm * speed) / 60).toFixed(1)} displayed RPM · sound at engine speed`}
              </p>
            </section>
            <section className="control-section">
              <button
                className="learning-button special"
                onClick={() => startFeature('chamber')}
                disabled={!ready}
              >
                <Aperture size={16} /> Inside cylinder {selected}
                <ChevronRight size={16} />
              </button>
              <p className="subtle">Watch ignition from inside the bore in slow motion.</p>
            </section>
          </div>
          <div hidden={panel !== 'build'}>
            <section className="control-section">
              <h2>Engine configuration</h2>
              <div className="build-options">
                {(Object.keys(builds) as Build[]).map((key) => (
                  <button
                    key={key}
                    className={key}
                    aria-pressed={build === key}
                    onClick={() => changeBuild(key)}
                  >
                    <i />
                    {builds[key][0]}
                  </button>
                ))}
              </div>
              <p className="subtle">{builds[build][1]}</p>
            </section>
            <section className="control-section">
              <h2>Service inspection</h2>
              <div className="inspection-actions service-actions">
                {(
                  [
                    ['dipstick', 'Dipstick'],
                    ['filter', 'Oil filter'],
                    ['cap', 'Filler cap'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    disabled={!ready}
                    aria-pressed={service === key}
                    onClick={() => inspectService(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="subtle">
                {service
                  ? 'Select again to refit the part and return to the engine.'
                  : 'Pause and open a component for a closer look.'}
              </p>
            </section>
            <section className="control-section">
              <h2>Working details</h2>
              {(
                [
                  ['gases', 'Charge & exhaust'],
                  ['oil', 'Oil jets & return'],
                  ['coolant', 'Coolant jackets'],
                  ['heat', 'Heat glow & shimmer'],
                  ['vibration', 'Engine vibration'],
                  ['labels', 'Cylinder numbers'],
                ] as const
              ).map(([id, label]) => (
                <label key={id} className="learning-toggle">
                  <span>{label}</span>
                  <Switch
                    aria-label={label}
                    checked={effects[id]}
                    onCheckedChange={(checked) =>
                      setEffects((prev) => ({ ...prev, [id]: checked }))
                    }
                  />
                </label>
              ))}
              <label className="learning-toggle">
                <span>Combustion lighting</span>
                <Switch
                  aria-label="Combustion lighting"
                  checked={combustion}
                  onCheckedChange={setCombustion}
                />
              </label>
              <p className="subtle">
                Use Cutaway to see the fluids. Hold the throttle open to build heat.
              </p>
            </section>
          </div>
          <div hidden={panel !== 'learn'}>
            <section className="control-section learning-controls">
              <div className="section-label">
                <h2>Learn the engine</h2>
                <span className="live-tag">EXPLORE</span>
              </div>
              <button
                className="learning-button"
                disabled={!ready}
                onClick={() => tourStep(tour < 0 ? 0 : -1)}
              >
                {tour < 0 ? 'Start guided tour' : 'End guided tour'}
              </button>
              <button
                className="learning-button"
                disabled={!ready}
                onClick={() =>
                  walkthrough
                    ? (setWalkthrough(false), setConnected(false), setTeaching(false))
                    : startWalkthrough()
                }
              >
                {walkthrough ? 'End cylinder walkthrough' : 'One-cylinder walkthrough'}
              </button>
              {walkthrough && (
                <div className="walkthrough-navigation">
                  <span>
                    STEP {[2, 3, 0, 1].indexOf(current.stroke) + 1} / 4 · CYLINDER {selected}
                  </span>
                  <div className="inspection-actions">
                    <button onClick={() => stepStroke(-1)}>Previous stroke</button>
                    <button onClick={() => stepStroke(1)}>Next stroke</button>
                  </div>
                  <p className="subtle">
                    The selected cylinder and its drive components stay visible. Arrows show gas
                    direction; traces below follow the same crank angle.
                  </p>
                </div>
              )}
              {tour >= 0 && (
                <div className="tour-card" aria-live="polite">
                  <span className="eyebrow">
                    STOP {tour + 1} / {TOUR.length}
                  </span>
                  <h3>{TOUR[tour].title}</h3>
                  <p>{TOUR[tour].text}</p>
                  <div className="inspection-actions">
                    <button disabled={tour === 0} onClick={() => tourStep(tour - 1)}>
                      Previous
                    </button>
                    <button onClick={() => tourStep(tour === TOUR.length - 1 ? -1 : tour + 1)}>
                      {tour === TOUR.length - 1 ? 'Finish tour' : 'Next stop'}
                    </button>
                  </div>
                </div>
              )}
              <label className="learning-toggle" htmlFor="follow-cycle">
                <span>Follow cylinder {selected}</span>
                <Switch id="follow-cycle" checked={teaching} onCheckedChange={followCycle} />
              </label>
              {teaching && (
                <div className="cycle-lesson">
                  <div className="lesson-strokes">
                    {[2, 3, 0, 1].map((i) => (
                      <button
                        key={i}
                        aria-pressed={current.stroke === i}
                        style={{ '--stroke-color': COLORS[i] } as React.CSSProperties}
                        onClick={() => scrub(lessonAngle(selected, i))}
                      >
                        {LESSONS[i].title}
                      </button>
                    ))}
                  </div>
                  <h3 style={{ color: COLORS[current.stroke] }}>{LESSONS[current.stroke].title}</h3>
                  <p>{LESSONS[current.stroke].text}</p>
                  <small>{LESSONS[current.stroke].cue}</small>
                  <p className="subtle">
                    Colored dots show charge movement schematically. Use Play to follow
                    continuously, or choose a stroke to pause.
                  </p>
                </div>
              )}
            </section>
            <section className="control-section">
              <div className="section-label">
                <h2>Visible components</h2>
                <Eye size={16} />
              </div>
              <div className="layer-list">
                {(Object.keys(layers) as (keyof Layers)[]).map((k) => (
                  <label key={k} htmlFor={`layer-${k}`}>
                    <span>
                      {
                        {
                          block: 'Cylinder block',
                          heads: 'Cylinder heads',
                          pistons: 'Pistons & rods',
                          crankshaft: 'Crankshaft',
                          valvetrain: 'Valvetrain & timing',
                        }[k]
                      }
                    </span>
                    <Switch
                      id={`layer-${k}`}
                      aria-label={`Show ${k}`}
                      checked={layers[k]}
                      onCheckedChange={(checked) =>
                        setLayers((prev) => ({ ...prev, [k]: checked }))
                      }
                    />
                  </label>
                ))}
              </div>
              <div className="extra-toggles">
                <label htmlFor="depth-of-field">
                  <span>Portrait focus</span>
                  <Switch
                    id="depth-of-field"
                    checked={depthOfField}
                    onCheckedChange={(enabled) => {
                      setDepthOfField(enabled);
                      if (enabled) {
                        setPlaying(false);
                        setView('assembled');
                        setTransparent(false);
                        setIsolate(false);
                        setConnected(false);
                        setWalkthrough(false);
                        setTeaching(false);
                      }
                    }}
                  />
                </label>
                <p className="subtle">
                  Switches to a paused, assembled view with soft background focus. Play restores
                  sharp motion.
                </p>
                <label htmlFor="transparent-toggle">
                  <span>Transparent castings</span>
                  <Switch
                    id="transparent-toggle"
                    aria-label="Transparent castings"
                    checked={transparent}
                    onCheckedChange={setTransparent}
                  />
                </label>
                <label htmlFor="colors-toggle">
                  <span>Stroke colors</span>
                  <Switch
                    id="colors-toggle"
                    aria-label="Stroke colors"
                    checked={colors}
                    onCheckedChange={setColors}
                  />
                </label>
              </div>
            </section>
            <section className="control-section part-section">
              <div className="section-label">
                <h2>Component inspector</h2>
                <ArrowUpRight size={16} />
              </div>
              <h3>{part.name}</h3>
              <p>{part.description}</p>
              {part.material && (
                <p className="material-readout">
                  <span>Material / finish</span>
                  {part.material}
                </p>
              )}
              <div className="inspection-actions">
                <button
                  disabled={part === initialPart || !ready}
                  aria-pressed={following}
                  onClick={() => scene.current?.follow(!following)}
                >
                  {following ? 'Stop following' : 'Follow this part'}
                </button>
                <button
                  disabled={part === initialPart || !ready}
                  onClick={() => scene.current?.focus()}
                >
                  Zoom here
                </button>
                <button
                  disabled={part === initialPart || !ready}
                  aria-pressed={isolate}
                  onClick={() => {
                    setIsolate(!isolate);
                    setConnected(false);
                  }}
                >
                  {isolate ? 'Show surrounding parts' : 'Isolate part'}
                </button>
              </div>
              <button
                className="learning-button"
                disabled={part === initialPart || !ready}
                aria-pressed={connected}
                onClick={() => {
                  setConnected(!connected);
                  setIsolate(false);
                }}
              >
                {connected ? 'Show all parts' : 'Show connected parts'}
              </button>
              {connected && (
                <p className="subtle">
                  {part.cylinder
                    ? `Cylinder ${part.cylinder} linkage and shared crank / cam drive. Surroundings are ghosted.`
                    : 'Selected component and its neighboring assembly. Surroundings are ghosted.'}
                </p>
              )}
            </section>
            <section className="control-section">
              <h2>Explore systems</h2>
              <button
                className="learning-button"
                disabled={!ready}
                onClick={() => startFeature('chamber')}
              >
                Inside cylinder {selected}
              </button>
              <button
                className="learning-button"
                onClick={() => {
                  clearPart();
                  setTeaching(false);
                  setWalkthrough(false);
                  setTour(-1);
                  setShowReveal(false);
                  setClearBank(false);
                  setFlows('off');
                  setView('cutaway');
                  setTransparent(false);
                  preset('perspective');
                  scene.current?.replayIntro();
                }}
              >
                Replay opening view
              </button>
              <p className="subtle">
                The opening is skipped when reduced motion is enabled. Dragging the view or pressing
                a key skips it too.
              </p>
              <label className="learning-toggle" htmlFor="motion-traces">
                <span>Motion charts</span>
                <Switch id="motion-traces" checked={charts} onCheckedChange={setCharts} />
              </label>
              <Tabs value={flows} onValueChange={(v) => changeFlow(v as FlowMode)}>
                <TabsList aria-label="Flow overlay">
                  <TabsTrigger value="off">Off</TabsTrigger>
                  <TabsTrigger value="oil">Oil</TabsTrigger>
                  <TabsTrigger value="coolant">Coolant</TabsTrigger>
                </TabsList>
              </Tabs>
              {flows !== 'off' && (
                <div className={`flow-description ${flows}`}>
                  <strong>{flows === 'oil' ? 'Lubrication route' : 'Cooling route'}</strong>
                  <p>
                    {flows === 'oil'
                      ? 'Sump → pump → main gallery / bearings → valvetrain → gravity return.'
                      : 'Pump → block jackets → cylinder heads → outlet → external cooling loop.'}
                  </p>
                  <small>
                    Schematic paths, not modeled drilled passages. Arrows follow crank angle; Play
                    animates and Pause freezes.{' '}
                    {view === 'exploded'
                      ? 'Hidden in exploded view.'
                      : 'The external cooler / radiator is not modeled.'}
                  </small>
                </div>
              )}
            </section>
          </div>
          <div hidden={panel !== 'view'}>
            <section className="control-section">
              <h2>Environment</h2>
              <div className="room-options">
                {(Object.keys(rooms) as Room[]).map((key) => (
                  <button
                    key={key}
                    className={'swatch-' + key}
                    aria-pressed={room === key}
                    onClick={() => {
                      setRoom(key);
                      showStage();
                    }}
                  >
                    <i />
                    {rooms[key]}
                  </button>
                ))}
              </div>
            </section>
            <section className="control-section">
              <h2>Lighting & quality</h2>
              <Tabs value={lighting} onValueChange={(v) => setLighting(v as typeof lighting)}>
                <TabsList aria-label="Lighting preset">
                  <TabsTrigger value="studio">Studio</TabsTrigger>
                  <TabsTrigger value="technical">Technical</TabsTrigger>
                  <TabsTrigger value="dramatic">Dramatic</TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="subtle">
                {lighting === 'technical'
                  ? 'Even illumination for studying connections.'
                  : lighting === 'dramatic'
                    ? 'Deep shadows with a stronger rim light.'
                    : 'Soft studio reflections with controlled highlights.'}
              </p>
              <Tabs value={quality} onValueChange={(v) => setQuality(v as typeof quality)}>
                <TabsList aria-label="Graphics quality">
                  <TabsTrigger value="performance">Performance</TabsTrigger>
                  <TabsTrigger value="balanced">Balanced</TabsTrigger>
                  <TabsTrigger value="ultra">Ultra</TabsTrigger>
                </TabsList>
              </Tabs>
              <p className="subtle">
                {quality === 'performance'
                  ? 'Standard resolution, lighter shadows, no bloom or portrait blur.'
                  : quality === 'ultra'
                    ? 'Sharper resolution and 4096 px shadows. Best for a powerful GPU or still inspection.'
                    : 'Adaptive resolution with studio effects and 2048 px shadows.'}
              </p>
              <button
                className="learning-button"
                disabled={!ready}
                onClick={() => startFeature('presentation')}
              >
                Fullscreen showroom
              </button>
              <button
                className="learning-button"
                disabled={!ready || exportStatus === 'Rendering image…'}
                onClick={exportImage}
              >
                Save 4K engine image
              </button>
              <output className="subtle">
                {exportStatus ||
                  'Exports the engine view as a PNG with a 3840 px longest edge, without controls.'}
              </output>
            </section>
          </div>
        </aside>
      </div>
      <section className="cycle-console" aria-label="Four-stroke cycle">
        <div className="timeline">
          <div className="timeline-title">
            <div>
              <span id="crank-angle-label" className="eyebrow">
                CRANKSHAFT POSITION
              </span>
              <div className="angle-value">
                {Math.floor(angle).toString().padStart(3, '0')}
                <span>°</span>
                <small>/ 720°</small>
              </div>
            </div>
            <button className="zero-button" onClick={() => scrub(0)} title="Return to 0 degrees">
              <RotateCcw size={14} /> Zero
            </button>
          </div>
          <Slider
            aria-labelledby="crank-angle-label"
            value={[angle]}
            min={0}
            max={720}
            step={1}
            onValueChange={scrub}
          />
          <div className="timeline-ticks">
            <span>0°</span>
            <span>180°</span>
            <span>360°</span>
            <span>540°</span>
            <span>720°</span>
          </div>
          <p className="subtle">Drag to pause and inspect a full engine cycle.</p>
        </div>
        <div className="firing-panel">
          <div className="section-label">
            <h2>Firing order</h2>
            <span className="subtle">ONE FIRING EVERY 90°</span>
          </div>
          <div className="firing-order">
            {ORDER.map((id) => {
              const s = cylinderState(id, angle);
              return (
                <button
                  key={id}
                  aria-label={`Inspect cylinder ${id}`}
                  aria-pressed={selected === id}
                  className={`${selected === id ? 'selected ' : ''}${s.cycle < 90 ? 'firing' : ''}`}
                  style={
                    {
                      '--stroke-color': COLORS[s.stroke],
                    } as React.CSSProperties
                  }
                  onClick={() => chooseCylinder(id)}
                >
                  <span>{id}</span>
                  <i />
                </button>
              );
            })}
          </div>
          <div className="stroke-legend">
            {[2, 3, 0, 1].map((i) => (
              <span key={i}>
                <i style={{ background: COLORS[i] }} />
                {STROKES[i]}
              </span>
            ))}
          </div>
        </div>
        <div className="cylinder-readout">
          <div className="section-label">
            <h2>Cylinder {selected}</h2>
            <span style={{ color: COLORS[current.stroke] }}>{STROKES[current.stroke]}</span>
          </div>
          <div className="stroke-track">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={i === current.stroke ? 'current' : ''}
                style={{ '--stroke-color': COLORS[i] } as React.CSSProperties}
              />
            ))}
            <i style={{ left: `${(current.cycle / 720) * 100}%` }} />
          </div>
          <div className="valve-readout">
            <span>
              Intake{' '}
              <b className={current.intake > 0.001 ? 'open' : ''}>
                {current.intake > 0.001 ? 'OPEN' : 'CLOSED'}
              </b>
            </span>
            <span>
              Exhaust{' '}
              <b className={current.exhaust > 0.001 ? 'open' : ''}>
                {current.exhaust > 0.001 ? 'OPEN' : 'CLOSED'}
              </b>
            </span>
          </div>
          <p className="subtle">
            {current.cycle.toFixed(0)}° since firing · Piston travel{' '}
            {((2.08 - current.distance) * 100).toFixed(1)} mm
          </p>
        </div>
      </section>
      {charts && <MotionChart cylinder={selected} angle={angle} onScrub={scrub} />}
      <footer className="bottom-bar">
        <span>PROCEDURAL ENGINE STUDY</span>
        <span>
          Idealized valve timing <i /> Geometry-driven motion{' '}
          <button onClick={() => setInfo(true)}>
            Read model notes <ChevronRight size={12} />
          </button>
        </span>
      </footer>
      <Dialog open={info} onOpenChange={setInfo}>
        <DialogContent className="notes">
          <span className="eyebrow">MODEL CONFIGURATION</span>
          <DialogTitle>Inside this V8</DialogTitle>
          <DialogDescription>
            A geometric teaching model inspired by the traditional Chevrolet small-block firing
            arrangement. This is a working kinematic exhibit, not a manufacturing or thermodynamic
            simulation.
          </DialogDescription>
          <dl>
            <dt>Layout</dt>
            <dd>90° V8 · cross-plane crank · shared pins · 16 valves</dd>
            <dt>Numbering</dt>
            <dd>
              Left bank: 1–3–5–7. Right bank: 2–4–6–8, front to rear. Left/right as viewed from the
              flywheel toward the front pulley.
            </dd>
            <dt>Firing order</dt>
            <dd>1–8–4–3–6–5–7–2 at 90° intervals, starting with cylinder 1 at 0°.</dd>
            <dt>Geometry</dt>
            <dd>
              98 mm bore · 92 mm stroke · 162 mm rod · 5.55 L nominal displacement. Dimensions are
              illustrative, not a production engine specification.
            </dd>
            <dt>Crankpins</dt>
            <dd>
              Front to rear: 45°, 135°, 315°, 225° at cycle zero, measured clockwise from vertical
              looking from the front.
            </dd>
            <dt>Valve timing</dt>
            <dd>
              Relative to each cylinder’s firing: exhaust 180–360°, intake 360–540°. Smooth 16 mm
              peak lift, no overlap or timing advance. Camshaft rotates at half crank speed.
            </dd>
            <dt>Simplifications</dt>
            <dd>
              Radial point followers and sliding rocker tips are idealized; cam profiles and rigid
              pushrods follow the same valve-lift geometry. Flame, coolant circulation, oil spray
              and header temperature are crank-driven illustrations. The radiator is omitted. The
              throttle drives an illustrative engine response from 750 to 7,000 RPM. Synthesized
              sound follows running RPM even during slow motion. Each configuration keeps the same
              crank, displacement and firing order. Blower and turbo speeds illustrate their drive
              systems. Performance figures are not measured. The no-slip accessory belt uses
              illustrative pitch radii of 45 / 32 / 25 mm for crank, pump, and alternator. Two
              inspection windows reveal cylinders 1 and 3; disable that option for a continuous
              longitudinal section. Exploded offsets are for inspection; the core crank linkage
              remains assembled.
            </dd>
          </dl>
          <a
            href="https://www.chevrolet.com/content/dam/chevrolet/na/us/english/index/performance/resources/installation-guides/crate-engines/01-images/zz4-engine-long-block-installation-guide-24502609.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Firing-order reference: Chevrolet ZZ4 guide ↗
          </a>
        </DialogContent>
      </Dialog>
    </main>
  );
}
