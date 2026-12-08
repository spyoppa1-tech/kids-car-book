// Screen check for PROMPT 9 / 순서도 공통 마무리:
//   - no sideways scrolling, text not smaller than the minimum, buttons big enough
//   - the parent button needs a full 3-second press
//   - turning the tablet keeps what was typed
// Usage: npm run build && node scripts/check-screens.mjs [screenshot-folder]
import { createRequire } from 'node:module';
// Uses the Playwright already on the machine (not a project dependency).
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const SIZES = [
  { name: 'tablet-landscape-1024x768', width: 1024, height: 768, minText: 15, minTap: 56, minBadge: 32 },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024, minText: 15, minTap: 56, minBadge: 32 },
  { name: 'tablet-landscape-1180x820', width: 1180, height: 820, minText: 15, minTap: 56, minBadge: 32 },
  { name: 'phone-360x800', width: 360, height: 800, minText: 14, minTap: 48, minBadge: 26 },
  { name: 'phone-390x844', width: 390, height: 844, minText: 14, minTap: 48, minBadge: 26 },
];
const PAGES = [
  ['home', '#/'],
  ['list', '#/cars'],
  ['search', '#/cars?q=%E3%85%8B%E3%84%B4%E3%85%82&rows=3'],
  ['none', '#/cars?q=%EB%B0%94%EB%82%98%EB%82%98'],
  ['brand', '#/find/brand'],
  ['shape', '#/find/shape'],
  ['seats', '#/find/seats'],
  ['missing', '#/car/none'],
  ['detail-4rows', '#/car/kia-carnival-2027-9p'],
  ['detail-1row', '#/car/bmw-z4-g29-lci-2p'],
  ['detail-sorento', '#/car/kia-sorento-2027-7p'],
  ['words', '#/words'],
  ['compare', '#/compare?ids=kia-carnival-2027-9p,bmw-z4-g29-lci-2p,kia-sorento-2027-5p,hyundai-palisade-2027-7p,kia-ev9-2026-6p'],
  ['compare-side', '#/compare?ids=kia-carnival-2027-9p,bmw-z4-g29-lci-2p,kia-sorento-2027-5p,hyundai-palisade-2027-7p,kia-ev9-2026-6p'],
  ['compare-table', '#/compare?ids=kia-carnival-2027-9p,bmw-z4-g29-lci-2p,kia-sorento-2027-5p,hyundai-palisade-2027-7p,kia-ev9-2026-6p&view=table'],
  ['favorites', '#/favorites'],
  ['quiz', '#/quiz'],
  ['stamps', '#/stamps'],
];
const FIVE = 'kia-carnival-2027-9p,bmw-z4-g29-lci-2p,kia-sorento-2027-5p,hyundai-palisade-2027-7p,kia-ev9-2026-6p';
// Kid mode may use only the kid words of the glossary (PROMPT 3.1, 13.1).
const HARD_WORDS = ['전장', '전폭', '전고', '휠베이스', '축간거리', '세그먼트', '차급', '승차 정원', '시트', '단종', '공차중량', '윤거'];
const PORT = 4179;
const BASE = `http://localhost:${PORT}/kids-car-book/`;
const shotDir = process.argv[2];
if (shotDir) mkdirSync(shotDir, { recursive: true });

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const failures = [];
const fail = (m) => failures.push(m);

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(BASE)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('preview server did not start');
}

try {
  await waitForServer();
  const browser = await chromium.launch();

  for (const s of SIZES) {
    const page = await browser.newPage({ viewport: { width: s.width, height: s.height }, hasTouch: s.width < 600 });
    let current = '';
    page.on("pageerror", (e) => { console.error(`오류 ${s.name} ${current}: ${e.message}`); fail(`${s.name} ${current}: 화면 오류 ${e.message}`); });
    for (const [label, path] of PAGES) {
      current = label;
      await page.goto(BASE + path);
      await page.evaluate(() => document.fonts.ready);
      // Phones fold the chips; open them so they get checked too.
      if (label === 'list' && s.width < 600) await page.click('.filter-toggle');
      if (label === 'compare-side') await page.getByRole('button', { name: '나란히 보기' }).click();
      const where = `${s.name} ${label}`;
      // Open every "더 자세히 보기" so folded text is checked too.
      await page.evaluate(() => document.querySelectorAll('details').forEach((d) => (d.open = true)));
      const r = await page.evaluate(({ minText, minTap, minBadge, hardWords }) => {
        const out = { overflow: document.documentElement.scrollWidth - window.innerWidth, smallText: [], smallTap: [], badge: [], clipped: [], decimals: [], hard: [] };
        const text = document.querySelector('main')?.innerText ?? '';
        out.decimals = text.match(/\d\.\d/g) ?? [];
        out.hard = hardWords.filter((w) => text.includes(w));
        // Words drawn inside pictures scale with the picture: measure how big they really are.
        for (const el of document.querySelectorAll('main svg text')) {
          const h = el.getBoundingClientRect().height;
          if (h && h / 1.25 < minText - 0.5) out.smallText.push(`svg "${el.textContent}" 약 ${Math.round(h / 1.25)}px`);
        }
        // "○열 · ○인승" must stay big everywhere on the page (PROMPT 9.3); the autocomplete is a short preview.
        for (const el of document.querySelectorAll('main .pill, main .badge')) {
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (fs < minBadge - 0.01) out.badge.push(`"${el.textContent.trim()}" ${fs}px`);
        }
        for (const el of document.querySelectorAll('.car-card, .tile, .chip')) {
          if (el.scrollWidth > el.clientWidth + 1) out.clipped.push(`"${el.textContent.trim().slice(0, 20)}" ${el.scrollWidth}>${el.clientWidth}`);
        }
        const visible = (el) => {
          const b = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.visually-hidden');
        };
        for (const el of document.querySelectorAll('body *')) {
          if (!visible(el)) continue;
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (own && el.tagName !== 'text' && fs < minText - 0.01) out.smallText.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 20)}" ${fs}px`);
        }
        for (const el of document.querySelectorAll('a, button, input, [role="button"]')) {
          if (!visible(el)) continue;
          const b = (el.tagName === 'INPUT' && el.closest('label') ? el.closest('label') : el).getBoundingClientRect();
          if (b.height < minTap - 0.5 && !el.closest('.search')) out.smallTap.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
        }
        return out;
      }, { ...s, hardWords: HARD_WORDS });
      if (r.overflow > 0) fail(`${where}: 옆으로 ${r.overflow}px 넘침`);
      for (const t of r.smallText) fail(`${where}: 글자 작음 ${t}`);
      for (const t of r.smallTap) fail(`${where}: 버튼 작음 ${t}`);
      for (const t of r.badge) fail(`${where}: 좌석 배지 작음 ${t}`);
      for (const t of r.clipped) fail(`${where}: 칸 밖으로 넘침 ${t}`);
      if (r.decimals.length) fail(`${where}: 아이 화면에 소수 ${r.decimals.join(', ')}`);
      if (r.hard.length) fail(`${where}: 아이 화면에 어려운 말 ${r.hard.join(', ')}`);
      if (shotDir) await page.screenshot({ path: `${shotDir}/${s.name}-${label}.png`, fullPage: label !== 'home' });
    }
    await page.close();
  }

  // Parent button: letting go early cancels, a full 3 seconds opens parent mode.
  {
    const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
    await page.goto(BASE + '#/');
    const btn = page.getByRole('button', { name: /엄마·아빠 모드/ });
    const box = await btn.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(1500);
    await page.mouse.up();
    if (await page.locator('.mode-strip').count()) fail('1.5초만 눌렀는데 부모 모드가 열림');
    await page.mouse.down();
    await page.waitForTimeout(3300);
    await page.mouse.up();
    if (!(await page.locator('.mode-strip').count())) fail('3초 눌렀는데 부모 모드가 열리지 않음');
    await page.getByRole('button', { name: /아이 모드로/ }).click();
    if (await page.locator('.mode-strip').count()) fail('아이 모드로 돌아가지 않음');
    await page.close();
  }

  // Turning the tablet keeps what was typed.
  {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    await page.goto(BASE + '#/');
    await page.fill('#search-input', '카니발');
    await page.setViewportSize({ width: 768, height: 1024 });
    if ((await page.inputValue('#search-input')) !== '카니발') fail('화면을 돌렸더니 입력한 글자가 사라짐');
    await page.close();
  }

  // 1-5 completion: "ㅋㄴㅂ" finds Carnival, and the 3열 chip keeps only 3-row cars.
  for (const size of [{ width: 1180, height: 820 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport: size, hasTouch: size.width < 600 });
    const where = `${size.width}px 검색`;
    await page.goto(BASE + '#/');
    await page.fill('#search-input', 'ㅋㄴㅂ');
    const suggestion = page.locator('.suggest-item').first();
    if (!(await suggestion.count()) || !(await suggestion.textContent()).includes('카니발')) fail(`${where}: 자동완성에 카니발이 없음`);
    await page.press('#search-input', 'Enter');
    await page.waitForURL(/#\/cars\?q=/);
    const names = await page.locator('.car-card-name').allTextContents();
    if (!names.length || !names.every((n) => n.includes('카니발'))) fail(`${where}: "ㅋㄴㅂ" 결과가 카니발만이 아님: ${names.join(', ')}`);
    if (size.width < 600) await page.click('.filter-toggle');
    await page.getByRole('button', { name: '3열', exact: true }).click();
    await page.waitForURL(/rows=3/, { timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(100);
    const pills = await page.locator('.car-card .pill-rows').allTextContents();
    if (!pills.length || !pills.every((p) => p === '3열')) fail(`${where}: 3열 칩을 눌러도 다른 차가 남음: ${pills.join(', ')}`);
    if (!page.url().includes('rows=3')) fail(`${where}: 고른 칩이 주소에 남지 않음`);
    await page.reload();
    if ((await page.locator('.car-card .pill-rows').count()) !== pills.length) fail(`${where}: 새로고침하면 고른 칩이 사라짐`);
    if (size.width < 600) await page.click('.filter-toggle');
    await page.getByRole('button', { name: '3열', exact: true }).click();
    if (page.url().includes('rows=3')) fail(`${where}: 칩을 다시 눌러도 꺼지지 않음`);
    await page.close();
  }

  // 1-6: "내 키로 재 보기" — enter a height once, it stays after a refresh, and no decimals appear.
  {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    await page.goto(BASE + '#/car/kia-carnival-2027-7p');
    const byMe = page.locator('.by-me');
    if (!(await byMe.textContent()).includes('어른 침대')) fail('키가 없을 때 침대와 비교하지 않음');
    await page.getByRole('button', { name: '내 키로 재 보기' }).click();
    await page.fill('#my-height', '12');
    await page.getByRole('button', { name: '저장' }).click();
    if (!(await page.locator('.by-me-wrong').count())) fail('잘못된 키(12cm)를 받아들임');
    await page.fill('#my-height', '125');
    await page.getByRole('button', { name: '저장' }).click();
    await page.reload();
    const t = await byMe.textContent();
    if (!t.includes('내 키 4명을 눕힌 만큼') || !t.includes('53cm 커요')) fail(`내 키 비교 문장이 이상함: ${t}`);
    if (/\d\.\d/.test(t)) fail('내 키 비교에 소수가 나옴');
    await page.close();
  }

  // Parent mode: official words next to kid words, meters, and sources on the detail page.
  {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(BASE + '#/');
    await page.evaluate(() => sessionStorage.setItem('kcb.parentMode', '1'));
    await page.goto(BASE + '#/car/kia-ev9-2026-7p');
    await page.reload();
    const text = await page.locator('main').innerText();
    for (const w of ['차 길이 (전장)', '출처', '약 5.0m', '확인 상태']) if (!text.includes(w)) fail(`부모 모드 상세에 "${w}"이 없음`);
    if (errors.length) fail(`부모 모드 오류: ${errors.join('; ')}`);
    if (shotDir) await page.screenshot({ path: `${shotDir}/parent-detail.png`, fullPage: true });
    await page.close();
  }

  // 1-7: compare basket stops at five; 5 / 3 / 2 cars per screen; crowns; table; favorites survive a refresh.
  for (const { width, height, per } of [
    { width: 1180, height: 820, per: 5 },
    { width: 768, height: 1024, per: 3 },
    { width: 390, height: 844, per: 2 },
  ]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 });
    const where = `${width}px 비교`;
    await page.goto(BASE + '#/cars?sort=big');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const add = page.getByRole('button', { name: '+ 비교' });
    for (let i = 0; i < 6; i++) await add.first().click();
    if (!(await page.locator('.notice.on').textContent()).includes('5대까지만')) fail(`${where}: 6번째 차에 안내가 없음`);
    if ((await page.locator('.basket-count').textContent()).trim().replace('비교 바구니에 ', '') !== '5/5') fail(`${where}: 바구니가 5/5가 아님`);
    await page.getByRole('link', { name: '비교하기' }).click();
    await page.waitForURL(/compare\?ids=/);
    await page.locator('.seat-card').first().waitFor();
    const cards = await page.locator('.seat-card').count();
    if (cards !== per) fail(`${where}: 한 화면에 ${per}대가 아니라 ${cards}대`);
    if (per < 5) {
      await page.getByRole('button', { name: '다음 차 보기' }).click();
      if (!(await page.locator('.pager-text').textContent()).includes('/ 5대')) fail(`${where}: 넘겨 보기가 안 됨`);
    }
    if (!(await page.locator('.crowns').textContent()).includes('제일 긴 차')) fail(`${where}: 왕관이 없음`);
    if ((await page.locator('.sil-pictures path').count()) !== 5) fail(`${where}: 실루엣이 5대가 아님`);
    await page.getByRole('tab', { name: '숫자로 보기' }).click();
    await page.locator('.compare-table').waitFor();
    const cols = await page.locator('.compare-table thead th').count();
    if (cols !== per + 1) fail(`${where}: 표 열이 ${per}대가 아님 (${cols - 1})`);
    const before = await page.locator('.compare-table tbody tr').count();
    await page.getByRole('button', { name: '다른 것만 보기' }).click();
    await page.waitForTimeout(150);
    const after = await page.locator('.compare-table tbody tr').count();
    if (!(after < before)) fail(`${where}: 다른 것만 보기가 줄을 숨기지 않음`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) fail(`${where}: 표가 옆으로 ${over}px 넘침`);
    // Favorites
    await page.goto(BASE + '#/car/kia-carnival-2027-7p');
    await page.getByRole('button', { name: /즐겨찾기에 넣기/ }).first().click();
    await page.goto(BASE + '#/favorites');
    await page.reload();
    const fav = await page.locator('.car-card-name').allTextContents();
    if (!fav.some((n) => n.includes('카니발'))) fail(`${where}: 즐겨찾기가 새로고침 뒤 사라짐`);
    if (shotDir) await page.screenshot({ path: `${shotDir}/flow-${width}.png`, fullPage: true });
    await page.close();
  }

  // Stage 2: five quiz questions then a score; "봤어요!" keeps only a date and survives a refresh;
  // a parent can turn play off.
  for (const size of [{ width: 1024, height: 768 }, { width: 360, height: 800 }]) {
    const page = await browser.newPage({ viewport: size, hasTouch: size.width < 600 });
    const where = `${size.width}px 놀이`;
    await page.goto(BASE + '#/');
    await page.evaluate(() => localStorage.clear());
    await page.goto(BASE + '#/quiz');
    for (let i = 0; i < 5; i++) {
      await page.locator('.quiz-option').first().click();
      const result = await page.locator('.quiz-result').textContent();
      const right = result.includes('맞았어요');
      if (!right && !(await page.getByRole('link', { name: '이 차 자세히 보기' }).count())) fail(`${where}: 틀렸을 때 자세히 보기 버튼이 없음`);
      if (/\d\.\d/.test(result)) fail(`${where}: 퀴즈에 소수`);
      await page.getByRole('button', { name: i < 4 ? '다음 문제' : '점수 보기' }).click();
    }
    if (!(await page.locator('h1').textContent()).includes('5문제 중')) fail(`${where}: 5문제 뒤 점수가 나오지 않음`);
    if (await page.locator('.quiz-option').count()) fail(`${where}: 5문제 뒤에도 문제가 이어짐`);

    await page.goto(BASE + '#/car/kia-sorento-2027-6p');
    await page.getByRole('button', { name: /봤어요! 도장 찍기/ }).click();
    await page.reload();
    if (!(await page.locator('.stamp-done').textContent()).match(/\d+월 \d+일에 봤어요/)) fail(`${where}: 도장이 새로고침 뒤 사라짐`);
    const stored = await page.evaluate(() => localStorage.getItem('kcb.stamps'));
    if (!/^\[\{"id":"kia-sorento-2027-6p","date":"\d{4}-\d{2}-\d{2}"\}\]$/.test(stored)) fail(`${where}: 도장에 날짜 말고 다른 것이 저장됨: ${stored}`);
    await page.goto(BASE + '#/stamps');
    if (!(await page.locator('h1').textContent()).includes('본 차 1대')) fail(`${where}: 도장판에 본 차가 없음`);
    if (shotDir) await page.screenshot({ path: `${shotDir}/stamps-${size.width}.png`, fullPage: true });

    // Parent turns play off.
    await page.evaluate(() => sessionStorage.setItem('kcb.parentMode', '1'));
    await page.goto(BASE + '#/');
    await page.reload();
    await page.getByRole('checkbox', { name: /놀이 기능/ }).uncheck();
    await page.getByRole('button', { name: /아이 모드로/ }).click();
    await page.goto(BASE + '#/quiz');
    if (!(await page.locator('h1').textContent()).includes('놀이 시간이 아니에요')) fail(`${where}: 놀이를 꺼도 퀴즈가 나옴`);
    await page.goto(BASE + '#/car/kia-sorento-2027-6p');
    if (await page.locator('.stamp-btn, .stamp-done').count()) fail(`${where}: 놀이를 꺼도 봤어요 버튼이 나옴`);
    await page.close();
  }

  await browser.close();
} finally {
  server.kill();
}

if (failures.length) {
  console.error(`화면 점검 실패 ${failures.length}개:`);
  for (const f of failures) console.error('  ✗ ' + f);
  process.exit(1);
}
console.log(`화면 점검 통과 ✓ (${SIZES.length}가지 크기 × ${PAGES.length}개 화면, 부모 모드 3초, 화면 돌리기, ㅋㄴㅂ 검색 + 3열 칩, 소수·어려운 말 없음, 내 키로 재 보기, 비교 5/3/2대·왕관·표, 즐겨찾기, 퀴즈 5문제·도장·놀이 끄기)`);
