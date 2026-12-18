// Talonfall 2026 — Online 2-Player Co-op Client (Site Shared Relay, Room Prefix "TF-")
// Uses workers/iron-ridge-online.js protocol verbatim:
// - WebSocket endpoint: wss://iron-ridge-online.jez237.workers.dev/ws/TF-<CODE>
// - Relayed COOP_TYPES: 'es' (input/state sync), 'wv' (seed/start), 'pg' (ready/ping), 'down'
import { RELAY_HTTP, RELAY_WS, ROOM_PREFIX } from './config.js?v=16';

export function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = ROOM_PREFIX;
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function normalizeRoomCode(raw) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (!clean) return makeRoomCode();
  return clean.startsWith(ROOM_PREFIX) ? clean.slice(0, 12) : `${ROOM_PREFIX}${clean.slice(0, 8)}`;
}

export function createCoopClient(opts = {}) {
  const wsBase = opts.wsBase || RELAY_WS;
  const httpBase = opts.httpBase || RELAY_HTTP;
  const WebSocketCtor = opts.WebSocket || globalThis.WebSocket;
  let ws = null;
  let myId = null;
  let room = '';
  let peers = [];
  let isHost = false;
  let connected = false;
  let pingTimer = null;
  let remoteInput = { mx: 0, mz: 0, fire: false, bomb: false, special: false };
  const handlers = {
    onStatus: opts.onStatus || (() => {}),
    onPeers: opts.onPeers || (() => {}),
    onStart: opts.onStart || (() => {}),
    onRemoteInput: opts.onRemoteInput || (() => {}),
  };

  function connect(rawCode, callsign = 'PILOT') {
    disconnect();
    room = normalizeRoomCode(rawCode);
    handlers.onStatus(`Connecting to ${room}...`);
    ws = new WebSocketCtor(`${wsBase}${encodeURIComponent(room)}`);
    ws.addEventListener('open', () => {
      connected = true;
      send({ type: 'hello', name: String(callsign || 'PILOT').slice(0, 12) });
      handlers.onStatus(`Connected to room ${room}`);
      pingTimer = setInterval(() => send({ type: 'ping', t: Date.now() }), 12000);
    });
    ws.addEventListener('message', (ev) => {
      let data;
      try { data = JSON.parse(ev.data); } catch { return; }
      if (data.type === 'welcome') {
        myId = data.id;
        room = data.room;
      } else if (data.type === 'peers') {
        peers = Array.isArray(data.peers) ? data.peers : [];
        isHost = peers.length > 0 && peers[0].id === myId;
        handlers.onPeers(peers, isHost, room);
      } else if (data.type === 'wv' && data.tfStart) {
        handlers.onStart({ seed: data.seed, difficulty: data.difficulty, region: data.region || 1 });
      } else if (data.type === 'es' && data.tfInput) {
        remoteInput = {
          mx: Number(data.mx) || 0,
          mz: Number(data.mz) || 0,
          fire: !!data.fire,
          bomb: !!data.bomb,
          special: !!data.special,
          morph: !!data.morph,
          hold: !!data.hold, boost: !!data.boost, roll: !!data.roll,
        };
        handlers.onRemoteInput(remoteInput, data.tick || 0);
      }
    });
    ws.addEventListener('close', () => {
      connected = false;
      clearInterval(pingTimer);
      handlers.onStatus('Disconnected from relay');
    });
    ws.addEventListener('error', () => {
      handlers.onStatus('Relay connection error');
    });
    return room;
  }

  function send(obj) {
    if (!ws || ws.readyState !== 1) return false;
    try { ws.send(JSON.stringify(obj)); return true; } catch { return false; }
  }

  function sendStart(seed, difficulty = 'normal', region = 1) {
    return send({ type: 'wv', tfStart: true, seed, difficulty, region });
  }

  function sendInput(inp, tick) {
    return send({
      type: 'es',
      tfInput: true,
      tick,
      mx: Math.round((inp.mx || 0) * 100) / 100,
      mz: Math.round((inp.mz || 0) * 100) / 100,
      fire: !!inp.fire,
      bomb: !!inp.bomb,
      special: !!inp.special,
      morph: !!inp.morph,
      hold: !!inp.hold, boost: !!inp.boost, roll: !!inp.roll,
    });
  }

  async function listOpenRooms() {
    try {
      const res = await fetch(`${httpBase}/rooms`);
      if (!res.ok) return [];
      const data = await res.json();
      return (data.rooms || []).filter((r) => String(r.room || '').startsWith(ROOM_PREFIX));
    } catch {
      return [];
    }
  }

  function disconnect() {
    clearInterval(pingTimer);
    if (ws) {
      try { ws.close(); } catch {}
      ws = null;
    }
    connected = false;
    peers = [];
    myId = null;
    isHost = false;
  }

  return {
    connect,
    disconnect,
    sendStart,
    sendInput,
    listOpenRooms,
    getRemoteInput: () => remoteInput,
    getState: () => ({ connected, room, myId, isHost, peers }),
  };
}
