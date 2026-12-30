export function renderQaTrip({observe, currentUser, result, read}) {
  let generation = 0;
  return observe(async user => {
    const ticket = ++generation;
    const show = text => {
      if (ticket === generation && currentUser() === user) result.textContent = text;
    };
    if (!user) return show('로그인하면 테스트 일정 제목을 표시합니다.');
    show('테스트 일정을 불러오는 중…');
    try {
      const snap = await read('trips', 'qa-sample');
      if (!snap.exists()) return show('테스트 일정 문서가 없습니다.');
      const {title, date, place} = snap.data() ?? {};
      const text = [typeof title === 'string' && title.trim() ? title : '테스트 일정 제목이 없습니다.'];
      for (const [label, value] of [['날짜', date], ['장소', place]]) {
        if (typeof value === 'string' && value.trim()) text.push(`${label}: ${value.trim()}`);
      }
      show(text.join(' · '));
    } catch (error) {
      show(error?.code === 'permission-denied' ? '테스트 일정 읽기 권한이 없습니다.' : '테스트 일정을 불러오지 못했습니다.');
    }
  });
}
