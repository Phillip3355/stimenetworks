// Official StimeMC Survival server rules (Summary + Full Regulations)
// Korean verbatim text preserved exactly as published.

export const coreSummaryMeta = {
  "titleKo": "StimeMC 서버 핵심 규칙",
  "titleEn": "StimeMC Core Rules",
  "noticeKo": "위 내용은 상세 서버 이용 규정의 요약입니다. 모든 이용자에게 상세 규정이 적용되며, 규정의 해석, 위반 여부 및 제재의 종류·수위·기간은 관리자의 재량에 따라 결정됩니다.",
  "noticeEn": "The summary above outlines the main points of the full server regulations. The full regulations apply to all players, and interpretation, violation findings, and sanction types, severity, and duration are determined at the administrators’ discretion."
};

export const coreSummaryRules = [
  {
    "id": "respect-players",
    "number": "01",
    "titleKo": "다른 플레이어를 존중해주세요.",
    "titleEn": "Respect other players.",
    "descriptionKo": "동의 없는 공격, 살인, 트롤링 및 플레이 방해를 금지합니다.",
    "descriptionEn": "Non-consensual attacks, killing, trolling, and interfering with gameplay are prohibited.",
    "chapterId": "chapter-2",
    "chapterRefKo": "제2장 · 제5~7조",
    "chapterRefEn": "Ch. 2 · Art. 5–7"
  },
  {
    "id": "respect-property",
    "number": "02",
    "titleKo": "다른 플레이어의 소유물을 존중해주세요.",
    "titleEn": "Respect others’ property.",
    "descriptionKo": "도둑질, 건축물 파괴 및 표지판으로 표시된 타인의 토지에 대한 무단 이용을 금지합니다.",
    "descriptionEn": "Stealing, destroying builds, and unauthorized use of sign-claimed land are prohibited.",
    "chapterId": "chapter-3",
    "chapterRefKo": "제3장 · 제8~13조",
    "chapterRefEn": "Ch. 3 · Art. 8–13"
  },
  {
    "id": "protect-world",
    "number": "03",
    "titleKo": "서버 환경을 보호해주세요.",
    "titleEn": "Protect the server environment.",
    "descriptionKo": "악의적인 테러, 무차별 살상 및 서버 운영을 방해하는 행위를 금지합니다.",
    "descriptionEn": "Malicious griefing, indiscriminate killing, and disrupting server operations are prohibited.",
    "chapterId": "chapter-4",
    "chapterRefKo": "제4장 · 제14~16조",
    "chapterRefEn": "Ch. 4 · Art. 14–16"
  },
  {
    "id": "play-fairly",
    "number": "04",
    "titleKo": "정당한 방법으로 플레이해주세요.",
    "titleEn": "Play fairly.",
    "descriptionKo": "핵, 엑스레이 및 부정한 방법을 통한 이득 획득을 금지합니다. 바닐라 게임 메커니즘을 활용한 자동화 및 복제는 허용합니다.",
    "descriptionEn": "Hacks, X-ray, and unfair advantages are prohibited. Automation and duping via vanilla game mechanics are allowed.",
    "chapterId": "chapter-5",
    "chapterRefKo": "제5장 · 제17~20조",
    "chapterRefEn": "Ch. 5 · Art. 17–20"
  },
  {
    "id": "healthy-community",
    "number": "05",
    "titleKo": "건전한 커뮤니티를 만들어주세요.",
    "titleEn": "Keep the community healthy.",
    "descriptionKo": "욕설, 비하, 저격, 괴롭힘, 도배, 분쟁 유도 및 무단 홍보·권유를 금지합니다.",
    "descriptionEn": "Profanity, harassment, targeted callouts, spam, instigating conflict, and unauthorized advertising are prohibited.",
    "chapterId": "chapter-6",
    "chapterRefKo": "제6장 · 제21~24조",
    "chapterRefEn": "Ch. 6 · Art. 21–24"
  },
  {
    "id": "report-issues",
    "number": "06",
    "titleKo": "문제가 발생하면 관리자에게 신고해주세요.",
    "titleEn": "Report issues to administrators.",
    "descriptionKo": "사적 보복, 허위 신고 및 제재 회피를 금지합니다.",
    "descriptionEn": "Private retaliation, false reports, and sanction evasion are prohibited.",
    "chapterId": "chapter-7",
    "chapterRefKo": "제7~8장 · 제25~33조",
    "chapterRefEn": "Ch. 7–8 · Art. 25–33"
  }
];

export const fullRegulationMeta = {
  "titleKo": "StimeMC Survival 서버 이용 규정",
  "titleEn": "StimeMC Survival Server Regulations",
  "subtitle": "Minecraft 26.4 · Terralith · Peaceful Survival",
  "bindingNoteEn": "The official binding regulations are published in Korean below. English headings are provided for navigation."
};

export const fullRegulationChapters = [
  {
    "id": "chapter-1",
    "labelKo": "제1장",
    "labelEn": "Chapter 1",
    "titleKo": "총칙",
    "titleEn": "General Provisions",
    "fullTitleKo": "제1장 총칙",
    "shortKo": "총칙",
    "shortEn": "General",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-1",
        "numberKo": "제1조",
        "titleKo": "목적",
        "headingKo": "제1조 (목적)",
        "headingEn": "Article 1 (Purpose)",
        "clauses": [
          {
            "marker": null,
            "textKo": "본 규정은 StimeMC Survival 서버의 자유롭고 평화로운 플레이 환경을 유지하고, 이용자의 권익을 보호하며, 이용자 간 분쟁을 예방하고 서버의 안정적인 운영을 보장하는 것을 목적으로 한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-2",
        "numberKo": "제2조",
        "titleKo": "적용 범위",
        "headingKo": "제2조 (적용 범위)",
        "headingEn": "Article 2 (Scope of Application)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "본 규정은 서버에 접속하거나 서버에서 제공하는 서비스를 이용하는 모든 이용자에게 적용한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "본 규정은 게임 서버, 공식 커뮤니티, 공식 채팅 및 서버와 직접적으로 관련된 외부 활동에 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "Java Edition 및 Bedrock Edition 이용자에게 동일한 규정을 적용한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "이용자는 서버를 이용함에 있어 본 규정을 준수하여야 한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "규정을 확인하지 않았거나 그 내용을 알지 못하였다는 사유는 위반 행위의 면책 사유가 되지 아니한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-3",
        "numberKo": "제3조",
        "titleKo": "기본 원칙",
        "headingKo": "제3조 (기본 원칙)",
        "headingEn": "Article 3 (Basic Principles)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "모든 이용자는 다른 이용자의 권익을 침해하지 않는 범위에서 자유롭게 플레이할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "이용자는 다른 이용자의 정상적인 플레이를 존중하고 서버 운영 및 커뮤니티 질서를 저해하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "규정에 명시적으로 금지되지 않은 행위라도 본 규정의 목적에 반하거나 다른 이용자에게 부당한 피해를 주는 경우 관리자의 판단에 따라 제한하거나 제재할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "규정의 문구, 해석상의 차이 또는 규정에 명시되지 않은 사항을 악용하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "본 규정의 해석 및 적용에 관한 불명확한 사항은 관리자의 재량에 따라 결정한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-4",
        "numberKo": "제4조",
        "titleKo": "용어의 정의",
        "headingKo": "제4조 (용어의 정의)",
        "headingEn": "Article 4 (Definitions)",
        "clauses": [
          {
            "marker": null,
            "textKo": "본 규정에서 사용하는 용어의 뜻은 다음과 같다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "이용자란 서버 또는 관련 커뮤니티를 이용하는 모든 사람을 말한다."
              },
              {
                "marker": "2.",
                "textKo": "관리자란 서버의 운영, 관리 및 제재 권한을 정당하게 부여받은 사람을 말한다."
              },
              {
                "marker": "3.",
                "textKo": "소유물이란 이용자가 정당하게 획득, 제작, 점유 또는 관리하는 아이템, 건축물, 토지, 생명체, 시설 및 기타 게임 내 재산을 말한다."
              },
              {
                "marker": "4.",
                "textKo": "점유 토지란 이용자가 표지판을 통하여 소유자 및 점유 범위를 표시하고 정당하게 점유하는 토지를 말한다."
              },
              {
                "marker": "5.",
                "textKo": "트롤링이란 다른 이용자의 정상적인 플레이를 부당하게 방해하거나 피해, 불편 또는 분쟁을 유발하는 행위를 말한다."
              },
              {
                "marker": "6.",
                "textKo": "테러란 건축물, 시설, 월드 또는 서버 환경에 악의적인 피해를 가하는 행위를 말한다."
              },
              {
                "marker": "7.",
                "textKo": "부정행위란 핵, 외부 프로그램, 비정상적인 시스템 조작 또는 기타 부정한 방법을 이용하여 이득을 얻거나 피해를 유발하는 행위를 말한다."
              },
              {
                "marker": "8.",
                "textKo": "바닐라 게임 메커니즘이란 별도의 부정 프로그램이나 비정상적인 외부 조작 없이 Minecraft 자체의 기능 및 게임 내 상호작용을 이용하는 방식을 말한다."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-2",
    "labelKo": "제2장",
    "labelEn": "Chapter 2",
    "titleKo": "플레이 및 이용자 보호",
    "titleEn": "Gameplay & Player Protection",
    "fullTitleKo": "제2장 플레이 및 이용자 보호",
    "shortKo": "플레이 보호",
    "shortEn": "Gameplay",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-5",
        "numberKo": "제5조",
        "titleKo": "비동의 공격 및 살인 금지",
        "headingKo": "제5조 (비동의 공격 및 살인 금지)",
        "headingEn": "Article 5 (Prohibition of Non-Consensual Attacks & Killing)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자의 명시적인 동의 없이 해당 이용자를 공격하거나 피해를 입히거나 사망하게 하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다. 다만 제7조에 따른 정당한 방어용 함정은 예외로 한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "무기, 도구 또는 기타 아이템을 이용한 직접적인 공격"
              },
              {
                "marker": "2.",
                "textKo": "용암, 불, 폭발물, 포션 등을 이용한 간접적인 공격"
              },
              {
                "marker": "3.",
                "textKo": "낙하, 익사, 질식 또는 기타 환경적 요인을 이용한 공격"
              },
              {
                "marker": "4.",
                "textKo": "몬스터 또는 기타 생명체를 이용하여 피해를 입히는 행위"
              },
              {
                "marker": "5.",
                "textKo": "다른 이용자를 기만하거나 유인하여 사망하게 하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "다른 이용자에 대한 공격을 지시, 지원하거나 이에 공모하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "당사자 모두가 명시적으로 동의한 PvP는 허용한다. 다만 제3자 또는 제3자의 소유물에 피해를 주어서는 아니 된다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "PvP에 대한 동의는 언제든지 철회할 수 있으며, 상대방이 중단 의사를 표시한 경우 즉시 공격을 중단하여야 한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "PvP에 대한 동의는 별도의 합의가 없는 한 아이템 약탈, 건축물 파괴 또는 기타 소유권 침해에 대한 동의를 포함하지 아니한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-6",
        "numberKo": "제6조",
        "titleKo": "플레이 방해 및 트롤링 금지",
        "headingKo": "제6조 (플레이 방해 및 트롤링 금지)",
        "headingEn": "Article 6 (Prohibition of Gameplay Interference & Trolling)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자의 정상적인 플레이를 부당하게 방해하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "다른 이용자의 이동 경로를 고의로 차단하거나 해당 이용자를 가두는 행위"
              },
              {
                "marker": "2.",
                "textKo": "보트, 광산 수레 등 다른 이용자의 이동 수단을 무단으로 파괴하거나 이용을 방해하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "건축, 채굴, 농사, 탐험, 거래 또는 기타 정상적인 플레이를 고의로 방해하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "다른 이용자가 사용하는 시설이나 장치를 무단으로 작동 또는 정지시키는 행위"
              },
              {
                "marker": "5.",
                "textKo": "허위 정보를 제공하거나 이용자를 기만하여 피해를 유발하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "다른 이용자를 지속적으로 따라다니거나 원하지 않는 접근을 반복하여 플레이를 방해하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "잠수 중이거나 접속하지 않은 이용자를 대상으로 피해를 가하는 행위"
              },
              {
                "marker": "8.",
                "textKo": "그 밖에 관리자가 트롤링 또는 부당한 플레이 방해로 판단하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "상대방으로부터 정당한 중단 요청을 받은 경우 해당 방해 행위를 중단하여야 한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "위반 여부는 행위의 목적, 반복성, 피해 정도 및 구체적인 상황을 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-7",
        "numberKo": "제7조",
        "titleKo": "함정의 설치 및 이용",
        "headingKo": "제7조 (함정의 설치 및 이용)",
        "headingEn": "Article 7 (Installation & Use of Traps)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 본인의 거주지, 건축물 또는 정당하게 점유한 토지 내부에 함정을 자유롭게 설치할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "도둑질, 무단 침입 및 소유권 침해를 방지하기 위한 방어용 함정의 설치 및 작동을 허용한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "제1항 및 제2항에 따른 정당한 방어용 함정으로 인하여 이용자가 피해를 입거나 사망한 경우 제5조의 예외로 인정할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "불특정 다수의 이용자를 무차별적으로 공격하거나 살해할 목적으로 함정을 설치하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "다른 이용자를 고의로 함정에 유인하여 피해를 입히는 행위"
              },
              {
                "marker": "3.",
                "textKo": "타인의 토지, 건축물 또는 공용 시설에 무단으로 함정을 설치하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "함정이 자신의 점유 범위를 벗어나 다른 이용자에게 부당한 피해를 주도록 설치하거나 작동시키는 행위"
              },
              {
                "marker": "5.",
                "textKo": "방어용 함정을 명목으로 무차별 살상 또는 트롤링을 하는 행위"
              }
            ]
          },
          {
            "marker": "⑤",
            "textKo": "함정의 정당성 및 본 조의 예외 적용 여부는 설치 위치, 설치 목적, 작동 방식 및 사건의 경위를 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-3",
    "labelKo": "제3장",
    "labelEn": "Chapter 3",
    "titleKo": "소유권 및 토지 보호",
    "titleEn": "Property & Land Protection",
    "fullTitleKo": "제3장 소유권 및 토지 보호",
    "shortKo": "소유권·토지",
    "shortEn": "Property",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-8",
        "numberKo": "제8조",
        "titleKo": "도둑질 금지",
        "headingKo": "제8조 (도둑질 금지)",
        "headingEn": "Article 8 (Prohibition of Theft)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자의 동의 없이 해당 이용자의 소유물을 취득, 이동, 사용, 소비 또는 처분하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "상자, 통, 화로, 셜커 상자 및 기타 보관 시설에서 아이템을 무단으로 가져가는 행위"
              },
              {
                "marker": "2.",
                "textKo": "다른 이용자가 획득하거나 보관 중인 자원을 무단으로 가져가는 행위"
              },
              {
                "marker": "3.",
                "textKo": "다른 이용자의 사망으로 떨어진 아이템을 허락 없이 취득하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "농장, 자동화 시설 및 기타 생산시설의 생산물을 무단으로 가져가는 행위"
              },
              {
                "marker": "5.",
                "textKo": "가축, 반려동물, 주민 및 기타 관리 중인 생명체를 무단으로 취득하거나 이동시키는 행위"
              },
              {
                "marker": "6.",
                "textKo": "다른 이용자의 소유물을 고의로 숨기거나 버리거나 제3자에게 전달하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "다른 이용자의 소유물을 허가된 이용 범위를 초과하여 사용하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "잠금장치, 표지판 또는 시스템상의 보호 기능이 없거나 물리적으로 접근할 수 있다는 사유만으로 해당 소유물에 대한 이용 권한이 부여되는 것은 아니다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "실수로 다른 이용자의 소유물을 취득한 경우 지체 없이 반환하거나 관리자에게 신고하여야 한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "함정 또는 방어 장치로 인하여 다른 이용자가 사망하였다는 사유만으로 해당 이용자의 아이템에 대한 소유권이 이전되는 것은 아니다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "소유자가 불분명한 물품의 소유권 및 반환 여부는 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-9",
        "numberKo": "제9조",
        "titleKo": "건축물 및 시설 보호",
        "headingKo": "제9조 (건축물 및 시설 보호)",
        "headingEn": "Article 9 (Protection of Builds & Facilities)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자가 건축하거나 관리하는 건축물 및 시설을 해당 이용자의 동의 없이 파괴, 변경 또는 훼손하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "건축물의 블록을 제거하거나 임의로 추가하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "건축물의 외관, 구조 또는 기능을 무단으로 변경하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "레드스톤 회로, 농장 및 자동화 시설을 훼손하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "문, 표지판, 조명, 장식물 및 기타 구성 요소를 무단으로 변경하는 행위"
              },
              {
                "marker": "5.",
                "textKo": "물, 용암, 불, 폭발 또는 기타 게임 요소를 이용하여 시설을 훼손하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "건축물의 출입 또는 정상적인 이용을 부당하게 방해하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "다른 이용자가 관리하는 생명체를 무단으로 살해하거나 피해를 입히는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "완성되지 않은 건축물 및 건설 중인 시설에도 본 조를 적용한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "장기간 사용하지 않거나 방치된 건축물이라도 관리자의 별도 판단 없이 임의로 철거하거나 점유하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "별도의 토지 점유 표시가 없더라도 기존 건축물 및 소유물은 본 규정에 따라 보호한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-10",
        "numberKo": "제10조",
        "titleKo": "토지의 점유 및 표시",
        "headingKo": "제10조 (토지의 점유 및 표시)",
        "headingEn": "Article 10 (Land Claiming & Sign Marking)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 다른 이용자가 정당하게 점유하고 있지 않은 토지를 자유롭게 점유할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "토지의 점유는 표지판을 통한 표시를 원칙으로 한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "토지를 점유하려는 이용자는 표지판을 설치하여 소유자와 점유 범위를 다른 이용자가 합리적으로 확인할 수 있도록 표시하여야 한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "점유 범위는 표지판의 내용, 설치 위치, 경계 표시 및 주변 상황 등을 종합적으로 고려하여 판단한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "토지의 점유 면적, 규모 및 개수에는 원칙적으로 제한을 두지 아니한다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "토지를 대규모로 점유하였다는 사실만으로 규정 위반에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "⑦",
            "textKo": "기존에 다른 이용자가 정당하게 점유하거나 이용하고 있는 토지를 무단으로 중복 점유하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "⑧",
            "textKo": "표지판의 표시가 불분명하거나 점유 범위에 관한 분쟁이 발생한 경우 관리자가 최종적으로 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-11",
        "numberKo": "제11조",
        "titleKo": "점유 토지의 보호 및 이용",
        "headingKo": "제11조 (점유 토지의 보호 및 이용)",
        "headingEn": "Article 11 (Protection & Use of Claimed Land)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "표지판으로 정당하게 표시된 다른 이용자의 점유 토지를 해당 이용자의 동의 없이 이용하거나 변경하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "다른 이용자의 점유 토지 내부에서 무단으로 건축하거나 시설을 설치하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "다른 이용자의 점유 토지 내부에서 무단으로 채굴하거나 자원을 채취하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "점유 토지의 지형, 시설 또는 경계를 무단으로 변경하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "다른 이용자의 토지 점유 표지판을 무단으로 제거, 이동 또는 변조하는 행위"
              },
              {
                "marker": "5.",
                "textKo": "허위 표지판을 설치하여 다른 이용자의 토지에 대한 소유권을 주장하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "토지 점유를 이용하여 다른 이용자의 건축, 이동 또는 정상적인 플레이를 부당하게 방해하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "대규모 토지 점유는 허용하되, 그로 인하여 다른 이용자의 정상적인 플레이가 부당하게 방해되는 경우 관리자는 필요한 조치를 시행할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "점유 토지의 소유자는 해당 토지에 대한 출입 및 이용 조건을 정할 수 있다. 다만 그 조건은 본 규정에 위배되어서는 아니 된다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "점유 토지에 대한 권리의 인정, 제한, 이전 및 해제 여부는 분쟁이 발생한 경우 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-12",
        "numberKo": "제12조",
        "titleKo": "공용 시설 및 공동 소유물",
        "headingKo": "제12조 (공용 시설 및 공동 소유물)",
        "headingEn": "Article 12 (Public Facilities & Shared Property)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "공용 시설과 공동 소유물은 해당 시설의 이용 목적 및 구성원 간 합의에 따라 사용하여야 한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "공용 시설이라는 사유만으로 해당 시설의 자원을 부당하게 독점하거나 시설을 임의로 변경하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "공동체에서 탈퇴하거나 구성원 간 분쟁이 발생하였다는 이유로 공동 소유물을 무단으로 취득, 파괴 또는 처분하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "공동 소유물의 귀속, 분배 및 이용 권한에 관한 분쟁은 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-13",
        "numberKo": "제13조",
        "titleKo": "거래 및 사기 금지",
        "headingKo": "제13조 (거래 및 사기 금지)",
        "headingEn": "Article 13 (Trading & Prohibition of Scams)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자와의 거래에서 고의로 허위 정보를 제공하거나 상대방을 기만하여 부당한 이득을 취득하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "합의된 거래 조건을 고의로 이행하지 않거나 거래 물품을 지급받은 후 부당하게 거래의 이행을 거부하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "거래를 명목으로 다른 이용자의 아이템 또는 재화를 편취하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "거래에 관한 분쟁의 책임 소재, 거래 취소 및 물품 반환 여부는 관리자가 판단한다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-4",
    "labelKo": "제4장",
    "labelEn": "Chapter 4",
    "titleKo": "월드 및 서버 환경 보호",
    "titleEn": "World & Server Environment",
    "fullTitleKo": "제4장 월드 및 서버 환경 보호",
    "shortKo": "월드·자동화",
    "shortEn": "World",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-14",
        "numberKo": "제14조",
        "titleKo": "테러 금지",
        "headingKo": "제14조 (테러 금지)",
        "headingEn": "Article 14 (Prohibition of Griefing)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "서버의 월드, 건축물, 시설 또는 기타 게임 환경을 대상으로 하는 악의적인 파괴 행위를 금지한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "다른 이용자 또는 공용 시설에 피해를 주기 위한 방화 및 폭발"
              },
              {
                "marker": "2.",
                "textKo": "물 또는 용암을 이용한 악의적인 훼손"
              },
              {
                "marker": "3.",
                "textKo": "다른 이용자의 플레이를 방해하기 위한 대규모 블록 설치 또는 제거"
              },
              {
                "marker": "4.",
                "textKo": "공용 도로, 스폰 지역 및 주요 시설에 대한 고의적인 파괴"
              },
              {
                "marker": "5.",
                "textKo": "생명체 또는 게임 시스템을 이용한 악의적인 피해 유발"
              },
              {
                "marker": "6.",
                "textKo": "테러 행위를 지시, 지원하거나 이에 공모하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "정상적인 채굴, 건축, 철거 및 지형 조성을 위한 폭발물 사용은 허용한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "테러 여부는 행위의 목적, 피해 대상, 피해 규모 및 구체적인 상황을 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-15",
        "numberKo": "제15조",
        "titleKo": "자연환경 및 지형 이용",
        "headingKo": "제15조 (자연환경 및 지형 이용)",
        "headingEn": "Article 15 (Natural Environment & Terrain Use)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 정당하게 이용할 수 있는 지역에서 자유롭게 채굴, 자원 수집, 건축 및 지형 변경을 할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "대규모 채굴, 산의 철거, 지형 평탄화 및 인공 지형 조성은 원칙적으로 허용한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "지형 변경 또는 훼손의 규모만으로 규정 위반에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "다른 이용자의 소유물, 점유 토지 또는 정상적인 플레이에 피해를 주기 위한 지형 변경을 금지한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "정당한 플레이 목적 없이 서버 환경을 악의적으로 훼손하거나 다른 이용자에게 피해를 유발하는 행위를 금지한다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "관리자는 별도로 공지된 공용 지역, 보호 구역 및 특별 관리 지역에 대하여 필요한 이용 제한을 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "⑦",
            "textKo": "지형 이용에 관한 분쟁 및 위반 여부는 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-16",
        "numberKo": "제16조",
        "titleKo": "자동화 시설 및 서버 성능",
        "headingKo": "제16조 (자동화 시설 및 서버 성능)",
        "headingEn": "Article 16 (Automation Facilities & Server Performance)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 농장, 레드스톤 장치, 자동화 시설 및 기타 기술적 시설을 자유롭게 제작하고 이용할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "자동화 시설의 규모, 생산량 및 개수에는 원칙적으로 제한을 두지 아니한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "대규모 자동화 시설을 제작하거나 운영한다는 사실만으로 규정 위반에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "서버에 악의적인 부하를 가하기 위한 장치 또는 구조물을 제작하거나 작동시키는 행위"
              },
              {
                "marker": "2.",
                "textKo": "서버의 지연, 접속 장애 또는 비정상 종료를 고의로 유발하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "엔티티, 아이템, 청크 또는 레드스톤 장치를 이용하여 서버 운영을 고의로 방해하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "서버 안정성을 확보하기 위한 관리자의 정당한 제한 조치를 무시하거나 우회하는 행위"
              }
            ]
          },
          {
            "marker": "⑤",
            "textKo": "정상적인 자동화 시설이라도 서버의 안정적인 운영에 중대한 영향을 주는 경우 관리자는 해당 시설의 작동 방식, 작동 시간 또는 이용 범위를 제한할 수 있다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "제5항에 따른 제한 조치는 그 자체로 해당 시설의 제작 또는 기존 이용이 규정 위반이었음을 의미하지 아니한다.",
            "items": []
          },
          {
            "marker": "⑦",
            "textKo": "관리자는 서버의 안정성을 확보하기 위하여 필요한 경우 해당 시설을 정지, 수정 또는 철거할 수 있다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-5",
    "labelKo": "제5장",
    "labelEn": "Chapter 5",
    "titleKo": "부정행위 금지",
    "titleEn": "Prohibition of Cheating",
    "fullTitleKo": "제5장 부정행위 금지",
    "shortKo": "부정행위",
    "shortEn": "Fair Play",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-17",
        "numberKo": "제17조",
        "titleKo": "핵 및 부정한 외부 기능 사용 금지",
        "headingKo": "제17조 (핵 및 부정한 외부 기능 사용 금지)",
        "headingEn": "Article 17 (Prohibition of Hacks & Unfair External Features)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 정상적인 게임 메커니즘을 벗어난 부정한 방법을 통하여 불공정한 이점을 획득하거나 다른 이용자에게 피해를 주어서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "핵 클라이언트 및 이에 준하는 부정 프로그램 사용"
              },
              {
                "marker": "2.",
                "textKo": "엑스레이 및 부정한 지하 자원 탐지 기능 사용"
              },
              {
                "marker": "3.",
                "textKo": "정상적인 게임 메커니즘을 벗어난 이동 속도, 비행 및 순간이동 기능 사용"
              },
              {
                "marker": "4.",
                "textKo": "부정한 자동 공격, 자동 조준 및 비정상적인 전투 기능 사용"
              },
              {
                "marker": "5.",
                "textKo": "다른 이용자의 위치 또는 숨겨진 정보를 부정한 방법으로 확인하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "패킷 조작 등을 이용하여 서버의 정상적인 작동 또는 제한을 우회하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "서버의 보안 기능 및 권한 관리 체계를 부정한 방법으로 우회하는 행위"
              },
              {
                "marker": "8.",
                "textKo": "그 밖에 관리자가 부정행위로 판단하는 외부 기능의 사용"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "셰이더, 성능 최적화 모드, 일반적인 리소스팩 및 정당한 편의 기능은 원칙적으로 허용한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "특정 프로그램, 모드, 리소스팩 또는 기타 기능의 허용 여부가 불분명한 경우 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-18",
        "numberKo": "제18조",
        "titleKo": "바닐라 메커니즘 및 복제",
        "headingKo": "제18조 (바닐라 메커니즘 및 복제)",
        "headingEn": "Article 18 (Vanilla Mechanics & Duplication)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "Minecraft의 바닐라 게임 메커니즘을 활용한 기술적 플레이를 허용한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "바닐라 게임 메커니즘을 이용한 다음 각 호의 행위를 허용한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "아이템 및 블록의 복제"
              },
              {
                "marker": "2.",
                "textKo": "자원 생산 및 자동화"
              },
              {
                "marker": "3.",
                "textKo": "레드스톤 및 게임 내 상호작용을 활용한 기술적 장치의 제작"
              },
              {
                "marker": "4.",
                "textKo": "게임 자체의 특성 또는 의도되지 않은 바닐라 메커니즘을 활용한 플레이"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "해당 메커니즘이 게임 개발자의 의도와 다르거나 일반적인 플레이 방식과 다르다는 사유만으로 부정행위에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "핵, 부정 프로그램, 비정상적인 패킷 조작, 서버 또는 모드의 취약점 악용 등 부정한 방법을 이용한 복제 및 자원 획득은 금지한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "바닐라 메커니즘을 활용한 행위라도 다른 이용자에 대한 피해, 테러, 트롤링 또는 서버 운영 방해 등 본 규정의 다른 조항을 위반하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "특정 메커니즘이 허용되는 바닐라 메커니즘에 해당하는지 여부는 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-19",
        "numberKo": "제19조",
        "titleKo": "서버 및 시스템 취약점 악용 금지",
        "headingKo": "제19조 (서버 및 시스템 취약점 악용 금지)",
        "headingEn": "Article 19 (Prohibition of Server & System Exploit Abuse)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "서버, 모드, 권한 관리 시스템 및 기타 서버 관련 시스템의 오류 또는 취약점을 부정한 목적으로 악용하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "서버 또는 모드의 취약점을 이용한 아이템, 재화 및 자원의 부정 취득"
              },
              {
                "marker": "2.",
                "textKo": "시스템 오류를 이용한 권한의 부정 취득"
              },
              {
                "marker": "3.",
                "textKo": "보호 기능, 접근 제한 또는 서버의 보안 기능을 부정한 방법으로 우회하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "서버 시스템의 오류를 이용하여 다른 이용자에게 피해를 입히는 행위"
              },
              {
                "marker": "5.",
                "textKo": "부정하게 취득한 아이템, 재화 또는 권한을 사용, 은닉하거나 유통하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "서버의 운영 또는 보안에 영향을 줄 수 있는 취약점을 발견한 이용자는 이를 악용하거나 확산하지 아니하고 관리자에게 신고하여야 한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "제18조에 따라 허용되는 바닐라 메커니즘은 본 조의 취약점 악용에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "부정한 방법으로 획득한 아이템, 재화, 권한 및 기타 이익은 관리자가 회수하거나 제거할 수 있다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-20",
        "numberKo": "제20조",
        "titleKo": "부정행위 지원 및 공모 금지",
        "headingKo": "제20조 (부정행위 지원 및 공모 금지)",
        "headingEn": "Article 20 (Prohibition of Assisting or Conspiring in Cheating)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자의 부정행위를 지시, 지원, 은폐하거나 이에 공모하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "부정행위로 획득한 물품임을 알면서 이를 제공받거나 거래하거나 유통하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "직접적인 실행자가 아니더라도 부정행위에 관여하거나 이를 지원한 사실이 인정되는 경우 관리자는 해당 이용자를 제재할 수 있다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-6",
    "labelKo": "제6장",
    "labelEn": "Chapter 6",
    "titleKo": "커뮤니티 질서",
    "titleEn": "Community Order",
    "fullTitleKo": "제6장 커뮤니티 질서",
    "shortKo": "커뮤니티",
    "shortEn": "Community",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-21",
        "numberKo": "제21조",
        "titleKo": "불쾌한 언행 및 괴롭힘 금지",
        "headingKo": "제21조 (불쾌한 언행 및 괴롭힘 금지)",
        "headingEn": "Article 21 (Prohibition of Offensive Conduct & Harassment)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 다른 이용자의 인격을 존중하여야 하며 건전한 커뮤니티 질서를 저해하는 언행을 하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "다른 이용자에 대한 욕설, 모욕 및 인신공격"
              },
              {
                "marker": "2.",
                "textKo": "특정 개인 또는 집단에 대한 비하 및 차별적 발언"
              },
              {
                "marker": "3.",
                "textKo": "혐오적이거나 성적으로 부적절한 언행"
              },
              {
                "marker": "4.",
                "textKo": "협박, 강요 및 위협"
              },
              {
                "marker": "5.",
                "textKo": "특정 이용자에 대한 지속적인 조롱 또는 괴롭힘"
              },
              {
                "marker": "6.",
                "textKo": "다른 이용자의 개인정보를 무단으로 공개하거나 공개하겠다고 위협하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "악의적인 허위 사실 또는 소문을 유포하는 행위"
              },
              {
                "marker": "8.",
                "textKo": "그 밖에 관리자가 부적절하거나 불쾌하다고 판단하는 언행"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "장난, 친분 또는 농담을 이유로 상대방이 원하지 않는 언행을 지속하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "위반 여부는 발언의 내용, 맥락, 목적, 반복성 및 상대방에게 미친 영향을 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-22",
        "numberKo": "제22조",
        "titleKo": "저격 및 분쟁 유도 금지",
        "headingKo": "제22조 (저격 및 분쟁 유도 금지)",
        "headingEn": "Article 22 (Prohibition of Targeted Callouts & Instigating Conflict)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "특정 이용자를 직접적 또는 간접적으로 지목하여 공개적으로 비난하거나 공격하는 행위를 금지한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "특정 이용자의 닉네임을 언급하며 비난하거나 조롱하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "닉네임을 직접 언급하지 않더라도 특정 이용자를 식별할 수 있는 방식으로 저격하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "개인 간 분쟁을 공개적으로 폭로하여 비난 또는 갈등을 유도하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "특정 이용자에 대한 부정적인 여론을 형성하거나 집단적인 공격을 유도하는 행위"
              },
              {
                "marker": "5.",
                "textKo": "다른 이용자 간의 분쟁을 고의로 부추기거나 확대하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "종료된 분쟁을 악의적으로 다시 언급하여 갈등을 유발하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "제3자를 이용하거나 간접적인 방식으로 저격하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "규정 위반 또는 개인 간 분쟁에 관한 신고는 관리자가 지정한 공식 문의 수단을 통하여 비공개로 진행하는 것을 원칙으로 한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "사실에 근거한 발언이라는 사유만으로 본 조의 적용이 배제되는 것은 아니다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "서버 운영에 대한 건전한 비판, 정당한 의견 제시 및 공식적인 이의신청은 그 자체만으로 저격에 해당하지 아니한다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "저격 및 분쟁 유도에 해당하는지 여부는 발언의 내용, 의도, 맥락 및 커뮤니티에 미치는 영향을 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-23",
        "numberKo": "제23조",
        "titleKo": "채팅 및 커뮤니티 이용 질서",
        "headingKo": "제23조 (채팅 및 커뮤니티 이용 질서)",
        "headingEn": "Article 23 (Chat & Community Conduct)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 게임 내 채팅, 음성 채팅 및 공식 커뮤니티의 정상적인 이용을 방해하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "동일하거나 유사한 메시지를 반복적으로 전송하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "과도한 멘션, 도배 및 불필요한 반복 호출"
              },
              {
                "marker": "3.",
                "textKo": "관리자 또는 다른 이용자를 사칭하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "허위 공지 및 운영 관련 허위 정보를 유포하는 행위"
              },
              {
                "marker": "5.",
                "textKo": "부적절한 콘텐츠, 이미지 또는 링크를 게시하는 행위"
              },
              {
                "marker": "6.",
                "textKo": "닉네임, 표지판, 책, 아이템 이름 또는 기타 게임 내 표현 수단을 이용하여 커뮤니티 규정을 위반하는 행위"
              },
              {
                "marker": "7.",
                "textKo": "그 밖에 정상적인 커뮤니티 이용을 방해하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "본 장의 규정은 문자 채팅뿐만 아니라 음성 채팅, 이미지, 게시물 및 기타 의사소통 수단에도 동일하게 적용한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-24",
        "numberKo": "제24조",
        "titleKo": "타 게임 및 타 서버 홍보·권유 금지",
        "headingKo": "제24조 (타 게임 및 타 서버 홍보·권유 금지)",
        "headingEn": "Article 24 (Prohibition of Unauthorized Advertising & Solicitation)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자의 사전 허가 없이 다른 게임, Minecraft 서버 또는 외부 커뮤니티를 홍보하거나 이용자를 모집하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "외부 서버의 접속 주소 또는 초대 링크를 홍보 목적으로 게시하는 행위"
              },
              {
                "marker": "2.",
                "textKo": "다른 이용자에게 외부 서버로의 이동 또는 참여를 권유하는 행위"
              },
              {
                "marker": "3.",
                "textKo": "외부 게임 또는 커뮤니티에 참여할 이용자를 모집하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "공식 커뮤니티 또는 서버 내 활동을 이용한 무단 광고"
              },
              {
                "marker": "5.",
                "textKo": "개인 메시지 또는 제3자를 이용하여 홍보 제한을 우회하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "다른 게임, 서버 또는 커뮤니티에 대한 단순한 언급 및 일반적인 대화는 원칙적으로 허용한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "단순 언급과 홍보·권유의 구분은 발언의 목적, 내용, 반복성 및 구체적인 상황을 고려하여 관리자가 판단한다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-7",
    "labelKo": "제7장",
    "labelEn": "Chapter 7",
    "titleKo": "신고 및 분쟁 처리",
    "titleEn": "Reporting & Dispute Resolution",
    "fullTitleKo": "제7장 신고 및 분쟁 처리",
    "shortKo": "신고·복구",
    "shortEn": "Reports",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-25",
        "numberKo": "제25조",
        "titleKo": "신고 절차",
        "headingKo": "제25조 (신고 절차)",
        "headingEn": "Article 25 (Reporting Procedure)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "규정 위반 또는 피해가 발생한 경우 관리자가 지정한 공식 문의 수단을 통하여 신고할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "신고 시 가능한 범위에서 다음 각 호의 정보를 제공하여야 한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "관련 이용자의 닉네임"
              },
              {
                "marker": "2.",
                "textKo": "사건 발생 일시 및 장소"
              },
              {
                "marker": "3.",
                "textKo": "사건의 구체적인 경위"
              },
              {
                "marker": "4.",
                "textKo": "스크린샷, 영상 및 기타 증빙 자료"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "증거가 충분하지 않은 경우에도 신고할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "신고 내용에 대한 조사 및 위반 여부의 판단은 관리자가 확보한 자료와 제출된 증거 등을 종합적으로 고려하여 이루어진다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "악의적인 허위 신고, 증거 조작, 고의적인 사실 왜곡 및 신고 제도의 악용을 금지한다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "신고가 인정되지 않았다는 사유만으로 해당 신고를 허위 신고로 간주하지 아니한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-26",
        "numberKo": "제26조",
        "titleKo": "사적 보복 금지",
        "headingKo": "제26조 (사적 보복 금지)",
        "headingEn": "Article 26 (Prohibition of Private Retaliation)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "다른 이용자로부터 피해를 입었다는 이유로 직접 보복하거나 상대방에게 피해를 가하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "상대방이 먼저 규정을 위반하였다는 사유만으로 자신의 규정 위반 행위가 정당화되지 아니한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "규정 위반에 대한 조사, 책임 판단, 피해 처리 및 제재는 관리자가 수행한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "피해자 또는 신고자라는 사유로 본 규정의 적용이 면제되지 아니한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "제7조에 따른 정당한 방어용 함정은 사적 보복과 구분하여 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-27",
        "numberKo": "제27조",
        "titleKo": "피해 복구",
        "headingKo": "제27조 (피해 복구)",
        "headingEn": "Article 27 (Damage Recovery)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자는 규정 위반으로 발생한 피해를 조사하고 필요한 경우 복구 조치를 시행할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "관리자는 다음 각 호의 조치를 시행할 수 있다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "아이템 및 재화의 반환"
              },
              {
                "marker": "2.",
                "textKo": "건축물 및 시설의 복원"
              },
              {
                "marker": "3.",
                "textKo": "훼손된 지형의 복원"
              },
              {
                "marker": "4.",
                "textKo": "부당하게 취득한 이익의 회수"
              },
              {
                "marker": "5.",
                "textKo": "그 밖에 피해 회복에 필요한 조치"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "복구 여부 및 범위는 피해 정도, 책임 소재, 관련 기록 및 기술적인 가능성을 고려하여 관리자가 결정한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "구체적인 복구 절차 및 기준은 별도의 피해 복구 가이드라인에 따른다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "모든 피해에 대한 완전한 복구를 보장하지 아니한다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "chapter-8",
    "labelKo": "제8장",
    "labelEn": "Chapter 8",
    "titleKo": "제재 및 관리자 권한",
    "titleEn": "Sanctions & Admin Authority",
    "fullTitleKo": "제8장 제재 및 관리자 권한",
    "shortKo": "제재·권한",
    "shortEn": "Sanctions",
    "isAddendum": false,
    "articles": [
      {
        "id": "article-28",
        "numberKo": "제28조",
        "titleKo": "제재의 종류",
        "headingKo": "제28조 (제재의 종류)",
        "headingEn": "Article 28 (Types of Sanctions)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자는 규정을 위반한 이용자에 대하여 다음 각 호의 조치를 단독 또는 병행하여 적용할 수 있다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "구두 또는 서면 경고"
              },
              {
                "marker": "2.",
                "textKo": "게임 서버 또는 커뮤니티에서의 강제 퇴장"
              },
              {
                "marker": "3.",
                "textKo": "채팅 및 커뮤니티 이용 제한"
              },
              {
                "marker": "4.",
                "textKo": "아이템, 재화 및 부당 이익의 회수"
              },
              {
                "marker": "5.",
                "textKo": "건축물, 시설 또는 장치의 수정 및 철거"
              },
              {
                "marker": "6.",
                "textKo": "토지 점유 권한의 제한 또는 해제"
              },
              {
                "marker": "7.",
                "textKo": "특정 기능 및 권한의 이용 제한"
              },
              {
                "marker": "8.",
                "textKo": "일정 기간의 접속 정지"
              },
              {
                "marker": "9.",
                "textKo": "영구적인 접속 차단"
              },
              {
                "marker": "10.",
                "textKo": "관련 커뮤니티에서의 이용 제한 또는 차단"
              },
              {
                "marker": "11.",
                "textKo": "그 밖에 서버 운영, 피해 방지 및 질서 유지를 위하여 필요한 조치"
              }
            ]
          },
          {
            "marker": "②",
            "textKo": "제재는 반드시 경고부터 순차적으로 적용할 필요가 없다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "최초 위반이라도 행위의 성격 및 피해 정도에 따라 즉시 접속 정지 또는 영구 차단을 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "관리자는 동일한 위반 행위에 대하여 복수의 제재 및 피해 복구 조치를 병행할 수 있다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-29",
        "numberKo": "제29조",
        "titleKo": "제재의 결정 및 관리자 재량",
        "headingKo": "제29조 (제재의 결정 및 관리자 재량)",
        "headingEn": "Article 29 (Sanction Decisions & Admin Discretion)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "규정 위반 여부, 책임 소재, 제재의 종류, 수위, 기간 및 적용 방식은 관리자의 재량에 따라 결정한다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "관리자는 제재를 결정함에 있어 다음 각 호의 사항을 종합적으로 고려할 수 있다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "위반 행위의 고의성 및 계획성"
              },
              {
                "marker": "2.",
                "textKo": "피해의 규모 및 심각성"
              },
              {
                "marker": "3.",
                "textKo": "피해의 복구 가능성"
              },
              {
                "marker": "4.",
                "textKo": "위반 행위의 반복 여부"
              },
              {
                "marker": "5.",
                "textKo": "기존 규정 위반 및 제재 이력"
              },
              {
                "marker": "6.",
                "textKo": "피해 회복 및 조사에 대한 협조 여부"
              },
              {
                "marker": "7.",
                "textKo": "부당하게 획득한 이익의 규모"
              },
              {
                "marker": "8.",
                "textKo": "서버 운영 및 커뮤니티에 미친 영향"
              },
              {
                "marker": "9.",
                "textKo": "그 밖에 관리자가 필요하다고 판단하는 사항"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "동일한 유형의 위반 행위라도 구체적인 상황에 따라 서로 다른 제재를 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "이전 사건에서 적용된 제재 또는 다른 이용자에 대한 제재 사례가 이후 사건에 동일하게 적용됨을 보장하지 아니한다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "관리자는 필요한 경우 제재를 가중, 감경, 변경 또는 해제할 수 있다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "본 규정은 위반 행위별 고정된 제재 수위 또는 의무적인 누적 경고 횟수를 정하지 아니한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-30",
        "numberKo": "제30조",
        "titleKo": "제재 회피 금지",
        "headingKo": "제30조 (제재 회피 금지)",
        "headingEn": "Article 30 (Prohibition of Sanction Evasion)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "이용자는 관리자에 의하여 적용된 제재를 어떠한 방법으로도 회피하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "다음 각 호의 행위를 금지한다.",
            "items": [
              {
                "marker": "1.",
                "textKo": "부계정 또는 다른 사람의 계정을 이용한 제재 회피"
              },
              {
                "marker": "2.",
                "textKo": "접속 정보의 변경 등을 통한 접속 제한 우회"
              },
              {
                "marker": "3.",
                "textKo": "제3자를 이용하여 제한된 활동을 대신 수행하는 행위"
              },
              {
                "marker": "4.",
                "textKo": "제한된 채팅 또는 커뮤니티 활동을 다른 이용자를 통하여 우회하는 행위"
              },
              {
                "marker": "5.",
                "textKo": "제재 대상자의 회피 행위를 고의로 지원하는 행위"
              }
            ]
          },
          {
            "marker": "③",
            "textKo": "제재 회피가 확인된 경우 관리자는 관련 이용자 및 계정에 대하여 추가적인 제재를 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "관련 계정 및 제재 회피 여부는 관리자가 확보한 자료를 종합하여 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-31",
        "numberKo": "제31조",
        "titleKo": "조사 및 긴급조치",
        "headingKo": "제31조 (조사 및 긴급조치)",
        "headingEn": "Article 31 (Investigation & Emergency Measures)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자는 규정 위반 여부를 확인하기 위하여 서버 로그, 접속 기록, 게임 내 활동 기록 및 제출된 증거 등을 검토할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "이용자는 증거를 고의로 훼손하거나 은닉하는 등 관리자의 정당한 조사를 방해하여서는 아니 된다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "관리자는 추가 피해를 예방하거나 서버의 안정성을 확보하기 위하여 위반 여부의 최종 결정 이전에도 임시 이용 제한 및 기타 긴급조치를 시행할 수 있다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "긴급조치에는 임시 접속 제한, 시설 작동 중단, 아이템 보존 및 기타 필요한 조치가 포함될 수 있다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "긴급조치의 필요성, 범위, 유지 기간 및 해제 여부는 관리자가 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-32",
        "numberKo": "제32조",
        "titleKo": "이의신청",
        "headingKo": "제32조 (이의신청)",
        "headingEn": "Article 32 (Appeals)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "제재를 받은 이용자는 관리자가 지정한 공식 문의 수단을 통하여 이의신청을 할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "관리자는 이의신청의 내용 및 관련 자료를 검토하여 기존 제재를 유지, 변경 또는 해제할 수 있다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "정당한 이의신청 자체는 가중 처벌의 사유가 되지 아니한다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "이의신청 과정에서의 허위 자료 제출, 협박, 욕설, 악의적인 반복 문의 및 조사 방해 행위는 별도의 규정 위반으로 제재할 수 있다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "이의신청에 대한 최종 결정은 관리자의 재량에 따른다.",
            "items": []
          }
        ]
      },
      {
        "id": "article-33",
        "numberKo": "제33조",
        "titleKo": "규정의 해석 및 최종 판단",
        "headingKo": "제33조 (규정의 해석 및 최종 판단)",
        "headingEn": "Article 33 (Interpretation & Final Authority)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "본 규정의 해석 및 적용에 관한 최종 판단 권한은 관리자에게 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "규정에 명시되지 않은 행위, 적용 여부가 불분명한 행위, 조항 간 해석이 충돌하는 행위 및 새로운 방식의 악용 행위는 본 규정의 목적과 서버의 운영 방침을 고려하여 관리자의 재량으로 판단한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "특정 행위가 규정에 구체적으로 명시되어 있지 않다는 사유만으로 해당 행위가 허용되는 것은 아니다.",
            "items": []
          },
          {
            "marker": "④",
            "textKo": "본 규정에 열거된 금지 행위는 대표적인 사례이며, 해당 조항의 적용 범위가 열거된 사례에 한정되는 것은 아니다.",
            "items": []
          },
          {
            "marker": "⑤",
            "textKo": "관리자는 서버의 안정성, 이용자 보호, 피해 방지 및 커뮤니티 질서 유지를 위하여 필요한 조치를 시행할 수 있다.",
            "items": []
          },
          {
            "marker": "⑥",
            "textKo": "본 규정의 위반 여부, 예외 적용 여부, 피해 복구 여부 및 모든 제재에 관한 최종 결정은 관리자의 재량에 따른다.",
            "items": []
          },
          {
            "marker": "⑦",
            "textKo": "관리자는 본 규정에 따른 권한을 서버 운영 목적에 맞게 행사한다.",
            "items": []
          }
        ]
      }
    ]
  },
  {
    "id": "addendum",
    "labelKo": "부칙",
    "labelEn": "Addendum",
    "titleKo": "부칙",
    "titleEn": "Supplementary Provisions",
    "fullTitleKo": "부칙",
    "shortKo": "부칙",
    "shortEn": "Addendum",
    "isAddendum": true,
    "articles": [
      {
        "id": "addendum-1",
        "numberKo": "제1조",
        "titleKo": "시행일",
        "headingKo": "제1조 (시행일)",
        "headingEn": "Addendum Article 1 (Effective Date)",
        "clauses": [
          {
            "marker": null,
            "textKo": "본 규정은 별도로 공지하는 시행일부터 효력을 가진다.",
            "items": []
          }
        ]
      },
      {
        "id": "addendum-2",
        "numberKo": "제2조",
        "titleKo": "규정의 변경",
        "headingKo": "제2조 (규정의 변경)",
        "headingEn": "Addendum Article 2 (Amendments)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자는 서버 환경, 게임 업데이트 및 운영상의 필요에 따라 본 규정을 개정할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "개정된 규정은 공식 홈페이지 또는 공식 커뮤니티를 통하여 공지한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "이용자는 서버를 이용함에 있어 현재 시행 중인 규정을 준수하여야 한다.",
            "items": []
          }
        ]
      },
      {
        "id": "addendum-3",
        "numberKo": "제3조",
        "titleKo": "별도 운영 정책",
        "headingKo": "제3조 (별도 운영 정책)",
        "headingEn": "Addendum Article 3 (Separate Operational Policies)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "관리자는 특정 이벤트, 지역, 시설 및 콘텐츠에 대하여 별도의 운영 정책을 적용할 수 있다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "별도의 운영 정책이 적용되는 경우 해당 내용을 공지하는 것을 원칙으로 한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "별도 운영 정책과 본 규정의 적용 관계가 불명확한 경우 관리자가 최종적으로 판단한다.",
            "items": []
          }
        ]
      },
      {
        "id": "addendum-4",
        "numberKo": "제4조",
        "titleKo": "요약 규칙과 상세 규정의 관계",
        "headingKo": "제4조 (요약 규칙과 상세 규정의 관계)",
        "headingEn": "Addendum Article 4 (Relationship Between Summary & Full Regulations)",
        "clauses": [
          {
            "marker": "①",
            "textKo": "공식 홈페이지 등에 게시된 핵심 규칙은 본 규정의 주요 내용을 간략하게 정리한 것이다.",
            "items": []
          },
          {
            "marker": "②",
            "textKo": "핵심 규칙에 명시되지 않은 사항에도 본 상세 규정을 적용한다.",
            "items": []
          },
          {
            "marker": "③",
            "textKo": "핵심 규칙과 상세 규정의 내용에 차이가 있는 경우 본 상세 규정을 우선하여 적용한다.",
            "items": []
          }
        ]
      }
    ]
  }
];

export function filterRegulationChapters(query = '', chapterId = 'all') {
  const normalizedQuery = String(query ?? '').trim().toLowerCase();
  const scope =
    chapterId && chapterId !== 'all'
      ? fullRegulationChapters.filter((chapter) => chapter.id === chapterId)
      : fullRegulationChapters;

  if (!normalizedQuery) {
    return scope;
  }

  return scope
    .map((chapter) => {
      const chapterMatches =
        chapter.fullTitleKo.toLowerCase().includes(normalizedQuery) ||
        chapter.titleEn.toLowerCase().includes(normalizedQuery);

      if (chapterMatches) {
        return chapter;
      }

      const matchedArticles = chapter.articles.filter((article) => {
        if (
          article.headingKo.toLowerCase().includes(normalizedQuery) ||
          article.headingEn.toLowerCase().includes(normalizedQuery)
        ) {
          return true;
        }
        return article.clauses.some(
          (clause) =>
            clause.textKo.toLowerCase().includes(normalizedQuery) ||
            clause.items.some((item) => item.textKo.toLowerCase().includes(normalizedQuery)),
        );
      });

      return matchedArticles.length > 0 ? { ...chapter, articles: matchedArticles } : null;
    })
    .filter(Boolean);
}
