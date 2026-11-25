export const brandProfile = {
  name: 'StimeMC',
  label: 'MINECRAFT SERVER GROUP',
  headingEn: 'ONE CORE. TWO SPACES.',
  headingKo: '하나의 코어, 두 개의 공간.',
  descriptionKo: 'StimeMC는 현재 공개 운영 중인 서버 없이, 기존 커뮤니티 보존 성격의 Stime Legacy와 운영 전 단계의 신규 서버로 구성됩니다.',
  descriptionEn: 'StimeMC currently operates no public live server, organizing around the private-leaning Stime Legacy and a pre-launch New Server.',
  crossplayKo: 'StimeMC는 Geyser 같은 외부 브리지 없이 Rust 기반 서버 코어와 자체 프로토콜로 Java × Bedrock 크로스플레이를 구현합니다.',
  crossplayEn: 'StimeMC implements Java × Bedrock crossplay directly through an in-house Rust server core and custom protocol, without external Geyser bridges.',
};

export const servers = [
  {
    id: 'stime-legacy',
    slug: 'stime-legacy',
    name: 'Stime Legacy',
    nameKo: 'Stime Legacy',
    nameEn: 'Stime Legacy',
    lifecycle: 'legacy',
    status: 'private',
    type: 'Legacy Community',
    descriptionKo: '기존 StimeMC 월드의 흐름과 커뮤니티 기록을 차분히 보존하는 레거시 서버입니다. 공개 참여나 상시 모집보다는 비공개 서버에 가까운 절제된 운영 방향을 유지합니다.',
    descriptionEn: 'A legacy server preserving the continuity and community records of prior StimeMC worlds, operated closer to a private community space without open recruitment.',
    directionKo: ['기존 커뮤니티와 기록 보존 중심의 운영을 유지합니다.', '신규 공개 참여나 가입 유도를 전면에 두지 않는 비공개 지향 공간입니다.'],
    directionEn: ['Focused on preserving prior community continuity and records.', 'A private-leaning space without open public recruitment or join prompts.'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Rust Protocol',
    clientModRequired: false,
    href: '/stime-legacy',
    connection: null,
    release: null,
    version: null,
  },
  {
    id: 'new-server',
    slug: 'new-server',
    name: 'New Server',
    nameKo: '신규 서버',
    nameEn: 'New Server',
    lifecycle: 'planned',
    status: 'planned',
    type: '???',
    descriptionKo: '???',
    descriptionEn: '???',
    directionKo: ['???'],
    directionEn: ['???'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Rust Protocol',
    clientModRequired: false,
    href: '/new-server',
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
    type: 'Archive Slot',
    descriptionKo: '기존 준비 기록 슬롯입니다. 현재 서버 구성은 Stime Legacy와 신규 서버(???) 두 가지로 단순화되었습니다.',
    descriptionEn: 'An earlier draft slot. The current server group is simplified to Stime Legacy and the pre-launch New Server (???).',
    directionKo: ['현재 공개 운영 중인 서버는 없습니다.'],
    directionEn: ['No public server is currently operating.'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Rust Protocol',
    clientModRequired: false,
    href: '/servers/the-great-war',
    connection: null,
    release: null,
    version: null,
  },
  {
    id: 'survival',
    slug: 'survival',
    name: 'SURVIVAL',
    nameKo: 'SURVIVAL',
    nameEn: 'SURVIVAL',
    lifecycle: 'planned',
    status: 'planned',
    type: '???',
    descriptionKo: '???',
    descriptionEn: '???',
    directionKo: ['???'],
    directionEn: ['???'],
    editions: ['Java', 'Bedrock'],
    crossplay: 'Rust Protocol',
    clientModRequired: false,
    href: '/servers/survival',
    connection: null,
    release: null,
    version: null,
  },
];

export function getServerBySlug(slug) {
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
      ? 'LEGACY / PRIVATE-LEANING'
      : active
        ? 'CURRENT / ACTIVE'
        : preparing
          ? 'CURRENT / PREPARING'
          : 'STATUS UNPUBLISHED';
  const statusKo = planned
    ? '운영 전 · ???'
    : legacy
      ? '비공개 지향 · 공개 접속 미운영'
      : active
        ? '운영 중'
        : preparing
          ? '운영 준비 중'
          : '운영 현황 미공개';
  const statusEn = planned
    ? 'Pre-launch · ???'
    : legacy
      ? 'Private-leaning · Not open to public'
      : active
        ? 'Active'
        : preparing
          ? 'Preparing to operate'
          : 'Operation status unpublished';
  const connectionPublished = ['Java', 'Bedrock'].some(edition => getConnectionPresentation(server, edition).canCopy);
  const connectionKo = connectionPublished ? '접속 정보 공개' : '접속 정보 미공개';
  const connectionEn = connectionPublished ? 'Connection information published' : 'Connection information unpublished';
  const confirmed = value => active && typeof value === 'string' && value.trim() ? value.trim() : null;
  const version = confirmed(server?.version);
  const release = confirmed(server?.release);
  return {
    planned, legacy, active, preparing, label, statusKo, statusEn, connectionPublished,
    connectionKo, connectionEn, version, release,
    detailStateKo: planned ? statusKo : `${statusKo} · ${connectionKo}`,
    detailStateEn: planned ? statusEn : `${statusEn} · ${connectionEn}`,
    guidanceKo: planned
      ? '운영 전 단계의 신규 서버입니다. 세부 콘텐츠, 버전, 일정은 확정 전까지 ???로 유지됩니다.'
      : legacy
        ? '기존 StimeMC 월드의 맥락을 보존하는 비공개 지향 레거시 서버로, 공개 접속 정보는 별도로 제공하지 않습니다.'
        : preparing
          ? 'CURRENT는 StimeMC의 현재 서버를 뜻하며, 온라인 상태를 나타내지 않습니다. 서버의 접속 정보와 버전은 아직 공개되지 않았습니다.'
          : `CURRENT는 StimeMC의 현재 서버를 뜻하며, 온라인 상태를 나타내지 않습니다. ${connectionKo}. ${version ? `버전: ${version}` : '버전 미공개'}. ${release ? `출시: ${release}` : '출시 일정 미정'}.`,
    guidanceEn: planned
      ? 'This upcoming server is pre-launch. Details, versions, and schedules remain ??? until officially confirmed.'
      : legacy
        ? 'Operated closer to a private legacy space preserving prior StimeMC records; public connection details are not advertised.'
        : preparing
          ? 'CURRENT identifies StimeMC’s current server; it does not indicate an online status. Connection information and version have not been published.'
          : `CURRENT identifies StimeMC’s current server; it does not indicate an online status. ${connectionEn}. ${version ? `Version: ${version}` : 'Version unpublished'}. ${release ? `Release: ${release}` : 'Release date undecided'}.`,
  };
}

export function getServerGroupPresentation(records = servers) {
  const hasActive = records.some(server => getServerPresentation(server).active);
  const summaryKo = records.map(server => `${server.nameKo ?? server.name} · ${getServerPresentation(server).statusKo}`).join(' / ');
  const summaryEn = records.map(server => `${server.nameEn ?? server.name} · ${getServerPresentation(server).statusEn}`).join(' / ');
  return {
    hasActive,
    descriptionKo: hasActive ? `StimeMC는 여러 Minecraft 서버를 운영하는 커뮤니티입니다. ${summaryKo}.` : brandProfile.descriptionKo,
    descriptionEn: hasActive ? `StimeMC is a community of Minecraft servers. ${summaryEn}.` : brandProfile.descriptionEn,
    worldsKo: hasActive ? 'StimeMC의 서버와 각 세계의 운영 현황을 만나보세요.' : '비공개 지향의 Stime Legacy와 운영 전 신규 서버(???) 두 가지 구성으로 정리되어 있습니다.',
    worldsEn: hasActive ? 'Explore StimeMC’s worlds and each server’s operation status.' : 'Organized around the private-leaning Stime Legacy and the pre-launch New Server (???).',
    joinTitleKo: hasActive ? '같이할 세계를 만나보세요' : '현재 공개 운영 중인 서버가 없습니다',
    joinTitleEn: hasActive ? 'Find your next world' : 'No public server is currently live',
    joinDescriptionKo: hasActive ? `${summaryKo}. 서버 현황과 에디션별 안내를 먼저 확인하세요.` : 'Stime Legacy는 비공개 지향으로 운영되며, 신규 서버는 운영 전(???) 상태입니다. 공개 가능한 상태가 되면 본 안내에서 확인할 수 있습니다.',
    joinDescriptionEn: hasActive ? `${summaryEn}. Check each server’s status and edition guide first.` : 'Stime Legacy leans private, and the New Server is pre-launch (???). Confirmed access details will appear here once active.',
  };
}

export function getServerMetadata(server, fallback) {
  const presentation = getServerPresentation(server);
  if (!presentation.active) return fallback;
  return {
    title: server.name,
    description: `${server.descriptionKo} ${presentation.detailStateKo}. Rust 자체 프로토콜 기반 Java × Bedrock 크로스플레이. ${presentation.version ? `버전: ${presentation.version}.` : '버전 미공개.'} ${presentation.release ? `출시: ${presentation.release}.` : '출시 일정 미정.'}`,
  };
}

// Future published data uses connection.java / connection.bedrock objects.
// Lifecycle and operation status take precedence over any supplied addresses.
export function getConnectionPresentation(server, edition, language = 'ko') {
  // The result is language-neutral; callers translate the returned state.
  void language;
  const unavailable = (state) => ({ state, address: null, port: null, canCopy: false });
  if (server?.lifecycle === 'planned') return unavailable('planned');
  if (server?.lifecycle === 'current' && server.status === 'preparing') return unavailable('preparing');
  if (!server || server.lifecycle !== 'current' || server.status !== 'active') return unavailable('unpublished');
  if (!['Java', 'Bedrock'].includes(edition) || !server.editions?.includes(edition)) return unavailable('unsupported');

  const connection = server.connection?.[edition.toLowerCase()];
  const address = typeof connection?.address === 'string' ? connection.address.trim() : '';
  if (!address) return unavailable('unpublished');
  if (edition === 'Bedrock' && (!Number.isInteger(connection.port) || connection.port < 1 || connection.port > 65535)) return unavailable('unpublished');

  return { state: 'ready', address, port: edition === 'Bedrock' ? connection.port : null, canCopy: true };
}
