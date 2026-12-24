import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
const project = fileURLToPath(new URL('../', import.meta.url));
const port = 4183;
const server = spawn(process.execPath,['scripts/serve.mjs','dist'], {cwd:project,env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
let browser;
try {
  await new Promise((resolve,reject) => {
    server.once('error',reject);
    server.once('exit',code=>reject(new Error('Server stopped: '+code)));
    server.stdout.once('data',resolve);
  });
  const installed = [chromium.executablePath(),'/usr/bin/chromium','/usr/bin/google-chrome'].find(existsSync);
  browser = await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH || installed,
    headless:true,
    args: ['--no-sandbox']
  });
  for (const legacy of [false,true]) {
    const context = await browser.newContext({viewport:{width:390,height:844},hasTouch:legacy,deviceScaleFactor:1});
    const page = await context.newPage();
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())});
    await page.addInitScript(({legacy})=>{
      localStorage.setItem('picnic.jump.2027.v1',JSON.stringify({
        best:8006,attempts:3,wish:6,collection:Array.from({length:52},(_,i)=>i),
        awards:['first','six','star','paws','gift','legend','collector'],
        fruit:77,sound:false,intro:true,title:'Честными лапками'
      }));
      if(legacy){
        delete Array.prototype.at;
        delete Element.prototype.replaceChildren;
        delete window.PointerEvent;
        Object.defineProperty(window,'ontouchstart',{value:null,configurable:true});
      }
    },{legacy});
    await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'load'});
    await page.locator('#myWish').waitFor({state:'visible'});
    assert.match(await page.locator('#myWish').textContent(),/52\/60/);
    assert.match(await page.locator('#record').textContent(),/8006/);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('picnic.jump.2027.v1')).fruit),77);
    await page.locator('#myWish').click();
    assert.equal(await page.locator('#albumGrid .album-slot').count(),60);
    await page.locator('#albumGrid button').first().click();
    await page.locator('#postcard').waitFor({state:'visible'});
    // Go home via the back-to-album button, then the album's menu button.
    await page.getByRole('button',{name:'К коллекции',exact:false}).count().then(async count=>{
      if(count)await page.getByRole('button',{name:'К коллекции',exact:false}).first().click();
      else await page.locator('#box button').last().click();
    });
    if(await page.locator('#albumGrid').count())await page.locator('#box button').last().click();
    await page.locator('#start').click();
    await page.locator('#hud').waitFor({state:'visible'});
    if(legacy) {
      const handled = await page.evaluate(()=>{
        const results=[];
        const canvas=document.querySelector('#world');
        for(const [type,x] of [['touchstart',20],['touchmove',350],['touchend',350]]){
          const touch=new Touch({identifier:1,target:canvas,clientX:x,clientY:200});
          results.push(!canvas.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,changedTouches:[touch]})));
        }
        return results;
      });
      assert.deepEqual(handled,[true,true,false]);
    }else{
      await page.keyboard.down('ArrowRight');await page.waitForTimeout(100);await page.keyboard.up('ArrowRight');
    }
    await page.locator('#pause').click();
    assert.match(await page.locator('#heading').textContent(),/Пауза|Высота/);
    const stored=await page.evaluate(()=>JSON.parse(localStorage.getItem('picnic.jump.2027.v1')));
    assert.equal(stored.collection.length,52);
    assert.equal(stored.awards.includes('collector'),false);
    // A real random map may award a mandarin while the test plays.
    assert.ok(stored.fruit>=77);
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS:',legacy?'simulated legacy touch / missing APIs':'Chromium', 'bundle, album, postcard, start, pause, saved data.');
  }
} finally {
  if(browser)await browser.close();
  server.kill();
}
