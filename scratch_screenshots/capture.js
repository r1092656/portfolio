const puppeteer = require('puppeteer');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const projects = [
  { name: 'testdiana', dir: 'c:\\Users\\talia\\Desktop\\testdiana', port: 5173 },
  { name: 'lakisha', dir: 'c:\\Users\\talia\\Desktop\\lakisha', port: 5174 },
  { name: 'snackpoint', dir: 'c:\\Users\\talia\\Desktop\\snackpoint', port: 5175 }
];

const routes = [
  { path: '/', name: 'home' },
  { path: '/dashboard', name: 'dashboard' },
  { path: '/booking', name: 'booking' },
  { path: '/admin', name: 'admin' },
  { path: '/services', name: 'services' },
  { path: '/menu', name: 'menu' },
  { path: '/login', name: 'login' },
  { path: '/profile', name: 'profile' }
];

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function run() {
  const browser = await puppeteer.launch({ headless: 'new' });

  for (const project of projects) {
    console.log(`Starting ${project.name} on port ${project.port}...`);
    
    const serverProcess = spawn('npm', ['run', 'dev', '--', '--port', project.port.toString()], {
      cwd: project.dir,
      shell: true
    });

    // Wait for server to start
    await delay(3000);
    
    const outDir = path.join('c:\\Users\\talia\\Desktop\\portfolio\\assets\\projects', project.name);
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    let successfulScreenshots = 0;

    for (const route of routes) {
      if (successfulScreenshots >= 8) break; // limit to 8 max
      
      const url = `http://localhost:${project.port}${route.path}`;
      try {
        console.log(`Navigating to ${url}`);
        const response = await page.goto(url, { waitUntil: 'networkidle2', timeout: 5000 });
        
        // Let's assume if status is 200 it's good, or since it's an SPA it might always return 200.
        // We'll take a screenshot and look at the file size or assume it's fine.
        
        // Wait a bit for animations/content
        await delay(1000);
        
        const screenshotPath = path.join(outDir, `${route.name}.png`);
        await page.screenshot({ path: screenshotPath });
        console.log(`Saved screenshot: ${screenshotPath}`);
        successfulScreenshots++;
      } catch (e) {
        console.log(`Failed or timed out for ${url}`);
      }
    }

    await page.close();

    console.log(`Stopping ${project.name}...`);
    serverProcess.kill();
  }

  await browser.close();
  console.log('All done!');
}

run().catch(console.error);
