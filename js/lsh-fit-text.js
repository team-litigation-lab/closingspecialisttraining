/* 🔠 Big, bold type on the Training Agenda: the Activity & Task Sequence's titles share one size (--ag-t), the largest,
   from 32px down to 14px, at which no title is clipped (three lines at most, no word wider than its row) and the list
   still fits its pane. On a phone or a narrow window the page flows, so the stylesheet's sizes stand.
   Presentation only: it reads layout and sets one CSS variable. */
(function(){
  const cut = (e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1;
  function fit(){
    let changed = false;
    document.querySelectorAll(".stage-agenda .ag-list").forEach((l) => {
      if(matchMedia("(max-width:900px)").matches){ l.style.removeProperty("--ag-t"); return; }
      const ts = [...l.querySelectorAll(".ag-t")]; if(!ts.length) return;
      const was = l.style.getPropertyValue("--ag-t"), sb = l.closest(".stage-body");
      const kids = sb ? [...sb.children].filter((c) => c.style.zoom) : [], z = kids.map((c) => c.style.zoom);
      kids.forEach((c) => { c.style.zoom = ""; });   // measure at full size; the page's one-screen fitter re-runs after
      let s = 32; l.style.setProperty("--ag-t", s + "px");
      while(s > 14 && (cut(l) || ts.some(cut))){ s -= 1; l.style.setProperty("--ag-t", s + "px"); }
      kids.forEach((c, i) => { c.style.zoom = z[i]; });
      if(sb && was !== s + "px"){ delete sb.dataset.fitKey; changed = true; }
    });
    if(changed) window.dispatchEvent(new Event("resize"));   // the one-screen fitter (index.html) measures the new sizes
  }
  let t = 0; const soon = () => { clearTimeout(t); t = setTimeout(fit, 40); };
  window.addEventListener("resize", soon);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  new MutationObserver(() => { const els = document.querySelectorAll(".stage-agenda .ag-list:not([data-fit-t])"); if(els.length){ els.forEach((e) => e.setAttribute("data-fit-t", "1")); fit(); soon(); } })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.LSHFitText = { fit };
})();
