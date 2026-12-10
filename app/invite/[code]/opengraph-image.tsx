import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function InviteOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#000000',
          color: '#FAF8F0',
          border: '3px solid #18C4C3',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 20, height: 20, background: '#4ADE80' }} />
            <div style={{ width: 20, height: 20, background: '#18C4C3' }} />
            <div style={{ width: 20, height: 20, background: '#F0783D' }} />
            <span style={{ fontSize: 26, letterSpacing: '0.12em', color: '#18C4C3' }}>
              STIMEMC · INVITATION
            </span>
          </div>
          <span style={{ fontSize: 22, color: '#F3C719' }}>
            24H INVITE
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ fontSize: 70, fontWeight: 600, lineHeight: 1.1, color: '#FFFFFF' }}>
            StimeMC로 초대합니다
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.45, color: '#FAF8F0', opacity: 0.86 }}>
            26.4 Terralith 야생 서버 · Java × Bedrock 크로스플레이
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '2px solid #F0783D',
            paddingTop: 28,
            fontSize: 24,
            color: '#4ADE80',
          }}
        >
          <span>규칙 동의 후 카카오톡 · Discord 커뮤니티 입장</span>
          <span style={{ color: '#F3C719' }}>stimemc.xyz</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
