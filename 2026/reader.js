(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  function save(key, value) { try { localStorage.setItem(key,value); } catch { /* private mode */ } }
  const themeKey = "depart-now-theme";
  const sizeKey = "harvest-reading-size";
  function refreshMode(){
    const dark = root.dataset.theme === "dark";
    $("mode").textContent = dark ? "日间" : "夜读";
    $("mode").setAttribute("aria-label", dark ? "切换日间模式" : "切换夜读模式");
    $("mode").setAttribute("aria-pressed", String(dark));
    document.querySelector('meta[name="theme-color"]').content = dark ? "#201f1a" : "#fbf9f3";
  }
  refreshMode();
  $("mode").onclick = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.auto = "false";
    save(themeKey, root.dataset.theme);
    refreshMode();
  };
  system.addEventListener("change", e => {
    if(root.dataset.auto === "true"){ root.dataset.theme = e.matches ? "dark" : "light";refreshMode(); }
  });
  function syncSize(){
    const label = "调整字号，当前" + ["标准","大号","特大"][+root.dataset.size] + "字";
    $("size").title = label;
    $("size").setAttribute("aria-label", label);
    $("size").dataset.step = root.dataset.size;
  }
  syncSize();
  $("size").onclick = () => {
    const anchor = [...document.querySelectorAll(".reading p")].find(p=>p.getBoundingClientRect().bottom > $("bar").offsetHeight);
    const y = anchor?.getBoundingClientRect().top;
    root.dataset.size = String((Number(root.dataset.size)+1) % 3);
    save(sizeKey,root.dataset.size);
    syncSize();
    if(anchor && y < innerHeight && scrollY > $("cover").offsetHeight) {
      scrollBy({top:anchor.getBoundingClientRect().top-y,behavior:"instant"});
    }
  };
  const menu = $("index"), toggle = $("toggle-index");
  const entries = [...menu.querySelectorAll("button")];
  function closeMenu(){ menu.hidden=true;toggle.setAttribute("aria-expanded","false"); }
  toggle.onclick = () => {
    if(!menu.hidden){ closeMenu(); return; }
    const current = entries.filter(b => $(b.dataset.go).getBoundingClientRect().top <= innerHeight*.36).pop() || entries[0];
    for (const entry of entries){
      if(entry === current)entry.setAttribute("aria-current","location");
      else entry.removeAttribute("aria-current");
    }
    menu.hidden=false;
    toggle.setAttribute("aria-expanded","true");
  };
  function moveTo(id) {
    const target = $(id);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start"});
  }
  for(const button of entries) button.onclick=()=>{closeMenu();moveTo(button.dataset.go);};
  document.addEventListener("click", e=>{ if(!menu.contains(e.target) && !toggle.contains(e.target))closeMenu(); });
  document.addEventListener("focusin", e=>{ if(!menu.contains(e.target) && e.target!==toggle)closeMenu(); });
  document.addEventListener("keydown",e=>{
    if(e.key === "Escape" && !menu.hidden) {closeMenu();toggle.focus();}
  });
  $("to-top").onclick=()=>moveTo("cover");
  const photos = JSON.parse($("photos").textContent);
  const box=$("gallery"), frame=$("frame");
  let current=0;
  function display(index) {
    current=(index+photos.length)%photos.length;
    const [src, caption, alt]=photos[current];
    frame.alt=alt;
    frame.src=src;
    $("photo-caption").textContent=caption+"　"+(current+1)+" / "+photos.length;
  }
  document.querySelectorAll("[data-open-photo]").forEach(button=>{
    button.onclick=()=>{display(0);box.showModal();$("close").focus({preventScroll:true});};
  });
  $("previous").onclick=()=>display(current-1);
  $("next").onclick=()=>display(current+1);
  $("close").onclick=()=>box.close();
  box.addEventListener("keydown",e=>{
    if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
      e.preventDefault();
      display(current+(e.key==="ArrowLeft"?-1:1));
    }
  });
  box.addEventListener("click",e=>{if(e.target===box)box.close();});
  let start;
  frame.addEventListener("touchstart",e=>{ start=e.touches.length===1?e.touches[0]:null; },{passive:true});
  frame.addEventListener("touchend",e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5 && !e.touches.length)display(current+(dx<0?1:-1));
    start=null;
  },{passive:true});
})();
