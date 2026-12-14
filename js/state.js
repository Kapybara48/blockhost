/**
 * BlockHost - Multi-Server Application State & Persistence
 */
const STORAGE_KEY = 'blockhost_state_v4';
const LEGACY_V3_KEY = 'blockhost_state_v3';
const LEGACY_V2_KEY = 'blockhost_state_v2';
const LEGACY_STORAGE_KEY = 'blockhost_state_v1';

const DEFAULT_PROFILES = [
  {
    id: 'eco',
    name: 'Eco Starter',
    ram: 2,
    vcpu: 1,
    price: 0.25,
    description: 'Úsporný režim pro noční provoz a minimální zátěž'
  },
  {
    id: 'standard',
    name: 'Standard Community',
    ram: 6,
    vcpu: 2,
    price: 0.65,
    description: 'Optimální profil pro běžné denní hraní a základní pluginy'
  },
  {
    id: 'pro',
    name: 'Pro Guild',
    ram: 10,
    vcpu: 4,
    price: 1.20,
    description: 'Vysoký výkon pro větší komunitu a náročnější modifikace'
  },
  {
    id: 'ultra',
    name: 'Ultra Event',
    ram: 16,
    vcpu: 6,
    price: 2.20,
    description: 'Maximální výkon pro velké herní eventy, minihry a turnaje'
  }
];

function createDefaultServerFiles(cfg) {
  const port = cfg ? cfg.port : 25565;
  const motd = cfg ? cfg.motd : 'Vítejte na BlockHost Minecraft Serveru!';
  const today = new Date().toISOString().replace('T', ' ').substring(0, 16);

  return [
    { id: 'f-world', path: '/', name: 'world', type: 'folder', modified: today },
    { id: 'f-plugins', path: '/', name: 'plugins', type: 'folder', modified: today },
    { id: 'f-logs', path: '/', name: 'logs', type: 'folder', modified: today },
    {
      id: 'f-props', path: '/', name: 'server.properties', type: 'file', modified: today,
      content: `# Minecraft server properties\nmotd=${motd}\nserver-port=${port}\ngamemode=survival\ndifficulty=normal\nmax-players=40\npvp=true\n`
    },
    {
      id: 'f-eula', path: '/', name: 'eula.txt', type: 'file', modified: today,
      content: '# By changing the setting below to TRUE you are indicating your agreement to our EULA.\neula=true\n'
    },
    {
      id: 'f-bukkit', path: '/', name: 'bukkit.yml', type: 'file', modified: today,
      content: 'settings:\n  allow-end: true\n  warn-on-overload: true\n  connection-throttle: 4000\nspawn-limits:\n  monsters: 70\n  animals: 10\n'
    },
    {
      id: 'f-ops', path: '/', name: 'ops.json', type: 'file', modified: today,
      content: '[\n  {\n    "name": "DanKrejci",\n    "level": 4,\n    "bypassesPlayerLimit": true\n  }\n]\n'
    },
    { id: 'f-pl-ess', path: '/plugins', name: 'EssentialsX-2.20.1.jar', type: 'file', size: '3.4 MB', modified: today },
    { id: 'f-pl-lp', path: '/plugins', name: 'LuckPerms-5.4.jar', type: 'file', size: '1.8 MB', modified: today },
    { id: 'f-pl-we', path: '/plugins', name: 'WorldEdit-7.3.0.jar', type: 'file', size: '5.1 MB', modified: today },
    {
      id: 'f-pl-cfg', path: '/plugins', name: 'essentials-config.yml', type: 'file', modified: today,
      content: '# EssentialsX Configuration\nops-name-color: "c"\nnickname-prefix: "~"\nteleport-cooldown: 3\nstarting-balance: 100\n'
    },
    { id: 'f-w-dat', path: '/world', name: 'level.dat', type: 'file', size: '42.6 KB', modified: today },
    { id: 'f-w-lock', path: '/world', name: 'session.lock', type: 'file', size: '8 B', modified: today },
    {
      id: 'f-log-latest', path: '/logs', name: 'latest.log', type: 'file', modified: today,
      content: `[11:58:12] [INFO]: Starting Minecraft server version 1.20.4\n[11:58:15] [INFO]: Loading properties and world chunks...\n[11:58:22] [INFO]: Done (7.21s)! For help, type "help"\n`
    }
  ];
}

function createDefaultPrimaryServer() {
  return {
    id: 'srv-default',
    serverStatus: 'online', // 'online' | 'offline' | 'restarting'
    uptimeSeconds: 14320,
    activeProfileId: 'standard',
    metrics: {
      cpu: 28,
      ramUsed: 3.2,
      tps: 20.0
    },
    activeEvent: null, // { name, profileId, endsAt, originalProfileId }
    schedules: [
      {
        id: 'sch-1',
        name: 'Noční útlum',
        days: ['Po', 'Út', 'St', 'Čt', 'Pá'],
        time: '01:00',
        endTime: '07:00',
        targetProfileId: 'eco',
        enabled: true
      },
      {
        id: 'sch-2',
        name: 'Odpolední špička',
        days: ['Po', 'Út', 'St', 'Čt', 'Pá'],
        time: '14:30',
        endTime: '22:00',
        targetProfileId: 'standard',
        enabled: true
      },
      {
        id: 'sch-3',
        name: 'Víkendový boost',
        days: ['So', 'Ne'],
        time: '10:00',
        endTime: '23:00',
        targetProfileId: 'pro',
        enabled: true
      }
    ],
    players: [
      { name: 'DanKrejci', ip: '192.168.1.15', ping: 18, op: true, joined: '10:14', online: true },
      { name: 'MinerBob', ip: '178.40.12.91', ping: 32, op: false, joined: '11:05', online: true },
      { name: 'PixelQueen', ip: '89.102.4.21', ping: 24, op: false, joined: '11:22', online: true },
      { name: 'SteveMaster', ip: '37.188.19.4', ping: 45, op: false, joined: '11:45', online: true }
    ],
    whitelist: [
      { name: 'DanKrejci', addedDate: '2026-10-01', addedBy: 'CONSOLE' },
      { name: 'MinerBob', addedDate: '2026-10-01', addedBy: 'DanKrejci' },
      { name: 'PixelQueen', addedDate: '2026-10-02', addedBy: 'DanKrejci' },
      { name: 'SteveMaster', addedDate: '2026-10-02', addedBy: 'DanKrejci' },
      { name: 'AlexCraft', addedDate: '2026-10-03', addedBy: 'DanKrejci' },
      { name: 'RedstoneWiz', addedDate: '2026-10-04', addedBy: 'DanKrejci' }
    ],
    banlist: [
      { name: 'Griefer99', reason: 'Ničení cizích staveb (Griefing)', date: '2026-10-03', banner: 'DanKrejci' },
      { name: 'XrayUser', reason: 'Použití nepovolených módů (X-Ray)', date: '2026-10-04', banner: 'CONSOLE' }
    ],
    config: {
      motd: 'Vítejte na BlockHost Minecraft Serveru!',
      serverName: 'BlockHost SMP',
      core: 'Paper 1.20.4',
      gamemode: 'survival',
      difficulty: 'normal',
      maxPlayers: 40,
      port: 25565,
      pvp: true,
      whitelist: true
    },
    backups: [
      { id: 'bk-1', name: 'Auto-Zaloha-Svet-Daily', date: '2026-10-06 04:00', size: '428 MB', type: 'Automatická' },
      { id: 'bk-2', name: 'Pred-Aktualizaci-Paper', date: '2026-10-05 18:30', size: '415 MB', type: 'Manuální' },
      { id: 'bk-3', name: 'Tydenni-Archiv-Full', date: '2026-10-01 02:00', size: '610 MB', type: 'Automatická' }
    ],
    files: createDefaultServerFiles({ port: 25565, motd: 'Vítejte na BlockHost Minecraft Serveru!' }),
    logs: [
      { time: '11:58:12', level: 'INFO', text: '[Server] Starting Minecraft server version 1.20.4' },
      { time: '11:58:15', level: 'INFO', text: '[Server] Loading properties and world chunks...' },
      { time: '11:58:20', level: 'INFO', text: '[BlockHost] Dynamic profile active: Standard (6 GB RAM, 2 vCPU)' },
      { time: '11:58:22', level: 'INFO', text: '[Server] Done (7.21s)! For help, type "help"' },
      { time: '12:01:05', level: 'CHAT', text: '<DanKrejci> Vítejte na serveru BlockHost!' },
      { time: '12:05:40', level: 'INFO', text: '[BlockHost-RCON] RCON daemon running on port 25575' }
    ]
  };
}

function createNewServerObject({ name, core, profileId, gamemode, difficulty, maxPlayers, port, startImmediately }) {
  const nowTime = new Date().toTimeString().split(' ')[0];
  const today = new Date().toISOString().split('T')[0];
  const profile = appState.profiles.find(p => p.id === profileId) || appState.profiles[1];

  return {
    id: `srv-${Date.now()}`,
    serverStatus: startImmediately ? 'online' : 'offline',
    uptimeSeconds: 0,
    activeProfileId: profile.id,
    metrics: {
      cpu: startImmediately ? 16 : 0,
      ramUsed: startImmediately ? Math.min(profile.ram * 0.4, 1.8) : 0,
      tps: startImmediately ? 20.0 : 0
    },
    activeEvent: null,
    schedules: [],
    players: [],
    whitelist: [
      { name: 'DanKrejci', addedDate: today, addedBy: 'CONSOLE' }
    ],
    banlist: [],
    config: {
      motd: `Vítejte na serveru ${name}!`,
      serverName: name,
      core,
      gamemode,
      difficulty,
      maxPlayers,
      port,
      pvp: true,
      whitelist: false
    },
    backups: [],
    files: createDefaultServerFiles({ port, motd: `Vítejte na serveru ${name}!` }),
    logs: [
      { time: nowTime, level: 'SYSTEM', text: `[BlockHost] Vytvořen nový server "${name}" (${core}, port ${port})` },
      { time: nowTime, level: 'INFO', text: `[BlockHost] Přiřazený výkonový profil: ${profile.name} (${profile.ram} GB RAM, ${profile.vcpu} vCPU)` },
      ...(startImmediately
        ? [{ time: nowTime, level: 'INFO', text: `[Server] Server "${name}" spuštěn a připraven na portu ${port}.` }]
        : [{ time: nowTime, level: 'INFO', text: '[Server] Server je vytvořen ve stavu OFFLINE.' }])
    ]
  };
}

function createDefaultAppState() {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  const isDemo = !user || user.email.toLowerCase() === 'demo@blockhost.cz';
  const startingCredits = isDemo ? 250 : 150;
  const today = new Date().toISOString().replace('T', ' ').substring(0, 16);

  // Only the default demo account starts with a pre-configured server
  const servers = isDemo ? [createDefaultPrimaryServer()] : [];

  return {
    activeServerId: servers.length > 0 ? servers[0].id : null,
    activeView: 'dashboard',
    activePlayerTab: 'online',
    credits: startingCredits,
    transactions: [
      {
        id: 'tx-welcome',
        date: today,
        description: isDemo ? 'Dobití kreditů (Platební karta, 250 Kč)' : 'Uvítací bonus za registraci',
        type: 'Dobití',
        amount: startingCredits
      }
    ],
    profiles: JSON.parse(JSON.stringify(DEFAULT_PROFILES)),
    servers
  };
}

function getUserStorageKey() {
  const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
  if (user && user.email) {
    return `${STORAGE_KEY}_${user.email.toLowerCase()}`;
  }
  return STORAGE_KEY;
}

function loadAppState() {
  try {
    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const isDemo = !user || user.email.toLowerCase() === 'demo@blockhost.cz';
    const userKey = getUserStorageKey();

    let saved = localStorage.getItem(userKey);

    // One-time migration for the demo account only
    if (!saved && isDemo) {
      saved = localStorage.getItem(`${LEGACY_V3_KEY}_demo@blockhost.cz`)
        || localStorage.getItem(`${LEGACY_V2_KEY}_demo@blockhost.cz`)
        || localStorage.getItem(LEGACY_V2_KEY);
    }

    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.servers)) {
        parsed.servers.forEach(srv => {
          if (srv.serverStatus === 'restarting') {
            srv.serverStatus = 'online';
          }
        });
        if (Array.isArray(parsed.profiles)) {
          const legacyPrices = { eco: 19, standard: 49, pro: 89, ultra: 149 };
          parsed.profiles.forEach(p => {
            const def = DEFAULT_PROFILES.find(d => d.id === p.id);
            if (def && p.price === legacyPrices[p.id]) {
              p.price = def.price;
            }
          });
        }
        return {
          ...createDefaultAppState(),
          ...parsed
        };
      }
    }

    if (isDemo) {
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacy) {
        const oldState = JSON.parse(legacy);
        const { profiles, ...serverFields } = oldState;
        const migratedServer = {
          ...createDefaultPrimaryServer(),
          ...serverFields,
          id: 'srv-default'
        };
        return {
          ...createDefaultAppState(),
          activeServerId: migratedServer.id,
          profiles: Array.isArray(profiles) && profiles.length ? profiles : JSON.parse(JSON.stringify(DEFAULT_PROFILES)),
          servers: [migratedServer]
        };
      }
    }
  } catch (e) {
    console.error('Chyba při načítání stavu z localStorage:', e);
  }
  return createDefaultAppState();
}

const appState = loadAppState();

function getActiveServer() {
  if (!appState.servers || appState.servers.length === 0) {
    appState.activeServerId = null;
    return null;
  }
  let srv = appState.servers.find(s => s.id === appState.activeServerId);
  if (!srv) {
    srv = appState.servers[0];
    appState.activeServerId = srv.id;
  }
  return srv;
}

function getNextAvailablePort() {
  const usedPorts = new Set(appState.servers.map(s => Number(s.config.port)));
  let port = 25565;
  while (usedPorts.has(port)) {
    port += 1;
  }
  return port;
}

function findServerByPort(port, excludeServerId = null) {
  const numericPort = Number(port);
  return appState.servers.find(
    s => s.id !== excludeServerId && Number(s.config.port) === numericPort
  ) || null;
}

// Proxy exposing active server fields + shared profiles seamlessly to views
const state = new Proxy({}, {
  get(_, prop) {
    if (prop === 'profiles') return appState.profiles;
    const srv = getActiveServer();
    return srv ? srv[prop] : undefined;
  },
  set(_, prop, value) {
    if (prop === 'profiles') {
      appState.profiles = value;
      return true;
    }
    const srv = getActiveServer();
    if (srv) srv[prop] = value;
    return true;
  }
});

function saveState() {
  try {
    localStorage.setItem(getUserStorageKey(), JSON.stringify(appState));
  } catch (e) {
    console.error('Chyba při ukládání stavu:', e);
  }
}
