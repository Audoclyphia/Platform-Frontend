const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const BASE_URL = 'http://localhost:3000/debug/logo';
const OUTPUT_DIR = path.join(__dirname, 'screenshots');
const OUTPUT_NAME = 'logo_animation.webm';

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR);
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    recordVideo: { 
      dir: OUTPUT_DIR, 
      size: { width: 600, height: 200 } 
    },
    viewport: { width: 600, height: 200 }
  });
  const page = await context.newPage();

  try {
    await page.goto(BASE_URL);
    await page.waitForTimeout(2000); // Wait for fonts/load

    // Find the logo and its position
    const logo = page.locator('#logo-xl');
    await logo.scrollIntoViewIfNeeded();
    const box = await logo.boundingBox();

    if (box) {
        // Center the logo in the small viewport
        await page.evaluate((b) => {
            window.scrollTo(b.x - 100, b.y - 50);
        }, box);
    }

    await page.waitForTimeout(1000);

    // Hover animation
    console.log('Hovering...');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
    await page.waitForTimeout(2000);
    
    console.log('Moving away...');
    await page.mouse.move(0, 0, { steps: 20 });
    await page.waitForTimeout(2000);

  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    await context.close();
    const video = page.video();
    if (video) {
      const src = await video.path();
      const dest = path.join(OUTPUT_DIR, OUTPUT_NAME);
      fs.copyFileSync(src, dest);
      console.log('Video saved to:', dest);
    }
    await browser.close();
  }
})();
