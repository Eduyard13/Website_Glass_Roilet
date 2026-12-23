import {pathToFileURL} from 'node:url';
import {execFileSync} from "node:child_process";
import {writeFileSync,unlinkSync,readFileSync} from "node:fs";
import assert from "node:assert/strict";

export function checkControls(page){
 const guide=page.match(/<section class="catalogEducation"[^>]*>.*?<\/section>/s)[0];
 const app=readFileSync('app.js','utf8');
 const start=app.indexOf('all("[data-catalog-education]")');
 const setup=app.slice(start,app.indexOf('\n});',start)+4);
 const fixture='dist/check-controls.html';
 try{
 writeFileSync(fixture,`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="engineering/controls.css"><link rel="stylesheet" href="engineering/play.css"><link rel="stylesheet" media="(max-width:1024px)" href="mobile-touch.css"><main>${guide}</main>
 <script>
 const all=q=>[...document.querySelectorAll(q)];
 ${setup}
 window.onload=()=>{
 for(const tab of all('[data-guide-tab]')){
  tab.click();
  if(tab.getAttribute('aria-selected')!=='true'||document.getElementById(tab.getAttribute('aria-controls')).hidden)return;
 }
 document.querySelector('#guide-tab-drive').click();
 const grids=all('.ciGrid');
 const cols=grids.map(g=>getComputedStyle(g).gridTemplateColumns.split(' ').length);
 if(grids.some(g=>g.scrollWidth>g.clientWidth+1))return;
 for(const grid of grids){
  const cards=[...grid.children];
  if(innerWidth>980 && cards.some(c=>c.offsetHeight!==cards[0].offsetHeight))return;
 }
 for(const demo of all('.ciDemo')){
  if(demo.querySelector('span').textContent||getComputedStyle(demo.querySelector('span')).fontSize!=='0px')return;
  demo.click();
  if(!demo.getAttribute('aria-label').startsWith('Остановить')||getComputedStyle(demo.querySelector('span')).display!=='none')return;
  demo.click();
  if(!demo.getAttribute('aria-label').startsWith('Показать'))return;
 }
 document.body.setAttribute('data-layout',cols.join('-'));
 };
 </script>`);
 for(const [width,cols] of [[375,'1-1'],[820,'1-1'],[1440,'3-2']]){
 const html=execFileSync('google-chrome',['--headless','--disable-gpu','--disable-dev-shm-usage','--window-size='+width+',900','--dump-dom',pathToFileURL(fixture).href],{encoding:'utf8',timeout:30000,maxBuffer:2e6});
 assert(html.includes('data-layout="'+cols+'"'),'Controls layout at '+width);
 }
 }finally{unlinkSync(fixture)}
}
