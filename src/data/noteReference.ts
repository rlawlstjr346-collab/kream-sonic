export const NOTE_REFERENCE_MEDIA = {
  photo: {
    imagePath: '/images/note/binaural-rig.webp',
    alt: '사람의 머리와 귓바퀴 구조를 모사한 Georg Neumann KU 100 바이노럴 더미헤드 마이크 실사',
    caption:
      '실제 사람의 두상과 귓바퀴 음향 구조를 모사한 Georg Neumann KU 100 바이노럴 더미헤드 마이크. 양쪽 귀 내부에 콘덴서 캡슐이 내장되어 착용자가 듣는 소음 차단과 공간감을 그대로 수음합니다.',
    credit: 'Wikimedia Commons · CC BY-SA 2.0 (EJ Posselius)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Georg_Neumann_Ku_100_Dummy_Head.jpg',
  },
  video: {
    videoId: 'zJS3QHz4-YQ',
    channel: 'Sennheiser',
    title: 'Three headphones, one binaural test - let your ears decide the winner',
    watchUrl: 'https://www.youtube.com/watch?v=zJS3QHz4-YQ',
    caption:
      '글로벌 음향 제조사 Sennheiser가 공식 채널에서 직접 공개한 바이노럴 비교 테스트. 별도의 점수나 수식어 없이, 청취자가 자신의 이어폰으로 모델별 음색과 공간감 차이를 직접 판단하도록 구성한 공식 사례입니다.',
  },
} as const;

/** Benchmark references cited in the note (each verified to answer HTTP 200 on 2026-12-13). */
export const NOTE_REFERENCE_LINKS = [
  { kind: '스펙 위계 벤치마크', title: 'Apple — AirPods 모델 비교하기', url: 'https://www.apple.com/kr/airpods/compare/' },
  { kind: '계측 방법론', title: 'RTINGS — Headphones Frequency Response Test', url: 'https://www.rtings.com/headphones/tests/sound-quality/frequency-response' },
  { kind: '비교 도구 벤치마크', title: 'RTINGS — Headphones Compare Tool', url: 'https://www.rtings.com/headphones/tools/compare' },
  { kind: '실측 원시 데이터', title: 'AutoEq — jaakkopasanen/AutoEq (MIT)', url: 'https://github.com/jaakkopasanen/AutoEq' },
] as const;
