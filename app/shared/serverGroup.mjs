export const brandProfile = {
  name: 'StimeMC',
  label: '26.4 TERRALITH SURVIVAL',
  headingEn: '26.4 Terralith Crossplay Survival',
  headingKo: '26.4 Terralith 크로스플레이 야생',
  descriptionKo: '별도 모드 없이 Java PC와 Bedrock 모바일·콘솔이 함께 즐기는 마인크래프트 26.4 Terralith 야생 서버입니다.',
  descriptionEn: 'A Minecraft 26.4 Terralith survival server where Java PC and Bedrock mobile/console players play together—no client mods required.',
  crossplayKo: 'Java × Bedrock 크로스플레이 · Terralith 26.4 야생 · 바닐라 레드스톤/공장 유지 · 자동 백업 & 테러 복구.',
  crossplayEn: 'Java × Bedrock crossplay · 26.4 Terralith survival · vanilla redstone & farms intact · daily backups & Ledger rollback.',
};

export const servers = [
  {
    id: 'new-server',
    slug: 'new-server',
    name: '26.4 Terralith Survival',
    nameKo: '26.4 Terralith 야생',
    nameEn: '26.4 Terralith Survival',
    lifecycle: 'planned',
    status: 'planned',
    type: '26.4 Terralith · Java × Bedrock',
    descriptionKo: '별도 모드 없이 Java PC와 Bedrock 모바일·콘솔이 한 월드에서 즐기는 마인크래프트 26.4 Terralith 야생 서버입니다. 레드스톤·공장은 바닐라 그대로 유지하며, 투명한 규칙과 업데이트로 운영합니다.',
    descriptionEn: 'A Minecraft 26.4 Terralith survival server for Java PC and Bedrock mobile/console crossplay with zero client mods. Vanilla redstone and farms stay intact, backed by open rules and updates.',
    directionKo: [
      'Terralith 26.4 야생 월드 · 레드스톤/공장 바닐라 그대로 유지',
      '별도 모드 없이 Java × Bedrock 크로스플레이 · 시야 8~32청크 · 1인 수면 · Ledger 테러 복구',
    ],
    directionEn: [
      'Terralith 26.4 survival world with 100% vanilla redstone and farms',
      'Mod-free Java × Bedrock crossplay · 8–32 chunk view · 1-player sleep · Ledger rollback',
    ],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Fabric · Geyser + Floodgate',
    clientModRequired: false,
    href: '/servers',
    connection: null,
    release: null,
    version: null,
  },
];

const archivedServers = [
  {
    id: 'the-great-war',
    slug: 'the-great-war',
    name: 'THE GREAT WAR',
    nameKo: 'THE GREAT WAR',
    nameEn: 'THE GREAT WAR',
    lifecycle: 'legacy',
    status: 'private',
    type: 'Past Record',
    descriptionKo: '예전에 구상했던 서버 기록입니다. 현재 StimeMC는 26.4 Terralith 크로스플레이 야생 서버 하나로 통합 운영합니다.',
    descriptionEn: 'An earlier server draft. StimeMC is now unified into a single 26.4 Terralith crossplay survival server.',
    directionKo: ['현재 StimeMC는 26.4 Terralith 야생 서버 하나로 통합 준비 중입니다.'],
    directionEn: ['StimeMC is now unified into one 26.4 Terralith survival server.'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Fabric · Geyser + Floodgate',
    clientModRequired: false,
    href: '/servers/the-great-war',
    connection: null,
    release: null,
    version: null,
  },
  {
    id: 'survival',
    slug: 'survival',
    name: '26.4 Terralith Survival',
    nameKo: '26.4 Terralith 야생',
    nameEn: '26.4 Terralith Survival',
    lifecycle: 'planned',
    status: 'planned',
    type: '26.4 Terralith · Java × Bedrock',
    descriptionKo: '별도 모드 없이 Java와 Bedrock이 함께 즐기는 마인크래프트 26.4 Terralith 크로스플레이 야생 서버입니다.',
    descriptionEn: 'A Minecraft 26.4 Terralith crossplay survival server for Java and Bedrock players without client mods.',
    directionKo: ['Terralith 26.4 야생 · Java × Bedrock 크로스플레이 · 투명한 규칙과 업데이트'],
    directionEn: ['26.4 Terralith survival · Java × Bedrock crossplay · open rules and updates'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Fabric · Geyser + Floodgate',
    clientModRequired: false,
    href: '/servers/survival',
    connection: null,
    release: null,
    version: null,
  },
];

export function getServerBySlug(slug) {
  if (slug === 'stime-legacy' || slug === 'new-server') {
    return servers[0];
  }
  return (
    servers.find((server) => server.slug === slug) ??
    archivedServers.find((server) => server.slug === slug)
  );
}

// Lifecycle identifies the world; operation status is a published registry
// statement, never live telemetry. Publication still requires its own gate.
export function getServerPresentation(server) {
  const planned = server?.lifecycle === 'planned';
  const legacy = server?.lifecycle === 'legacy' || server?.status === 'private';
  const active = server?.lifecycle === 'current' && server.status === 'active';
  const preparing = server?.lifecycle === 'current' && server.status === 'preparing';
  const label = planned
    ? 'PLANNED / COMING LATER'
    : legacy
      ? 'PAST RECORD'
      : active
        ? 'CURRENT / ACTIVE'
        : preparing
          ? 'CURRENT / PREPARING'
          : 'STATUS UNPUBLISHED';
  const statusKo = planned
    ? '26.4 오픈 준비 중'
    : legacy
      ? '이전 기록 · 현재 26.4 서버로 통합'
      : active
        ? '운영 중'
        : preparing
          ? '운영 준비 중'
          : '운영 현황 미공개';
  const statusEn = planned
    ? 'Preparing for 26.4'
    : legacy
      ? 'Past record · Unified into 26.4'
      : active
        ? 'Active'
        : preparing
          ? 'Preparing to operate'
          : 'Operation status unpublished';
  const connectionPublished = ['Java', 'Bedrock'].some((edition) => getConnectionPresentation(server, edition).canCopy);
  const connectionKo = connectionPublished ? '접속 정보 공개' : '접속 정보 미공개';
  const connectionEn = connectionPublished ? 'Connection information published' : 'Connection information unpublished';
  const confirmed = (value) => (active && typeof value === 'string' && value.trim() ? value.trim() : null);
  const version = confirmed(server?.version);
  const release = confirmed(server?.release);
  return {
    planned,
    legacy,
    active,
    preparing,
    label,
    statusKo,
    statusEn,
    connectionPublished,
    connectionKo,
    connectionEn,
    version,
    release,
    detailStateKo: planned ? statusKo : `${statusKo} · ${connectionKo}`,
    detailStateEn: planned ? statusEn : `${statusEn} · ${connectionEn}`,
    guidanceKo: planned
      ? '26.4 Terralith 크로스플레이 야생 서버입니다. 26.4 정식 출시와 월드 준비가 끝나면 접속 주소를 바로 공개합니다.'
      : legacy
        ? '이전 서버 기록입니다. 현재는 26.4 Terralith 크로스플레이 야생 서버 하나로 통합해 준비하고 있습니다.'
        : preparing
          ? 'CURRENT는 StimeMC의 현재 서버를 뜻하며, 온라인 상태를 나타내지 않습니다. 서버의 접속 정보와 버전은 아직 공개되지 않았습니다.'
          : `CURRENT는 StimeMC의 현재 서버를 뜻하며, 온라인 상태를 나타내지 않습니다. ${connectionKo}. ${version ? `버전: ${version}` : '버전 미공개'}. ${release ? `출시: ${release}` : '출시 일정 미정'}.`,
    guidanceEn: planned
      ? 'Minecraft 26.4 Terralith crossplay survival server. Connection addresses will be posted here once 26.4 releases and world prep finishes.'
      : legacy
        ? 'An earlier record. StimeMC is now unified into a single 26.4 Terralith crossplay survival server.'
        : preparing
          ? 'CURRENT identifies StimeMC’s current server; it does not indicate an online status. Connection information and version have not been published.'
          : `CURRENT identifies StimeMC’s current server; it does not indicate an online status. ${connectionEn}. ${version ? `Version: ${version}` : 'Version unpublished'}. ${release ? `Release: ${release}` : 'Release date undecided'}.`,
  };
}

export function getServerGroupPresentation(records = servers) {
  const hasActive = records.some((server) => getServerPresentation(server).active);
  const summaryKo = records
    .map((server) => `${server.nameKo ?? server.name} · ${getServerPresentation(server).statusKo}`)
    .join(' / ');
  const summaryEn = records
    .map((server) => `${server.nameEn ?? server.name} · ${getServerPresentation(server).statusEn}`)
    .join(' / ');
  return {
    hasActive,
    descriptionKo: hasActive ? `StimeMC 야생 서버 현황입니다. ${summaryKo}.` : brandProfile.descriptionKo,
    descriptionEn: hasActive ? `StimeMC survival server status: ${summaryEn}.` : brandProfile.descriptionEn,
    worldsKo: hasActive
      ? 'StimeMC 26.4 Terralith 야생 서버의 현재 운영 상태와 접속 방법을 확인하세요.'
      : 'StimeMC는 하나의 26.4 Terralith 크로스플레이 야생 서버로 통합 운영합니다.',
    worldsEn: hasActive
      ? 'Check StimeMC’s live server status and how to connect.'
      : 'StimeMC runs as one unified 26.4 Terralith crossplay survival server.',
    joinTitleKo: hasActive ? 'StimeMC 서버 접속 안내' : '26.4 Terralith 야생 오픈 준비 중',
    joinTitleEn: hasActive ? 'Join StimeMC' : 'Preparing 26.4 Terralith Survival',
    joinDescriptionKo: hasActive
      ? `${summaryKo}. 아래에서 Java와 Bedrock 접속 방법을 확인하세요.`
      : '현재 내부 테스트(26.3, 20.0 TPS)를 진행 중입니다. 26.4 정식 오픈 시 Java와 Bedrock 접속 주소가 여기에 공개됩니다.',
    joinDescriptionEn: hasActive
      ? `${summaryEn}. Check the Java and Bedrock connection steps below.`
      : 'Internal testing (26.3, 20.0 TPS) is running smoothly. Java and Bedrock addresses will be published here at 26.4 launch.',
  };
}

export function getServerMetadata(server, fallback) {
  const presentation = getServerPresentation(server);
  if (!presentation.active) return fallback;
  return {
    title: server.nameKo ?? server.name,
    description: `${server.descriptionKo} ${presentation.detailStateKo}. Java × Bedrock 크로스플레이. ${presentation.version ? `버전: ${presentation.version}.` : '버전 미공개.'} ${presentation.release ? `출시: ${presentation.release}.` : '출시 일정 미정.'}`,
  };
}

// Future published data uses connection.java / connection.bedrock objects.
// Lifecycle and operation status take precedence over any supplied addresses.
export function getConnectionPresentation(server, edition, language = 'ko') {
  void language;
  const unavailable = (state) => ({ state, address: null, port: null, canCopy: false });
  if (server?.lifecycle === 'planned') return unavailable('planned');
  if (server?.lifecycle === 'current' && server.status === 'preparing') return unavailable('preparing');
  if (!server || server.lifecycle !== 'current' || server.status !== 'active') return unavailable('unpublished');
  if (!['Java', 'Bedrock'].includes(edition) || !server.editions?.includes(edition)) return unavailable('unsupported');

  const connection = server.connection?.[edition.toLowerCase()];
  const address = typeof connection?.address === 'string' ? connection.address.trim() : '';
  if (!address) return unavailable('unpublished');
  if (edition === 'Bedrock' && (!Number.isInteger(connection.port) || connection.port < 1 || connection.port > 65535)) {
    return unavailable('unpublished');
  }

  return { state: 'ready', address, port: edition === 'Bedrock' ? connection.port : null, canCopy: true };
}
