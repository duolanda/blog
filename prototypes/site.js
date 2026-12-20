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
const query = new URLSearchParams(location.search);
const compare = $('#compare');
const designs = [...compare.querySelectorAll('[data-style]')];
let design;
compare.hidden = !!location.hash && !query.has('compare');
// Keep typographic trials shareable without changing the default masthead.
for(const choice of compare.querySelectorAll('select')){
  const value=query.get(choice.name);
  if([...choice.options].some(option=>option.value===value)) choice.value=value;
  canvas.dataset[choice.name]=choice.value;
  choice.onchange=()=>{
    canvas.dataset[choice.name]=choice.value;
    const address=new URL(location.href);
    if(choice.selectedIndex) address.searchParams.set(choice.name,choice.value);
    else address.searchParams.delete(choice.name);
    history.replaceState(null,'',address);
  };
}
function setWidth(mobile){
  canvas.classList.toggle('phone',mobile);
  $('#device').setAttribute('aria-pressed',mobile);
  $('#device').textContent=mobile?'宽屏':'窄屏';
}
setWidth(query.has('mobile'));
$('#device').onclick=()=>{
  const resume=readingPosition();
  setWidth(!canvas.classList.contains('phone'));
  if(resume) resume();
  else highlight();
};
$('#collapse').onclick=()=>{
  const collapsed=compare.classList.toggle('compact');
  $('#collapse').textContent=collapsed?design.toUpperCase():'×';
};
function switchDesign(key){
  if(key===design) return;
  const parts=location.hash.split('/');
  parts[0]='#'+key;
  history.replaceState(null,'',parts.join('/'));
  render();
}
designs.forEach(b=>b.onclick=()=>switchDesign(b.dataset.style));

const url = path => '#'+design+'/' + path;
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
  const centered=design==='a6' && page==='home';
  const space=design==='a6'?'<em>Space</em>':'Space';
  const brand=link('home',design==='a2' ? "飞's Space" :
    `<span class="fei">飞</span><span class="latin"><i>’s</i> ${space}</span>`,'brand');
  return `<header>${centered?`<h1>${brand}</h1><p>给更多人带来快乐和便利！</p>`:brand}
    <nav>${nav}<button id="lamp" title="切换明暗" aria-label="切换明暗" aria-pressed="${dark}">${symbol(dark?'sun':'moon')}</button></nav>
  </header>`;
}
const rows = posts => `<ul class="rows">${posts.map(post =>
  `<li>${link(post.slug, '<span>'+post.title+'</span>'+date(post))}</li>`).join('')}</ul>`;
const groupPath = name => 'categories/'+encodeURIComponent(name);
function categories() {
  return `<div class="groups">${groups.map(name =>
    `<a href="${url(groupPath(name))}" ${selection===name?'aria-current="true"':''}>${name}</a>`).join('')}</div>`;
}
function excerpt(post) {
  const sample=document.createElement('template');
  sample.innerHTML=post.body;
  const paragraph=sample.content.querySelector('p');
  if(!paragraph) return '';
  const text=paragraph.textContent.trim();
  const end=text.slice(0,160).lastIndexOf('。');
  paragraph.textContent=text.length<=160 ? text :
    end>60 ? text.slice(0,end+1) : text.slice(0,120)+'……';
  return paragraph.innerHTML;
}
function recentPosts() {
  const previews=articles.slice(0,3).map(post=>`
    <li>
      <div><h2>${link(post.slug,post.title)}</h2>${date(post)}</div>
      <p>${excerpt(post)}</p>
    </li>`).join('');
  return `<ol class="previews">${previews}</ol>
    ${rows(articles.slice(3,9))}
    ${link('posts','全部文章 '+symbol('arrow'),'more')}`;
}
function homepage() {
  const recent=design==='a6' ? recentPosts() : `
    <div class="hello">
      <div><h1>你好，我是 <span>duolanda</span>。</h1><p>给更多人带来快乐和便利！</p></div>
      ${design==='a2'?flight:''}
    </div>
    <section>
      <div class="section-heading">
        <h2>最近写的</h2>
        ${link('posts','文章列表 '+symbol('arrow'),'more')}
      </div>
      ${rows(articles.slice(0,5))}
    </section>`;
  return `${recent}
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
  const item = outline.children[active];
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
function readingPosition(){
  if(frame.scrollTop<=120) return;
  const blocks=()=>site.querySelectorAll('.prose > *');
  const items=blocks();
  const index=[...items].findIndex(el=>el.getBoundingClientRect().bottom>120);
  if(index<0) return;
  const offset=items[index].getBoundingClientRect().top;
  return ()=>{
    site.style.paddingBottom='';
    frame.scrollBy(0,blocks()[index].getBoundingClientRect().top-offset);
    highlight();
  };
}
function render(){
  closeNote();
  const [variant,route,part=''] = location.hash.split('/');
  const requested=variant.slice(1);
  const next=designs.some(b=>b.dataset.style===requested)?requested:requested==='a'?'a2':'a6';
  const changing=design!==next;
  const post = articles.find(p=>p.slug===route);
  if(!changing && post && page===route) return jump(part);
  const resume=changing && post && page===route && readingPosition();
  design=next;
  canvas.dataset.design=design;
  designs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.style===design));
  if(compare.classList.contains('compact')) $('#collapse').textContent=design.toUpperCase();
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
  if(resume) resume();
  else jump(part);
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
  if(zoom.open) return;
  if(!e.ctrlKey && !e.altKey && !e.metaKey && designs.some(b=>b.dataset.style==='a'+e.key)) switchDesign('a'+e.key);
  if(e.key==='Escape' && currentNote){
    if(currentNote.panel.contains(document.activeElement))
      currentNote.button.focus({preventScroll:true});
    closeNote();
    return;
  }
  if(e.key==='Escape' && toggle.getAttribute('aria-expanded')==='true'){
    expand(false);
    toggle.focus();
    return;
  }
  if(e.key==='Escape' && !compare.hidden) $('#collapse').click();
});
frame.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',()=>{highlight();revealActive()});
history.scrollRestoration='manual';
window.addEventListener('hashchange',render);
render();
