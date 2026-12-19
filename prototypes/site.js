const $ = selector => document.querySelector(selector);
const frame = $('#frame');
const site = $('#site');
const toc = $('#toc');
const outline = $('#outline');
const toggle = $('#toggle');
const zoom = $('#zoom');
const groups = [...new Set(articles.map(p => p.category).filter(Boolean))];
const titles = {home:'首页', posts:'文章列表', categories:'分类'};
let page, selection, headings = [], active = -1;
const canvas = $('#canvas');
if (new URLSearchParams(location.search).has('mobile')) canvas.classList.add('phone');

const url = path => '#a/' + path;
const link = (path, text, cls='') => `<a href="${url(path)}" class="${cls}">${text}</a>`;
function date(post, long=false) {
  const [year, month, day] = post.date.split('-');
  const text = long ? year+' 年 '+Number(month)+' 月 '+Number(day)+' 日' : [year,month,day].join('.');
  return `<time datetime="${post.date}">${text}</time>`;
}
function header() {
  const dark = canvas.classList.contains('dark');
  const nav = Object.entries(titles).map(([key,title]) =>
    `<a href="${url(key)}" ${key===page?'aria-current="page"':''}>${title}</a>`).join('');
  return `<header>${link('home',"飞's Space",'brand')}
    <nav>${nav}<button id="lamp" title="切换明暗" aria-label="切换明暗" aria-pressed="${dark}">${symbol(dark?'sun':'moon')}</button></nav>
  </header>`;
}
const rows = posts => `<ul class="rows">${posts.map(post =>
  `<li>${link(post.slug, date(post)+'<span>'+post.title+'</span>')}</li>`).join('')}</ul>`;
const groupPath = name => 'categories/'+encodeURIComponent(name);
function categories() {
  return `<div class="groups">${groups.map(name =>
    `<a href="${url(groupPath(name))}" ${selection===name?'aria-current="true"':''}>${name}</a>`).join('')}</div>`;
}
function homepage() {
  return `
    <div class="hello">
      <div><h1>你好，我是 <span>duolanda</span>。</h1><p>给更多人带来快乐和便利！</p></div>
      ${flight}
    </div>
    <section><h2>最近写的</h2>${rows(articles.slice(0,5))}
      ${link('posts','文章列表 '+symbol('arrow'),'more')}
    </section>
    <section class="categories"><h2>分类</h2>${categories()}</section>`;
}
function listing() {
  const posts = selection ? articles.filter(p=>p.category===selection) : articles;
  const years = [...new Set(posts.map(p=>p.date.slice(0,4)))];
  return `<div class="listing"><h1>${titles[page]}</h1>${selection?categories():''}
    ${years.map(year => `<section><h2>${year}</h2>${rows(posts.filter(p=>p.date.startsWith(year)))}</section>`).join('')}
  </div>`;
}
function reading(post) {
  const next = articles[articles.indexOf(post)+1];
  return `<article>
    <div class="headline"><h1>${post.title}</h1>
      <div class="byline">${date(post,true)}${post.category?'<span>·</span>'+link(groupPath(post.category),post.category):''}</div>
    </div>
    <div class="prose">${post.body}</div>
    <div class="next">${link('posts','文章列表')}${next?link(next.slug,next.title+' '+symbol('arrow')):''}</div>
  </article>`;
}
function prepareArticle() {
  site.querySelectorAll('.prose sup a[href^="#note"]').forEach(prepareNote);
  for(const img of site.querySelectorAll('.prose img')){
    const btn=document.createElement('button');
    btn.className='magnify';
    img.before(btn);
    btn.append(img);
    btn.setAttribute('aria-label','查看大图 · '+img.alt);
  }
  for(const table of site.querySelectorAll('table')){
    const scroll=document.createElement('div');
    scroll.className='table-wrap';
    table.before(scroll);
    scroll.append(table);
    table.querySelectorAll('th').forEach(th=>th.scope='col');
  }
  headings = [...site.querySelectorAll('.prose h2, .prose h3, .prose h4')];
  headings.forEach((heading,i)=>{
    const a=document.createElement('a');
    a.href=url(page+'/s'+(i+1));
    a.textContent=heading.textContent;
    a.className=heading.localName;
    outline.append(a);
    heading.tabIndex=-1;
  });
  toc.hidden = !headings.length;
}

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
  if(!source?.matches('.note')) return;
  const sup = anchor.parentElement;
  const button = document.createElement('button');
  const panel = document.createElement('span');
  panel.className = 'note-pop';
  panel.id = 'preview-note-'+index;
  panel.setAttribute('role','note');
  panel.hidden = true;
  panel.innerHTML = source.innerHTML;
  button.className = 'note-ref';
  button.textContent = anchor.textContent;
  button.setAttribute('aria-label','脚注 '+anchor.textContent);
  button.setAttribute('aria-controls',panel.id);
  button.setAttribute('aria-expanded','false');
  anchor.replaceWith(button,panel);

  function show(){
    closeNote();
    currentNote = {button,panel};
    button.setAttribute('aria-expanded','true');
    panel.hidden = false;
    const box = button.getBoundingClientRect();
    const bounds = frame.getBoundingClientRect();
    const x = box.left-bounds.left+box.width/2;
    const above = box.top-bounds.top-16;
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
frame.addEventListener('scroll',closeNote,{passive:true});
window.addEventListener('resize',closeNote);

function expand(open){
  toggle.setAttribute('aria-expanded',String(open));
  toggle.querySelector('b').textContent = open?'收起':'目录';
  if(open) revealActive();
}
function revealActive() {
  const item = outline.children[active];
  if (!item || !outline.clientHeight) return;
  const {top,bottom} = item.getBoundingClientRect();
  const bounds = outline.getBoundingClientRect();
  if(top < bounds.top || bottom > bounds.bottom)
    outline.scrollTop += (top+bottom-bounds.top-bounds.bottom)/2;
}
function highlight() {
  if(!headings.length) return;
  const index=headings.findLastIndex(h => h.getBoundingClientRect().top<=60);
  if (index===active) return;
  outline.children[active]?.removeAttribute('aria-current');
  active=index;
  outline.children[active]?.setAttribute('aria-current','location');
  toggle.querySelector('span').textContent=headings[active]?.textContent||'本文目录';
  revealActive();
}
function jump(part){
  expand(false);
  site.style.paddingBottom='';
  const heading = /^s\d+$/.test(part) && headings[Number(part.slice(1))-1];
  if(heading) {
    // Give short final sections enough room to align with the other targets.
    const remaining = site.getBoundingClientRect().bottom-heading.getBoundingClientRect().top;
    if(remaining < frame.clientHeight) {
      site.style.paddingBottom=(parseFloat(getComputedStyle(site).paddingBottom)+frame.clientHeight-remaining)+'px';
    }
    heading.scrollIntoView({block:'start'});
    heading.focus({preventScroll:true});
  } else frame.scrollTop=0;
  highlight();
}
function render(){
  closeNote();
  const [,route,part=''] = location.hash.split('/');
  const post = articles.find(p=>p.slug===route);
  if(post && page===route) return jump(part);
  page = post || Object.hasOwn(titles,route) ? route : 'home';
  selection = page==='categories' ? groups.find(g=>encodeURIComponent(g)===part)||groups[0] : '';
  document.title = (page==='home'?'':(post?.title||titles[page])+' · ')+"飞's Space";
  toc.hidden=true;
  expand(false);
  outline.replaceChildren();
  outline.scrollTop=0;
  headings=[];
  active=-1;
  toggle.querySelector('span').textContent='本文目录';
  const content = post ? reading(post) : page==='home'?homepage():listing();
  site.innerHTML = header()+`<main class="${post?'reading':page}">${content}</main>
    <footer><span>© 2021–2026 duolanda</span><a href="https://github.com/duolanda" target="_blank" rel="noopener">GitHub ${symbol('external')}</a></footer>`;
  if(post) prepareArticle();
  jump(part);
}

toggle.onclick=()=>expand(toggle.getAttribute('aria-expanded')!=='true');
canvas.addEventListener('click', e => {
  const target=e.target.closest('button, a');
  if (!toc.contains(e.target)) expand(false);
  if (!target) return;
  if (target.id==='lamp'){
    const dark=canvas.classList.toggle('dark');
    target.innerHTML=symbol(dark?'sun':'moon');
    target.setAttribute('aria-pressed',dark);
  } else if(target.matches('.magnify')){
    const img=target.querySelector('img');
    zoom.querySelector('img').src=img.src;
    zoom.querySelector('img').alt=img.alt;
    zoom.showModal();
  } else if(target.hash && target.hash===location.hash) {
    jump(target.hash.split('/')[2]);
  }
});
zoom.onclick=()=>zoom.close();
window.addEventListener('keydown',e=>{
  if(e.key==='Escape' && currentNote){
    if(currentNote.panel.contains(document.activeElement))
      currentNote.button.focus({preventScroll:true});
    closeNote();
    return;
  }
  if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
    expand(false);
    toggle.focus();
  }
});
frame.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',()=>{highlight();revealActive()});
history.scrollRestoration='manual';
window.addEventListener('hashchange',render);
render();
