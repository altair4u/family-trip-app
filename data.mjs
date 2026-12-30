export const TRIP = {
 title:'우리 가족 로마·캄파니아·파리 탐험',startDate:'2027-01-31',endDate:'2027-02-12',travelers:'초등학교 6학년·4학년 어린이가 함께하는 가족',
 hotels:[{placeId:'lexie',name:'Lexie Suites',checkIn:'2027-01-31',checkOut:'2027-02-04',nights:4},{placeId:'grace',name:'Grace Suites',checkIn:'2027-02-04',checkOut:'2027-02-06',nights:2},{placeId:'plaza',name:'Naples Plaza Downtown',checkIn:'2027-02-06',checkOut:'2027-02-08',nights:2},{placeId:'adagio',name:'Adagio Paris Centre Tour Eiffel',checkIn:'2027-02-08',checkOut:'2027-02-12',nights:4}],
 flights:[{date:'2027-01-31',from:'ICN',to:'FCO',departureTime:'14:05',arrivalTime:'19:35',note:'편명 미제공'},{date:'2027-02-08',from:'NAP',to:'ORY',departureTime:'11:50',arrivalTime:'14:10'},{date:'2027-02-12',from:'CDG',to:'ICN',departureTime:'18:25',arrivalDate:null,note:'인천 도착 날짜 미확인'}],
 bookings:[{label:'바티칸 박물관 가이드',status:'사용자 제공: 예약 완료, 시간·집합 장소 재확인 필요'},{label:'열차·항공·숙소·기사·기타 입장',status:'사용자 일정만 반영, 실시간 예약 상태 검증 안 함'}],
 packing:['여권·여행 서류는 보호자가 보관','방수 겉옷·겹쳐 입을 옷·미끄럼 방지 신발','충전기·보조배터리·필요한 개인 약','성당 방문용 어깨와 무릎을 가릴 옷'],
 planningNotice:'모든 시간은 현지 시각의 사용자 계획입니다. 2027년 운영·입장·교통·기상·수영장 이용은 보장하지 않습니다. 횡단 중에는 화면을 보지 않습니다. 사진은 허용 구역에서만, 식별 가능한 낯선 사람과 어린이는 담지 않습니다.',
 arrivalRadiusMeters:150
};
const stop=(placeId,time,note,mode='walk')=>({placeId,time,note,mode});
const day=(date,city,title,hotelId,summary,stops,notes=[])=>({date,city,title,hotelId,summary,stops,notes});
export const DAYS = [
 day('2027-01-31','로마','로마 도착','lexie','공항에서 숙소로 이동하고 쉰다.',[stop('fco','19:35','ICN 14:05 출발 → FCO 19:35 도착 예정. 편명·입국·수하물 소요 시간 미확인.','flight'),stop('lexie','미정','테르미니 인근 Lexie Suites, 4박. 정확한 주소와 늦은 체크인 확인.','transfer')]),
 day('2027-02-01','로마','고대 도시의 하루','lexie','경기장과 도시 중심, 황제의 언덕을 차례로 본다.',[stop('colosseum','09:00','사용자 계획 시각. 입장권·입구 재확인.'),stop('forum','미정','포로 로마노 관람.'),stop('palatine','미정','팔라티노 언덕 관람.'),stop('capitoline','미정','캄피돌리오의 포로 전망 지점.'),stop('trevi','미정','트레비 분수 관람.')],['유적은 넓고 바닥이 고르지 않다. 휴식은 현장에서 조절하되 큰 동선은 유지한다.']),
 day('2027-02-02','바티칸·로마','그림과 돔, 강가','lexie','예약된 가이드 관람 뒤 성당 돔과 강가로 이어간다.',[stop('vatican','미정','가이드 예약 완료: 집합 시간·장소는 제공되지 않음.'),stop('sistine','미정','관람 순서는 가이드와 현장 동선에 따른다. 촬영 금지.'),stop('stpeter-dome','미정','성 베드로 대성당 관람과 돔 오르기 계획. 입장·돔 예약 확인. 박물관에서 바로 통과할 수 있다고 가정하지 않음.'),stop('santangelo','미정','산탄젤로성. 내부 입장 여부·시간 미확인.'),stop('tiber','미정','테베레강 산책.')],['돔 계단·보안 검색·입장 동선은 사전 재확인. 실내 GPS로 관람 완료를 단정하지 않는다.']),
 day('2027-02-03','로마','광장과 공원','lexie','판테온에서 광장을 지나 보르게세 공원에서 쉰다.',[stop('pantheon','미정','판테온 관람.'),stop('navona','미정','나보나 광장.'),stop('spanish','미정','스페인 계단.'),stop('borghese','미정','빌라 보르게세 공원. 미술관 예약을 뜻하지 않음.')]),
 day('2027-02-04','로마→폼페이→소렌토','남쪽으로, 폼페이 탐험','grace','열차와 기사 차량을 이용해 폼페이를 보고 소렌토로 간다.',[stop('termini','08:53','로마 테르미니 출발 계획. 플랫폼·열차 정보 재확인.','train'),stop('napoli-centrale','10:03','나폴리 도착 → 10:15 기사 미팅. 집합 지점 미확인.','train'),stop('pompeii','11:00–14:00','사용자 계획 관람 시간, 차량·입장 상황에 따라 달라질 수 있음.','driver'),stop('pompeii-lunch','14:00','폼페이 관람 뒤 점심. 식당 미정.'),stop('grace','16:00','소렌토 Grace Suites 도착 계획, 2박.','driver')]),
 day('2027-02-05','포지타노·아말피','해안 마을 드라이브','grace','맑으면 기사 차량으로 포지타노와 아말피를 차례로 방문한다.',[stop('positano','미정','맑은 날 주 동선. 기사 차량 이용.','driver'),stop('amalfi','미정','해안 도로의 운행 상황 확인.','driver')],['날씨가 나쁘면 소렌토 구시가지(sorrento-oldtown)와 마리나(marina)에서 쉬는 사용자 대안. 주 동선을 자동 변경하지 않는다.']),
 day('2027-02-06','소렌토→나폴리','박물관과 바다','plaza','나폴리 숙소로 이동한 뒤 고고학 박물관과 해안으로 간다.',[stop('plaza','미정','Naples Plaza Downtown, 2박. 짐 보관·체크인 가능 시각 미확인.','transfer'),stop('mann','미정','국립 고고학 박물관.'),stop('ovo','미정','델로보성 주변 해안. 성 내부 개방은 보장하지 않음.')],['앞선 날 비로 해안 방문을 못 했을 때 사용자 대안: 아말피 방문 후 나폴리 이동, 박물관은 2월 7일로. 주 동선에는 적용하지 않았다.']),
 day('2027-02-07','나폴리','땅 아래와 골목 위','plaza','지하 도시를 보고 스파카나폴리에서 피자를 먹는다.',[stop('underground','미정','Napoli Sotterranea: 운영사·집합 입구·언어·아동 조건 확인.'),stop('spaccanapoli','미정','스파카나폴리 산책.'),stop('pizza','미정','피자 식사. 식당은 지정하지 않음.')]),
 day('2027-02-08','나폴리→파리','파리로 이동','adagio','숙소를 나와 비행 후 장을 보고 에펠탑 야경을 걷는다.',[stop('plaza','09:00','호텔 출발 계획.','transfer'),stop('nap','11:50','NAP 출발 계획. 체크인·수하물 조건 확인.','transfer'),stop('ory','14:10','ORY 도착 계획. 터미널·숙소 이동 수단 미확인.','flight'),stop('adagio','미정','Adagio Paris Centre Tour Eiffel, 4박.','transfer'),stop('groceries','미정','식료품 구매. 매장 미정.'),stop('eiffel','야간','에펠탑 야경 산책. 전망대 입장을 뜻하지 않음.')]),
 day('2027-02-09','베르사유·파리','궁전과 정원','adagio','궁전, 정원, 트리아농을 보고 숙소에서 세탁과 휴식을 한다.',[stop('versailles','09:00','Javel → Versailles, RER C 대중교통 이동 계획. 궁전 입장 시각과 표 범위·2027년 운행 확인.','transit'),stop('versailles-gardens','미정','겨울 정원 관람. 분수 공연은 가정하지 않음.'),stop('trianon','미정','트리아농 구역. 궁전에서 거리·운영 시간을 별도 확인.'),stop('adagio','미정','RER C로 Javel 방향 귀환 계획. 호텔 세탁·수영장 계획, 설비 운영·아동 이용 조건 미확인.','transit')]),
 day('2027-02-10','파리','미술과 도시의 큰 축','adagio','루브르에서 튈르리와 샹젤리제를 거쳐 개선문으로 간다.',[stop('louvre','10:00','관람 계획. 입장권·전시실·입구 재확인.'),stop('tuileries','미정','튈르리 정원.'),stop('champs','미정','샹젤리제 거리.'),stop('arc','미정','개선문 옥상 관람 계획. 입장권·예약·운영 확인 필요.')]),
 day('2027-02-11','파리','섬의 성당에서 센강까지','adagio','노트르담과 생트샤펠, 라탱 지구와 정원을 보고 에펠탑 일몰·크루즈로 잇는다.',[stop('notredame','미정','노트르담 대성당.'),stop('saintechapelle','미정','생트샤펠.'),stop('latin','미정','라탱 지구.'),stop('luxembourg','미정','뤽상부르 정원.'),stop('eiffel','일몰 무렵','에펠탑 전망대 관람 및 일몰 계획. 전망대 입장권·예약·운영·일몰 시각 확인 필요.'),stop('seine','미정','센강 크루즈. 지도 점은 강의 예시점이며 선착장이 아님.','boat')],['크루즈 운영사·승선 장소·승선 시각 미확인. 에펠탑 좌표에서 배를 타는 것으로 안내하지 않는다.']),
 day('2027-02-12','파리→귀국','장보기와 귀국','adagio','보그르넬 쇼핑과 한인 식료품 구매 후 공항으로 이동한다.',[stop('beaugrenelle','미정','보그르넬 쇼핑 계획.'),stop('korean-groceries','미정','한인 식료품점 미정. 체크아웃 전 동선·영업 확인.'),stop('adagio','11:00','11:00 체크아웃 계획. 짐 보관 가능 여부 확인.'),stop('cdg','14:00','14:00 CDG 이동 계획 → 18:25 출발 항공편. 공항 도착 시각·터미널 미확인.','transfer')],['인천 도착 날짜는 사용자 미제공으로 미확인. 쇼핑 영업과 이동 소요 시간은 실시간 확인하지 않았다.'])
];
// 대표 좌표는 현장 입구·실내 위치·예약 집합점을 뜻하지 않는다.
const commonSafety='횡단 중 화면 금지. 보호자와 함께 이동하고 촬영 허용 구역에서만 사진을 남긴다. 식별 가능한 낯선 사람·어린이와 개인정보는 담지 않는다.';
const approximate='대략적인 공공 장소 대표 좌표. 입구·집합점은 다를 수 있고, 넓은 장소에서는 150m 도착 반경도 방문을 증명하지 않는다. 실내 GPS는 부정확하며 수동 확인이 필요하다.';
const unknown='주소·지점 미확인으로 좌표를 넣지 않았다. GPS 도착 판정 대상이 아니며 보호자가 확인한 주소로 이동한다.';
const place=(id,name,localName,city,lat,lon,kind,history,meaning,kidQuestion,mission,safety,sourceIds=[],coordinateNote=approximate)=>({id,name,localName,city,lat,lon,kind,history,meaning,kidQuestion,mission,safety:`${safety} ${commonSafety}`,sourceIds,coordinateNote});
export const PLACES = Object.fromEntries([
 place('colosseum','콜로세움','Colosseo','로마',41.8902,12.4922,'heritage','1세기 플라비우스 왕조가 만든 원형 경기장이다. 검투와 동물 사냥 같은 대규모 구경거리가 열렸다.','거대한 관중석과 통로는 옛 로마의 건축 기술과 권력, 당시 오락의 폭력성을 함께 생각하게 한다.','수많은 관객이 같은 시간에 움직이려면 통로를 어떻게 나눠야 할까?','안전한 정지 지점에서 겹겹의 아치가 보이는 사진 한 장을 찍고 반복되는 모양을 세어 보자.','유적 돌 위에 오르지 말고 난간 밖으로 몸을 내밀지 않는다.',['colosseum']),
 place('forum','포로 로마노','Foro Romano','로마',41.8925,12.4853,'heritage','늪이던 골짜기를 정비한 뒤 정치·종교·상업의 건물들이 모여 공공생활의 중심이 되었다.','기둥만 남은 자리를 오늘날 시청·법원·광장에 빗대면 도시가 움직이던 방식이 보인다.','우리 동네에서 이 광장과 비슷한 역할을 하는 곳은 어디일까?','길을 막지 않고 남아 있는 기둥 한 줄을 찍은 뒤 사라진 지붕을 말로 상상해 보자.','울퉁불퉁한 돌길과 젖은 바닥을 조심하고 보존 구역 경계를 넘지 않는다.',['forum']),
 place('palatine','팔라티노 언덕','Palatino','로마',41.8893,12.4875,'heritage','초기 정착 흔적이 남은 언덕에 아우구스투스가 살았고 뒤이어 황제들의 궁전이 들어섰다.','한 언덕에 초기 마을과 황제의 거처가 겹쳐 있어 도시가 커지는 과정을 살필 수 있다.','높은 곳에 사는 일은 통치자에게 어떤 장점이 있었을까?','허용된 길에서 궁전 벽과 나무를 함께 찍어 오래된 건물과 자연의 관계를 찾아보자.','언덕 가장자리와 계단에서 뛰지 않는다. 멀리 보려고 벽에 올라가지 않는다.',['palatine']),
 place('capitoline','캄피돌리오 전망 지점','Campidoglio – vista sul Foro Romano','로마',41.8926,12.4835,'heritage','캄피돌리오의 광장은 르네상스 시대 미켈란젤로의 설계로 정비되었다. 언덕에서는 포로를 내려다볼 수 있다.','가까이서 본 유적을 위에서 다시 보면 건물 사이의 관계와 도시의 크기가 달라 보인다.','아래에서 본 기둥을 전망 지점에서도 알아볼 수 있을까?','난간 안쪽에서 포로 전경 한 장을 찍고 오전에 본 장소 두 곳을 찾아보자.','전망점은 하나의 확정 입구가 아니다. 계단·난간 주변 혼잡에 주의한다.',['capitoline','rome72']),
 place('trevi','트레비 분수','Fontana di Trevi','로마',41.9009,12.4833,'monument','18세기 니콜라 살비가 설계한 분수로, 물과 조각·건물 정면이 하나의 큰 장면을 이룬다.','물을 공급하는 시설도 도시를 표현하는 무대가 될 수 있음을 보여 준다.','분수를 평범한 수도꼭지보다 크게 꾸민 까닭은 무엇일까?','뒤로 물러날 공간을 먼저 확인하고 조각과 물길만 담아 물의 움직임을 관찰하자.','분수에 들어가거나 가장자리에 올라서지 않는다. 소지품은 보호자와 함께 관리한다.',['trevi']),
 place('vatican','바티칸 박물관','Musei Vaticani','바티칸',41.9065,12.4536,'museum','교황청의 여러 미술품·유물 컬렉션을 잇는 박물관군이며 시스티나 예배당도 관람 여정에 포함된다.','시대와 재료가 다른 작품을 비교하며 사람들이 믿음과 생각을 어떻게 표현했는지 살펴본다.','같은 이야기를 조각과 그림으로 표현하면 무엇이 다를까?','가이드 설명에서 재료가 다른 작품 두 개를 기억하고 밖에서 가족에게 비교해 설명하자.','가이드 집합점 확인. 실내 사진은 허용 범위 내 개인용만, 플래시 금지. 작품과 벽을 만지지 않는다.',['vatican-rules','sistine-history']),
 place('sistine','시스티나 예배당','Cappella Sistina','바티칸',41.9029,12.4545,'church','시스투스 4세 때 정비된 예배당으로 여러 화가의 벽화와 미켈란젤로의 천장화·최후의 심판이 있다.','예술 작품인 동시에 기도와 교황 선출에 쓰이는 종교 공간이다.','글 대신 큰 그림으로 이야기를 전하면 어떤 점이 달라질까?','촬영 금지: 카메라를 넣고 눈으로 본 색 세 가지를 기억한다. 예배당을 나온 뒤 말이나 그림으로 남긴다.','사진·영상 촬영과 플래시 금지. 조용히 관람하고 설명은 입장 전·퇴장 후에 나눈다.',['sistine-history','vatican-rules']),
 place('stpeter-dome','성 베드로 대성당·돔','Basilica di San Pietro e Cupola','바티칸',41.9022,12.4539,'church','성 베드로 대성당은 여러 건축가가 이어 지은 신앙과 예술의 공간이다. 미켈란젤로가 구상한 돔은 그의 사후 다른 건축가들이 이어 완성했다.','여러 세대의 설계와 노동이 합쳐진 건축을 보며 한 사람이 모두 만들었다는 생각을 넘어 본다.','높고 큰 지붕을 지탱하려면 어떤 모양이 유리할까?','멈춰도 되는 곳에서만 돔의 선을 관찰하고 바깥에 나온 뒤 둥근 지붕을 그려 보자.','좁은 계단·높이·체력 부담을 보호자와 판단한다. 오르며 촬영하지 말고 현장 복장·보안 지침을 따른다.',['stpeter','stpeter-basilica']),
 place('santangelo','산탄젤로성','Castel Sant’Angelo','로마',41.9031,12.4663,'heritage','2세기 황제 하드리아누스의 무덤으로 시작해 요새·거처·감옥을 거쳐 박물관이 되었다.','같은 건물도 시대에 따라 전혀 다른 역할을 맡을 수 있다.','무덤을 성으로 바꾸려면 어떤 부분을 고쳐야 할까?','허용된 보행 공간에서 둥근 본체와 성벽이 함께 보이는 장면을 찍어 용도의 변화를 찾아보자.','내부 관람과 통로 개방은 미확인. 계단·성벽 가장자리에서 촬영하지 않는다.',['santangelo']),
 place('tiber','테베레강 산책','Tevere','로마',41.9020,12.4680,'waterfront','로마의 중심부를 흐르는 강으로 바티칸과 옛 도심 사이의 다리·기념물과 이어진다.','건물만이 아니라 강과 다리도 도시 지도를 만드는 중요한 요소다.','강이 없었다면 두 강변의 길은 어떻게 달라졌을까?','위쪽 안전한 보행로에서 다리의 아치와 강물을 한 장에 담아 보자.','강가 하부 길은 비·수위·폐쇄 여부 확인. 난간에 기대거나 물가로 내려가는 미션은 하지 않는다.',['rome-map']),
 place('pantheon','판테온','Pantheon – Santa Maria ad Martyres','로마',41.8990,12.4770,'church','고대 로마 신전에서 성당으로 이어져 온 건물이다. 둥근 지붕 가운데 오쿨루스라는 열린 구멍이 있다.','빛과 공간의 관계를 몸으로 느끼며 옛 건축 기술을 관찰할 수 있다.','천장에 창이 하나뿐이라면 하루 동안 빛은 어떻게 움직일까?','허용되는 경우 멈춘 자리에서 빛과 천장의 둥근 무늬를 찍거나 스케치하자.','예배를 존중하고 빛을 보며 뒷걸음질하지 않는다. 비 오는 날 바닥에 주의한다.',['pantheon']),
 place('navona','나보나 광장','Piazza Navona','로마',41.8990,12.4731,'heritage','고대 도미티아누스 경기장 자리 위에 만들어진 바로크 광장이다. 길쭉한 윤곽이 옛 경기장 흔적을 전한다.','도시의 옛 모양이 새 광장 속에 남을 수 있다는 사례다.','건물은 바뀌어도 길쭉한 모양이 남은 이유는 무엇일까?','광장의 긴 방향을 안전한 가장자리에서 찍고 지도에서 모양을 비교하자.','분수에 올라서지 않고 다른 보행자의 통로를 비운다.',['navona']),
 place('spanish','스페인 계단','Scalinata di Trinità dei Monti','로마',41.9059,12.4823,'monument','스페인 광장과 위쪽 트리니타 데이 몬티 성당을 잇는 기념비적인 계단이다.','계단이 높이 차이를 해결하면서도 도시의 무대가 될 수 있음을 보여 준다.','경사로 대신 넓은 계단을 두면 사람들의 움직임은 어떻게 달라질까?','평평한 곳에서 계단의 좌우 곡선을 눈으로 비교하고 허용되는 위치에서 사진 한 장을 남기자.','계단에서 뛰거나 길을 막지 않는다. 앉기·음식 등 현장 안내를 따른다.',['spanish']),
 place('borghese','빌라 보르게세 공원','Villa Borghese','로마',41.9120,12.4850,'park','도심의 큰 녹지로 정원·나무·연못과 여러 문화 시설이 어우러져 있다.','유적 관람 뒤 쉬면서 도시에 녹지가 필요한 이유를 생각하는 시간이다.','이 큰 공원이 모두 건물이었다면 도시는 어떻게 달라질까?','길 위에서 나무 그림자나 겨울 가지 모양을 찍고 서로 다른 선 세 개를 찾아보자.','보르게세 미술관 입장과는 별개다. 물가·차량 통행 구간에 주의하고 식물을 꺾지 않는다.',['rome4']),
 place('pompeii','폼페이 유적','Parco Archeologico di Pompei','폼페이',40.7508,14.4869,'heritage','서기 79년 베수비오 분화로 매몰된 도시다. 집·벽화·생활 물건은 고대 사람들의 일상을 알려 준다.','황제만이 아니라 가게 주인과 가족의 삶도 역사 자료가 된다는 것을 배운다.','미래의 고고학자가 우리 집을 발굴하면 어떤 물건으로 생활을 알아낼까?','허용된 길에서 가게나 집의 문턱을 관찰하고 사람이 없는 벽·길의 사진으로 생활 흔적을 기록하자.','유적 돌·벽화에 손대거나 올라가지 않는다. 희생자의 흔적은 장난 소재로 삼지 않고 불편하면 보호자에게 알린다.',['pompeii']),
 place('pompeii-lunch','폼페이 점심','Pranzo dopo Pompei – locale da definire','폼페이',null,null,'meal','사용자가 지정한 폼페이 관람 뒤 점심 시간이다. 식당과 메뉴는 아직 정하지 않았다.','많이 걸은 뒤 물과 음식을 챙기고 오전 탐험을 정리한다.','오전 유적에서 가장 궁금해진 생활 도구는 무엇일까?','식탁에서 가족에게 오늘의 발견 한 가지를 이야기하고 자신의 음식만 허용 시 찍는다.','알레르기·뜨거운 음식·위생은 보호자가 확인한다.',[],unknown),
 place('positano','포지타노','Positano','포지타노',40.6281,14.4845,'district','산비탈과 바다가 만나는 아말피 해안의 마을이다. 해안 문화경관은 자연과 사람의 적응이 함께 만든 모습이다.','가파른 땅에서 집과 길을 만드는 방법을 관찰한다.','집들이 비탈을 따라 놓이면 평지 마을과 무엇이 달라질까?','차에서 내린 뒤 안전한 보행 공간에서만 집의 층층 모양을 사진으로 찾아보자.','차창 밖으로 손·기기를 내밀지 않는다. 비탈·계단·도로 가장자리에서 촬영하지 않는다.',['amalfi-coast']),
 place('amalfi','아말피','Amalfi','아말피',40.6340,14.6027,'district','중세 해상 교역의 힘이 남은 해안 도시다. 해안의 건축에는 동서 문화 교류의 흔적이 보인다.','바다가 장벽만이 아니라 사람과 물건을 잇는 길이었다는 것을 생각한다.','산으로 둘러싸인 마을에서는 바다가 어떤 길 역할을 했을까?','안전한 광장에서 건물과 산의 높이 차이를 관찰하고 배경 위주의 사진을 남기자.','겨울 기상·도로 상황은 기사와 보호자가 확인한다. 파도 가까이 가지 않는다.',['amalfi-coast']),
 place('sorrento-oldtown','소렌토 구시가지','Centro storico di Sorrento','소렌토',40.6264,14.3736,'district','소렌토 중심에는 오래된 건물과 광장·골목·공방이 모여 있다.','관광 명소를 뛰어다니지 않고 사람들이 사는 동네의 규모를 느끼는 비 오는 날 대안이다.','좁은 골목과 넓은 광장은 각각 어떤 일을 할까?','공공 골목에서 문양이나 간판의 글자 모양을 보고 사람·사생활 없이 기록하자.','사유지·주거 출입구를 침범하지 않고 우산으로 시야를 가리지 않는다.',['sorrento']),
 place('marina','소렌토 마리나 휴식','Marina di Sorrento – zona da confermare','소렌토',null,null,'waterfront','소렌토에는 마리나 그란데와 마리나 피콜라 등 해안·항구 구역이 있다. 사용자는 마리나만 지정했다.','바다를 보며 쉬는 대안이며 어느 항구인지 확정하지 않는다.','큰 바다와 작은 항구는 사람들에게 각각 어떤 공간일까?','항구를 확정한 뒤 보호자가 고른 안전한 보행로에서 배의 색을 관찰한다. 사진은 육지에서만 찍는다.','정확한 마리나 미확인. 비·파도가 강하면 물가 접근 여부를 보호자가 판단한다.',['sorrento'],unknown),
 place('mann','나폴리 국립 고고학 박물관','Museo Archeologico Nazionale di Napoli – MANN','나폴리',40.8536,14.2505,'museum','르네상스 때 형성된 파르네세 고대 미술 컬렉션과 베수비오 주변 발굴품을 함께 소장한다.','폼페이의 건물과 박물관의 물건을 연결하면 원래 쓰임새와 보존의 의미가 보인다.','물건을 발굴한 장소와 박물관에서 볼 때 무엇이 다를까?','개방된 전시실에서 한 작품의 재료를 읽고 메모한다. 사진 허용 여부를 확인한 작품만 플래시 없이 찍는다.','전시실·작품 개방 미확인. 제한 전시 촬영 금지, 유리와 작품에 기대지 않는다.',['mann']),
 place('ovo','델로보성 해안','Castel dell’Ovo – lungomare','나폴리',40.8283,14.2477,'waterfront','델로보성은 나폴리 해안 경관을 이루는 오래된 성이다. 시의 보존·정비 대상인 기념물이다.','바다와 도시를 지키는 건축이 오늘날에는 역사와 휴식의 풍경이 된 모습을 본다.','바다 바로 옆의 성은 육지 안쪽 성과 무엇이 다를까?','육지의 안전한 보행로에서 성과 수평선이 함께 보이는 사진을 찍는다.','성 내부 개방을 보장하지 않는다. 젖은 해안 바닥·바람에 주의하고 방파제에 오르지 않는다.',['ovo']),
 place('underground','나폴리 지하도시','Napoli Sotterranea','나폴리',40.8510,14.2568,'heritage','응회암 채석 공간이 물 저장 시설과 제2차 세계대전의 방공호 등으로 쓰이며 도시 아래의 역사를 쌓았다.','보이지 않는 지하 공간도 지상 도시의 생활과 안전을 뒷받침했다.','집을 짓기 위해 파낸 공간을 다시 어떻게 활용할 수 있을까?','가이드가 멈추라고 한 곳에서 벽의 흔적을 눈으로 비교하고 지상에 나온 뒤 용도 세 가지를 말해 보자.','운영사와 입구 미확인. 좁고 어두운 통로·계단·폐소 불편을 사전 확인하고 혼자 이탈하거나 이동 중 촬영하지 않는다.',['underground']),
 place('spaccanapoli','스파카나폴리','Spaccanapoli','나폴리',40.8488,14.2544,'district','나폴리 옛 도심에는 고대에서 이어지는 도로망과 여러 시대의 건물이 함께 남아 있다.','오래된 길 위에서 오늘의 가게와 생활이 계속된다는 점을 살펴본다.','길은 수백 년이 지나도 같은 곳에 남을 수 있을까?','보행을 방해하지 않는 곳에서 골목의 긴 방향과 건물 선을 관찰해 스케치하자.','골목 차량·오토바이를 조심한다. 화면을 보며 걷지 말고 상점 안 촬영은 허락받는다.',['naples']),
 place('pizza','나폴리 피자 식사','Pizza napoletana – locale da definire','나폴리',null,null,'meal','유네스코가 인정한 것은 피자 한 장 자체가 아니라 나폴리 피자 장인의 기술과 전승 문화다.','맛뿐 아니라 손기술과 함께 먹는 경험도 문화유산이 될 수 있다.','똑같은 재료라도 만드는 사람의 손기술이 결과를 바꿀까?','허용 시 자기 피자의 가장자리와 가운데를 찍고 식감 차이를 말해 보자.','식당 미정. 화덕에 접근하거나 일하는 직원을 무단 촬영하지 않는다. 알레르기는 보호자가 확인한다.',['pizza'],unknown),
 place('groceries','파리 첫날 식료품 구매','Courses alimentaires – magasin à définir','파리',null,null,'errand','파리 도착 후 가족의 식사에 필요한 장보기 계획이다. 매장은 미정이다.','일상 장보기를 통해 현지 포장·언어와 가족에게 필요한 양을 살펴본다.','4박 동안 필요한 양은 어떻게 가늠할까?','자신이 살 물건의 식품 표시에서 단위 하나를 찾아 읽는다. 촬영은 매장 허용 시 물건만 담는다.','매장 영업·위치 미확인. 알레르기·냉장 보관·짐 무게는 보호자가 확인한다.',[],unknown),
 place('eiffel','에펠탑 야경·일몰 산책','Tour Eiffel','파리',48.8584,2.2945,'monument','1889년 파리 만국박람회를 위해 세운 철 구조물이다. 조립과 설계를 맡은 많은 사람의 기술이 모였다.','기술을 보여 주던 탑이 도시를 상징하는 풍경으로 바뀐 사례다.','작은 철 부품을 연결해 큰 탑을 세우려면 무엇이 중요할까?','차도와 떨어진 곳에 멈춰 철골 속 삼각형을 찾아 사진 한 장에 담는다.','야간 강변·차도·혼잡 주의. 2월 11일 전망대 관람은 사용자 계획이며 입장권·예약·운영을 확인한다. 조명 운영은 보장하지 않는다.',['eiffel']),
 place('versailles','베르사유 궁전','Château de Versailles','베르사유',48.8049,2.1204,'heritage','17세기의 사냥용 거처가 권력의 중심 궁전으로 커졌고 19세기부터 박물관이 되었다.','큰 방과 장식으로 왕권을 표현한 방식을 보며 궁전과 평범한 집을 비교한다.','큰 방과 거울은 방문객에게 어떤 느낌을 주려 했을까?','허용된 방에서 천장과 벽의 반복 무늬 하나를 찾아 메모하거나 허용 시 촬영한다.','넓은 실내에서 가족 집합점을 정하고 줄·보존 경계를 넘지 않는다. 09:00은 계획 시각이다.',['versailles']),
 place('versailles-gardens','베르사유 정원','Jardins de Versailles','베르사유',48.8070,2.1140,'park','궁전과 정원·공원·트리아농이 함께 넓은 왕실 영지를 이룬다. 정원도 궁전 경험의 일부다.','길과 나무의 정돈된 배치가 시선을 어떻게 이끄는지 살펴본다.','자연을 반듯하게 정리한 정원과 숲은 어떻게 다를까?','열린 보행로에서 정원의 좌우 대칭을 찾아 사진 또는 스케치로 남기자.','겨울 바람·결빙·긴 이동에 주의한다. 분수 가동이나 공연은 약속하지 않는다.',['versailles-gardens']),
 place('trianon','트리아농 구역','Domaine de Trianon','베르사유',48.8155,2.1048,'heritage','그랑 트리아농·프티 트리아농과 정원 등으로 이루어진 왕실의 보다 사적인 공간이다.','공식 궁전의 웅장함과 조용한 거처의 분위기를 비교할 수 있다.','왕과 왕비도 큰 궁전 말고 작은 집이 필요했을까?','실제로 열린 구역에서 본 색이나 규모를 궁전과 비교해 세 단어로 기록하자. 사진은 허용 구역만.','궁전과 떨어져 있다. 방문 범위·운영·귀환 이동을 확인하고 폐쇄된 길로 지름길을 택하지 않는다.',['trianon']),
 place('louvre','루브르 박물관','Musée du Louvre','파리',48.8606,2.3376,'museum','중세 요새와 왕궁의 역사를 가진 건물이 여러 시대·문화의 작품을 전시하는 박물관이 되었다.','작품뿐 아니라 그 작품을 담은 건물도 변화해 온 역사 자료다.','요새에서 궁전으로, 박물관으로 바뀔 때 무엇이 달라졌을까?','그날 열린 전시실에서 마음에 든 작품 하나의 재료와 제목을 적는다. 촬영 허용 작품만 사람 없이 찍는다.','10:00은 사용자 계획. 실내에서는 GPS 대신 안내도·전시실 표지로 이동한다. 작품에 기대거나 제한 구역 사진을 찍지 않는다.',['louvre']),
 place('tuileries','튈르리 정원','Jardin des Tuileries','파리',48.8635,2.3275,'park','16세기 왕실 정원으로 시작했고 이후 재설계와 변화를 거쳐 시민들이 걷는 공원이 되었다.','왕실 공간이 공공의 휴식 공간으로 바뀌는 의미를 생각한다.','누구나 들어가는 정원은 왕만 쓰는 정원과 무엇이 달라야 할까?','사람이 비켜난 길에서 가로수 줄과 먼 풍경이 이어지는 구도를 찾아보자.','연못 가장자리·젖은 바닥 주의. 조각에 오르거나 식재 구역에 들어가지 않는다.',['tuileries']),
 place('champs','샹젤리제 거리','Avenue des Champs-Élysées','파리',48.8698,2.3077,'district','콩코르드 광장에서 개선문을 잇는 큰 거리로 파리의 역사적 도시 축을 따라 뻗는다.','넓고 긴 거리가 기념물과 상점·행사를 어떻게 연결하는지 관찰한다.','멀리 있는 개선문이 잘 보이도록 길을 만들면 어떤 효과가 생길까?','인도에 멈춘 뒤 먼 개선문과 가로수의 선을 찾는다. 차도 중앙 사진은 찍지 않는다.','큰 교차로는 횡단보도 신호를 지킨다. 걸으면서 카메라를 들지 않는다.',['champs']),
 place('arc','개선문','Arc de Triomphe','파리',48.8738,2.2950,'monument','나폴레옹 시대에 시작해 1806년부터 1836년까지 건설된 기념문이다.','승리를 기념하는 건축을 보며 누가 무엇을 기억하게 하려 했는지 질문한다.','큰 기념물은 누구의 이야기를 남기고 누구의 이야기를 빠뜨릴 수 있을까?','안전한 보행 공간에서 큰 아치와 작은 장식의 크기 차이를 눈으로 비교한다. 촬영은 멈춰서 한다.','차량 로터리를 가로지르지 않는다. 공식 보행 접근로와 옥상 관람 입장권·예약·계단 이용 조건을 확인한다.',['arc']),
 place('notredame','노트르담 대성당','Cathédrale Notre-Dame de Paris','파리',48.8530,2.3499,'church','1163년부터 건설이 시작된 고딕 성당으로 여러 세대에 걸쳐 확장·수리되었다.','빛을 들이는 창과 높이 솟는 구조를 보며 건축·신앙·보존이 만나는 곳임을 느낀다.','돌 건물을 높이 세우면서 큰 창을 내려면 어떤 도움이 필요할까?','밖의 안전한 지점에서 뾰족한 아치나 창 모양 하나를 기록한다. 내부 촬영은 현장 허용 범위를 따른다.','예배와 보안 검색을 존중한다. 출입·예약 방식·관람 구역은 출발 전 다시 확인한다.',['notredame']),
 place('saintechapelle','생트샤펠','Sainte-Chapelle','파리',48.8554,2.3450,'church','13세기 루이 9세가 성유물을 모시기 위해 세운 왕실 예배당이다. 높은 스테인드글라스가 성경 이야기를 전한다.','유리를 통해 들어온 빛이 실내의 분위기와 이야기를 바꾸는 모습을 본다.','그림을 종이가 아니라 유리에 그리면 무엇이 달라질까?','앉거나 멈춰도 되는 곳에서 파랑과 빨강의 차이를 관찰한다. 촬영 허용 시 플래시 없이 창만 찍는다.','보안 구역·좁은 계단·다른 관람객의 동선을 존중한다. 창을 보며 걷지 않는다.',['saintechapelle']),
 place('latin','라탱 지구','Quartier Latin','파리',48.8508,2.3456,'district','중세 학교에서 가르친 라틴어에서 이름이 왔으며 오랫동안 배움과 학생 생활이 이어진 지역이다.','유명 건물 한 곳보다 동네 전체가 쌓아 온 학습 문화를 살펴본다.','우리 학교 동네 이름을 수업 언어로 붙인다면 어떤 이름일까?','공공 보행 공간에서 책·학교와 관련된 간판을 눈으로 찾고 글자 모양을 메모한다.','학생·어린이·주민을 식별할 사진을 찍지 않는다. 골목 횡단 때 화면을 넣는다.',['latin']),
 place('luxembourg','뤽상부르 정원','Jardin du Luxembourg','파리',48.8462,2.3372,'park','마리 드 메디시스가 조성한 왕실 영지에서 출발해 여러 차례 변화를 거친 정원이다.','역사 공간이 일상적인 산책과 휴식에 쓰이는 모습을 본다.','옛 정원을 오늘의 사람들이 쓰려면 무엇을 보존하고 무엇을 바꿔야 할까?','길 위에서 겨울 나무와 조각의 실루엣을 비교하고 그림이나 허용 사진으로 남긴다.','겨울 폐문 시각·출입문을 확인한다. 연못·조각·화단에 들어가지 않는다.',['luxembourg']),
 place('seine','센강 크루즈','Croisière sur la Seine – embarquement à confirmer','파리',48.8580,2.3000,'waterfront','센강 양안에는 중세에서 근대에 이르는 기념물·다리·강변 공간이 이어져 파리의 변화를 보여 준다.','강에서 보는 도시를 걸어서 보는 도시와 비교하며 물길의 역할을 생각한다.','같은 건물이 강 위에서는 왜 다르게 보일까?','실제 승선이 확인되면 지정 좌석에서만 기억나는 다리 모양을 관찰한다. 사진은 승무원 지침을 따른다.','운영사·승선 장소·시각 미확인. 난간에 올라가거나 운항 중 이동하며 촬영하지 않는다.',['seine'],'강 위 대략 예시 좌표이며 선착장이 아님. 입구·승선 안내에 사용 금지. 예약서로 선착장을 확인하기 전 GPS 도착 판정을 하지 않는다.'),
 place('beaugrenelle','보그르넬 쇼핑센터','Beaugrenelle Paris','파리',48.8491,2.2827,'shopping','파리 15구 센강 가까이에 있는 현대 쇼핑 공간으로 상점·식사·문화 활동이 모인다.','고궁과 다른 오늘날 도시의 실내 공공적 공간을 관찰한다.','여러 층의 상점에서 길을 찾기 쉽게 하려면 어떤 표지가 필요할까?','보호자와 정한 집합점을 확인하고 안내도에서 출구 표시를 찾아보자. 사진은 허용된 건물 부분만.','쇼핑과 장보기의 11:00 체크아웃 전 가능 여부는 미검증. 에스컬레이터에서 촬영하지 않는다.',['beaugrenelle','beaugrenelle-owner']),
 place('korean-groceries','한인 식료품 구매','Épicerie coréenne – magasin à définir','파리',null,null,'errand','귀국일 한인 식료품을 사려는 사용자 계획이다. 매장명·위치·영업 시간은 미정이다.','외국 도시에서 익숙한 음식이 어떻게 유통되는지 생각해 본다.','같은 음식이 다른 나라에 오려면 어떤 과정을 거칠까?','살 물건에서 원산지나 보관 방법을 읽고 가족에게 설명한다. 사진은 허용 시 제품만 담는다.','귀국 수하물·반입 가능 여부는 보호자가 공식 안내로 확인한다. 가게나 좌표를 임의로 정하지 않았다.',[],unknown),
 ...[
  ['lexie','Lexie Suites','로마','테르미니 인근, 4박'],['grace','Grace Suites','소렌토','2박'],['plaza','Naples Plaza Downtown','나폴리','2박'],['adagio','Adagio Paris Centre Tour Eiffel','파리','4박']
 ].map(([id,name,city,nights])=>place(id,name,name,city,null,null,'hotel',`사용자가 지정한 숙소: ${nights}. 동명 숙소 혼동을 피하려고 주소와 좌표는 확정하지 않았다.`,'관람 사이 가족이 쉬고 짐을 정리하는 거점이다.','내일 아침 쉽게 출발하려면 오늘 무엇을 정리할까?','객실 안에서 자기 짐만 정리하고 내일 쓸 물건 세 가지를 고르자. 사진에 여권·키·객실 번호를 담지 않는다.','체크인·설비·세탁·수영장 이용 조건은 숙소에 확인한다. 예약 정보와 타인 객실을 촬영하지 않는다.',[],unknown)),
 ...[
  ['fco','로마 피우미치노 공항','Aeroporto di Roma Fiumicino – FCO','로마',41.8003,12.2389],
  ['nap','나폴리 공항','Aeroporto di Napoli – NAP','나폴리',40.8860,14.2908],
  ['ory','파리 오를리 공항','Aéroport Paris-Orly – ORY','파리',48.7262,2.3652],
  ['cdg','파리 샤를드골 공항','Aéroport Paris-Charles de Gaulle – CDG','파리',49.0097,2.5479]
 ].map(([id,name,local,city,lat,lon])=>place(id,name,local,city,lat,lon,'airport','사용자 항공 일정의 출발 또는 도착 공항이다. 항공편·터미널과 운영 현황은 실시간 확인하지 않았다.','국가와 도시를 잇는 교통 공간이며 입국·출국 절차를 배울 수 있다.','출발과 도착 승객의 길을 왜 나누어 놓을까?','보호자와 함께 공공 안내판의 출발·도착 그림을 찾아본다. 사진 없이도 완료할 수 있다.','보안·출입국·직원·여권·탑승권 촬영 금지. 터미널과 수하물 조건은 항공사 안내로 확인한다.')),
 ...[
  ['termini','로마 테르미니역','Roma Termini','로마',41.9009,12.5010],
  ['napoli-centrale','나폴리 중앙역','Napoli Centrale','나폴리',40.8529,14.2721]
 ].map(([id,name,local,city,lat,lon])=>place(id,name,local,city,lat,lon,'station','사용자 일정에서 로마와 나폴리를 잇는 열차의 출발·도착역이다. 열차 번호·플랫폼은 미제공이다.','여행자와 지역 주민이 함께 이용하는 교통 거점이다.','같은 역에서 여러 열차를 헷갈리지 않으려면 무엇을 확인할까?','안전선 뒤에 서서 보호자와 출발 시각·행선지를 비교한다. 표와 승객은 촬영하지 않는다.','승강장 안전선·짐·틈새에 주의한다. 플랫폼 변경과 기사 미팅 지점은 현장에서 확인한다.'))
].map(p=>[p.id,p]));
export const SOURCES = [
 ['colosseum','콜로세움 고고학공원: 콜로세움','https://colosseo.it/en/area/the-colosseum/'],
 ['forum','콜로세움 고고학공원: 포로 로마노','https://colosseo.it/en/area/the-roman-forum/'],
 ['palatine','콜로세움 고고학공원: 팔라티노','https://colosseo.it/en/area/the-palatine/'],
 ['rome72','로마시 관광청: 로마 72시간','https://www.turismoroma.it/en/itineraries/rome-72-hours'],
 ['rome4','로마시 관광청: 로마의 네 얼굴','https://www.turismoroma.it/en/itineraries/rome-four-days-four-faces-eternal-city'],
 ['rome-map','로마시 관광청: 테베레강','https://www.turismoroma.it/en/page/river-tiber'],
 ['vatican-rules','바티칸 박물관: 방문자 유의사항·촬영 규칙','https://www.museivaticani.va/content/museivaticani/en/organizza-visita/consigli-utili.html'],
 ['sistine-history','바티칸 박물관: 시스티나 예배당 역사','https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/cappella-sistina/storia-cappella-sistina.html'],
 ['stpeter-basilica','성 베드로 대성당: 함께 설계한 건축가들','https://www.basilicasanpietro.va/en/faq/who-designed-st-peters-basilica'],
 ['stpeter','성 베드로 대성당: 돔','https://www.basilicasanpietro.va/en/san-pietro/the-dome'],
 ['santangelo','로마시 관광청: 하드리아누스 영묘와 산탄젤로성','https://www.turismoroma.it/en/places/mausoleum-hadrian-saint-angel-castle'],
 ['pantheon','로마시 관광청: 판테온','https://turismoroma.it/en/places/pantheon'],
 ['navona','로마시 관광청: 나보나 광장','https://turismoroma.it/en/places/navona-square'],
 ['pompeii','폼페이 고고학공원: 안티콰리움과 도시 역사','https://pompeiisites.org/en/pompeii-map/antiquarium/'],
 ['amalfi-coast','유네스코 세계유산센터: 아말피 해안','https://whc.unesco.org/en/list/830'],
 ['sorrento','이탈리아 국가관광 포털: 소렌토','https://www.italia.it/en/campania/naples/sorrento'],
 ['mann','MANN: 파르네세 컬렉션','https://www.museoarcheologiconapoli.it/en/portfolio-item/farnese-collection/'],
 ['ovo','나폴리시: 델로보성의 역사','https://comune.napoli.it/casteldellovo'],
 ['underground','Napoli Sotterranea 운영사: 지하 공간의 역사','https://www.napolisotterranea.org/en/'],
 ['naples','유네스코 세계유산센터: 나폴리 역사 중심지','https://whc.unesco.org/en/list/726'],
 ['pizza','유네스코: 나폴리 피자 장인 문화','https://ich.unesco.org/en/RL/art-of-neapolitan-pizzaiuolo-00722'],
 ['eiffel','에펠탑 공식: 건설과 역사','https://toureiffel.paris/fr/le-monument/histoire'],
 ['versailles','베르사유 궁전: 영지의 구성과 역사','https://en.chateauversailles.fr/discover/estate'],
 ['trianon','베르사유 궁전: 트리아농 영지','https://en.chateauversailles.fr/discover/estate/estate-trianon'],
 ['louvre','루브르 기금: 건축유산과 정원','https://www.endowment.louvre.fr/presentation/patrimoine-bati-et-jardins/'],
 ['tuileries','루브르: 왕실 정원에서 공공 공원으로','https://www.louvre.fr/en/explore/the-palace/from-royal-garden-to-public-park'],
 ['champs','파리 관광청: 샹젤리제 역사와 도시의 축','https://parisjetaime.com/article/tout-savoir-sur-les-champs-elysees-a708'],
 ['arc','프랑스 국립기념물센터: 개선문 역사','https://www.paris-arc-de-triomphe.fr/en/discover/history-of-the-arc-de-triomphe'],
 ['notredame','노트르담 대성당: 건축','https://www.notredamedeparis.fr/en/understand/architecture/'],
 ['saintechapelle','프랑스 국립기념물센터: 생트샤펠 역사','https://www.sainte-chapelle.fr/en/discover/history-of-the-sainte-chapelle'],
 ['latin','파리 관광청: 라탱 지구 산책','https://parisjetaime.com/eng/article/timeless-paris-a897'],
 ['luxembourg','프랑스 상원: 뤽상부르 정원 역사','https://jardin.senat.fr/en/history-heritage/history-of-the-garden.html'],
 ['seine','유네스코 세계유산센터: 파리 센강 양안','https://whc.unesco.org/en/list/600'],
 ['beaugrenelle','보그르넬 공식: 접근·운영 안내','https://beaugrenelle-paris.com/en/schedule-access'],
 ['beaugrenelle-owner','보그르넬 운영 개발사 Apsys: 공간 소개','https://www.apsysgroup.com/portfolios/beaugrenelle/'],
 ['capitoline','로마시 관광청: 캄피돌리오 광장','https://turismoroma.it/en/places/piazza-del-campidoglio-capitoline-hill'],
 ['trevi','로마시 관광청: 트레비 분수','https://www.turismoroma.it/en/places/trevi-fountain'],
 ['spanish','로마시 관광청: 스페인 계단','https://turismoroma.it/en/places/spanish-steps'],
 ['versailles-gardens','베르사유 궁전: 정원과 원근법','https://en.chateauversailles.fr/discover/estate/gardens']
].map(([id,title,url])=>({id,title,url}));

// Venue hours are reference information, not planned stop times.
const hoursSources = [
 ['hours-louvre','루브르 공식 운영시간','https://www.louvre.fr/en/visit/hours-admission'],
 ['hours-versailles','베르사유 공식 방문 안내','https://en.chateauversailles.fr/plan-your-visit/practical-information'],
 ['hours-colosseo','콜로세움 고고학공원 공식 운영시간','https://colosseo.it/en/opening-times-and-tickets/'],
 ['hours-vatican','바티칸 박물관 공식 운영시간·휴관일','https://www.museivaticani.va/content/museivaticani/en/info/orari-musei-vaticani.html'],
 ['hours-pompeii','폼페이 고고학공원 공식 계절별 운영시간','https://pompeiisites.org/en/visiting-info/timetables-and-tickets'],
];
SOURCES.push(...hoursSources.map(([id,title,url])=>({id,title,url})));

const romanPark = (opens) => ['hours-colosseo','published-2027',`2027년 1월 1일~2월 15일 ${opens}–16:30`,'15:30','이 기간 1월 1일은 특별 개장. 임시 휴장 공지는 방문 전 재확인.'];
const vaticanHours = ['hours-vatican','published-2027','월~토 08:00–20:00. 매월 마지막 일요일은 예외적으로 09:00–14:00(지정 휴관일 제외).','월~토 18:00 / 마지막 일요일 12:30. 전시실은 폐관 30분 전 퇴실.','일요일 원칙적 휴관(위 예외). 여행 기간 중 2027년 2월 11일 특별 휴관.'];
const venueHours = {
 colosseum: romanPark('08:30'),
 forum: romanPark('09:00'),
 palatine: romanPark('09:00'),
 vatican: vaticanHours,
 sistine: vaticanHours,
 pompeii: ['hours-pompeii','2027-unconfirmed','동절기(10월 15일~3월 15일) 09:00–17:00 / 하절기(3월 16일~10월 14일) 09:00–19:00.','동절기 15:30 / 하절기 17:30.','1월 1일·12월 25일 휴장 원칙(별도 공지 시 예외).'],
 versailles: ['hours-versailles','2027-unconfirmed','궁전 동절기 안내 09:00–17:30. 정원·트리아농 운영시간과 별개.','공식 페이지 간 표기가 달라 재확인 필요.','월요일 및 1월 1일·5월 1일·12월 25일.'],
 louvre: ['hours-louvre','2027-unconfirmed','월·목·토·일 09:00–18:00 / 수·금 09:00–21:00.','폐관 1시간 전. 전시실은 폐관 30분 전부터 퇴실.','화요일 및 1월 1일·5월 1일·12월 25일.'],
};
for (const [id,[sourceId,status,schedule,lastAdmission,closures]] of Object.entries(venueHours)) {
 PLACES[id].openingHours = {sourceId,status,schedule,lastAdmission,closures,checkedOn:'2026-12-30'};
}
