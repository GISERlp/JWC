import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, '..');
const projectDir = path.resolve(frontendDir, '..');
const workflowRoot = path.resolve(projectDir, '..', '..');

const require = createRequire(path.join(workflowRoot, 'package.json'));
const { chromium } = require('playwright');
const { PNG } = require('pngjs');
const pixelmatchPkg = require('pixelmatch');
const pixelmatch = pixelmatchPkg.default || pixelmatchPkg;

const baseUrl = process.argv[2] || 'http://127.0.0.1:4173';
const roundDir = path.join(projectDir, 'qa', 'screenshots', 'round-2-final');
const compareDir = path.join(projectDir, 'qa', 'comparisons');
const videoDir = path.join(projectDir, 'qa', 'videos');
const keyframeDir = path.join(videoDir, 'keyframes');

fs.mkdirSync(compareDir, { recursive: true });
fs.mkdirSync(keyframeDir, { recursive: true });

function toDataUri(filePath) {
  const buf = fs.readFileSync(filePath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

async function composeComparison(browser, { leftPath, rightPath, leftTitle, rightTitle, bannerTitle, outPath }) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 640 }, deviceScaleFactor: 1 });
  const leftUri = toDataUri(leftPath);
  const rightUri = toDataUri(rightPath);

  await page.setContent(`
    <!doctype html>
    <html lang="zh-CN">
      <head>
        <meta charset="utf-8" />
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            width: 1920px;
            background: #0d1b2a;
            color: #f4f6f9;
            font-family: 'Microsoft YaHei', 'Segoe UI', sans-serif;
            padding: 24px 28px 28px;
          }
          .head {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            margin-bottom: 18px;
            padding-bottom: 12px;
            border-bottom: 1px solid rgba(255,255,255,0.16);
          }
          .head h1 { font-size: 20px; font-weight: 700; letter-spacing: 0.02em; }
          .head span { font-size: 13px; color: #eecca2; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
          .col { background: #14263b; border: 1px solid rgba(255,255,255,0.14); padding: 12px; }
          .label {
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 10px;
            color: #e9eef5;
          }
          .label em { font-style: normal; font-size: 12px; color: #9db6d3; }
          img { display: block; width: 100%; height: auto; border: 1px solid rgba(255,255,255,0.12); }
        </style>
      </head>
      <body>
        <div class="head">
          <h1>${bannerTitle}</h1>
          <span>双源对照：左侧为山大本科生院设计参考基线，右侧为兰州大学教务处 V1 独立重建原型（非像素抄袭，品牌与数据完全归属兰大）</span>
        </div>
        <div class="grid">
          <div class="col">
            <div class="label"><span>${leftTitle}</span><em>Design Reference (Source B)</em></div>
            <img src="${leftUri}" />
          </div>
          <div class="col">
            <div class="label"><span>${rightTitle}</span><em>Rebuilt Prototype (Source A + B)</em></div>
            <img src="${rightUri}" />
          </div>
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(200);
  await page.screenshot({ path: outPath, fullPage: true });
  await page.close();
}

function comparePngs(fileA, fileB, diffOutPath) {
  const imgA = PNG.sync.read(fs.readFileSync(fileA));
  const imgB = PNG.sync.read(fs.readFileSync(fileB));
  const { width, height } = imgA;
  const diff = new PNG({ width, height });
  const mismatchedPixels = pixelmatch(imgA.data, imgB.data, diff.data, width, height, {
    threshold: 0.1
  });
  if (diffOutPath) {
    fs.writeFileSync(diffOutPath, PNG.sync.write(diff));
  }
  const totalPixels = width * height;
  return {
    width,
    height,
    totalPixels,
    mismatchedPixels,
    diffRatioPercent: Number(((mismatchedPixels / totalPixels) * 100).toFixed(4))
  };
}

async function run() {
  const browser = await chromium.launch({ headless: true });
  const results = {
    generatedAt: new Date().toISOString(),
    comparisons: [],
    pixelmatchChecks: {},
    video: null
  };

  try {
    // 1. Side-by-side comparison sheets (SDU P0-S live reference vs LZU V1 rebuilt)
    const sduHero = path.join(workflowRoot, 'reports', 'P0_S_WEBSITE_VALIDATION', 'sdu_bkjx', 'retry', 'viewport-1920x1080.png');
    const sduDropdown = path.join(workflowRoot, 'reports', 'P0_S_WEBSITE_VALIDATION', 'sdu_bkjx', 'retry', 'interaction-after.png');
    const lzuHero = path.join(roundDir, 'home-viewport-1920x1080.png');
    const lzuDropdown = path.join(roundDir, 'state-nav-dropdown-1920.png');

    const cmpHeroOut = path.join(compareDir, 'compare-home-1920x1080-sdu-vs-lzu.png');
    await composeComparison(browser, {
      leftPath: sduHero,
      rightPath: lzuHero,
      leftTitle: '山东大学本科生院 · 1920×1080 首屏参考（P0-S 基线）',
      rightTitle: '兰州大学教务处 V1 · 1920×1080 重建首屏（Round 2 Final）',
      bannerTitle: '首屏构图与节奏对照：1920×1080 顶栏 + 全屏 Banner + 四色服务手风琴',
      outPath: cmpHeroOut
    });
    results.comparisons.push(path.relative(projectDir, cmpHeroOut));

    const cmpDropOut = path.join(compareDir, 'compare-dropdown-1920-sdu-vs-lzu.png');
    await composeComparison(browser, {
      leftPath: sduDropdown,
      rightPath: lzuDropdown,
      leftTitle: '山东大学本科生院 · 顶栏二级菜单悬停状态（P0-S）',
      rightTitle: '兰州大学教务处 V1 · 顶栏「机构设置」二级菜单悬停状态',
      bannerTitle: '交互状态对照：顶栏导航二级下拉菜单与视觉层级',
      outPath: cmpDropOut
    });
    results.comparisons.push(path.relative(projectDir, cmpDropOut));

    // 2. Pixelmatch deterministic self-regression + interactive state-change check
    const pmContext = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      reducedMotion: 'reduce'
    });
    const pmPage = await pmContext.newPage();
    await pmPage.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost') || url.startsWith('data:')) {
        route.continue();
      } else {
        route.abort();
      }
    });

    await pmPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await pmPage.waitForTimeout(350);
    const snapA = path.join(compareDir, '_tmp_det_a.png');
    const snapB = path.join(compareDir, '_tmp_det_b.png');
    const snapTab2 = path.join(compareDir, '_tmp_tab2.png');

    await pmPage.screenshot({ path: snapA });
    await pmPage.reload({ waitUntil: 'networkidle' });
    await pmPage.waitForTimeout(350);
    await pmPage.screenshot({ path: snapB });

    await pmPage.locator('.service-bar__item').nth(1).locator('.service-bar__trigger').click();
    await pmPage.waitForTimeout(350);
    await pmPage.screenshot({ path: snapTab2 });

    results.pixelmatchChecks.deterministicReloadSelfCheck = comparePngs(
      snapA,
      snapB,
      path.join(compareDir, 'diff-deterministic-reload.png')
    );
    results.pixelmatchChecks.serviceBarTab1VsTab2 = comparePngs(
      snapB,
      snapTab2,
      path.join(compareDir, 'diff-service-tab1-vs-tab2.png')
    );

    fs.unlinkSync(snapA);
    fs.unlinkSync(snapB);
    fs.unlinkSync(snapTab2);
    await pmContext.close();

    // 3. Record Playwright WebM walkthrough video (1280x720) & convert via ffmpeg
    const videoContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } }
    });
    const vPage = await videoContext.newPage();
    await vPage.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1') || url.startsWith('http://localhost') || url.startsWith('data:')) {
        route.continue();
      } else {
        route.abort();
      }
    });

    await vPage.goto(baseUrl, { waitUntil: 'networkidle' });
    await vPage.waitForTimeout(900);

    // Hover nav dropdown
    await vPage.locator('.portal-nav__item').nth(1).hover();
    await vPage.waitForTimeout(700);
    await vPage.mouse.move(20, 400);
    await vPage.waitForTimeout(350);

    // Switch Service Bar tabs 1 -> 2 -> 3
    await vPage.locator('.service-bar__item').nth(1).locator('.service-bar__trigger').click();
    await vPage.waitForTimeout(750);
    await vPage.locator('.service-bar__item').nth(2).locator('.service-bar__trigger').click();
    await vPage.waitForTimeout(750);

    // Open search dialog and filter
    await vPage.locator('.portal-header__search-btn').click();
    await vPage.waitForTimeout(550);
    await vPage.locator('.search-dialog-box__input').fill('本科教学');
    await vPage.waitForTimeout(750);
    await vPage.keyboard.press('Escape');
    await vPage.waitForTimeout(450);

    // Smooth scroll down across all sections
    await vPage.evaluate(async () => {
      const total = document.body.scrollHeight - window.innerHeight;
      const steps = 14;
      for (let i = 1; i <= steps; i++) {
        window.scrollTo({ top: Math.round((total * i) / steps), behavior: 'smooth' });
        await new Promise((r) => setTimeout(r, 420));
      }
    });
    await vPage.waitForTimeout(600);

    // Click BackToTop
    const backBtn = vPage.locator('.back-to-top');
    if (await backBtn.isVisible()) {
      await backBtn.click();
      await vPage.waitForTimeout(900);
    }

    const rawVideoPath = await vPage.video().path();
    await videoContext.close();

    const finalWebm = path.join(videoDir, 'lzu-portal-v1-walkthrough.webm');
    if (fs.existsSync(finalWebm)) fs.unlinkSync(finalWebm);
    fs.renameSync(rawVideoPath, finalWebm);

    const finalMp4 = path.join(videoDir, 'lzu-portal-v1-walkthrough.mp4');
    const ffmpegBin = fs.existsSync('C:\\Users\\lp\\AppData\\Local\\WinGet\\Links\\ffmpeg.exe')
      ? 'C:\\Users\\lp\\AppData\\Local\\WinGet\\Links\\ffmpeg.exe'
      : 'ffmpeg';

    execFileSync(
      ffmpegBin,
      ['-y', '-i', finalWebm, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', finalMp4],
      { stdio: 'pipe' }
    );

    // Extract keyframes at 0.5 fps (approx 1 frame every 2s)
    for (const oldFile of fs.readdirSync(keyframeDir)) {
      fs.unlinkSync(path.join(keyframeDir, oldFile));
    }
    execFileSync(
      ffmpegBin,
      ['-y', '-i', finalMp4, '-vf', 'fps=0.5', path.join(keyframeDir, 'kf-%02d.png')],
      { stdio: 'pipe' }
    );

    const keyframes = fs.readdirSync(keyframeDir).sort();
    results.video = {
      webm: path.relative(projectDir, finalWebm),
      mp4: path.relative(projectDir, finalMp4),
      keyframes: keyframes.map((k) => path.relative(projectDir, path.join(keyframeDir, k)))
    };
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(compareDir, 'pixelmatch-report.json'), JSON.stringify(results, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(results, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
