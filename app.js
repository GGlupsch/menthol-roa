/* Menthol in Motion — interactive companion for the PCP II ROA poster.
 * All coordinates, frequencies and normal-mode displacement vectors are extracted
 * from the three supplied Gaussian 16 .LOG files, reflected and ring-aligned.
 * 3Dmol.js 2.5.5 is loaded from a pinned CDN release in index.html.
 */
(() => {
  'use strict';
  const DATA = window.MENTHOL_DATA;
  if (!DATA || !DATA.A || !DATA.B || !DATA.C) {
    console.error('Menthol data not found. Check data/conformers.js.');
    return;
  }
  const $ = id => document.getElementById(id);
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const app = {
    conformer: 'A', index: 38, amplitude: 0.24, playing: false,
    showArrows: false, style: 'ball', range: 'fingerprint',
    viewer: null, model: null, baseView: null, fallback: null
  };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const current = () => DATA[app.conformer];
  const mode = () => current().modes[app.index];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  function nearestMode(freq, conf = app.conformer) {
    const modes = DATA[conf].modes;
    let closest = 0, difference = Infinity;
    modes.forEach((v, i) => {
      const d = Math.abs(v.scaled - freq);
      if (d < difference) {difference = d; closest = i;}
    });
    return closest;
  }
  function updateReadouts() {
    const c = current(), m = mode();
    $('viewer-conformer-title').textContent = `Conformer ${app.conformer}`;
    $('viewer-percent').textContent = `${c.population.toFixed(1)}% population`;
    $('mode-number').textContent = m.index;
    $('mode-slider').value = String(m.index);
    $('frequency-scaled').textContent = fmt(m.scaled);
    $('frequency-harmonic').textContent = `${m.harmonic.toFixed(1)} cm⁻¹`;
    $('amplitude-value').textContent = `${app.amplitude.toFixed(2)} Å`;
    $('amplitude-slider').value = app.amplitude.toFixed(2);
    $('viewer-fallback-img').src = c.preview;
    $('viewer-fallback-img').alt = `Static rendering of menthol conformer ${app.conformer}`;
    document.querySelectorAll('[data-conformer]').forEach(button => {
      const active = button.dataset.conformer === app.conformer;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function updatePlayingUI() {
    $('toggle-play').setAttribute('aria-pressed', String(app.playing));
    $('play-label').textContent = app.playing ? 'Pause vibration' : 'Play vibration';
    document.querySelector('.play-glyph').textContent = app.playing ? 'Ⅱ' : '▶';
  }
  function updateStyleUI() {
    const ball = app.style === 'ball';
    $('style-ball').classList.toggle('selected', ball);
    $('style-stick').classList.toggle('selected', !ball);
    $('style-ball').setAttribute('aria-pressed', String(ball));
    $('style-stick').setAttribute('aria-pressed', String(!ball));
  }
  function applyModelStyle() {
    if (app.fallback) {app.fallback.setStyle(app.style);return;}
    if (!app.viewer || !app.model) return;
    if (app.style === 'ball') {
      app.model.setStyle({}, {stick:{radius:0.15},sphere:{scale:0.26}});
    } else {
      app.model.setStyle({}, {stick:{radius:0.20}});
    }
    app.viewer.render();
  }
  function drawDisplacementArrows() {
    if (!app.viewer || !app.showArrows) return;
    const coords = current().coordinates;
    const d = mode().disp;
    for (let i = 0; i < d.length; i++) {
      const length = Math.hypot(...d[i]);
      if (length < 0.42) continue;
      const factor = app.amplitude * 1.38;
      const p = coords[i];
      app.viewer.addArrow({
        start:{x:p[0], y:p[1], z:p[2]},
        end:{x:p[0]+d[i][0]*factor,y:p[1]+d[i][1]*factor,z:p[2]+d[i][2]*factor},
        color:0xbe6a5e, radius:0.045, radiusRatio:1.7, mid:0.77
      });
    }
  }
  // Recreate a new model for each mode to ensure a pristine equilibrium geometry.
  // The camera is preserved so switching aligned structures does not alter viewpoint.
  function refreshViewer(preserveView = true) {
    if (app.fallback) {
      app.fallback.setScene(current(),mode(),app.amplitude,app.showArrows,app.style);
      return;
    }
    if (!app.viewer) return;
    try {
      const viewer = app.viewer;
      const view = preserveView ? viewer.getView() : null;
      viewer.stopAnimate();
      viewer.removeAllModels();
      viewer.removeAllShapes();
      app.model = viewer.addModel(current().sdfText, 'sdf');
      const atoms = app.model.selectedAtoms({});
      const displacements = mode().disp;
      if (atoms.length !== displacements.length) throw new Error(`Atom count mismatch ${atoms.length} != ${displacements.length}`);
      atoms.forEach((atom, i) => {
        atom.dx = displacements[i][0];
        atom.dy = displacements[i][1];
        atom.dz = displacements[i][2];
      });
      applyModelStyle();
      app.model.vibrate(15, app.amplitude, true);
      if (app.showArrows) drawDisplacementArrows();
      if (view) viewer.setView(view);
      else {
        viewer.zoomTo();
        viewer.rotate(16,'y');
        viewer.rotate(-8,'x');
        if (!app.baseView) app.baseView = viewer.getView();
      }
      viewer.setFrame(0);
      viewer.render();
      if (app.playing) viewer.animate({loop:'backAndForth',interval:56,reps:0});
      $('viewer-shell').classList.add('viewer-ready');
    } catch (e) {
      console.error('Could not update molecular viewer:',e);
      app.playing = false; updatePlayingUI();
      $('viewer-placeholder-msg').textContent = 'Interactive 3D is unavailable on this device. The optimized structure is shown as an image.';
      $('viewer-shell').classList.remove('viewer-ready');
      $('viewer-shell').classList.add('viewer-error');
    }
  }
  function setPlaying(value) {
    app.playing = !!value;
    if (app.fallback) {app.fallback.setPlaying(app.playing);}
    else if (app.viewer && app.model) {
      try {
        if (app.playing) app.viewer.animate({loop:'backAndForth',interval:56,reps:0});
        else {app.viewer.stopAnimate();app.viewer.setFrame(0);app.viewer.render();}
      } catch(e) {console.error(e);app.playing=false;}
    } else if (!app.fallback) {
      app.playing=false;
    }
    updatePlayingUI();
  }
  function setMode(index, refresh = true) {
    app.index = clamp(Math.round(index),0,86);
    updateReadouts();
    drawModeMap();
    if (refresh) refreshViewer(true);
  }
  function setConformer(key) {
    if (!DATA[key] || app.conformer === key) return;
    const targetFreq = mode().scaled;
    app.conformer=key;
    // Select nearest mode to the previously displayed frequency. Corresponding
    // vibration numbers can shift when changing the geometry.
    app.index=nearestMode(targetFreq,key);
    updateReadouts(); drawModeMap(); refreshViewer(true);
  }

  function svgNode(tag, attrs = {}, text) {
    const node=document.createElementNS(SVG_NS,tag);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,String(value));
    if(text!==undefined) node.textContent=text;
    return node;
  }
  function drawModeMap(){
    const svg=$('mode-map');svg.replaceChildren();
    const min=app.range==='fingerprint'?650:0;
    const max=app.range==='fingerprint'?1600:4000;
    const ticks=app.range==='fingerprint'?[650,800,1000,1200,1400,1600]:[0,500,1000,1500,2000,2500,3000,3500,4000];
    const L=52,R=1008,TOP=23,BOTTOM=166,WIDTH=R-L;
    const x=v=>L+WIDTH*(v-min)/(max-min);
    for(const tick of ticks){
      const xx=x(tick);
      svg.append(svgNode('line',{x1:xx,y1:TOP,x2:xx,y2:BOTTOM,class:'grid-line'}));
      svg.append(svgNode('text',{x:xx,y:193,'text-anchor':'middle'},String(tick)));
    }
    svg.append(svgNode('line',{x1:L,y1:BOTTOM,x2:R,y2:BOTTOM,class:'axis-line'}));
    svg.append(svgNode('text',{x:(L+R)/2,y:212,'text-anchor':'middle'},'Calculated Raman shift (cm⁻¹), scaled × 0.98'));
    const candidates=current().modes.filter(m=>m.scaled>=min&&m.scaled<=max);
    const maxActivity=Math.max(...candidates.map(m=>m.raman),0.01);
    for(const m of candidates){
      const selected = m.index===mode().index;
      const xx=x(m.scaled);
      // Compressed scale enhances lower intensity modes and is not a linear intensity axis.
      const level=8 + 116*Math.log1p(10*m.raman/maxActivity)/Math.log1p(10);
      let top=BOTTOM-level;
      const bar=svgNode('line',{x1:xx,y1:BOTTOM,x2:xx,y2:top,class:'mode-bar'+(selected?' active':'')});
      bar.append(svgNode('title',{},`Mode ${m.index} · ${m.scaled.toFixed(1)} cm⁻¹ (scaled)`));
      bar.addEventListener('click',()=>setMode(m.index-1));
      svg.append(bar);
      const hit=svgNode('rect',{x:xx-5,y:Math.min(top-4,BOTTOM-14),width:10,height:BOTTOM-Math.min(top-4,BOTTOM-14),class:'mode-hit',tabindex:'0',role:'button','aria-label':`Select mode ${m.index}, ${fmt(m.scaled)} inverse centimetres`});
      hit.addEventListener('click',()=>setMode(m.index-1));
      hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setMode(m.index-1);}});
      hit.append(svgNode('title',{},`Select mode ${m.index}, ${m.scaled.toFixed(1)} cm⁻¹`));
      svg.append(hit);
      if(selected){
        const labelY=Math.max(14,top-12);
        svg.append(svgNode('text',{x:xx,y:labelY,'text-anchor':'middle',class:'active-label'},`#${m.index}`));
      }
    }
  }
  function initialiseViewer(){
    if (!window.$3Dmol || typeof $3Dmol.createViewer!=='function') {
      activateFallback();
      return;
    }
    try {
      const host=$('viewer');
      app.viewer=$3Dmol.createViewer(host,{backgroundColor:0xf5f7fc,orthographic:true,antialias:true});
      app.viewer.setProjection('orthographic');
      refreshViewer(false);
      window.addEventListener('resize',()=>{if(app.viewer){app.viewer.resize();app.viewer.render();}});
    } catch (error) {
      console.error(error);
      app.viewer=null;
      $('viewer-placeholder-msg').textContent='WebGL is unavailable. Static conformer images are shown instead.';
      activateFallback();
    }
  }
  function activateFallback(){
    if(!window.MentholCanvasViewer) {
      $('viewer-placeholder-msg').textContent='This device cannot display the interactive model. Optimized structures remain available as images.';
      return;
    }
    app.viewer=null;app.model=null;
    app.fallback=new MentholCanvasViewer($('viewer'));
    app.fallback.setScene(current(),mode(),app.amplitude,app.showArrows,app.style);
    $('viewer-shell').classList.add('viewer-ready');
    $('viewer-note').textContent='Interactive canvas rendering · drag to rotate, scroll or pinch to zoom. Motion is exaggerated for visibility and follows the calculated displacement vectors.';
    window.addEventListener('resize',()=>{if(app.fallback)app.fallback.resize();});
  }
  function wireEvents(){
    document.querySelectorAll('[data-conformer]').forEach(button=>button.addEventListener('click',()=>setConformer(button.dataset.conformer)));
    $('mode-slider').addEventListener('input',e=>setMode(+e.target.value-1,false));
    $('mode-slider').addEventListener('change',()=>refreshViewer(true));
    $('mode-prev').addEventListener('click',()=>setMode(app.index-1));
    $('mode-next').addEventListener('click',()=>setMode(app.index+1));
    $('frequency-form').addEventListener('submit',event=>{
      event.preventDefault();
      const target=Number($('frequency-input').value);
      if(Number.isFinite(target) && target>0) {
        setMode(nearestMode(target));
        if(app.range==='fingerprint'&&(mode().scaled<650||mode().scaled>1600)) {
          app.range='all';updateFilterUI();drawModeMap();
        }
        $('frequency-input').blur();
      }
    });
    $('toggle-play').addEventListener('click',()=>setPlaying(!app.playing));
    $('reset-camera').addEventListener('click',()=>{
      if (app.fallback){app.fallback.reset();return;}
      if(!app.viewer) return;
      if(app.baseView)app.viewer.setView(app.baseView);
      else app.viewer.zoomTo();
      app.viewer.render();
    });
    $('style-ball').addEventListener('click',()=>{app.style='ball';updateStyleUI();applyModelStyle();});
    $('style-stick').addEventListener('click',()=>{app.style='stick';updateStyleUI();applyModelStyle();});
    $('amplitude-slider').addEventListener('input',e=>{
      app.amplitude=clamp(+e.target.value,.06,.42);
      $('amplitude-value').textContent=`${app.amplitude.toFixed(2)} Å`;
    });
    $('amplitude-slider').addEventListener('change',()=>refreshViewer(true));
    $('vector-toggle').addEventListener('change',e=>{app.showArrows=e.target.checked;refreshViewer(true);});
    $('filter-fingerprint').addEventListener('click',()=>{app.range='fingerprint';updateFilterUI();drawModeMap();});
    $('filter-all').addEventListener('click',()=>{app.range='all';updateFilterUI();drawModeMap();});
    // Animated motion can be distracting for users requesting reduced motion.
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
  }
  function updateFilterUI(){
    $('filter-fingerprint').classList.toggle('active',app.range==='fingerprint');
    $('filter-all').classList.toggle('active',app.range==='all');
  }
  // Upgrade the dependency-free canvas to WebGL when the pinned 3Dmol.js
  // library becomes available. If the CDN fails, canvas stays fully usable.
  window.mentholUpgrade3D=()=>{
    if(!app.fallback || !window.$3Dmol)return;
    app.fallback.destroy();app.fallback=null;
    initialiseViewer();
  };
  app.index=nearestMode(1150,'A');
  updateReadouts();updatePlayingUI();updateStyleUI();drawModeMap();wireEvents();initialiseViewer();
})();
