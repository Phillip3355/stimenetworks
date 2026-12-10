export const requiredNavigationPaths = [
  '/',
  '/servers',
  '/join',
  '/support',
  '/server-mechanism',
  '/rules',
  '/recovery-guidelines',
  '/updates',
  '/news',
  '/history',
];

export const historyEntries = [
  {
    year: '2023—2024',
    labelKo: '초기 운영',
    labelEn: 'Early days',
    titleKo: '지인 서버에서 시작한 자체 호스팅 경험',
    titleEn: 'Starting with small self-hosted worlds',
    descriptionKo:
      '지인들과 함께하던 소규모 자체 호스팅 서버로 시작해, 직접 서버를 다루고 커뮤니티를 운영하는 경험을 쌓았습니다.',
    descriptionEn:
      'Started as small self-hosted worlds among friends, building hands-on server and community experience.',
    pointsKo: ['자체 호스팅 운영 경험 축적', '커뮤니티 규칙과 복구 기준 정립'],
    pointsEn: ['Hands-on self-hosting experience', 'Established community rules and recovery standards'],
  },
  {
    year: '2026',
    labelKo: '26.4 단일 서버 통합',
    labelEn: 'Unified 26.4 server',
    titleKo: '26.4 Terralith 크로스플레이 야생 서버로 통합',
    titleEn: 'Unified into one 26.4 Terralith crossplay survival server',
    descriptionKo:
      '기존에 나뉘어 있던 서버 구성을 26.4 Terralith 크로스플레이 야생 서버 하나로 통합했습니다. 바닐라 레드스톤과 공장을 그대로 유지하는 Fabric 0.20.1 + Java 25 ZGC 환경에 Geyser/Floodgate, Playit 터널, Jarvis 자동 관제를 결합해 운영합니다.',
    descriptionEn:
      'Merged earlier split server plans into one unified 26.4 Terralith crossplay survival server running Fabric 0.20.1 + Java 25 ZGC, Geyser/Floodgate, Playit tunnels, and Jarvis auto-ops while keeping vanilla redstone and farms intact.',
    pointsKo: ['하나의 26.4 Terralith 야생 서버로 통합', 'Java × Bedrock 크로스플레이 · 투명한 업데이트와 규칙 공개'],
    pointsEn: ['Unified into one 26.4 Terralith survival server', 'Java × Bedrock crossplay with open updates and rules'],
  },
];

export const serverProfile = {
  editions: ['Java', 'Bedrock'],
  modScope: 'server-side',
  clientModRequired: false,
  accessModel: 'open',
  kickerKo: '26.4 Terralith 야생 · Java × Bedrock 크로스플레이',
  kickerEn: '26.4 Terralith Survival · Java × Bedrock Crossplay',
  playerPromiseKo:
    '별도 모드 설치 없이 Java PC와 Bedrock 모바일·콘솔이 함께 즐기는 마인크래프트 26.4 Terralith 야생 서버입니다. 레드스톤과 공장은 바닐라 그대로 유지됩니다.',
  playerPromiseEn:
    'A Minecraft 26.4 Terralith survival server for Java PC and Bedrock mobile/console crossplay—without installing client mods, keeping vanilla redstone and farms intact.',
};

export const serverMechanismFlow = {
  root: {
    eyebrowKo: 'FABRIC 0.20.1 · JAVA 25 ZGC · JARVIS',
    eyebrowEn: 'FABRIC 0.20.1 · JAVA 25 ZGC · JARVIS',
    titleKo: '바닐라 그대로, 안정적으로 돌아가는 서버 구조',
    titleEn: 'How the 26.4 Terralith server runs',
    descriptionKo:
      'Fabric 0.20.1 + Java 25 Generational ZGC를 기반으로 Moonrise/프리젠 분리, Terralith + Geyser/Floodgate 크로스플레이, 유저별 시야(8~32청크), Simple Voice Chat, Playit 3-터널, Jarvis 자동 관제를 한 대의 Linux 서버에 구성했습니다.',
    descriptionEn:
      'Runs Fabric 0.20.1 + Java 25 Generational ZGC with Moonrise/pregen separation, Terralith + Geyser/Floodgate crossplay, 8–32 chunk view distance, Simple Voice Chat, Playit 3-tunnel, and Jarvis auto-ops on one Linux host.',
  },
  nodes: [
    {
      id: 'runtime',
      index: '01',
      eyebrowKo: 'HARDWARE & RUNTIME',
      eyebrowEn: 'HARDWARE & RUNTIME',
      titleKo: 'Java 25 ZGC + 여유 메모리(Page Cache) 확보',
      titleEn: 'Java 25 ZGC & OS Page Cache setup',
      descriptionKo:
        'i7-1165G7(4C/8T) · 15 GiB RAM · NVMe SSD에서 격리된 Temurin Java 25 Generational ZGC(-Xms6G -Xmx8G)를 실행합니다. 남은 5~7 GiB는 Linux 파일 캐시와 관리 도구에 남겨 월드 읽기 지연을 줄였습니다.',
      descriptionEn:
        'Runs isolated Temurin Java 25 Generational ZGC (-Xms6G -Xmx8G) on an i7-1165G7 (4C/8T), 15 GiB RAM, NVMe SSD host, leaving 5–7 GiB for Linux OS Page Cache and management tools.',
      pointsKo: [
        '실측 최대 GC 정지: G1GC 350ms → ZGC ≤0.042ms',
        'Fabric Loader 0.20.1 (테스트 26.3 → 정식 26.4)',
        '힙 고정(-Xms6G -Xmx8G) + Page Cache 5~7 GiB 확보',
      ],
      pointsEn: [
        'Measured max GC pause: ≤0.042ms on ZGC vs 350ms on G1GC',
        'Fabric Loader 0.20.1 (testing 26.3 → launch 26.4)',
        'Fixed -Xms6G -Xmx8G heap + 5–7 GiB OS Page Cache',
      ],
    },
    {
      id: 'engine',
      index: '02',
      eyebrowKo: 'ENGINE & VANILLA',
      eyebrowEn: 'ENGINE & VANILLA',
      titleKo: '운영용·맵 생성용 엔진 분리, 바닐라 동작 유지',
      titleEn: 'Separate live & pregen engines, pure vanilla logic',
      descriptionKo:
        '실운영(live)에는 Moonrise(워커 2 / I/O 1), 맵 사전 생성(pregen)에는 C2ME + ScalableLux + Chunky만 따로 씁니다(동시 탑재 금지). simulation-distance=8을 유지해 레드스톤 회로와 128블록 몹 스폰이 바닐라 그대로 작동합니다.',
      descriptionEn:
        'Uses Moonrise (2 workers / 1 I/O) for live play and C2ME + ScalableLux + Chunky strictly for pregen. Locks simulation-distance=8 so redstone and 128-block mob spawning work exactly like vanilla.',
      pointsKo: [
        'Lithium · FerriteCore(메모리 50%+ 절감) · Krypton · Spark 적용',
        '레드스톤/몹 동작을 바꾸는 옵션(Alternate Current 등) 미사용',
        '효과가 미미한 비표준 변형 대신 검증된 기본 Fabric 구성 유지',
      ],
      pointsEn: [
        'Lithium, FerriteCore (50%+ RAM cut), Krypton, and Spark',
        'No Alternate Current or mobcap/tick nerfs',
        'Sticks to proven pure Fabric optimization mods',
      ],
    },
    {
      id: 'crossplay',
      index: '03',
      eyebrowKo: 'TERRALITH & CROSSPLAY',
      eyebrowEn: 'TERRALITH & CROSSPLAY',
      titleKo: '26.4 Terralith 야생 · Java × Bedrock 크로스플레이',
      titleEn: '26.4 Terralith survival & Geyser/Floodgate crossplay',
      descriptionKo:
        'Geyser-Fabric + Floodgate-Fabric으로 베드락 모바일·콘솔 유저도 자바 계정 없이 바로 들어올 수 있습니다. Terralith 오버월드는 기본 높이(Y: -64 ~ 320)를 유지해 베드락에서도 깨짐 없이 보이고, 네더 지붕 건축(nether-roof-workaround: true)도 지원합니다.',
      descriptionEn:
        'Geyser-Fabric + Floodgate-Fabric let Bedrock mobile and console players join without a Java account. Terralith keeps standard Y: -64 to 320 overworld height and supports Bedrock nether-roof building.',
      pointsKo: [
        'Java PC·Bedrock 모두 추가 모드 설치 없이 바로 접속',
        'Terralith 오버월드(Y: -64 ~ 320) + 26.4 지하 바이옴',
        '베드락 네더 Y=128 이상 지붕 건축 및 얼음보트 이동 지원',
      ],
      pointsEn: [
        'Zero client mods required for Java or Bedrock',
        'Terralith overworld (Y: -64 to 320) + 26.4 underground biomes',
        'Bedrock nether-roof building & ice-boat travel supported',
      ],
    },
    {
      id: 'view-voice',
      index: '04',
      eyebrowKo: 'VIEW · VOICE · LEDGER',
      eyebrowEn: 'VIEW · VOICE · LEDGER',
      titleKo: '시야 조절(8~32청크) · 선택 보이스 · 테러 복구',
      titleEn: 'View distance (8–32), optional voice & Ledger',
      descriptionKo:
        'LuckPerms + PlayerViewDistance(PVD)로 기본 8청크에서 시작해 자바 PC는 1청크 단위로 최대 32청크까지 넓힐 수 있습니다(베드락/네더 최대 12청크, vd-audit.jsonl 기록). Distant Horizons·Bobby와 Simple Voice Chat(선택)도 자유롭게 쓸 수 있습니다.',
      descriptionEn:
        'LuckPerms + PlayerViewDistance (PVD) defaults to 8 chunks and scales Java PC in 1-chunk steps up to 32 chunks (12 max Bedrock/Nether, logged in vd-audit.jsonl). Distant Horizons, Bobby, and optional Simple Voice Chat work cleanly.',
      pointsKo: [
        'Simple Voice Chat(선택 설치, 미설치·베드락 유저도 문제없이 접속)',
        'Ledger 블록·상자·엔티티 기록으로 테러 시 빠르게 복구',
        '화이트리스트 없음(online-mode=true) · 스폰 보호 해제 · 1인 수면',
      ],
      pointsEn: [
        'Optional Simple Voice Chat (no mod required to join)',
        'Ledger block/chest logging for fast grief rollback',
        'Open auth (online-mode=true), open spawn, 1-player sleep',
      ],
    },
    {
      id: 'network-jarvis',
      index: '05',
      eyebrowKo: 'PLAYIT & JARVIS OPS',
      eyebrowEn: 'PLAYIT & JARVIS OPS',
      titleKo: 'Playit 3-터널 연결 · Jarvis 자동 점검 및 백업',
      titleEn: 'Playit 3-tunnel & Jarvis automated ops',
      descriptionKo:
        'playit.service 3-터널(TCP 25565 · Voice UDP 24454 · Bedrock 19132)로 호스트 IP를 안전하게 보호합니다. jarvis-mc가 RCON 직렬화(.rcon.lock), playitd.sock 연결 감시, 15초마다 서버 상태 확인 및 자동 완화, 일일 백업을 자동으로 처리합니다.',
      descriptionEn:
        'playit.service 3-tunnel routing (TCP 25565, Voice UDP 24454, Bedrock 19132) protects host IP. jarvis-mc handles RCON locking, playitd.sock checks, 15s health monitoring with auto-clamp, and daily backups.',
      pointsKo: [
        '저발열 자동 프리젠(run-pregen-safe.py): CPU 150% 제한 · 72°C/60°C 온도 관리 · 여유 80 GB 유지',
        '매일 자동 백업 로테이션(기준 백업 1 + 최신 2개 보관)',
        '접속자 증가 시 서울 VPS + WireGuard 프록시 확장 구성 준비 완료',
      ],
      pointsEn: [
        'Thermal-safe pregen runner: 150% CPU cap, 72°C/60°C guard, 80 GB free-space floor',
        'Daily backup rotation (1 golden + 2 latest)',
        'Ready Seoul VPS + WireGuard proxy scale-out setup',
      ],
    },
    {
      id: 'status',
      index: '06',
      eyebrowKo: 'TESTING & 26.4 LAUNCH',
      eyebrowEn: 'TESTING & 26.4 LAUNCH',
      titleKo: '내부 테스트 20.0 TPS 유지 · 26.4 오픈 준비 중',
      titleEn: '20.0 TPS testing & 26.4 launch prep',
      descriptionKo:
        '2026-12-07 기준 테스트 서버(26.3)는 4.4일(379,610초) 동안 끊김 없이 20.0 TPS, 0.06ms MSPT, 힙 사용률 6.96%를 유지하고 있습니다. 26.4 정식 출시 후 본 월드 생성·사전 로딩과 Playit 터널 연결을 마치는 대로 공개합니다.',
      descriptionEn:
        'As of 2026-12-07, our 26.3 test server holds 4.4 days (379,610s) uptime at 20.0 TPS, 0.06ms MSPT, and 6.96% heap. Public launch follows 26.4 release, world pregen, and Playit tunnel setup.',
      pointsKo: [
        '테스트 실측: 4.4일 연속 가동 · 20.0 TPS · 0.06ms MSPT · 힙 6.96%',
        '남은 작업: 26.4 출시 → 본 월드 생성·사전 로딩 → Playit 주소 등록',
        '오픈 일정과 접속 주소는 준비 완료 시 공지와 접속 안내에 바로 공개',
      ],
      pointsEn: [
        'Test server: 4.4d uptime · 20.0 TPS · 0.06ms MSPT · 6.96% heap',
        'Next steps: 26.4 release → world pregen → Playit tunnel registration',
        'Addresses & launch date will post as soon as ready',
      ],
    },
  ],
};

export const joinConnectionGuide = {
  javaKo:
    '• 현재 공개 접속 가능한 서버가 없습니다 (26.4 Terralith 야생 서버 오픈 준비 중).\n\n오픈 후에는 별도 모드 없이 바닐라 클라이언트로 바로 접속할 수 있습니다(Distant Horizons·Bobby·Simple Voice Chat 선택 허용). 시야는 기본 8청크에서 자바 PC 기준 최대 32청크까지 조절할 수 있습니다.',
  javaEn:
    '• No public server is currently open (26.4 Terralith survival launch in progress).\n\nOnce live, vanilla Java clients join with zero required mods (Distant Horizons, Bobby, and Simple Voice Chat optionally allowed), with view distance scaling from 8 up to 32 chunks.',
};

export const serverGroupSlots = [
  {
    id: 'new-server',
    index: '01',
    slug: 'new-server',
    href: '/servers',
    nameKo: '26.4 Terralith 야생',
    nameEn: '26.4 Terralith Survival',
    name: '26.4 Terralith Survival',
    classificationKo: '통합 야생 서버 · JAVA × BEDROCK 크로스플레이',
    classificationEn: 'UNIFIED SURVIVAL · JAVA × BEDROCK CROSSPLAY',
    statusKo: '내부 테스트 20.0 TPS · 26.4 오픈 준비 중',
    statusEn: 'Testing at 20.0 TPS · Preparing for 26.4',
    summaryKo:
      'StimeMC의 단일 통합 야생 서버입니다. Terralith 지형 위에서 PC(Java)와 모바일·콘솔(Bedrock)이 별도 모드 없이 함께 플레이하며, 바닐라 레드스톤·공장 유지, 시야 8~32청크, 투명한 규칙과 업데이트로 운영합니다.',
    summaryEn:
      'StimeMC’s single unified survival server. Java PC and Bedrock mobile/console players share one Terralith world with zero client mods, intact vanilla redstone and farms, 8–32 chunk view distance, and open rules and updates.',
    sections: [
      {
        id: 'overview',
        labelKo: '월드 · 크로스플레이',
        labelEn: 'World & Crossplay',
        stateKo: '26.4 Terralith 야생 · Java × Bedrock 모드 없이 함께 접속',
        stateEn: '26.4 Terralith survival · Mod-free Java × Bedrock crossplay',
      },
      {
        id: 'rules',
        labelKo: '편의 · 테러 복구',
        labelEn: 'Gameplay & Safety',
        stateKo: '레드스톤/공장 바닐라 유지 · 1인 수면 · 시야 8~32청크 · Ledger 복구',
        stateEn: 'Vanilla redstone/farms · 1-player sleep · 8–32 chunk view · Ledger rollback',
      },
      {
        id: 'connection',
        labelKo: '오픈 현황',
        labelEn: 'Launch Status',
        stateKo: '테스트 서버 20.0 TPS 유지 중 · 26.4 준비 완료 시 주소 공개',
        stateEn: 'Test server steady at 20.0 TPS · Addresses publish on 26.4 launch',
      },
    ],
  },
];

export const navigationGroups = [
  {
    id: 'servers',
    labelKo: '서버',
    labelEn: 'Servers',
    href: '/servers',
    links: [
      { href: '/servers', labelKo: '26.4 Terralith 야생', labelEn: '26.4 Terralith Survival' },
      { href: '/map', labelKo: '실시간 월드 맵', labelEn: 'Live World Map' },
      { href: '/join', labelKo: '접속 안내', labelEn: 'Connection Guide' },
    ],
  },
  {
    id: 'news',
    labelKo: '소식',
    labelEn: 'News',
    href: '/news',
    links: [
      { href: '/news', labelKo: '공지 · 소식', labelEn: 'Announcements' },
      { href: '/updates', labelKo: '업데이트 기록', labelEn: 'Updates' },
    ],
  },
  {
    id: 'guide',
    labelKo: '규칙 · 안내',
    labelEn: 'Guide',
    href: '/rules',
    links: [
      { href: '/rules', labelKo: '서버 규칙', labelEn: 'Server Rules' },
      { href: '/recovery-guidelines', labelKo: '복구 기준', labelEn: 'Recovery Guide' },
      { href: '/support', labelKo: '1:1 문의', labelEn: 'Support' },
    ],
  },
  {
    id: 'about',
    labelKo: '운영 정보',
    labelEn: 'Architecture',
    href: '/server-mechanism',
    links: [
      { href: '/', labelKo: '홈', labelEn: 'Home' },
      { href: '/server-mechanism', labelKo: '서버 구조', labelEn: 'Server Setup' },
      { href: '/history', labelKo: '운영 기록', labelEn: 'History' },
    ],
  },
  {
    id: 'join',
    labelKo: '접속 안내',
    labelEn: 'Join',
    href: '/join',
    links: [{ href: '/join', labelKo: '접속 안내', labelEn: 'Join Guide' }],
  },
];

