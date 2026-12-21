import {pathToFileURL} from 'node:url';
import {execFileSync} from "node:child_process";
import {writeFileSync,unlinkSync,readFileSync} from "node:fs";
import assert from "node:assert/strict";

// Isolate the built company section. No requests to the production site.
export function checkParts(company){
 const section=company.match(/<section class="companyTechnology"[^>]*>[^]*?<\/section>/)[0];
 const fixture='dist/check-parts.html';
 try{
 writeFileSync(fixture,`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="engineering/detail.css"><link rel="stylesheet" href="engineering/parts.css"><main>${section}</main>
 <script>${readFileSync('dist/engineering/detail.js','utf8')}</script>
 <script>
 window.onload=()=>{
 const grid=document.querySelector('.companyTechGrid');
 const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
 const expected=innerWidth<=620?1:innerWidth<=1120?2:4;
 if(cols!==expected||grid.scrollWidth>grid.clientWidth+1)return;
 let passed=0;
 for(const btn of grid.querySelectorAll('button.grPart')){
  btn.click();
  const dialog=document.querySelector('dialog[open]');
  if(!dialog||dialog.scrollWidth>dialog.clientWidth+1||!dialog.querySelector('img').src.endsWith('-hd.webp'))return;
  dialog.querySelector('button').click();
  if(!dialog.open)passed++;
 }
 document.body.setAttribute('data-parts',cols+'-'+passed);
 };
 </script>`);
 for(const [width,cols] of [[375,1],[820,2],[1440,4]]){
 const html=execFileSync('google-chrome',['--headless','--disable-gpu','--disable-dev-shm-usage','--window-size='+width+',900','--dump-dom',pathToFileURL(fixture).href],{encoding:'utf8',timeout:30000,maxBuffer:2e6});
 assert(html.includes('data-parts="'+cols+'-4"'),'Component layout at '+width);
 }
 }finally{unlinkSync(fixture)}
}
