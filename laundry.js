(()=>{
'use strict';
const room=document.querySelector('.laundry-room');
const people=window.ARCHIVE.people;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
const stations=[];
people.forEach((person,index)=>{
 const station=document.createElement('article');station.className='person-station';station.setAttribute('aria-label',person.name+'의 옷');station.style.setProperty('--duration',(23+index*2.7)+'s');station.style.setProperty('--delay',(-index*4.6)+'s');
 const space=document.createElement('div');space.className='drum-space';
 const orbit=document.createElement('div');orbit.className='image-orbit';
 const items=person.items.slice().sort((a,b)=>a.day-b.day);
 const tiles=[];
 for(let k=0;k<8;k++){
  const item=items[Math.floor(k*items.length/8)];
  const tile=document.createElement('div');tile.className='garment';tile.style.setProperty('--angle',(k*45)+'deg');tile.style.setProperty('--tilt',([-12,19,-7,24,-18,8,-23,14][k])+'deg');
  const img=document.createElement('img');img.src=item.image;img.alt=person.name+' '+item.day+'일차 옷';img.draggable=false;img.decoding='async';tile.append(img);orbit.append(tile);tiles.push({tile,img,itemIndex:items.indexOf(item)});
 }
 space.append(orbit);
 const name=document.createElement('a');name.className='person-label';name.href='index.html?person='+person.id;name.textContent=person.name;name.setAttribute('aria-label',person.name+'의 옷 기록 보기');
 station.append(space,name);room.append(station);stations.push({items,tiles});
});
const toggle=document.querySelector('#motion-toggle');
function sync(){document.body.classList.toggle('is-paused',paused);toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'다시 돌리기':'잠시 멈추기'}
toggle.addEventListener('click',()=>{paused=!paused;sync()});sync();
let turn=0;
setInterval(()=>{
 if(paused||document.hidden)return;
 stations.forEach(({items,tiles},index)=>{
  const selected=tiles[(turn+index)%tiles.length];
  const next=(selected.itemIndex+1)%items.length;const image=new Image();image.onload=()=>{if(paused)return;selected.tile.classList.add('is-changing');setTimeout(()=>{selected.img.src=image.src;selected.img.alt=people[index].name+' '+items[next].day+'일차 옷';selected.itemIndex=next;selected.tile.classList.remove('is-changing')},450)};image.src=items[next].image;
 });turn++;
},6500);
})();
