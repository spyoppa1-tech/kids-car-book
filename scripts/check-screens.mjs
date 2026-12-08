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
  { name: 'tablet-landscape-1024x768', width: 1024, height: 768, minText: 15, minTap: 56 },
  { name: 'tablet-portrait-768x1024', width: 768, height: 1024, minText: 15, minTap: 56 },
  { name: 'tablet-landscape-1180x820', width: 1180, height: 820, minText: 15, minTap: 56 },
  { name: 'phone-360x800', width: 360, height: 800, minText: 14, minTap: 48 },
  { name: 'phone-390x844', width: 390, height: 844, minText: 14, minTap: 48 },
];
const PAGES = ['#/', '#/cars', '#/car/none'];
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
    for (const path of PAGES) {
      await page.goto(BASE + path);
      await page.evaluate(() => document.fonts.ready);
      const where = `${s.name} ${path}`;
      const r = await page.evaluate(({ minText, minTap }) => {
        const out = { overflow: document.documentElement.scrollWidth - window.innerWidth, smallText: [], smallTap: [] };
        const visible = (el) => {
          const b = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return b.width > 0 && b.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && !el.closest('.visually-hidden');
        };
        for (const el of document.querySelectorAll('body *')) {
          if (!visible(el)) continue;
          const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          const fs = parseFloat(getComputedStyle(el).fontSize);
          if (own && fs < minText - 0.01) out.smallText.push(`${el.tagName.toLowerCase()}.${el.className} "${el.textContent.trim().slice(0, 20)}" ${fs}px`);
        }
        for (const el of document.querySelectorAll('a, button, input, [role="button"]')) {
          if (!visible(el)) continue;
          const b = el.getBoundingClientRect();
          if (b.height < minTap - 0.5 && !el.closest('.search')) out.smallTap.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
        }
        return out;
      }, s);
      if (r.overflow > 0) fail(`${where}: 옆으로 ${r.overflow}px 넘침`);
      for (const t of r.smallText) fail(`${where}: 글자 작음 ${t}`);
      for (const t of r.smallTap) fail(`${where}: 버튼 작음 ${t}`);
      if (shotDir && path === '#/') await page.screenshot({ path: `${shotDir}/${s.name}.png` });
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

  await browser.close();
} finally {
  server.kill();
}

if (failures.length) {
  console.error(`화면 점검 실패 ${failures.length}개:`);
  for (const f of failures) console.error('  ✗ ' + f);
  process.exit(1);
}
console.log(`화면 점검 통과 ✓ (${SIZES.length}가지 크기 × ${PAGES.length}개 화면, 부모 모드 3초, 화면 돌리기)`);
