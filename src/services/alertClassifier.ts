import type { AlertUrgency, DisasterCategory, EvacuationAction } from '../types/safety';

const MISSING_KEYWORDS = ['실종', '배회', '목격', '인상착의', '182', '찾습니다', '치매'];
const L1_CRITICAL_KEYWORDS = [
  '즉시 대피',
  '긴급 대피',
  '긴급대피',
  '대피 바랍니다',
  '대피하세요',
  '대피 명령',
  '공습',
  '경계경보',
  '해일',
  '붕괴',
  '유해가스',
  '가스 누출',
  '산사태 경보',
  '산불 확산',
  '규모 4.',
  '규모 5.',
  '규모 6.',
];
const L3_ROUTINE_KEYWORDS = [
  '교통사고',
  '도로 통제',
  '우회',
  '정체',
  '민방위 훈련',
  '훈련 안내',
  '훈련 실시',
  '미세먼지',
  '초미세먼지',
  '황사',
  '단수',
  '수도관',
  '정전 복구',
  '축제',
  '행사',
];
const HAZARD_BLOCK_L3 = ['대피', '화재', '산불', '지진', '침수', '붕괴', '폭발', '가스'];

/**
 * 무사히 Fail-Safe 4단계 긴급성 분류기
 * - 확실히 L4(실종) 또는 L3(교통·훈련·생활)인 경우만 하향 분류
 * - 애매한 문자는 안전을 위해 절대 L3로 내리지 않고 L2(위험주의) 이상 유지
 */
export function classifyAlertUrgency(
  rawStepKo: string,
  dstSeKo: string,
  msgKo: string,
): AlertUrgency {
  const text = `${dstSeKo} ${msgKo}`;

  // 1. L4 실종경보 완전 분리
  if (MISSING_KEYWORDS.some((kw) => text.includes(kw))) {
    return 'L4';
  }

  // 2. L1 생명·즉시대피
  if (rawStepKo.includes('위급') || L1_CRITICAL_KEYWORDS.some((kw) => text.includes(kw))) {
    return 'L1';
  }

  // 3. L3 생활·교통·훈련 (위험 키워드가 전혀 없는 경우에만 안전하게 하향)
  if (
    !rawStepKo.includes('긴급') &&
    L3_ROUTINE_KEYWORDS.some((kw) => text.includes(kw)) &&
    !HAZARD_BLOCK_L3.some((kw) => text.includes(kw))
  ) {
    return 'L3';
  }

  // 4. Fail-Safe 기본값: L2 위험 주의·대비
  return 'L2';
}

/**
 * 실내 대기(Shelter-in-Place) vs 즉시 대피소 이동 분기
 * - 침수·태풍·강풍·폭염/한파·유해가스 → 기본 '실내/고층 대기'
 * - 지진·산불·화재·민방위 공습 → 기본 '즉시 대피소 이동'
 */
export function classifyEvacuationAction(
  category: DisasterCategory,
  msgKo: string,
): EvacuationAction {
  if (category === 'flood' || category === 'typhoon' || category === 'heatcold') {
    if (msgKo.includes('반지하') && msgKo.includes('대피')) {
      return 'evacuate';
    }
    return 'shelter_in_place';
  }
  if (msgKo.includes('유해가스') || msgKo.includes('창문을 닫')) {
    return 'shelter_in_place';
  }
  return 'evacuate';
}
