import type { DisasterGuide } from '../types/safety';

export const DISASTER_GUIDES: DisasterGuide[] = [
  {
    id: 'earthquake',
    title: { ko: '지진', en: 'Earthquake', zh: '地震', ja: '地震' },
    subtitle: {
      ko: '탁자 아래 머리 보호 → 진동 멈춘 후 야외 대피',
      en: 'Drop & Cover → Evacuate outdoors after shaking stops',
      zh: '躲在桌下护头 → 震动停止后撤离至室外',
      ja: '机の下で頭を保護 → 揺れが収まってから屋外へ避難',
    },
    color: 'rose',
    phases: {
      immediate: {
        title: { ko: '흔들릴 때 (즉시)', en: 'During Shaking', zh: '地震晃动时', ja: '揺れている時' },
        steps: [
          {
            ko: '튼튼한 탁자 아래로 들어가 다리를 잡고 머리와 목을 보호하세요.',
            en: 'Get under a sturdy table, hold on to its legs, and protect your head and neck.',
            zh: '立即躲到结实的桌子下，抓紧桌腿并保护头部和颈部。',
            ja: '丈夫な机の下に入り、脚をしっかり押さえて頭と首を守ってください。',
          },
          {
            ko: '유리창, 책장, 조명 등 떨어질 수 있는 물건에서 멀어지세요.',
            en: 'Stay away from glass windows, bookshelves, and hanging fixtures.',
            zh: '远离玻璃窗、书架、吊灯等可能坠落的物品。',
            ja: '窓ガラスや本棚、照明など落下しやすい物から離れてください。',
          },
          {
            ko: '흔들림이 멈춘 직후 가스와 전기를 차단하고 출구를 열어두세요.',
            en: 'Once shaking pauses, turn off gas/power and prop the exit door open.',
            zh: '晃动暂停后立即关闭燃气与电源，并将出口门打开防止变形卡死。',
            ja: '揺れが収まったらガスと電気を遮断し、出口のドアを開けて確保してください。',
          },
        ],
      },
      evacuating: {
        title: { ko: '대피할 때', en: 'Evacuating', zh: '疏散撤离时', ja: '避難する時' },
        steps: [
          {
            ko: '엘리베이터는 절대 타지 말고 반드시 비상계단을 이용하세요.',
            en: 'NEVER use elevators. Always take the emergency stairs.',
            zh: '切勿乘坐电梯，务必走应急楼梯撤离。',
            ja: 'エレベーターは絶対に使わず、必ず非常階段を利用してください。',
          },
          {
            ko: '가방이나 쿠션으로 머리를 가리고 건물 외벽·간판에서 떨어져 이동하세요.',
            en: 'Shield your head with a bag/cushion and stay clear of building facades and signs.',
            zh: '用背包或靠垫护住头部，远离建筑外墙与广告牌。',
            ja: 'カバンやクッションで頭を保護し、外壁や看板から離れて移動してください。',
          },
          {
            ko: '운동장, 공원 등 지정된 지진옥외대피장소로 이동하세요.',
            en: 'Move to a designated open outdoor earthquake evacuation area (park/schoolyard).',
            zh: '前往操场、公园等指定的地震室外避难场所。',
            ja: '運動場や公園など指定の地震屋外避難場所へ移動してください。',
          },
        ],
      },
      after: {
        title: { ko: '대피 후', en: 'After Evacuating', zh: '避难之后', ja: '避難した後' },
        steps: [
          {
            ko: '여진에 대비해 파손 우려 건물 안으로 성급히 들어가지 마세요.',
            en: 'Beware of aftershocks — do not re-enter damaged buildings.',
            zh: '防范余震，切勿贸然返回可能受损的建筑物内。',
            ja: '余震に備え、破損の恐れがある建物へ安易に戻らないでください。',
          },
          {
            ko: '긴급재난문자 및 공식 라디오 방송을 통해 추가 지시를 확인하세요.',
            en: 'Monitor official CBS emergency alerts and radio broadcasts.',
            zh: '通过紧急灾难短信和官方广播关注后续指引。',
            ja: '緊急災害速報や公式ラジオ放送で最新情報を確認してください。',
          },
        ],
      },
    },
  },
  {
    id: 'flood',
    title: { ko: '호우 · 침수', en: 'Heavy Rain & Flood', zh: '暴雨与内涝', ja: '豪雨・浸水' },
    subtitle: {
      ko: '지하차도·하천변 접근 금지 → 반지하·저지대 조기 대피',
      en: 'Avoid underpasses & streams → Evacuate low/basement areas early',
      zh: '远离地下通道与河边 → 低洼与半地下尽早撤离',
      ja: '地下道・河川への接近禁止 → 半地下・低地は早期避難',
    },
    color: 'blue',
    phases: {
      immediate: {
        title: { ko: '침수 징후 시', en: 'At First Sign of Flooding', zh: '出现积水征兆时', ja: '浸水の兆候がある時' },
        steps: [
          {
            ko: '반지하·지하주차장에 물이 차기 시작하면 수압으로 문이 열리지 않기 전에 즉시 지상으로 대피하세요.',
            en: 'In semi-basements or underground garages, evacuate to ground level BEFORE water pressure traps doors.',
            zh: '半地下室或地下车库开始进水时，务必在水压锁死门之前立即撤至地面。',
            ja: '半地下・地下駐車場に水が入り始めたら、水圧でドアが開かなくなる前に直ちに地上へ避難してください。',
          },
          {
            ko: '전기 차단기를 내리고 젖은 손으로 전기기기를 만지지 마세요.',
            en: 'Switch off the main circuit breaker and never touch electrical appliances with wet hands.',
            zh: '关闭总电源开关，切勿用湿手触碰电器。',
            ja: 'ブレーカーを落とし、濡れた手で電気機器に触れないでください。',
          },
        ],
      },
      evacuating: {
        title: { ko: '이동할 때', en: 'Moving to Safety', zh: '转移途中', ja: '移動する時' },
        steps: [
          {
            ko: '물이 발목 이상 차오른 지하차도, 하천변, 맨홀 주변은 절대 진입하지 마세요.',
            en: 'Never enter flooded underpasses, riverbanks, or areas with submerged manholes.',
            zh: '切勿进入积水漫过脚踝的地下通道、河岸和井盖附近。',
            ja: '足首以上に冠水した地下道・河川敷・マンホール付近には絶対に近づかないでください。',
          },
          {
            ko: '차량 침수 시 바퀴 2/3 이상 잠기기 전에 시동을 끄고 차량을 버려 고지대로 대피하세요.',
            en: 'If driving in rising water, abandon the vehicle before water reaches 2/3 wheel height and move uphill.',
            zh: '车辆涉水时，在水深达到轮胎2/3前果断弃车向高处转移。',
            ja: '車の浸水時はタイヤの2/3以上が浸かる前に車を降りて高台へ避難してください。',
          },
        ],
      },
      after: {
        title: { ko: '호우 종료 후', en: 'After the Storm', zh: '暴雨过后', ja: '豪雨の収束後' },
        steps: [
          {
            ko: '침수된 건물 진입 전 가스 누출과 누전 여부를 반드시 점검하세요.',
            en: 'Check for gas leaks and electrical hazards before re-entering flooded spaces.',
            zh: '进入曾被淹的建筑前务必检查燃气泄漏和漏电风险。',
            ja: '浸水した建物に入る前にガス漏れや漏電を必ず点検してください。',
          },
          {
            ko: '산사태 우려 지역(급경사지)은 비가 그친 뒤에도 붕괴 위험이 있으니 접근을 피하세요.',
            en: 'Stay clear of steep slopes — landslides can occur even after rain stops.',
            zh: '雨停后陡坡地区仍有滑坡风险，请勿靠近。',
            ja: '急傾斜地は雨が止んだ後も土砂崩れの危険があるため近づかないでください。',
          },
        ],
      },
    },
  },
  {
    id: 'fire',
    title: { ko: '화재', en: 'Fire', zh: '火灾', ja: '火災' },
    subtitle: {
      ko: '젖은 수건으로 코·입 가리고 낮은 자세로 계단 대피',
      en: 'Cover nose/mouth, stay low, evacuate via stairs',
      zh: '湿毛巾捂口鼻、低姿沿楼梯迅速撤离',
      ja: '濡れたタオルで口鼻を覆い、低い姿勢で階段避難',
    },
    color: 'orange',
    phases: {
      immediate: {
        title: { ko: '화재 발견 시', en: 'Upon Discovering Fire', zh: '发现火情时', ja: '火災発見時' },
        steps: [
          {
            ko: '"불이야!" 외치고 비상벨을 누른 뒤 즉시 119에 신고하세요.',
            en: 'Shout "Fire!" (불이야!), pull the alarm, and call/SMS 119 immediately.',
            zh: '大喊"着火了(불이야)!"并按下火警报警器，立即拨打或发短信至119。',
            ja: '「火事だ(불이야)!」と叫んで非常ベルを押し、直ちに119へ通報してください。',
          },
          {
            ko: '초기 불길이 천장에 닿기 전이라면 소화기로 바람을 등지고 진화하되, 무리하지 말고 대피하세요.',
            en: 'Only use an extinguisher if flames are small and below ceiling height; otherwise evacuate immediately.',
            zh: '火势未及天花板时可顺风使用灭火器扑救，切勿恋战，迅速逃生。',
            ja: '天井に燃え移る前の初期消火のみ消火器を使用し、無理せず直ちに避難してください。',
          },
        ],
      },
      evacuating: {
        title: { ko: '연기 속 대피', en: 'Evacuating Through Smoke', zh: '烟雾中逃生', ja: '煙の中での避難' },
        steps: [
          {
            ko: '젖은 수건이나 옷으로 코와 입을 막고, 유독가스를 피해 바닥 가까이 자세를 낮추세요.',
            en: 'Cover nose/mouth with a wet cloth and stay low to the floor below toxic smoke.',
            zh: '用湿毛巾或衣物捂住口鼻，贴近地面低姿匍匐前进避开毒烟。',
            ja: '濡れたタオルや衣服で口と鼻を覆い、有毒ガスを避けて床に近い低い姿勢で移動してください。',
          },
          {
            ko: '문을 열기 전 손등으로 문손잡이 온도를 확인하고, 뜨거우면 다른 출구를 찾으세요.',
            en: 'Check door warmth with the back of your hand before opening; if hot, find another route.',
            zh: '开门前用手背试探门把手温度，若发烫请勿开门并寻找其他出口。',
            ja: 'ドアを開ける前に手の甲で温度を確認し、熱ければ別の避難経路を探してください。',
          },
        ],
      },
      after: {
        title: { ko: '안전지대 도착 후', en: 'Once Outside', zh: '到达安全区后', ja: '安全な場所へ着いたら' },
        steps: [
          {
            ko: '물건을 가지러 절대 건물 안으로 다시 들어가지 마세요.',
            en: 'Never go back inside a burning building for belongings.',
            zh: '绝对不要为了拿取物品再次返回火场。',
            ja: '荷物を取りに戻るため建物内へ再進入しないでください。',
          },
          {
            ko: '연기를 마셨다면 증상이 가벼워 보여도 119 구급대원의 확인을 받으세요.',
            en: 'Seek medical check from 119 paramedics if you inhaled any smoke.',
            zh: '即使感觉轻微，若吸入浓烟请务必接受119急救人员检查。',
            ja: '煙を吸い込んだ場合は軽症に見えても救急隊の確認を受けてください。',
          },
        ],
      },
    },
  },
  {
    id: 'civil_defense',
    title: { ko: '민방위 · 공습경보', en: 'Civil Defense / Air Raid', zh: '民防与防空警报', ja: '民防衛・空襲警報' },
    subtitle: {
      ko: '경보 발령 시 즉시 지하철역·지하 민방위 대피소로 이동',
      en: 'Move immediately to nearest underground civil defense shelter',
      zh: '拉响警报时立即前往最近的地下民防避难所',
      ja: '警報発令時は直ちに地下鉄駅・地下民防衛避難所へ移動',
    },
    color: 'slate',
    phases: {
      immediate: {
        title: { ko: '경보 사이렌 발령 시', en: 'When Sirens Sound', zh: '警报拉响时', ja: 'サイレン発令時' },
        steps: [
          {
            ko: 'TV·라디오·재난문자로 경보 종류(경계/공습/화생방)를 즉시 확인하세요.',
            en: 'Verify the alert type (Alert / Air Raid / CBRN) via official alerts or radio.',
            zh: '通过广播或灾难短信立即确认警报类型（警戒/空袭/生化）。',
            ja: '災害速報やラジオで警報の種類（警戒・空襲・CBRN）を確認してください。',
          },
          {
            ko: '가스·전기를 차단하고 비상배낭·신분증을 챙겨 가까운 지하 대피소로 이동하세요.',
            en: 'Shut off gas/power, grab your go-bag & ID, and head to the nearest underground shelter.',
            zh: '关闭燃气与电源，携带应急包和身份证件前往最近的地下避难所。',
            ja: 'ガス・電気を止め、非常持出袋と身分証を持って最寄りの地下避難所へ移動してください。',
          },
        ],
      },
      evacuating: {
        title: { ko: '이동 및 대피소 내', en: 'In Transit & Shelter', zh: '移动与避难所内', ja: '移動中・避難所内' },
        steps: [
          {
            ko: '운전 중이라면 도로 우측에 차량을 정차하고 시동을 끈 뒤 인근 지하 대피소로 이동하세요.',
            en: 'If driving, pull over to the right, turn off the engine, and walk to a nearby underground shelter.',
            zh: '驾车时请靠右停车熄火，迅速步行进入附近地下避难所。',
            ja: '運転中の場合は道路右側に停車してエンジンを切り、近くの地下避難所へ避難してください。',
          },
          {
            ko: '대피소가 없을 경우 고층 건물의 창문 없는 내부 계단이나 지하층으로 피신하세요.',
            en: 'If no shelter is nearby, take cover in an interior stairwell or basement away from windows.',
            zh: '附近无避难所时，可躲入远离窗户的建筑内部楼梯间或地下层。',
            ja: '近くに避難所がない場合は窓のない屋内階段や地下階へ退避してください。',
          },
        ],
      },
      after: {
        title: { ko: '경보 해제 후', en: 'After All-Clear', zh: '警报解除后', ja: '警報解除後' },
        steps: [
          {
            ko: '공식 해제 방송이 나올 때까지 대피소 안에서 대기하세요.',
            en: 'Remain inside the shelter until an official All-Clear is announced.',
            zh: '在官方发布解除警报通知前，请留在避难所内等待。',
            ja: '公式の解除放送があるまで避難所内で待機してください。',
          },
          {
            ko: '미확인 낙하물이나 폭발물 의심 물체는 절대 만지지 말고 112·119에 신고하세요.',
            en: 'Never touch unidentified debris or suspicious objects; report to 112 or 119.',
            zh: '切勿触碰不明坠落物或可疑物品，请立即向112或119报告。',
            ja: '未確認の落下物や不審物には絶対に触れず、112・119へ通報してください。',
          },
        ],
      },
    },
  },
];
