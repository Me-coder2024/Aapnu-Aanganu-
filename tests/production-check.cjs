const {chromium,expect}=require('@playwright/test');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const page=await b.newPage({baseURL:process.env.CHECK_URL||'http://localhost:3012'});
await page.addInitScript(()=>localStorage.setItem('aa-consent','no'));
await page.goto('/');
for(const width of [320,390,684,768,1440]){
await page.setViewportSize({width,height:900});
await page.evaluate(()=>document.fonts.ready);
const a=await page.locator('.hero-bottom a').boundingBox(),s=await page.locator('.hero-bottom svg').boundingBox();
expect(s.x+s.width/2).toBeCloseTo(a.x+a.width/2,0);
expect(s.y+s.height/2).toBeCloseTo(a.y+a.height/2,0);
expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
console.log(width,'centered');if(width===390)await page.locator('.hero-bottom a').screenshot({path:'artifacts/arrow.png'});
}
await page.locator('.hero-bottom a').click();await expect(page).toHaveURL(/#farm$/);
await page.goto('/admin/users');await expect(page).toHaveURL(/admin\/login/);
await expect(page.getByRole('button',{name:'Continue with Google'})).toBeVisible();
console.log('Login and redirect passed');
}finally{await b.close()}})()
