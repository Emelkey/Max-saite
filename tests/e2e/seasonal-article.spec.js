const {test,expect}=require('../helpers/read-only-routing');
const {captureScreenshot}=require('../helpers/capture-screenshot');
test.use({serviceWorkers:'block'});
const route='/blog/yak-pidhotuvaty-sayt-do-chornoyi-pyatnytsi/';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('max_site_consent_v1',JSON.stringify({choice:'necessary',timestamp:Date.now()})));
});

test('seasonal guide has usable checklist, safe CTA and back navigation',async({page,isMobile},testInfo)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(route+'?maxsite_qa=1');
  expect(response.status()).toBe(200);
  await expect(page.locator('h1')).toHaveText('Як підготувати сайт до Чорної п’ятниці: чекліст для бізнесу');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://maxsite.com.ua'+route);
  await expect(page.locator('.article-body')).toContainText('рекомендовані сценарії перевірки');
  await expect(page.locator('table tbody tr')).toHaveCount(6);
  await page.getByRole('link',{name:'Сценарії перевірки',exact:true}).click();
  await expect(page.locator('#checklist')).toBeInViewport();
  await testInfo.attach('seasonal-checklist',{body:await captureScreenshot(page),contentType:'image/png'});
  await page.locator('#cta a.btn').click();
  await expect(page).toHaveURL(/\/obgovoryty-proiekt\/\?format=website$/);
  await page.goBack();await expect(page.locator('h1')).toContainText('Як підготувати сайт');
  if(isMobile){const toggle=page.locator('.nav-toggle');await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','true');await toggle.click();await expect(toggle).toHaveAttribute('aria-expanded','false');}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});
