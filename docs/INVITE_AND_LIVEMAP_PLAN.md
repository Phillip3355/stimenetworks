# StimeMC 멤버 초대 온보딩 & 실시간 월드 맵 상세 구현 계획

> **작성일:** 2026-12-07  
> **업데이트 상태:** 초대장 시스템은 **비회원 24시간 무제한 + 복사 방지 입장 게이트(`/invite/enter/[key]` → `/invite/create`) + 규칙 동의 + 카카오톡/Discord 안내** 사양으로 확정되어 구현 완료되었으며, 실시간 월드 맵 상세 구현서는 [LIVEMAP_SPEC.md](./LIVEMAP_SPEC.md)로 분리되었습니다.  
> **대상 게임 서버:** `/home/phillip/fabric-minecraft-server` (Intel Core i7-1165G7 4C/8T · 15 GiB RAM · `-Xms6G -Xmx8G` + Linux OS Page Cache 5~7 GiB · Fabric `0.20.1` · Java 25 Generational ZGC · `playit.service` · `jarvis-mc` · `staging-26.3` → `production-26.4`)  
> **목적:** 착수 전 데이터베이스 스키마, API 계약, 보안 가드레일, 호스트 보호 전략, UI/UX·접근성 스펙, 테스트 및 단계별 로드맵 확정

---

## 0. 확정된 방향 & 핵심 원칙

1. **초대장 게이트 (`소프트 게이트`)**:
   - 인게임 `white-list=false` + `online-mode=true`를 유지하되, **실제 서버 접속 주소·포트는 커뮤니티(카카오톡 / Discord) 내부 공지에서만 제공**한다.
   - 피초대자가 초대장을 수락할 때 **카카오톡 또는 Discord 중 최소 1개 채널 참여를 필수 선택**해야 다음 단계(커뮤니티 입장 안내)로 진행한다. 웹사이트 자체는 서버 주소를 직접 노출하지 않아 **커뮤니티 미참여 단독 서버 유입을 구조적으로 차단**한다.
2. **실시간 월드 맵 (`/map`, Chunkbase + Planet Earth 스타일)**:
   - **Chunkbase 감성**(청크/리전 그리드 오버레이, 실시간 Block/Chunk/Region 좌표 HUD, `(X, Z)` 점프, 좌표 복사, 공유 URL) + **Planet Earth 감성**(실시간 플레이어 스킨 헤드 핀, 접속자 목록·Follow 추적, 건축물/거점 마커, 차원 전환).
   - **Vercel ↔ 로컬 Linux 호스트 분리**: 정적 웹 앱은 Vercel에서 서빙하고, 로컬 호스트는 포트 개방 없이 **Cloudflare Tunnel(`cloudflared`)** 등 아웃바운드 터널로 집 IP를 100% 은닉한다.
3. **기존 가드레일 유지**:
   - `app/shared/inputPolicy.mjs`의 `reserved` 경로 보호(`invite`, `map` 추가), `tests/ascii-and-revamp.test.mjs`의 `/join` 내 금지 키워드(`오픈채팅방` 등) 준수, `next.config.ts`의 보안 헤더(`X-Frame-Options: DENY` 등) 유지.

---

## 1. Part 1 — 멤버 초대장 & 커뮤니티 필참 온보딩 시스템 (`/invite`)

### 1.1 전체 사용자 플로우

```mermaid
flowchart LR
  M["기존 멤버 (/invite)"] -->|"초대장 생성 (메모·만료·횟수)"| DB1[("member_invites\nSHA-256 해시 저장")]
  M -->|"링크 공유 /invite/[code]\n(동적 OG 프리뷰 카드)"| G["피초대자"]
  G -->|"1. 초대장 카드 확인\n2. Google OAuth 로그인"| CB["/auth/callback?next=/invite/[code]"]
  CB -->|"3. MC 에디션·닉네임 입력\n+ 카카오톡/Discord 필참 선택"| API["POST /api/invites/redeem\n(단일 SQL 원자적 Claim)"]
  API -->|"성공 시 members + redemptions 기록"| GATE{"선택 커뮤니티 분기"}
  GATE -->|"Discord 선택"| DC["Discord 1회용 자동 초대장 발급\n(또는 private 설정 링크 폴백)"]
  GATE -->|"카카오톡 선택"| KK["카카오톡 초대 URL + 로테이션 참여코드\n(웹에는 서버 주소 미노출)"]
  DC -->|"커뮤니티 내부 공지"| MC["Playit Java/Bedrock 주소 수령 & 접속"]
  KK -->|"커뮤니티 내부 공지"| MC
```

### 1.2 데이터베이스 스키마 설계 (`database/migrations/20261207_member_invites.sql`)

기존 `scripts/build-database-schema.mjs` 파이프라인(`foundation.sql` + `migrations/*.sql` + `realtime.sql` → `npm run db:schema` → `database/schema.sql`)에 편입한다.

| 테이블 | 스키마 | 주요 컬럼 | 목적 및 RLS 원칙 |
| :--- | :--- | :--- | :--- |
| **`members`** | `public` | `user_id` (PK, FK `auth.users`), `display_name`, `mc_edition` (`java`\|`bedrock`), `mc_nickname`, `role` (`member`\|`admin`), `status` (`active`\|`suspended`), `invited_by` (FK `auth.users`), `community_channel` (`discord`\|`kakao`\|`both`), `invite_quota_weekly` (기본 `3`), `joined_at` | 본인 행 `SELECT` 허용, 관리자(`is_support_admin()`) 전체 조회/상태 변경 허용. **직접 `INSERT`/`UPDATE`는 RLS로 차단**하고 서버 API(`service_role`) 또는 `SECURITY DEFINER` RPC만 허용 |
| **`member_invites`** | `public` | `id` (UUID PK), `token_hash` (TEXT UNIQUE, SHA-256), `token_hint` (앞 6자 마스킹 표시), `created_by` (FK `auth.users`), `note` (최대 120자), `max_uses` (기본 `1`, 최대 `5`), `use_count` (기본 `0`), `expires_at` (기본 `now() + 48h`), `revoked_at`, `created_at` | 발급자는 자신이 만든 초대장 목록/상태만 `SELECT` 가능. **`token_hash`는 브라우저에 노출하지 않음**(`public` 뷰/API에서 제외). 생성/회수는 API 검증 후 처리 |
| **`invite_redemptions`** | `public` | `id` (UUID PK), `invite_id` (FK `member_invites`), `redeemed_by` (FK `auth.users`), `mc_edition`, `mc_nickname`, `community_channel`, `redeemed_at`, `UNIQUE (invite_id, redeemed_by)` | 동일 유저의 동일 초대장 중복 사용 원천 차단. 본인 수락 이력 + 발급자가 자신이 초대한 멤버 닉네임 확인 가능(초대 계보 감사) |
| **`community_gate_config`** | `private` | `channel` (PK: `discord`\|`kakao`), `invite_url`, `access_code`, `updated_at`, `updated_by` | `REVOKE ALL ON TABLE private.community_gate_config FROM anon, authenticated, PUBLIC;` 적용 — **`service_role` 서버 API에서만 수락 완료 직후 조회** |

#### 원자적 수락(Claim) RPC 스펙 (`public.redeem_member_invite`)
기존 `claim_inquiry_telegram_alert`와 동일한 **단일 SQL `UPDATE ... WHERE ... RETURNING`** 패턴으로 동시성 경쟁(Race Condition)을 차단한다:
- 조건: `token_hash = p_token_hash AND revoked_at IS NULL AND expires_at > now() AND use_count < max_uses`
- 처리:
  1. `member_invites.use_count = use_count + 1` 원자적 증가.
  2. `invite_redemptions` 삽입 (`UNIQUE(invite_id, redeemed_by)` 위반 시 롤백).
  3. `public.members`에 피초대자 upsert (`invited_by = invite.created_by`, `community_channel = p_channel`, 이미 활성 멤버인 경우 409 처리 옵션 제공).
- `REVOKE ALL` 후 `service_role`만 `EXECUTE` 가능하도록 권한 제한.

### 1.3 보안 설계 체크리스트

1. **토큰 엔트로피 & 해시 보관**:
   - `crypto.randomBytes(24).toString('base64url')` (192-bit 엔트로피) 생성.
   - 원문 URL(`/invite/<token>`)은 **발급 직후 응답에서 단 1회만 반환**하고, DB에는 SHA-256(`token_hash`)과 식별용 힌트(`token_hint`)만 저장. DB 유출 시에도 유효 초대 링크 탈취 불가.
2. **남용·스팸 방지**:
   - **주간 발급 쿼터**: 활성 `members`만 초대장 생성 가능, 최근 7일간 미회수/사용된 발급 수 `<= invite_quota_weekly` (기본 3장, 관리자는 상한 예외 가능).
   - **즉시 회수(`revoke`)**: 발급자 본인과 관리자(`/taskboard`)가 미사용 또는 다회용 초대장을 즉시 무효화.
   - **초대 계보(`invited_by`) 감사**: 문제 행동 발생 시 `Ledger` 로그와 `members.invited_by`를 대조해 책임 추적 가능.
3. **커뮤니티 유출 완화**:
   - **Discord 선택 시**: `DISCORD_BOT_TOKEN` + `DISCORD_INVITE_CHANNEL_ID` 설정이 있으면 수락 1건당 Discord REST API(`POST /channels/{id}/invites`)로 **10분 만료 · 1회용(`max_age: 600, max_uses: 1, unique: true`)** 초대장을 즉시 동적 생성해 반환. 미설정 시 `private.community_gate_config`의 관리 링크 폴백.
   - **카카오톡 선택 시**: 카카오톡 API가 1회용 링크 생성을 제공하지 않으므로 `private.community_gate_config`에 저장된 **오픈채팅 URL + 로테이션 참여코드**를 수락 완료자에게만 1회 렌더링하고, 관리자가 `/taskboard`에서 참여코드를 수시 교체할 수 있게 한다.
   - **서버 주소 격리**: 웹사이트 DB·API 어디에도 Playit 게임 주소/포트를 저장하거나 내려주지 않음(커뮤니티 내부 공지 채널 전용).
4. **HTTP & 인증 하드닝**:
   - 모든 쓰기 API에 `isSameOriginRequest`, `readSmallJson`, Supabase Bearer JWT(`client.auth.getUser(token)`) 검증 적용.
   - `/invite/[code]` 및 초대 API 응답에 `Cache-Control: no-store`, `Referrer-Policy: no-referrer`, 메타데이터 `robots: { index: false, follow: false }` 적용(검색엔진 인덱싱 및 외부 Referer 토큰 유출 차단).
   - 선택적으로 기존 [telegramInquiryAlertRoute.mjs](file:///home/phillip/vibecode/app/server/telegramInquiryAlertRoute.mjs) 패턴을 재사용해 신규 멤버 수락 시 운영자 텔레그램 알림 발송.

### 1.4 라우트 · API · UI/접근성 스펙

- **라우트 보호 (`app/shared/inputPolicy.mjs`)**: `reserved` Set에 `'invite'`, `'map'` 추가(CMS `/[...slug]` 슬러그 충돌 방지).
- **인증 콜백 확장 (`app/auth/callback/page.tsx`)**: 현재 `/taskboard?inquiry=...`만 허용하는 `requestedNext` 정규식을 확장해 `/invite/[A-Za-z0-9_-]{16,64}` 경로로의 안전한 내부 리다이렉트를 허용.
- **신규 페이지 & 엔드포인트**:
  - `GET /invite` — 멤버 전용 초대장 발급 대시보드(남은 주간 쿼터, 내 초대장 목록·상태 배지·복사·회수, 내가 초대한 멤버 현황) + 비멤버용 안내 화면.
  - `GET /invite/[code]` — 피초대자 온보딩 페이지.
  - `GET /invite/[code]/opengraph-image.tsx` — `next/og` 기반 동적 공유 프리뷰 카드(예: *"StimeMC 멤버 초대장 · 100% 바닐라 Fabric 서버"* — **토큰 원문·커뮤니티 링크·멤버 개인정보는 이미지에 절대 포함하지 않음**).
  - `GET/POST /api/invites`, `DELETE /api/invites/[id]` — 발급/조회/회수.
  - `GET /api/invites/preview?code=...` — 유효성(유효/만료/소진/회수) 및 발신자 표시명만 안전하게 반환.
  - `POST /api/invites/redeem` — Google 로그인 토큰 + MC 에디션(`Java`\|`Bedrock`) + 닉네임 + 필참 커뮤니티(`discord`\|`kakao`) 검증 후 원자적 수락 및 커뮤니티 입장 정보 반환.
  - `GET/PUT /api/admin/community-gate` — 관리자(`/taskboard` 탭 추가)가 카카오톡 참여코드/URL 및 Discord 폴백 링크를 즉시 로테이션.
- **UI & 접근성 (Mercury 2 디자인 시스템 준수)**:
  - 다크/웜페이퍼 대비를 살린 **디지털 초대장 카드**(모서리 스퀘어, 모노스페이스 상태 태그, 남은 만료 카운트다운).
  - **3단계 스테퍼** (`1. 초대 확인 & Google 로그인` → `2. 에디션·닉네임 & 커뮤니티 필참 선택` → `3. 커뮤니티 입장 & 다음 안내`) with `aria-current="step"`, `aria-live="polite"`, `44px` 이상 터치 타겟, `360px` 모바일 가로 오버플로우 `0`, [guideInteractions.mjs](file:///home/phillip/vibecode/app/shared/guideInteractions.mjs) 방식의 클립보드 수동 복사 폴백.
  - 기존 [join/page.tsx](file:///home/phillip/vibecode/app/join/page.tsx)는 기존 테스트(`tests/ascii-and-revamp.test.mjs`의 `오픈채팅방` 금지)에 맞춰 `/invite` 온보딩 흐름 안내로 자연스럽게 연결한다.

---

## 2. Part 2 — 실시간 월드 맵 (`/map`, Chunkbase + Planet Earth 스타일)

### 2.1 호스트(`i7-1165G7` · `15 GiB RAM`) 보호 중심 맵 엔진 선택

| 항목 | **1차 채택: `Squaremap` (`1.4.2+`)** | **2차 선택 확장(Stage D): `BlueMap` (`5.27+`)** |
| :--- | :--- | :--- |
| **시각 스타일** | **Chunkbase + Planet Earth 2D 탑뷰** (Leaflet 완벽 호환) | 3D WebGL 자유 시점 (건축물 입체 감상) |
| **Fabric 26.3/26.4 호환** | Fabric 26.3 지원 확인 (`26.4` 정식 컷오버 시 호환 검증) | Fabric 26.3 지원 확인 |
| **CPU·RAM 영향** | **매우 낮음** (`20.0 TPS` · `0.06ms MSPT` 보존 최적) | 초기 렌더/타일 용량 부담 큼 (저발열 오프라인 렌더 필수) |
| **구현 전략** | Stage C/프로덕션에 기본 탑재, `127.0.0.1:8080` 로컬 바인딩 | 필요 시 별도 오프라인 렌더 후 3D 탭으로 추가 |

- **게임 서버 설정 가드레일**:
  - `Squaremap` 내장 웹서버를 **`127.0.0.1:8080` 루프백 전용**으로만 바인딩(외부 포트 개방 0).
  - 초기 전체 맵 렌더는 **Stage C `run-pregen-safe.py` 완료 직후 저발열 모드(렌더 스레드 `1~2`)**로 수행하고, 실운영 중에는 플레이어가 변경한 청크만 저우선순위로 증분 업데이트.
  - `jarvis-mc` 헬스체크(`guard --auto-clamp`)와 연동해 MSPT 상승 시 맵 백그라운드 렌더 일시정지(`squaremap pause`) hook 추가 검토.

### 2.2 Vercel ↔ 로컬 Linux 호스트 브리지 아키텍처

```mermaid
flowchart LR
  MC["Fabric 서버 (127.0.0.1)\nSquaremap 127.0.0.1:8080"] -->|"로컬 아웃바운드 터널\n(포트 개방 없음)"| CFD["cloudflared (systemd)"]
  CFD -->|"HTTPS + X-Map-Origin-Token 검증"| CF["Cloudflare Edge\n(map-tiles.stimemc.xyz)\n타일 PNG 장기 캐시"]
  CF -->|"타일 이미지 직접 로드\n(img-src 허용)"| BROWSER["브라우저 /map (Leaflet)"]
  CF -->|"players.json / markers.json\n3초 캐시"| VERCEL["Vercel Next.js API\n/api/map/live (프라이버시 필터)"]
  SUPA[("Supabase\npublic.map_markers")] -->|"커스텀 건축물·거점 마커"| VERCEL
  VERCEL -->|"3~5초 폴링 JSON"| BROWSER
```

- **집 IP 은닉**: `cloudflared`는 호스트에서 Cloudflare로 아웃바운드 연결만 맺으므로 공유기 포트포워딩이나 공인 IP 노출이 전혀 없다.
- **고트래픽 확장 대안(Stage D)**: 방문자가 급증해 집 회선 업로드가 부담되면, 정적 타일만 **Cloudflare R2**로 증분 동기화(`rclone`)하고 `jarvis-mc`가 5초마다 경량 `players.json`(~1 KB)만 푸시하도록 무중단 전환 가능하다.

### 2.3 네이티브 React `/map` 뷰어 상세 설계 (`iframe` 미사용)

타사의 기본 웹맵을 `iframe`으로 그대로 넣지 않고, **`next/dynamic({ ssr: false })`로 지연 로딩되는 Leaflet 기반 커스텀 React UI**를 구축해 Mercury 2 디자인 톤과 모바일 제스처를 완벽히 통합한다. (다른 페이지 초기 JS 번들 크기 증가 `0`)

1. **Chunkbase 스타일 기능**:
   - **커스텀 Canvas `L.GridLayer`**: 줌 레벨에 따라 자동 밀도가 조절되는 **`16×16` 청크 격자선** 및 **`512×512` 리전 경계(`r.x.z.mca`)** 토글.
   - **실시간 좌표 HUD**: 마우스(데스크톱) 또는 화면 중앙 십자선(모바일 터치) 기준으로 `Block (X, Z)`, `Chunk (cx, cz)`, `Region (r.rx.rz)` 실시간 표시.
   - **좌표 이동 & 공유**: `(X, Z)` 입력 시 해당 위치로 부드럽게 패닝·줌, 딥링크 URL(`/map?dim=overworld&x=120&z=-340&zoom=4`) 동기화, 원탭 좌표 복사(`/tp` 또는 메모용).
2. **Planet Earth 스타일 기능**:
   - **실시간 플레이어 레이어**: 3~5초 폴링(`/api/map/live`) + 이전 좌표→신규 좌표 **부드러운 위치 보간(Lerp)**, 마인크래프트 스킨 헤드 아이콘(`mc-heads.net` 또는 아바타 프록시), Bedrock(`Floodgate`) 구분 뱃지.
   - **접속자 사이드패널 / 바텀시트**: 온라인 플레이어 검색·클릭 시 해당 유저 중심으로 이동 및 **Follow(자동 추적) 모드** 토글.
   - **차원 전환 & 서버 상태**: Overworld(`Y:-64~320` Terralith) / Nether / The End 전환, 온라인 인원 수·최근 갱신 시각·(스테이징/운영 상태) 배지 표시.
   - **건축물·거점 마커 시스템 (`public.map_markers`)**:
     - 카테고리(`town`, `build`, `farm`, `nether_hub`, `landmark`)별 핀, 제목·제작자·설명·생성일·스냅샷 썸네일 카드.
     - 초대 완료 멤버는 본인 건축물 마커 등록/수정 제안 가능(또는 관리자 승인/직접 편집) → 인게임 플러그인 설정 파일을 매번 고치지 않아도 웹에서 즉시 반영.
3. **프라이버시 & 그리핑(위치 저격) 방지**:
   - 인게임 숨김 명령(`/squaremap hide`)을 1순위로 존중해 숨긴 유저는 `players.json` 자체에서 제외.
   - **단계별 공개 정책(환경변수/관리자 설정으로 제어)**:
     - 기본 권장: **비로그인 방문자**는 지형 + 공개 건축물 마커 + 총 접속 인원 수만 열람, **초대 완료 로그인 멤버**에게만 실시간 플레이어 위치와 좌표를 노출(서버 설정에 따라 전체 공개 전환도 가능).
4. **CSP & 모바일 UX**:
   - [next.config.ts](file:///home/phillip/vibecode/next.config.ts)에서 `X-Frame-Options: DENY`는 유지하고, `/map`에서 타일/스킨 이미지를 불러올 수 있도록 `Content-Security-Policy`의 `img-src`·`connect-src`만 최소 도메인(`'self'`, `https://map-tiles.stimemc.xyz`, 스킨 아바타 도메인)으로 정확히 선언한다.
   - **모바일 (`360px`~`390px`)**: `height: calc(100dvh - var(--nav-height))`, 상단 컴팩트 좌표 검색 바, 하단 스와이프/토글 가능한 바텀시트(플레이어·건축물·그리드 필터), 핀치 줌·터치 패닝 충돌 방지(`touch-action: none` 맵 캔버스 한정).

---

## 3. Part 3 — Vercel 환경변수 · 보안 · 검증 계획

### 3.1 Vercel 서버 전용 환경변수 추가 목록
*(모든 민감 값은 `NEXT_PUBLIC_` 접두사를 절대 붙이지 않음)*

| 변수명 | 용도 |
| :--- | :--- |
| `INVITE_TOKEN_PEPPER` | 초대 토큰 SHA-256 해시용 서버 전용 페퍼(salt) |
| `DISCORD_BOT_TOKEN`, `DISCORD_INVITE_CHANNEL_ID` | *(선택)* Discord 1회용 자동 초대장 발급용 봇 토큰 및 대상 채널 ID |
| `MAP_ORIGIN_URL` | Cloudflare Tunnel 오리진 URL (`https://map-tiles.stimemc.xyz`) |
| `MAP_ORIGIN_TOKEN` | Vercel `/api/map/live` ↔ Cloudflare Tunnel 간 공유 인증 헤더 |
| `NEXT_PUBLIC_MAP_TILE_ORIGIN` | 브라우저 Leaflet이 타일 PNG를 직접 요청할 공개 캐시 도메인(비밀 아님) |

### 3.2 자동화 테스트 및 QA 기준
1. **DB & 보안 테스트 (`tests/database-security.test.mjs` 확장)**:
   - PGlite 기반 검증: 비멤버 초대 생성 차단, `private.community_gate_config`에 `anon`/`authenticated` 접근 전면 차단, 동일 초대장 동시 수락 시 정확히 1건만 성공(`use_count` 원자성), 만료/회수된 토큰 거부, 타인의 초대장 회수 차단.
2. **API & 맵 프록시 테스트 (`tests/invite-routes.test.mjs`, `tests/map-live.test.mjs`)**:
   - `POST /api/invites/redeem` 시 `communityChannel` 미선택 거부(`400`), 서버 주소 비노출 검증.
   - `/api/map/live` 프록시 시 비로그인/비멤버에 대한 플레이어 좌표 마스킹 검증, 오리진 타임아웃(`AbortSignal`) 처리 및 캐시 헤더 검증.
3. **Playwright 모바일 QA**:
   - `360×800`, `390×844` 뷰포트에서 `/invite`, `/invite/[code]`, `/map`의 가로 오버플로우 `false`, 터치 타겟 `≥44px`, 바텀시트·그리드 토글·좌표 점프 정상 동작 확인.

---

## 4. Part 4 — 단계별 구현 로드맵

| 단계 | 범위 | 주요 산출물 |
| :--- | :--- | :--- |
| **Phase 1: DB & 초대 API 코어** | 마이그레이션 SQL + RPC + 초대 발급/미리보기/수락/회수 API + 테스트 | `20261207_member_invites.sql`, `schema.sql`, `/api/invites/*`, `/api/admin/community-gate`, DB/API 테스트 |
| **Phase 2: 초대 UI & 관리자 콘솔** | `/invite`, `/invite/[code]`, OG 이미지, `/auth/callback` 확장, `/taskboard` 커뮤니티 설정 탭, `/join` 연결 | Mercury 2 스타일 초대 카드·3단계 온보딩·모바일 QA |
| **Phase 3: 호스트 Squaremap & 터널** | `staging-26.3`에 Squaremap + `cloudflared` 구성, `jarvis-mc` 상태/일시정지 연동 | `127.0.0.1:8080` 타일/플레이어 JSON 검증, TPS/MSPT 영향 실측 |
| **Phase 4: `/map` 네이티브 뷰어** | Leaflet 동적 뷰어 + Chunkbase 그리드/좌표 HUD + Planet Earth 플레이어/마커(`map_markers`) + `/api/map/live` | `/map`, `map_markers` 마이그레이션, CSP 조정, 모바일 풀스크린·바텀시트 QA |

---

## 5. 착수 전 최종 확인 사항 (3가지)

1. **커뮤니티 채널 운영 방식**: Discord는 봇으로 **1회용 자동 초대 링크**를 발급할지(권장), 아니면 카톡처럼 **고정 초대 링크 + 관리자 수동 교체**로 시작할까요? (카톡은 오픈채팅 URL + 참여코드 로테이션 방식이 표준입니다.)
2. **실시간 플레이어 위치 공개 범위**: `/map`의 지형·건축물은 누구나 보되 **실시간 접속자 위치(좌표)**는 **초대 멤버 로그인 시에만 공개**할까요, 아니면 **전체 공개**로 둘까요?
3. **착수 순서**: **Phase 1~2(초대장 & 커뮤니티 온보딩)**부터 바로 구현하고, **`/map` 프로토타입**은 `staging-26.3` 월드를 연결해 바로 띄워볼까요?
