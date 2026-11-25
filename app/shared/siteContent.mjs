export const requiredNavigationPaths = [
  '/',
  '/servers',
  '/stime-legacy',
  '/new-server',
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
    labelKo: '초기 호스팅 기반',
    labelEn: 'Early hosting foundation',
    titleKo: '소규모 자체 호스팅에서 Stime 161까지',
    titleEn: 'From small self-hosting to Stime 161',
    descriptionKo:
      '지인 중심의 소규모 자체 호스팅 서버로 시작해 하드웨어와 서버 운영 경험을 축적했고, 이 흐름은 오늘날 Stime Legacy의 기반이 되었습니다.',
    descriptionEn:
      'Beginning with small self-hosted worlds among friends, the project built hands-on infrastructure experience that later became Stime Legacy.',
    pointsKo: ['자체 호스팅 운영 경험 축적', 'Stime Legacy 커뮤니티 형성'],
    pointsEn: ['Hands-on self-hosting foundation', 'Formation of the Stime Legacy community'],
  },
  {
    year: '2026',
    labelKo: '아키텍처 전환',
    labelEn: 'Architecture shift',
    titleKo: '프록시 번역에서 Rust 자체 코어로',
    titleEn: 'Moving from proxy translation to a Rust core',
    descriptionKo:
      '기존 외부 프록시·번역 레이어 운용 과정에서 드러난 지연과 유지보수 한계를 바탕으로, Geyser 없는 자체 프로토콜과 Rust 기반 서버 코어 설계로 방향을 전환했습니다.',
    descriptionEn:
      'Learning from the latency and maintenance limits of external proxy translation stacks, StimeMC shifted toward a Rust server core with an in-house crossplay protocol.',
    pointsKo: ['외부 브리지 의존 제거 방향', 'Rust 기반 서버 코어 전환'],
    pointsEn: ['Removing external bridge dependency', 'Transitioning to a Rust server core'],
  },
];

export const serverProfile = {
  editions: ['Java', 'Bedrock'],
  modScope: 'server-side',
  clientModRequired: false,
  accessModel: 'open',
  kickerKo: 'Java · Bedrock · Rust 자체 프로토콜',
  kickerEn: 'Java · Bedrock · Native Rust Protocol',
  playerPromiseKo:
    '별도 모드 설치 없이 Java와 Bedrock을 하나의 Rust 서버 코어로 연결하는 구조를 지향합니다. 현재 공개 운영 서버는 없으며 Stime Legacy(비공개 지향)와 신규 서버(운영 전)로 구성됩니다.',
  playerPromiseEn:
    'Engineered around a native Rust server core that connects Java and Bedrock without installing client mods. No public server is currently live; the group comprises Stime Legacy and the pre-launch New Server.',
};

export const serverMechanismFlow = {
  root: {
    eyebrowKo: 'RUST CORE + CUSTOM PROTOCOL',
    eyebrowEn: 'RUST CORE + CUSTOM PROTOCOL',
    titleKo: '외부 브리지 없는 네이티브 통합 코어',
    titleEn: 'One native Rust core, without external bridges',
    descriptionKo:
      'StimeMC는 ViaProxy·Geyser 같은 중간 번역 프록시 대신 Rust 서버 코어 내부의 자체 프로토콜 구현으로 Java와 Bedrock을 직접 처리합니다.',
    descriptionEn:
      'Instead of external translation proxies like ViaProxy and Geyser, StimeMC handles Java and Bedrock packets directly inside a Rust server core via an in-house protocol.',
  },
  nodes: [
    {
      id: 'java',
      index: '01',
      eyebrowKo: 'JAVA EDITION',
      eyebrowEn: 'JAVA EDITION',
      titleKo: 'Java 클라이언트가 코어로 직접 진입합니다',
      titleEn: 'Java clients connect directly to the core',
      descriptionKo:
        'PC Java 클라이언트의 TCP 연결은 별도 중계 프록시를 거치지 않고 Rust 서버 코어의 프로토콜 수신기로 바로 전달됩니다.',
      descriptionEn:
        'PC Java TCP connections enter the Rust core’s protocol listener directly without passing through a separate relay proxy.',
      pointsKo: ['표준 Java 클라이언트 그대로 사용', '중간 프록시 홉 제거', '클라이언트 모드 설치 불필요'],
      pointsEn: ['Standard Java client supported', 'No intermediate proxy hop', 'Zero client mods required'],
    },
    {
      id: 'bedrock',
      index: '02',
      eyebrowKo: 'BEDROCK EDITION',
      eyebrowEn: 'BEDROCK EDITION',
      titleKo: 'Bedrock 연결도 Geyser 없이 직접 처리합니다',
      titleEn: 'Bedrock enters directly without Geyser',
      descriptionKo:
        '모바일·Windows·콘솔의 Bedrock UDP 연결은 Geyser 같은 외부 번역 서버를 거치지 않고 자체 구현된 프로토콜 계층에서 바로 해석됩니다.',
      descriptionEn:
        'Bedrock UDP streams from mobile, Windows, or consoles are decoded directly by StimeMC’s in-house protocol layer—no external Geyser bridge needed.',
      pointsKo: ['외부 Geyser 브리지 미사용', 'UDP 패킷을 코어 내부에서 직접 파싱', '별도 런처나 애드온 설치 불필요'],
      pointsEn: ['No external Geyser bridge', 'UDP packets parsed inside the core', 'No extra launcher or add-ons'],
    },
    {
      id: 'protocol',
      index: '03',
      eyebrowKo: 'CUSTOM PROTOCOL',
      eyebrowEn: 'CUSTOM PROTOCOL',
      titleKo: '자체 프로토콜로 두 에디션을 단일 상태로 동기화합니다',
      titleEn: 'An in-house protocol synchronizes both editions',
      descriptionKo:
        '프록시 계층에서 패킷을 이중으로 직렬화·번역하지 않고 서버 내부의 공통 월드 상태와 직접 연결해, 구조적으로 지연과 오버헤드가 줄어들도록 설계했습니다.',
      descriptionEn:
        'By removing double serialization across an external proxy layer and binding both editions to one internal world state, the architecture is structured to reduce relay latency and overhead.',
      pointsKo: ['패킷 변환 계층 단축', '이동·블록·엔티티 상태의 직접 동기화', '프록시 장애 및 병목 지점 축소'],
      pointsEn: ['Shorter packet translation path', 'Direct sync of movement, blocks, and entities', 'Fewer proxy failure points'],
    },
    {
      id: 'rust-core',
      index: '04',
      eyebrowKo: 'RUST SERVER CORE',
      eyebrowEn: 'RUST SERVER CORE',
      titleKo: 'Rust 네이티브 실행으로 예측 가능한 틱 유지를 지향합니다',
      titleEn: 'Native Rust execution aims for steady tick pacing',
      descriptionKo:
        '서버 코어를 Rust로 구현해 JVM 가비지 컬렉션(GC)에 의한 멈춤 현상이 없으며, 메모리 사용량과 동시성 제어를 컴파일 타임에 관리합니다. 실측 벤치마크 수치는 정식 환경 검증 후 공개될 예정입니다.',
      descriptionEn:
        'Implemented in Rust, the core avoids JVM garbage-collection pauses and manages memory ownership at compile time. Measured benchmark numbers will be published once live-environment profiling is complete.',
      pointsKo: ['GC 오버헤드 없는 네이티브 실행', '안정적 틱(TPS) 유지를 목표로 한 동시성 설계', '실측 벤치마크 수치 공개 전'],
      pointsEn: ['Native execution free of GC pauses', 'Concurrency aimed at steady tick pacing', 'Benchmarks pending live validation'],
    },
    {
      id: 'notes',
      index: '05',
      eyebrowKo: 'HONEST DISCLOSURE',
      eyebrowEn: 'HONEST DISCLOSURE',
      titleKo: '미공개 항목과 에디션 차이를 투명하게 안내합니다',
      titleEn: 'Transparent status and edition notes',
      descriptionKo:
        '신규 서버의 세부 버전, 출시 일정, 실측 성능 수치는 확정 전까지 임의로 작성하지 않습니다. 에디션 간 고유 동작 차이는 자체 프로토콜 계층에서 지속적으로 정합성을 맞춰 나갑니다.',
      descriptionEn:
        'Unconfirmed server versions, launch dates, and benchmark figures are never fabricated. Edition-specific gameplay differences continue to be refined within our protocol layer.',
      pointsKo: ['확정 전 버전·일정·벤치마크 미공개 원칙', '자체 프로토콜 호환성 지속 검증', '문의 사항은 1:1 지원 채널로 접수'],
      pointsEn: ['Unconfirmed versions, dates, and metrics stay unpublished', 'Ongoing protocol compatibility checks', 'Questions handled via 1:1 support'],
    },
  ],
};

export const joinConnectionGuide = {
  javaKo:
    '• 현재 공개 접속 가능한 서버가 없습니다.\n\nStime Legacy는 비공개 지향 커뮤니티 서버이며, 신규 서버는 운영 전(???) 상태입니다. 추후 공개 서버가 가동되면 확정 버전과 접속 주소가 이 영역에 표시됩니다.',
  javaEn:
    '• No public server is currently open.\n\nStime Legacy is a private-leaning community space, and the New Server is pre-launch (???). Confirmed versions and addresses will be listed here when a public server opens.',
};

export const serverGroupSlots = [
  {
    id: 'stime-legacy',
    index: '01',
    slug: 'stime-legacy',
    href: '/stime-legacy',
    name: 'Stime Legacy',
    classificationKo: '보존 · 비공개 지향 커뮤니티',
    classificationEn: 'ARCHIVE · PRIVATE-LEANING',
    statusKo: '비공개 지향 · 공개 접속 미운영',
    statusEn: 'Private-leaning · Not open to public',
    summaryKo: '기존 StimeMC 월드의 맥락과 커뮤니티 기록을 차분히 보존하는 레거시 서버입니다. 공개 참여나 신규 모집을 강조하지 않습니다.',
    summaryEn: 'A legacy server quietly preserving the continuity and records of earlier StimeMC worlds, operated closer to a private community space.',
    sections: [
      { id: 'overview', labelKo: '성격 · 보존', labelEn: 'Nature & Preservation', stateKo: '기존 커뮤니티 중심 · 기록 보존', stateEn: 'Existing community · Record preservation' },
      { id: 'rules', labelKo: '운영 방향', labelEn: 'Operation Model', stateKo: '비공개 서버에 가까운 절제된 운영', stateEn: 'Restrained, private-leaning operation' },
      { id: 'connection', labelKo: '공개 접속', labelEn: 'Public Access', stateKo: '상시 공개 모집 미진행', stateEn: 'Not open for public recruitment' },
    ],
  },
  {
    id: 'new-server',
    index: '02',
    slug: 'new-server',
    href: '/new-server',
    nameKo: '신규 서버',
    nameEn: 'New Server',
    name: 'New Server',
    classificationKo: '운영 전 · ???',
    classificationEn: 'PRE-LAUNCH · ???',
    statusKo: '???',
    statusEn: '???',
    summaryKo: '???',
    summaryEn: '???',
    sections: [
      { id: 'overview', labelKo: '소개 · 콘셉트', labelEn: 'Overview & Concept', stateKo: '???', stateEn: '???' },
      { id: 'rules', labelKo: '운영 규칙', labelEn: 'Rules', stateKo: '???', stateEn: '???' },
      { id: 'connection', labelKo: '접속 정보 · 일정', labelEn: 'Connection & Schedule', stateKo: '???', stateEn: '???' },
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
      { href: '/servers', labelKo: '서버 그룹 전체', labelEn: 'All Servers' },
      { href: '/stime-legacy', labelKo: 'Stime Legacy', labelEn: 'Stime Legacy' },
      { href: '/new-server', labelKo: '신규 서버 · ???', labelEn: 'New Server · ???' },
    ],
  },
  {
    id: 'news',
    labelKo: '뉴스',
    labelEn: 'News',
    href: '/news',
    links: [
      { href: '/news', labelKo: 'StimeMC 소식', labelEn: 'StimeMC News' },
      { href: '/updates', labelKo: '홈페이지 업데이트', labelEn: 'Website Updates' },
    ],
  },
  {
    id: 'guide',
    labelKo: '안내',
    labelEn: 'Guide',
    href: '/rules',
    links: [
      { href: '/rules', labelKo: '서버 규칙', labelEn: 'Rules' },
      { href: '/recovery-guidelines', labelKo: '복구 가이드', labelEn: 'Recovery Guide' },
      { href: '/support', labelKo: '1:1 문의', labelEn: 'Support' },
    ],
  },
  {
    id: 'about',
    labelKo: '아키텍처',
    labelEn: 'Architecture',
    href: '/server-mechanism',
    links: [
      { href: '/', labelKo: 'StimeMC', labelEn: 'StimeMC' },
      { href: '/server-mechanism', labelKo: 'Rust 서버 메커니즘', labelEn: 'Rust Architecture' },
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

export const ruleMindMap = {
  root: {
    titleKo: 'StimeMC 서버 규칙',
    titleEn: 'StimeMC Server Rules',
    descriptionKo: '규칙을 선택하면 자세한 기준과 예시를 확인할 수 있습니다.',
    descriptionEn: 'Select a rule to see its full guidance and examples.',
  },
  nodes: [
    {
      id: 'player-interference',
      index: '01',
      titleKo: '다른 플레이어의 플레이 방해 금지',
      titleEn: 'Do Not Disrupt Other Players',
      descriptionKo:
        '상대의 동의 없이 플레이에 직접 개입하거나 진행을 방해할 수 없습니다. 그만해 달라는 요청을 받으면 즉시 행동을 멈춰야 합니다.',
      descriptionEn:
        'Do not interfere with another player or block their progress without consent. Stop immediately when someone asks you to stop.',
      examplesKo: [
        '허락 없는 살인 또는 데미지 입히기',
        '불토깨기, 길막, 가두기',
        '이동 수단이나 진행 경로를 고의로 파괴하기',
      ],
      examplesEn: [
        'Killing or damaging another player without permission',
        'Breaking blocks, blocking paths, or trapping players',
        'Intentionally destroying transport or progression routes',
      ],
    },
    {
      id: 'terrorism',
      index: '02',
      titleKo: '테러 금지',
      titleEn: 'No Griefing or Terrorism',
      descriptionKo:
        '월드나 다른 플레이어에게 광범위한 피해를 주려는 행위와 위협은 실제 피해 발생 여부와 관계없이 금지됩니다.',
      descriptionEn:
        'Actions or threats intended to cause widespread damage to the world or its players are prohibited, even if no damage occurs.',
      examplesKo: [
        '용암·불·폭발물을 이용한 대규모 훼손',
        '핵이나 테러를 예고하며 플레이어를 위협하기',
        '서버 시설을 의도적으로 마비시키기',
      ],
      examplesEn: [
        'Large-scale damage using lava, fire, or explosives',
        'Threatening players with hacks or a planned attack',
        'Intentionally disabling shared server facilities',
      ],
    },
    {
      id: 'build-damage',
      index: '03',
      titleKo: '건축물 파괴 금지',
      titleEn: 'Do Not Damage Builds',
      descriptionKo:
        '허락 없이 다른 플레이어의 건축물과 장식, 공장 구조를 수정하거나 제거할 수 없습니다.',
      descriptionEn:
        'Never alter or remove another player’s builds, decoration, or factory structures without permission.',
      examplesKo: [
        '벽·바닥·장식 블록을 허락 없이 제거하기',
        '공장 배선이나 레드스톤 구조를 망가뜨리기',
        '미완성 건축물도 주인 허락 없이 변경하기',
      ],
      examplesEn: [
        'Removing walls, floors, or decoration without permission',
        'Breaking factory wiring or redstone mechanisms',
        'Changing an unfinished build without its owner’s consent',
      ],
    },
    {
      id: 'property-theft',
      index: '04',
      titleKo: '도둑질·소유물 침해 금지',
      titleEn: 'Respect Player Property',
      descriptionKo:
        '상자 속 아이템뿐 아니라 주민, 가축, 엔티티와 생산 시설도 플레이어의 소유물로 보호됩니다. 소유물은 소유자가 본인의 닉네임을 표지판으로 세워서 표시하는 것을 권장합니다. 다른 플레이어는 소유자의 허락 없이 소유 주민과 거래할 수 없습니다. 주민교배기, 주민 등에 대해서는 소유권을 주장할 수 있으나, 주민마을 전체에 대해서는 소유권을 주장할 수 없습니다.',
      descriptionEn:
        'Player property includes stored items as well as villagers, animals, entities, and production facilities. Owners are encouraged to mark their property with a sign bearing their nickname. Other players may not trade with owned villagers without the owner’s permission. Ownership may be claimed over villager breeders and individual villagers, but not over an entire villager village.',
      examplesKo: [
        '상자·배럴·셜커 상자에서 물건 가져가기',
        '주민이나 가축을 허락 없이 이동·처치하기',
        '농장과 공장의 생산물을 무단으로 가져가기',
        '소유자의 허락 없이 소유 주민과 거래하기',
        '주민교배기·주민과 주민마을 전체의 소유권을 혼동하기',
      ],
      examplesEn: [
        'Taking items from chests, barrels, or shulker boxes',
        'Moving or killing villagers and animals without permission',
        'Taking farm or factory output without consent',
        'Trading with an owned villager without the owner’s permission',
        'Claiming ownership over an entire villager village instead of specific breeders or villagers',
      ],
    },
    {
      id: 'cheating',
      index: '05',
      titleKo: '핵·엑스레이 사용 금지',
      titleEn: 'No Hacks or X-Ray',
      descriptionKo:
        '다른 플레이어보다 부당한 이점을 얻는 외부 프로그램, 변조 클라이언트와 리소스팩은 사용할 수 없습니다.',
      descriptionEn:
        'External tools, modified clients, and resource packs that provide an unfair advantage are not allowed.',
      examplesKo: [
        '비행·자동 공격·이동 속도 핵 사용',
        '광물 위치를 보여주는 엑스레이 사용',
        '핵 클라이언트 설치·공유·사용 권유',
      ],
      examplesEn: [
        'Using flight, combat, or movement hacks',
        'Using X-ray to reveal ore locations',
        'Installing, sharing, or promoting hacked clients',
      ],
    },
    {
      id: 'exploitation',
      index: '06',
      titleKo: '버그·복제 악용 금지',
      titleEn: 'Do Not Exploit Bugs',
      descriptionKo:
        '의도하지 않은 작동을 반복해서 자원이나 이득을 얻지 말고, 발견한 문제는 1:1 문의로 알려주세요.',
      descriptionEn:
        'Do not repeat unintended behavior to gain resources or an advantage. Report discoveries through private support.',
      examplesKo: [
        '아이템·화폐·엔티티 복제',
        '알려진 버그를 반복해 자원 얻기',
        '과도한 엔티티를 소환해 서버에 부담 주기',
      ],
      examplesEn: [
        'Duplicating items, currency, or entities',
        'Repeatedly using a known bug to gain resources',
        'Spawning excessive entities that harm server performance',
      ],
    },
    {
      id: 'communication',
      index: '07',
      titleKo: '불쾌한 언행 금지',
      titleEn: 'Keep Communication Respectful',
      descriptionKo:
        '누구나 편하게 대화할 수 있도록 공격적인 언행과 분쟁을 유도하는 주제를 피해야 합니다.',
      descriptionEn:
        'Avoid aggressive language and topics intended to provoke conflict so everyone can communicate comfortably.',
      examplesKo: [
        '욕설·비방·저격·도배',
        '정치 이야기나 반복적인 싸움 유도',
        '동의 없이 다른 사람의 실명 언급',
      ],
      examplesEn: [
        'Profanity, insults, targeting, or spam',
        'Political arguments or repeatedly provoking fights',
        'Sharing another person’s real name without consent',
      ],
    },
    {
      id: 'solicitation',
      index: '08',
      titleKo: '타게임·타서버 권유 금지',
      titleEn: 'No External Solicitation',
      descriptionKo:
        'StimeMC 커뮤니티에서 다른 게임이나 서버로 사람을 모집하거나 반복적으로 이동을 권유할 수 없습니다.',
      descriptionEn:
        'Do not recruit StimeMC members for other games or servers, or repeatedly pressure them to leave.',
      examplesKo: [
        '다른 서버 주소나 초대 링크 반복 공유',
        '플레이 중인 사람에게 다른 서버 이동 권유',
        '커뮤니티 채팅을 외부 모집에 사용하기',
      ],
      examplesEn: [
        'Repeatedly sharing another server address or invite link',
        'Pressuring active players to move to another server',
        'Using community chat for outside recruitment',
      ],
    },
  ],
};

export function getRuleDetail(ruleId, language = 'ko') {
  const node =
    ruleMindMap.nodes.find((rule) => rule.id === ruleId) ??
    ruleMindMap.nodes[0];
  const isKorean = language === 'ko';

  return {
    id: node.id,
    index: node.index,
    title: isKorean ? node.titleKo : node.titleEn,
    description: isKorean ? node.descriptionKo : node.descriptionEn,
    examples: isKorean ? node.examplesKo : node.examplesEn,
  };
}
