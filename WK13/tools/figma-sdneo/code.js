// 선택한 프레임(없으면 현재 페이지) 안의 Noto Sans KR 글자를 Apple SD Gothic Neo로 바꾼다.
// 데스크톱 피그마에서 실행해야 PC에 설치된 Apple SD Gothic Neo가 보인다.
// Windows에 설치된 파일은 굵기마다 이름이 따로라(AppleSDGothicNeoR00, SB00 ...) 두 가지 이름을 모두 찾는다.
// 영문·숫자(SF Pro)는 건드리지 않는다.

// Noto Sans KR 굵기 → Apple SD Gothic Neo 굵기 (Bold는 프로토타입에서 '굵게(600)'로 쓴 것이라 SemiBold로 맞춘다)
const WEIGHT = {
  Thin: 'T', Light: 'L', DemiLight: 'L', Regular: 'R', Medium: 'M', Bold: 'SB', Black: 'H'
};
const STYLE_NAME = { UL: 'UltraLight', T: 'Thin', L: 'Light', R: 'Regular', M: 'Medium', SB: 'SemiBold', B: 'Bold', EB: 'ExtraBold', H: 'Heavy' };

async function main() {
  const fonts = await figma.listAvailableFontsAsync();
  const has = (family, style) => fonts.some(f => f.fontName.family === family && f.fontName.style === style);
  // 굵기 기호(R, SB ...) → 실제로 쓸 수 있는 글꼴 이름
  const resolve = (w) => {
    const a = { family: 'Apple SD Gothic Neo', style: STYLE_NAME[w] };
    if (has(a.family, a.style)) return a;
    const b = { family: 'AppleSDGothicNeo' + w + '00', style: 'Regular' };
    if (has(b.family, b.style)) return b;
    const c = fonts.find(f => f.fontName.family === 'AppleSDGothicNeo' + w + '00');
    return c ? c.fontName : null;
  };

  const roots = figma.currentPage.selection.length ? figma.currentPage.selection : [figma.currentPage];
  const texts = [];
  for (const r of roots) {
    if (r.type === 'TEXT') texts.push(r);
    if ('findAllWithCriteria' in r) texts.push(...r.findAllWithCriteria({ types: ['TEXT'] }));
  }

  let changed = 0, nodes = 0;
  const missing = new Set();
  for (const t of texts) {
    if (t.hasMissingFont) continue;
    const segs = t.getStyledTextSegments(['fontName']);
    const todo = segs.filter(s => s.fontName.family === 'Noto Sans KR');
    if (!todo.length) continue;
    // 바꾸기 전에 이 글자 노드의 지금 글꼴을 모두 불러온다
    await Promise.all(segs.map(s => figma.loadFontAsync(s.fontName)));
    let touched = false;
    for (const s of todo) {
      const w = WEIGHT[s.fontName.style] || 'R';
      const target = resolve(w) || resolve('R');
      if (!target) { missing.add(s.fontName.style); continue; }
      await figma.loadFontAsync(target);
      t.setRangeFontName(s.start, s.end, target);
      changed++; touched = true;
    }
    if (touched) nodes++;
  }

  const msg = missing.size
    ? `Apple SD Gothic Neo를 찾지 못했습니다(${[...missing].join(', ')}). 데스크톱 앱에서 실행했는지 확인하세요.`
    : `글자 ${nodes}개, 구간 ${changed}곳을 Apple SD Gothic Neo로 바꿨습니다.`;
  figma.closePlugin(msg);
}

main().catch(e => figma.closePlugin('오류: ' + (e && e.message ? e.message : e)));
