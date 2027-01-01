const $ = selector => document.querySelector(selector);
const frame = $('#frame');
const site = $('#site');
const toc = $('#toc');
const outline = $('#outline');
const toggle = $('#toggle');
const zoom = $('#zoom');
let currentNote, dismissTimer;
function closeNote(){
  clearTimeout(dismissTimer);
  if(!currentNote) return;
  const {button, panel} = currentNote;
  currentNote = null;
  panel.hidden = true;
  button.setAttribute('aria-expanded','false');
}

function prepareNote(anchor, index){
  const source = document.getElementById(anchor.hash.slice(1));
  if(!source) return;
  const sup = anchor.parentElement;
  const button = document.createElement('button');
  const panel = document.createElement('span');
  panel.className = 'note-pop';
  panel.id = 'preview-note-'+index;
  panel.setAttribute('role','note');
  panel.hidden = true;
  panel.innerHTML = source.innerHTML;
  panel.querySelectorAll('.footnote-backref').forEach(link=>link.remove());
  button.className = 'note-ref';
  button.textContent = '['+anchor.textContent+']';
  button.setAttribute('aria-label','脚注 '+anchor.textContent);
  button.setAttribute('aria-controls',panel.id);
  button.setAttribute('aria-expanded','false');
  anchor.replaceWith(button,panel);

  function show(){
    closeNote();
    currentNote = {button,panel,scrollTop:frame.scrollTop};
    button.setAttribute('aria-expanded','true');
    panel.hidden = false;
    const box = button.getBoundingClientRect();
    const bounds = frame.getBoundingClientRect();
    const x = box.left-bounds.left+box.width/2;
    const headerBox = $('header').getBoundingClientRect();
    const above = box.top-(headerBox.height ? Math.max(bounds.top,headerBox.bottom) : bounds.top)-16;
    const below = bounds.bottom-box.bottom-16;
    panel.style.maxHeight = Math.max(above,below)+'px';
    panel.style.left = Math.max(12,Math.min(x-panel.offsetWidth/2,frame.clientWidth-panel.offsetWidth-12))+'px';
    const top = above>=panel.offsetHeight || above>below
      ? box.top-panel.offsetHeight-5 : box.bottom+5;
    panel.style.top = top-bounds.top+'px';
    panel.scrollTop = 0;
  }

  sup.onpointerenter = event=>{
    if(event.pointerType!=='mouse') return;
    clearTimeout(dismissTimer);
    if(panel.hidden) show();
  };
  sup.onpointerleave = event=>{
    if(event.pointerType==='mouse' && currentNote?.button===button)
      dismissTimer = setTimeout(closeNote,200);
  };
  button.onfocus = ()=>{
    if(button.matches(':focus-visible') && panel.hidden) show();
  };
  button.onclick = event=>{
    if(panel.hidden) show();
    else if(event.pointerType==='touch' || event.pointerType==='pen') closeNote();
  };
  sup.onfocusout = event=>{
    if(currentNote?.button===button && !sup.contains(event.relatedTarget)) closeNote();
  };
}

document.addEventListener('pointerdown',event=>{
  if(currentNote && !currentNote.button.parentElement.contains(event.target)) closeNote();
});
frame.addEventListener('scroll',()=>{
  // Tabbing to a reference can queue a scroll event before the preview opens.
  if(currentNote && currentNote.scrollTop!==frame.scrollTop) closeNote();
},{passive:true});
window.addEventListener('resize',closeNote);

function expand(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.querySelector('b').textContent = open?'收起':'目录';
  if(open) revealActive();
}
function revealActive() {
  const item = links[active];
  if (!item || !outline.clientHeight) return;
  const {top,bottom} = item.getBoundingClientRect();
  const bounds = outline.getBoundingClientRect();
  if(top < bounds.top || bottom > bounds.bottom)
    outline.scrollTop += (top+bottom-bounds.top-bounds.bottom)/2;
}
function highlight() {
  if(!headings.length) return;
  const threshold=parseFloat(getComputedStyle(frame).scrollPaddingTop)+16;
  const index=headings.findLastIndex(h => h.getBoundingClientRect().top<=threshold);
  if (index===active) return;
  links[active]?.removeAttribute('aria-current');
  active=index;
  links[active]?.setAttribute('aria-current','location');
  toggle.querySelector('span').textContent=headings[active]?.textContent||'本文目录';
  revealActive();
}
const lamp = $('#lamp');
const canvas = $('#canvas');
function updateLamp(dark){
  lamp.setAttribute('aria-pressed',dark);
  lamp.title=dark?'切换至浅色模式':'切换至深色模式';
}
updateLamp(canvas.classList.contains('dark'));
lamp.hidden=false;
lamp.onclick=()=>{
  const dark=canvas.classList.toggle('dark');
  updateLamp(dark);
  try { localStorage.theme=dark?'dark':'light'; } catch {}
};

site.querySelectorAll('sup .footnote-ref').forEach(prepareNote);
for(const image of site.querySelectorAll('.prose img')){
  if(image.closest('a')) continue;
  const button=document.createElement('button');
  button.className='magnify';
  button.setAttribute('aria-label','查看大图 · '+image.alt);
  const preview=image.closest('picture')||image;
  preview.before(button);
  button.append(preview);
  button.onclick=()=>{
    const full=zoom.querySelector('img');
    full.src=image.src;
    full.alt=image.alt;
    zoom.showModal();
  };
}
zoom.onclick=()=>zoom.close();

const links=Array.from(document.querySelectorAll('#outline a'));
const headings=links.map(link=>document.getElementById(decodeURIComponent(link.hash.slice(1))));
let active=-1;
if(toc && headings.length && headings.every(Boolean)){
  canvas.classList.add('enhanced');
  toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
  outline.onclick=()=>expand(false);
  frame.addEventListener('click',()=>expand(false));
  frame.addEventListener('scroll',highlight,{passive:true});
  window.addEventListener('resize',highlight);
  highlight();
}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape') return;
  if(currentNote){
    currentNote.button.focus({preventScroll:true});
    closeNote();
  }else if(toggle?.getAttribute('aria-expanded')==='true'){
    expand(false);
    toggle.focus();
  }
});
