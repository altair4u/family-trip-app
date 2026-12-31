// PUBLIC SYNTHETIC DEMO. No original family itinerary, hotels, flights or bookings.
export const TRIP = {
  "demo": true,
  "travelers": "공개 시연용 가상 여행자 · 실제 가족 일정 아님",
  "startDate": "2099-06-01",
  "endDate": "2099-06-04",
  "hotels": [],
  "flights": [],
  "bookings": [],
  "packing": [
    "휴대폰 배터리 확인",
    "미션·메모 백업 방법 확인"
  ],
  "planningNotice": "모든 날짜와 여행 구성은 기능 시연을 위한 합성 예시입니다. 숙소·항공·예약 정보는 없습니다."
};
export const DAYS = [
  {
    "date": "2099-06-01",
    "city": "로마",
    "title": "시연 1 · 시간대와 탐험 미션",
    "summary": "2099년 날짜는 기능을 보여주기 위한 가상 예시입니다. 실제 여행 계획이 아닙니다.",
    "notes": [
      "미션·메모·사진은 이 브라우저의 시연 전용 저장소에 보관됩니다."
    ],
    "stops": [
      {
        "placeId": "colosseum",
        "time": "09:00",
        "mode": "walk",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "trevi",
        "time": "14:00",
        "mode": "transit",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      }
    ]
  },
  {
    "date": "2099-06-02",
    "city": "폼페이",
    "title": "시연 2 · 출처별 식당 평점",
    "summary": "2099년 날짜는 기능을 보여주기 위한 가상 예시입니다. 실제 여행 계획이 아닙니다.",
    "notes": [
      "미션·메모·사진은 이 브라우저의 시연 전용 저장소에 보관됩니다."
    ],
    "stops": [
      {
        "placeId": "pompeii",
        "time": "10:00",
        "mode": "transit",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "pompeii-lunch",
        "time": "12:00",
        "mode": "walk",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      }
    ]
  },
  {
    "date": "2099-06-03",
    "city": "나폴리",
    "title": "시연 3 · 맛집 후보와 길찾기",
    "summary": "2099년 날짜는 기능을 보여주기 위한 가상 예시입니다. 실제 여행 계획이 아닙니다.",
    "notes": [
      "미션·메모·사진은 이 브라우저의 시연 전용 저장소에 보관됩니다."
    ],
    "stops": [
      {
        "placeId": "spaccanapoli",
        "time": "11:00",
        "mode": "transit",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "pizza",
        "time": "12:00",
        "mode": "walk",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "ovo",
        "time": "16:00",
        "mode": "walk",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      }
    ]
  },
  {
    "date": "2099-06-04",
    "city": "파리",
    "title": "시연 4 · 메모와 사진 앨범",
    "summary": "2099년 날짜는 기능을 보여주기 위한 가상 예시입니다. 실제 여행 계획이 아닙니다.",
    "notes": [
      "미션·메모·사진은 이 브라우저의 시연 전용 저장소에 보관됩니다."
    ],
    "stops": [
      {
        "placeId": "louvre",
        "time": "09:00",
        "mode": "transit",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "tuileries",
        "time": "14:00",
        "mode": "walk",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      },
      {
        "placeId": "notredame",
        "time": "16:00",
        "mode": "transit",
        "note": "선택하면 장소 이야기와 미션을 볼 수 있습니다."
      }
    ]
  }
];
export const PLACES = [
  {
    "id": "colosseum",
    "name": "콜로세움",
    "localName": "Colosseo",
    "city": "로마",
    "kind": "heritage",
    "lat": 41.89021,
    "lon": 12.49223,
    "history": "고대 로마의 원형 경기장입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "아치 모양을 세어 보고 반복되는 형태를 찾아보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "trevi",
    "name": "트레비 분수",
    "localName": "Fontana di Trevi",
    "city": "로마",
    "kind": "monument",
    "lat": 41.9009,
    "lon": 12.4833,
    "history": "조각과 물이 어우러진 로마의 분수입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "물과 조각이 함께 만드는 모습을 말로 묘사해 보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "pompeii",
    "name": "폼페이 유적",
    "localName": "Parco Archeologico di Pompei",
    "city": "폼페이",
    "kind": "heritage",
    "lat": 40.7485,
    "lon": 14.4833,
    "history": "고대 도시의 거리와 건물을 살펴볼 수 있는 유적입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "안전한 관람로에서 오래된 거리의 특징을 하나 찾아보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "pompeii-lunch",
    "name": "폼페이 식사 후보",
    "localName": "식당 미정",
    "city": "폼페이",
    "kind": "meal",
    "lat": null,
    "lon": null,
    "history": "식당을 아직 확정하지 않은 합성 예시입니다. 아래에서 출처별 평점과 길찾기를 살펴보세요.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "메뉴를 함께 보고 알레르기나 식사 선호를 이야기해 보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "spaccanapoli",
    "name": "스파카나폴리",
    "localName": "Spaccanapoli",
    "city": "나폴리",
    "kind": "district",
    "lat": 40.8486,
    "lon": 14.2552,
    "history": "나폴리 옛 도심의 거리 풍경을 살펴보는 예시 장소입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "안전한 곳에 멈춰 거리에서 본 색깔 세 가지를 기록해 보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "pizza",
    "name": "나폴리 피자 식사 후보",
    "localName": "식당 미정",
    "city": "나폴리",
    "kind": "meal",
    "lat": null,
    "lon": null,
    "history": "Google 지도와 웹 검색에서 확인한 식당 후보를 비교해 보는 예시입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "가격과 재료를 확인하고 함께 먹을 메뉴를 골라보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "ovo",
    "name": "나폴리 해안 산책",
    "localName": "Castel dell’Ovo",
    "city": "나폴리",
    "kind": "waterfront",
    "lat": 40.8283,
    "lon": 14.2475,
    "history": "나폴리 해안의 경치를 살펴보는 예시입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "물가와 차도에서 떨어진 안전한 곳에서 풍경을 관찰해 보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "louvre",
    "name": "루브르 박물관",
    "localName": "Musée du Louvre",
    "city": "파리",
    "kind": "museum",
    "lat": 48.8606,
    "lon": 2.3376,
    "history": "여러 시대의 예술 작품을 소장한 박물관입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "좋아하는 작품 하나의 색과 모양을 메모해 보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "tuileries",
    "name": "튈르리 정원",
    "localName": "Jardin des Tuileries",
    "city": "파리",
    "kind": "park",
    "lat": 48.8635,
    "lon": 2.3275,
    "history": "도시 속 정원을 산책하는 시연 장소입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "같은 모양으로 이어진 나무나 길을 찾아보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  },
  {
    "id": "notredame",
    "name": "노트르담 대성당",
    "localName": "Cathédrale Notre-Dame de Paris",
    "city": "파리",
    "kind": "church",
    "lat": 48.853,
    "lon": 2.3499,
    "history": "파리의 역사적인 성당입니다.",
    "meaning": "서로의 관찰을 나누며 장소를 이해하는 시연입니다.",
    "mission": "주변 사람들의 관람을 방해하지 않고 건물의 모양을 살펴보세요.",
    "kidQuestion": "이 장소에서 가장 기억에 남는 것은 무엇인가요?",
    "safety": "운영·입장·촬영 안내를 확인하고, 통행과 다른 방문객의 관람을 방해하지 마세요.",
    "photoAllowed": true,
    "sourceIds": []
  }
];
export const SOURCES = [];
