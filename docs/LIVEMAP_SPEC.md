# StimeMC 실시간 월드 맵 구현서 (`/map` — Chunkbase + Planet Earth 스타일)

> **문서 버전:** v2.1 (Squaremap 1.4.4 · 구조물/스포너/자수정 정동 · 슬라임 청크 비트맵 반영)  
> **기준일:** 2026-12-09  
> **대상 웹:** `/home/phillip/vibecode` (Next.js `16.3.4` · Vercel ↔ GitHub · `https://stimemc.xyz/map`)  
> **대상 서버:** `/home/phillip/fabric-minecraft-server` (`Fabric 0.20.1` · `Java 25 ZGC` · `Moonrise` · `Squaremap 1.4.4` · `20.00 TPS` / `0.23~0.39ms MSPT`)  
> **서버 측 핸드오프 참조:** `/home/phillip/fabric-minecraft-server/docs/LIVEMAP-HANDOFF.md`

---

## 1. 목표 및 디자인 컨셉

1. **Chunkbase 감성 (좌표·청크·리전 정밀 탐색)**
   - 커스텀 Canvas `L.GridLayer`로 `16×16` 청크 그리드(줌 `>= 2`) 및 `512×512` 리전(`r.x.z.mca`) 경계선 + 리전 라벨 오버레이
   - 마우스 호버(데스크톱) / 중앙 고정 십자선(모바일 터치) 기준 실시간 `Block (X, Z)` · `Chunk (cx, cz)` · `Region r.rx.rz` HUD
   - `(X, Z)` 좌표 입력 점프, 지도 클릭 핀, 원탭 좌표 복사, 딥링크 URL(`/map?dim=overworld&x=120&z=-340&zoom=4`)
2. **Planet Earth 감성 (실시간 월드·건축물·플레이어)**
   - 4~5초 주기 실시간 플레이어 조회(탭 활성 시) + `requestAnimationFrame` 부드러운 이동 보간(Lerp) & 시선 방향 표시
   - 온라인 플레이어 목록 + 클릭 이동 & **Follow(자동 추적) 모드**
   - Java(`mc-heads.net/avatar/{uuid}/32`) / Bedrock(`Floodgate` UUID `0000000000000000...` 또는 `.` 접두사 → 전용 `BE` 엠블럼/배지) 구분
   - Overworld(`Terralith`, `Y: -64~320`) / The Nether(`Y < 127` 기본 내부) / The End 차원 전환
   - `public.map_markers` 기반 주요 건축물·마을·공장·네더 허브·랜드마크 핀 & 관리자 인라인 등록/삭제
3. **인프라·보안 원칙**
   - 집 공인 IP 100% 비노출: Squaremap은 `127.0.0.1:8080` 루프백 전용 바인딩 + 로컬 보안 프록시(`127.0.0.1:8081`, `mc-map-proxy.service`) + Tailscale Funnel `:8443`(`https://phillip-hp-probook-440-g8-notebook-pc.taileb70e7.ts.net:8443`, 기존 `:443` tailnet-only와 완전 분리).
   - `/tiles/players.json`은 로컬 보안 프록시(`X-Map-Origin-Token` 상수시간 검증)로 보호해 **Vercel `/api/map/live` 프록시에서만 조회**.
   - 공개 타일 PNG & `settings.json`은 프로덕션에서 브라우저가 `NEXT_PUBLIC_MAP_TILE_ORIGIN`에서 직접 로드하고, 로컬/Tailscale 개발 환경(`VERCEL` 미설정)에서는 허용 경로만 화이트리스트 프록시하는 `/api/map/tiles/[...path]`로 무설정 실타일 미리보기 지원.

---

## 2. Squaremap 1.4.4 확정 계약 (타일 · 좌표 · JSON)

### 2.1 타일 URL 템플릿 & 차원 매핑
```text
${TILE_ORIGIN}/tiles/${worldKey}/{z}/{x}_{y}.png
```
| 웹 `dim` 파라미터 | Squaremap `worldKey` | 설명 |
| :--- | :--- | :--- |
| `overworld` | `minecraft_overworld` | Terralith (`Y: -64 ~ 320`) |
| `nether` | `minecraft_the_nether` | 네더 (`Y < 127` 기본 내부 지형) |
| `the_end` | `minecraft_the_end` | 엔드 |

### 2.2 Leaflet `L.CRS.Simple` 좌표 변환 (`tileSize: 512`)
- `minZoom = 0`, `minNativeZoom = 0`, `maxNativeZoom = zoom.max` (기본 `3`), `maxZoom = zoom.max + zoom.extra` (기본 `5`)
- `scale = 1 / Math.pow(2, maxNativeZoom)` (기본 `0.125`)
- `Minecraft (x, z) -> Leaflet`: `lat = -z * scale`, `lng = x * scale`
- `Leaflet (lat, lng) -> Minecraft`: `x = Math.floor(lng / scale)`, `z = Math.floor(-lat / scale)`
- `zoom === maxNativeZoom (3)`일 때 정확히 `1 block = 1 px`이며, `512×512` 타일 경계 = `r.x.z.mca` 리전 경계와 1:1 일치.

### 2.3 실시간 JSON 엔드포인트
- 전역 설정: `GET /tiles/settings.json` (공개, CORS `*`, Edge TTL 5분)
- 차원 설정: `GET /tiles/{worldKey}/settings.json` (공개, CORS `*`, Edge TTL 5분 — `spawn`, `zoom`)
- 구조물·피처 좌표: `GET /tiles/structures.json` (공개, CORS `*`, Edge TTL 15분 — `.mca` NBT 단일 패스 증분 추출: 바닐라/Terralith 구조물 + `spawner`·`amethyst_geode` `Y` 좌표 포함, 시드 비노출)
- 슬라임 청크 비트맵: `GET /tiles/slime-chunks.json` (공개, CORS `*`, Edge TTL 15분 — 오버월드 생성 범위 row-major LSB-first Base64 비트셋, 시드 비노출)
- 타일 증분: `GET /tiles/{worldKey}/changes.json` (공개, Bypass Cache)
- **통합 플레이어 JSON**: `GET /tiles/players.json` (**WAF `X-Map-Origin-Token` 필수**, Bypass Cache, 서버 프록시 전용)

---

## 3. 웹 API & 프라이버시 계약

- **`GET /api/map/live?dim=overworld`**
  - `MAP_ORIGIN_URL/tiles/players.json` + `MAP_ORIGIN_URL/tiles/{worldKey}/settings.json` (`AbortSignal.timeout(3000)`) + Supabase `public.map_markers` 병렬 조회
  - `MAP_PLAYER_VISIBILITY=hidden` 시 `playerCount`·`totalOnline`만 유지하고 `players: []` 마스킹
  - Squaremap `/squaremap hide` 또는 `x`/`z` 미포함 유저 자동 제외
  - 캐시: `Cache-Control: public, s-maxage=3, stale-while-revalidate=5` (비공개/오프라인 시 `no-store`)
- **`GET /api/map/tiles/[...path]`**
  - 엄격한 경로 화이트리스트(`settings.json`, `structures.json`, `slime-chunks.json`, `{worldKey}/settings.json`, `{worldKey}/changes.json`, `{worldKey}/{0..6}/{x}_{y}.png`)만 허용하며 `players.json`·경로 이탈은 `403` 차단
- **`GET / POST /api/map/markers` · `DELETE /api/map/markers/[id]`**
  - `GET`: 공개 마커 조회(관리자 인증 시 비공개 포함)
  - `POST`/`DELETE`: Same-Origin + `support_admins` Bearer JWT 검증(`authorizeAdminRequest`) + 입력 스키마 검증

---

## 4. `next.config.ts` CSP & Vercel 환경변수

- `X-Frame-Options: DENY` 유지 (`iframe` 미사용)
- `Content-Security-Policy`에 타일·스킨·Supabase·Vercel Analytics 최소 허용 도메인 추가:
  - `img-src 'self' data: blob: https://map-tiles.stimemc.xyz https://mc-heads.net`
  - `connect-src 'self' https://*.supabase.co wss://*.supabase.co https://map-tiles.stimemc.xyz https://vitals.vercel-insights.com https://va.vercel-scripts.com`
- **Vercel 환경변수**:
  - `MAP_ORIGIN_URL` = `https://phillip-hp-probook-440-g8-notebook-pc.taileb70e7.ts.net:8443` (Server-Only)
  - `MAP_ORIGIN_TOKEN` = 호스트 `secrets/map-origin-token` (Server-Only · Sensitive)
  - `MAP_PLAYER_VISIBILITY` = `public` | `hidden` (Server-Only)
  - `NEXT_PUBLIC_MAP_TILE_ORIGIN` = `https://phillip-hp-probook-440-g8-notebook-pc.taileb70e7.ts.net:8443` (Client + Server)
