const {test,expect}=require('../helpers/read-only-routing');
const {captureScreenshot}=require('../helpers/capture-screenshot');
test.use({serviceWorkers:'block'});
const route='/blog/peredacha-saytu-vlasnyku-dostupy-kod-domen/';

test.beforeEach(async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('max_site_consent_v1',JSON.stringify({choice:'necessary',timestamp:Date.now()})));
});

test('all restored blog links support navigation and Back without overflow',async({page})=>{
 const routes=['shcho-vhodyt-u-stvorennya-internet-magazynu-pid-klyuch','skilky-koshtuye-stvorennya-internet-magazynu','yak-vybraty-rozrobnyka-sajtu','yak-zamovyty-sajt-i-ne-vtratyty-groshi'];
 await page.goto('/blog/?maxsite_qa=1');
 for(const slug of routes){
  const path='/blog/'+slug+'/';
  await page.locator('#blog-decision-guides a[href="'+path+'"]').click();
  await expect(page).toHaveURL(new RegExp(path+'$'));
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://maxsite.com.ua'+path);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.goBack();
  await expect(page).toHaveURL(/\/blog\/\?maxsite_qa=1$/);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
