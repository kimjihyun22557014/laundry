(()=>{
'use strict';
const room=document.querySelector('.laundry-room');
const people=window.ARCHIVE.people;
let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pendingChanges=new Set();
people.forEach((person,index)=>{
 const station=document.createElement('article');station.className='person-station';station.setAttribute('aria-label',person.name+'의 옷');
 const duration=9.5+index*.85;station.style.setProperty('--duration',duration+'s');station.style.setProperty('--phase',(-index*2.35)+'s');
 const space=document.createElement('div');space.className='vortex-space';
 const items=person.items.slice().sort((a,b)=>a.day-b.day);const tiles=[];
 for(let k=0;k<12;k++){
  const itemIndex=Math.floor(k*items.length/12),item=items[itemIndex];
  const stream=document.createElement('div');stream.className='vortex-stream';stream.style.setProperty('--origin',(k*137.508+index*31)+'deg');stream.style.setProperty('--depth',String(k));
  const tile=document.createElement('div');tile.className='garment';tile.style.setProperty('--spread',String(Math.sqrt((k+.6)/12)*.9));tile.style.setProperty('--tilt',([-18,12,33,-8,21,-31][k%6])+'deg');
  const img=document.createElement('img');img.src=item.image;img.alt=person.name+' '+item.day+'일차 옷';img.draggable=false;img.decoding='async';tile.append(img);stream.append(tile);space.append(stream);tiles.push({img,itemIndex});
 }
 let turn=0;
 space.addEventListener('animationiteration',()=>{
  const count=3+(turn+index)%3;
  const occupied=new Set(tiles.map(tile=>tile.itemIndex));
  for(let k=0;k<count;k++){
   const tile=tiles[(turn*3+index+k*5)%tiles.length];
   let nextIndex=(tile.itemIndex+7+turn)%items.length;
   while(occupied.has(nextIndex))nextIndex=(nextIndex+1)%items.length;
   occupied.add(nextIndex);
   const next=items[nextIndex],image=new Image();
   image.onload=()=>{
    const apply=()=>{tile.itemIndex=nextIndex;tile.img.src=image.src;tile.img.alt=person.name+' '+next.day+'일차 옷';tile.img.animate([{opacity:.35},{opacity:1}],{duration:350,easing:'ease-out'})};
    setTimeout(()=>{if(paused)pendingChanges.add(apply);else apply()},k*140);
   };
   image.src=next.image;
  }
  turn++;
 });
 const name=document.createElement('a');name.className='person-label';name.href='archive.html?person='+person.id;name.textContent=person.name;name.setAttribute('aria-label',person.name+'의 옷 기록 보기');const bundle=document.createElement('a');bundle.className='load-link';bundle.href=name.href;bundle.setAttribute('aria-label',person.name+'의 세탁물 묶음, 개인 기록 보기');bundle.append(space);station.append(bundle,name);room.append(station);
});
const toggle=document.querySelector('#motion-toggle');
function sync(){document.body.classList.toggle('is-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'회전 재생하기':'회전 멈추기');if(!paused){pendingChanges.forEach(apply=>apply());pendingChanges.clear()}document.dispatchEvent(new Event('laundrymotionchange'))}
toggle.addEventListener('click',()=>{paused=!paused;sync()});sync();
})();
