(()=>{
'use strict';
const room=document.querySelector('.laundry-room');
const people=window.ARCHIVE.people;
let paused=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const stations=[];
people.forEach((person,index)=>{
 const station=document.createElement('article');station.className='person-station';station.setAttribute('aria-label',person.name+'의 옷');
 const duration=25+index*2.3;station.style.setProperty('--duration',duration+'s');
 const space=document.createElement('div');space.className='vortex-space';
 const items=person.items.slice().sort((a,b)=>a.day-b.day);const tiles=[];
 for(let k=0;k<12;k++){
  const itemIndex=Math.floor(k*items.length/12);const item=items[itemIndex];
  const stream=document.createElement('div');stream.className='vortex-stream';stream.style.setProperty('--origin',(index*51+(k%3)*17)+'deg');stream.style.setProperty('--depth',String(k));
  const tile=document.createElement('div');tile.className='garment';tile.style.setProperty('--delay',(-duration*k/12-index*1.8)+'s');tile.style.setProperty('--spread',String([1,.84,1.16,.92][k%4]));tile.style.setProperty('--tilt',([-18,12,33,-8,21,-31][k%6])+'deg');
  const img=document.createElement('img');img.src=item.image;img.alt=person.name+' '+item.day+'일차 옷';img.draggable=false;img.decoding='async';tile.append(img);stream.append(tile);space.append(stream);
  tile.addEventListener('animationiteration',()=>{const state=tiles[k];state.itemIndex=(state.itemIndex+1)%items.length;img.src=items[state.itemIndex].image;img.alt=person.name+' '+items[state.itemIndex].day+'일차 옷'});
  tiles.push({itemIndex});
 }
 const name=document.createElement('a');name.className='person-label';name.href='index.html?person='+person.id;name.textContent=person.name;name.setAttribute('aria-label',person.name+'의 옷 기록 보기');station.append(space,name);room.append(station);stations.push(station);
});
const toggle=document.querySelector('#motion-toggle');
function sync(){document.body.classList.toggle('is-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.setAttribute('aria-label',paused?'회전 재생하기':'회전 멈추기')}
toggle.addEventListener('click',()=>{paused=!paused;sync()});sync();
})();
