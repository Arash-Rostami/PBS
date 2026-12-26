/* =====================================================================
   scenes.js — every Framer-Motion feature-grid animation, reusable.

   Public API:
     mountScene(name, target, opts?)  -> React root (or null on error)
        opts.variant : "tile" (default) | "stage"
          "tile"  → the full 336px feature card (icon, title, desc, footer)
          "stage" → ONLY the animated stage, sized 280×160, for dropping
                    into an existing frame (idle + hover choreography kept)
     mountStage(name, target)         -> shorthand for variant:"stage"
     sceneNames                       -> array of available scene keys

   REQUIRED host setup (keep this import-map in the page that loads it):

     <script type="importmap">
     {
       "imports": {
         "react": "https://esm.sh/react@18.3.1",
         "react/jsx-runtime": "https://esm.sh/react@18.3.1/jsx-runtime",
         "react/jsx-dev-runtime": "https://esm.sh/react@18.3.1/jsx-dev-runtime",
         "react-dom": "https://esm.sh/react-dom@18.3.1",
         "react-dom/client": "https://esm.sh/react-dom@18.3.1/client",
         "framer-motion": "https://esm.sh/framer-motion@11.11.17?external=react,react-dom",
         "htm": "https://esm.sh/htm@3.1.1"
       }
     }
     </script>

   The CSS-variable palette and tile styles are injected automatically the
   first time a scene mounts, so scenes render correctly standalone.
===================================================================== */
import React, {useEffect, useRef, useState} from "react";
import {createRoot} from "react-dom/client";
import {motion, MotionConfig} from "framer-motion";
import htm from "htm";

const html = htm.bind(React.createElement);
const M = motion;
const F = React.Fragment;

/* ---------------------------------------------------------------------
   Palette (CSS variables) + tile styles — injected once into <head>.
   Lifted verbatim from feature-grid.html so nothing changes visually.
--------------------------------------------------------------------- */
const SCENES_CSS = `
:root{
  --bg:#ffffff;                 /* background-solid-base */
  --bg-opaque:rgba(5,5,5,.05);  /* background-opaque-default */
  --border-faint:rgba(5,5,5,.09);
  --border-solid:rgba(5,5,5,.14);
  --text:#0a0a0a;
  --text-medium:rgba(5,5,5,.62);
  --text-disabled:rgba(5,5,5,.30);
  --icon-disabled:rgba(5,5,5,.28);
  --icon-default:rgba(5,5,5,.7);

  /* PBS (Persol Group) palette — blue / indigo / navy ramp */
  --accent:#6453f3;             /* primary-accent (icons + bright fills) */
  --p1:#d3def2;                 /* lightest tint */
  --p3:#7aa9f5;
  --p4:#309bf4;
  --p5:#6453f3;
  --p7:#3f3aa6;
  --p8:#2e327d;                 /* deep navy */
  --cream:#fff2cc;              /* warm accent (available) */
  --pill:linear-gradient(180deg,#5b50e8,#2e327d);

  --shadow-medium:0 6px 20px rgba(10,10,10,.10), 0 1px 2px rgba(10,10,10,.06);
}

.scenes-host, .scenes-host *{box-sizing:border-box;}
.scenes-host{
  font-family:'Vazirmatn',-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;
  color:var(--text);
}

/* ---- grid (used by the "all" scene) ---- */
.scenes-host .grid{
  position:relative;
  display:grid;grid-template-columns:repeat(4,1fr);
  background:var(--bg);
  border:1px solid var(--border-faint);
  border-radius:18px;
  overflow:hidden;
}
.scenes-host .col{display:flex;flex-direction:column;border-right:1px solid var(--border-faint);}
.scenes-host .col:last-child{border-right:none;}

/* ---- cells / tiles ---- */
.scenes-host .cell{position:relative;width:100%;border-bottom:1px solid var(--border-faint);
  background:none;border-left:0;border-right:0;border-top:0;
  display:flex;flex-direction:column;text-align:left;cursor:pointer;
  font:inherit;color:inherit;padding:0;overflow:hidden;}
.scenes-host .cell:last-child{border-bottom:none;}
.scenes-host .cell:focus-visible{outline:2px solid var(--accent);outline-offset:-2px;}

.scenes-host .topicon{position:absolute;top:16px;left:28px;}
.scenes-host .icon-muted{color:var(--icon-disabled);transition:color .2s ease;}
.scenes-host .cell:hover .icon-muted{color:var(--icon-default);}
.scenes-host .icon-accent{color:var(--accent);}

.scenes-host .title{margin:0 0 4px;padding-left:62px;font-size:16px;font-weight:600;letter-spacing:-.01em;}
.scenes-host .desc{margin:0 0 22px;padding-left:62px;font-size:13px;line-height:1.45;color:var(--text-medium);}

.scenes-host .stage{position:relative;height:160px;overflow:hidden;}
.scenes-host .fade{position:absolute;left:0;bottom:0;width:100%;height:56px;
  background:linear-gradient(to top,var(--bg) 50%,transparent);pointer-events:none;z-index:5;}

.scenes-host .footer{position:relative;padding:22px 28px;margin-top:auto;}
.scenes-host .footer-row{display:flex;align-items:center;gap:20px;}
.scenes-host .rule{height:1px;flex:1;background:var(--border-faint);}
.scenes-host .fea{font-size:10px;letter-spacing:.14em;color:var(--text-disabled);
  font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
.scenes-host .footer-row.indent{padding-left:40px;}

.scenes-host .pt28{padding-top:28px;}
.scenes-host .quote-mark{position:absolute;top:56px;left:28px;color:var(--border-solid);}

.scenes-host .chartbar{transition:background .3s ease;}
.scenes-host .cell:hover .chartbar{background:var(--accent)!important;}
.scenes-host .aio-line{transition:stroke .3s ease;}
.scenes-host .cell:hover .aio-line{stroke:var(--accent);}

.scenes-host canvas{display:block;}

/* ---- stage-only (variant:"stage") ---- */
.scenes-host .scene-stage-solo{width:280px;height:160px;direction:ltr;}
.scenes-host .scene-stage-solo:hover .chartbar,
.scenes-host .scene-stage-solo.is-hot .chartbar{background:var(--accent)!important;}
.scenes-host .scene-stage-solo:hover .aio-line,
.scenes-host .scene-stage-solo.is-hot .aio-line{stroke:var(--accent);}
`;

/* ---------------------------------------------------------------------
   Top tab bar + decorative corner-tick marks
--------------------------------------------------------------------- */
const Tick = ({style}) => html`
  <${M.div} style=${{position:"absolute", width:7, height:7, background:"var(--accent)", ...style}}
    animate=${{opacity:[0.55,1,0.55]}}
    transition=${{duration:3, repeat:Infinity, ease:"easeInOut"}}/>`;

const Tabs = () => {
  const items = ["API Documentation","Help Center","Technical Documentation","SDK Documentation"];
  const active = 2;
  return html`
  <div style=${{position:"relative", display:"grid", gridTemplateColumns:"repeat(4,1fr)",
      border:"1px solid var(--border-faint)", borderBottom:"none",
      borderRadius:"18px 18px 0 0", background:"var(--bg)"}}>
    <${Tick} style=${{top:-3, left:"25%"}}/>
    <${Tick} style=${{top:-3, left:"50%"}}/>
    <${Tick} style=${{top:-3, left:"75%"}}/>
    ${items.map((t,i)=>html`
      <div key=${i} style=${{padding:"22px 16px", display:"flex", justifyContent:"center",
          borderRight: i<3 ? "1px solid var(--border-faint)" : "none"}}>
        <${M.div}
          whileHover=${i===active?{}:{backgroundColor:"var(--bg-opaque)"}}
          style=${{
            padding:"10px 20px", borderRadius:99, fontSize:14, fontWeight:500,
            whiteSpace:"nowrap",
            ...(i===active
              ? {background:"var(--pill)", color:"#fff", boxShadow:"var(--shadow-medium)"}
              : {color:"var(--text-medium)"})
          }}>${t}</${M.div}>
      </div>`)}
  </div>`;
};

/* ---- shared tile chrome ---- */
const QuoteMark = () => html`
  <svg class="quote-mark" width="24" height="22" viewBox="0 0 24 22" fill="none">
    <path d="M12 0H24H12M24 11.5H18C14.4101 11.5 11.5 8.58985 11.5 5H12.5C12.5 8.03757 14.9624 10.5 18 10.5H24V11.5ZM18 11.5C14.4101 11.5 11.5 8.58985 11.5 5V0H12.5V5C12.5 8.03757 14.9624 10.5 18 10.5V11.5ZM24 0V11V0"
      fill="currentColor"/>
  </svg>`;

const Footer = ({n, indent}) => html`
  <div class="footer">
    <div class=${"footer-row"+(indent?" indent":"")}>
      <div class="rule"></div>
      <div class="fea">FEA. [${n}]</div>
    </div>
  </div>`;

/* Wraps a Stage component as the full animated feature tile. */
const BigCell = ({meta, Stage}) => html`
  <${M.button} class="cell" style=${{height:336}}
      initial="rest" animate="rest" whileHover="hover">
    <div class="pt28" style=${{position:"relative"}}>
      <${QuoteMark}/>
      <div class="title">${meta.title}</div>
      <div class="desc" dangerouslySetInnerHTML=${{__html:meta.desc}}></div>
      <div class="stage"><${Stage}/></div>
    </div>
    <div class="fade"></div>
    <span class="topicon icon-accent">${meta.icon}</span>
    <div style=${{flex:1}}></div>
    <${Footer} n=${meta.n}/>
  </${M.button}>`;

/* Wraps a Stage component as a bare 280×160 stage (for an external frame).
   Provides the same rest/hover variant context BigCell would, so the
   hover choreography still fires when the host frame is hovered. */
const SoloStage = ({Stage}) => {
  // Auto-cycle rest↔hover so the "hover" choreography plays on a loop
  // (manual hover still overrides). Idle springs keep running regardless.
  const [v, setV] = useState("rest");
  useEffect(()=>{
    let on = false;
    const id = setInterval(()=>{ on = !on; setV(on ? "hover" : "rest"); }, 2000);
    return ()=> clearInterval(id);
  }, []);
  return html`
  <${M.div} class=${"stage scene-stage-solo" + (v==="hover" ? " is-hot" : "")}
      initial="rest" animate=${v} whileHover="hover">
    <${Stage}/>
  </${M.div}>`;
};

/* ===============================================================
   SCENE 1 — GUIDES
================================================================ */
const lineNode = (size) => html`
  <div style=${{width:size,height:size,borderRadius:size>14?"30%":"50%",
    border:"1px solid var(--border-solid)"}}></div>`;

const Connector = ({top,left,width,a,b}) => html`
  <div style=${{position:"absolute", top, left, width, display:"flex",
      alignItems:"center", gap:6}}>
    ${lineNode(a)}
    <div style=${{height:1, flex:1, background:"var(--border-solid)"}}></div>
    ${lineNode(b)}
  </div>`;

const GuidesStage = () => html`
  <${F}>
    <${Connector} top=${0} left=${156} width=${96} a=${48} b=${9}/>
    <${Connector} top=${60} left=${28} width=${90} a=${9} b=${40}/>
    <${Connector} top=${92} left=${164} width=${88} a=${32} b=${9}/>

    <${M.div} style=${{position:"absolute", top:24, left:"50%", x:"-50%", width:80}}
      variants=${{rest:{filter:"blur(0px)",opacity:1}, hover:{filter:"blur(0px)",opacity:1}}}>
      <${M.div}
        animate=${{y:[0,4,0]}}
        transition=${{duration:3.4, repeat:Infinity, ease:"easeInOut"}}
        style=${{position:"relative", height:112, padding:12,
          borderRadius:"12px 6px 6px 12px", background:"var(--bg)",
          boxShadow:"var(--shadow-medium)", zIndex:10}}>
        <svg width="57" height="84" viewBox="0 0 57 84" fill="none">
          <rect width="18" height="10" rx="2" fill="var(--cream)"/>
          <${M.rect} width="52" height="4" rx="2" y="18"
            variants=${{rest:{fill:"var(--p4)"}, hover:{fill:"var(--accent)"}}}
            transition=${{duration:.3}}/>
          <${M.rect} width="36" height="4" rx="2" y="26"
            variants=${{rest:{fill:"var(--p3)"}, hover:{fill:"var(--p4)"}}}
            transition=${{duration:.3}}/>
          <rect width="57" height="18" rx="4" y="38" fill="var(--bg-opaque)"/>
          <${M.rect} width="27" height="4" rx="2" y="64"
            variants=${{rest:{fill:"var(--p5)"}, hover:{fill:"var(--accent)"}}}
            transition=${{duration:.3}}/>
          <rect width="46" height="4" rx="2" y="72" fill="var(--bg-opaque)"/>
          <rect width="38" height="4" rx="2" y="80" fill="var(--bg-opaque)"/>
        </svg>
        <${M.div} style=${{position:"absolute", top:106, left:48, zIndex:-1}}
          animate=${{y:[0,-3,0]}}
          transition=${{duration:3.4, repeat:Infinity, ease:"easeInOut"}}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <${M.path} d="M0 0L20 0V18.523C20 19.2304 19.2855 19.7142 18.6286 19.4514L10.7428 16.2971C10.266 16.1064 9.73404 16.1064 9.25722 16.2971L1.37139 19.4514C0.714526 19.7142 0 19.2304 0 18.523V0Z"
              variants=${{rest:{fill:"var(--p5)"}, hover:{fill:"var(--accent)"}}}
              transition=${{duration:.3}}/>
          </svg>
        </${M.div}>
      </${M.div}>
    </${M.div}>
  </${F}>`;

const GUIDES_META = {
  n:"01", title:"Guides", desc:"Turn complex concepts <br/> into clear documentation.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M17.8 12V14.2C17.8 15.08 17.08 15.8 16.2 15.8H8C7 15.8 6.2 16.6 6.2 17.6C6.2 18.6 7 19.4 8 19.4H10.4M9.4 8H14.6M9.4 11.2H12.2M7.8 4.6H16.2C17.08 4.6 17.8 5.32 17.8 6.2V17.8C17.8 18.68 17.08 19.4 16.2 19.4H7.8C6.92 19.4 6.2 18.68 6.2 17.8V6.2C6.2 5.32 6.92 4.6 7.8 4.6Z"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 2 — GLOSSARY
================================================================ */
const GlossaryStage = () => {
  const bars = [24,15,9.5,25, 27,44,27,25, 16,28,25,20,34];
  return html`
  <${F}>
    <div style=${{position:"absolute", top:110, left:108}}>
      <${M.div} style=${{height:6, borderRadius:99, background:"var(--accent)",
          transformOrigin:"left"}}
        variants=${{rest:{width:0, opacity:0}, hover:{width:64, opacity:1}}}
        transition=${{duration:.35, ease:"easeOut"}}/>
      <${M.svg} width="58" height="6" viewBox="0 0 58 6" fill="none"
        style=${{position:"absolute", top:12, left:3}}
        variants=${{rest:{clipPath:"inset(0 100% 0 0)"}, hover:{clipPath:"inset(0 0% 0 0)"}}}
        transition=${{duration:.5, ease:"easeOut"}}>
        ${Array.from({length:15}).map((_,i)=>html`
          <circle key=${i} cx=${1+i*4} cy="3" r="1" fill="var(--p3)"/>`)}
      </${M.svg}>
    </div>

    <${M.div}
      animate=${{y:[0,-5,0]}}
      transition=${{duration:4, repeat:Infinity, ease:"easeInOut"}}
      style=${{position:"absolute", top:34, left:"50%", x:"-50%", width:172,
        height:64, padding:14, borderRadius:12, background:"var(--bg)",
        boxShadow:"var(--shadow-medium)", display:"flex", flexDirection:"column",
        justifyContent:"space-between"}}>
      ${[[0,4],[4,8],[8,13]].map(([s,e],r)=>html`
        <div key=${r} style=${{display:"flex", alignItems:"center", gap:5}}>
          ${bars.slice(s,e).map((w,i)=>html`
            <${M.div} key=${i} style=${{height:4, borderRadius:99, width:w}}
              variants=${{
                rest:{backgroundColor: (r===1&&i===1)||(r===1&&i===2)||(r===2&&i===1) ? "var(--p5)" : (r===0&&i===2) ? "var(--cream)" : "var(--bg-opaque)"},
                hover:{backgroundColor: i%2===0 ? "var(--p5)" : "var(--p1)"}
              }}
              transition=${{duration:.3, delay:i*0.03}}/>`)}
        </div>`)}
    </${M.div}>
  </${F}>`;
};

const GLOSSARY_META = {
  n:"05", title:"Glossary", desc:"Inline definitions across <br/> all your docs.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M7.2 17.8H16.8M7.8 12.2H11.4M14.2 12.2H16.2M7.8 9H9M11.8 9H16.2M17.8 6.2H6.2C5.32 6.2 4.6 6.92 4.6 7.8V13.4C4.6 14.28 5.32 15 6.2 15H17.8C18.68 15 19.4 14.28 19.4 13.4V7.8C19.4 6.92 18.68 6.2 17.8 6.2Z"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 3 — COMPONENTS
================================================================ */
const ComponentsStage = () => html`
  <${F}>
    ${[["<CODE/>",16,124],["<TABS/>",92,92]].map(([t,top,left],i)=>html`
      <div key=${i} style=${{position:"absolute", top, left, padding:"4px 6px",
        fontSize:9, letterSpacing:".08em", color:"var(--text-disabled)",
        fontFamily:"ui-monospace,monospace", background:"var(--bg)",
        border:"1px solid var(--border-faint)", borderRadius:4}}>${t}</div>`)}

    <div style=${{position:"absolute", top:112, left:92, width:128, height:32,
        paddingTop:14, paddingLeft:10, background:"var(--bg)",
        border:"1px solid var(--border-faint)", borderRadius:4}}>
      <svg width="100" height="19" viewBox="0 0 100 19" fill="none">
        <rect width="43" height="4" rx="2" fill="var(--accent)"/>
        <rect width="43" height="4" rx="2" x="57" fill="var(--bg-opaque)"/>
        <path d="M4 18.5C4 17.4 4.9 16.5 6 16.5H37C38.1 16.5 39 17.4 39 18.5H4Z" fill="var(--accent)"/>
      </svg>
    </div>

    <${M.div}
      animate=${{x:[0,3,0]}}
      transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}
      style=${{position:"absolute", top:10, right:22, width:106, height:106,
        paddingTop:14, paddingLeft:10, background:"var(--bg)", borderRadius:12,
        boxShadow:"var(--shadow-medium)"}}>
      <div style=${{display:"flex", gap:8}}>
        <div style=${{display:"flex", flexDirection:"column", gap:8}}>
          ${Array.from({length:7}).map((_,i)=>html`
            <div key=${i} style=${{width:4,height:4,borderRadius:99,background:"var(--bg-opaque)"}}></div>`)}
        </div>
        <div style=${{display:"flex", flexDirection:"column", gap:8}}>
          ${[[13,19,9],[19,38],[20,11,9],[57],[48],[27,33],[25,34]].map((row,r)=>html`
            <div key=${r} style=${{display:"flex", alignItems:"center", gap:5}}>
              ${row.map((w,i)=>html`
                <${M.div} key=${i} style=${{height:4, borderRadius:99, width:w}}
                  variants=${{rest:{backgroundColor:r===3||r===4?"var(--p5)":(r===0&&i===2)?"var(--cream)":"var(--bg-opaque)"},
                              hover:{backgroundColor:"var(--p5)"}}}
                  transition=${{duration:.3, delay:r*0.04}}/>`)}
            </div>`)}
        </div>
      </div>
    </${M.div}>

    <div style=${{position:"absolute", top:112, left:60, width:32, height:32}}>
      <${M.div} style=${{position:"absolute", inset:8}}
        variants=${{rest:{scale:.6, opacity:0}, hover:{scale:1, opacity:1}}}
        transition=${{type:"spring", stiffness:300, damping:18}}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
          style=${{background:"var(--accent)", borderRadius:4}}>
          <${M.path} d="M5.2 8.57L6.88 10.27L10.8 5.73"
            stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </${M.div}>
      <div style=${{position:"absolute", inset:0, border:"1px solid var(--accent)"}}>
        ${[[-2,-2,null,null],[-2,null,null,-2],[null,null,-2,-2],[null,-2,-2,null]]
          .map(([t,r,b,l],i)=>html`
          <div key=${i} style=${{position:"absolute", top:t, right:r, bottom:b, left:l,
            width:4, height:4, background:"var(--bg)", border:"1px solid var(--accent)"}}></div>`)}
      </div>
    </div>
  </${F}>`;

const COMPONENTS_META = {
  n:"10", title:"Components", desc:"Interactive elements like <br/> cards, accordions, and more.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M10.2 18.6L13.8 5.4M17 8.6L20.2 12L17 15.4M7 15.4L3.8 12L7 8.6"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   Canvas sparkle helpers (kept for completeness / reuse)
================================================================ */
const Sparkles = () => {
  const ref = useRef(null);
  useEffect(()=>{
    const c = ref.current, ctx = c.getContext("2d");
    const W=c.width=c.clientWidth, H=c.height=c.clientHeight;
    const N=46, pts=[];
    for(let i=0;i<N;i++){
      const a=(i/N)*Math.PI*2, r=10+(i%7)*9;
      pts.push({x:W/2+Math.cos(a)*r, y:H/2+Math.sin(a)*r,
        s:.4+(i%5)*.18, ph:i*0.5});
    }
    let t=0, raf;
    const draw=()=>{
      t+=0.03; ctx.clearRect(0,0,W,H);
      pts.forEach(p=>{
        const tw=(Math.sin(t+p.ph)+1)/2;
        ctx.globalAlpha=0.15+tw*0.7;
        ctx.fillStyle="#6453f3";
        const s=p.s*(0.6+tw);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y-3*s); ctx.lineTo(p.x+1*s, p.y-1*s);
        ctx.lineTo(p.x+3*s, p.y); ctx.lineTo(p.x+1*s, p.y+1*s);
        ctx.lineTo(p.x, p.y+3*s); ctx.lineTo(p.x-1*s, p.y+1*s);
        ctx.lineTo(p.x-3*s, p.y); ctx.lineTo(p.x-1*s, p.y-1*s);
        ctx.closePath(); ctx.fill();
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  },[]);
  return html`<canvas ref=${ref} style=${{position:"absolute", inset:0,
    width:"100%", height:"100%"}}></canvas>`;
};

const ScatterSparkles = ({color="#ffffff", count=34}) => {
  const ref = useRef(null);
  useEffect(()=>{
    const c = ref.current, ctx = c.getContext("2d");
    const W=c.width=c.clientWidth||10, H=c.height=c.clientHeight||10;
    const pts=[];
    for(let i=0;i<count;i++){
      const gx=(i*73)%100/100, gy=(i*149)%100/100;
      pts.push({x:6+gx*(W-12), y:6+gy*(H-12), s:.5+((i*37)%100)/100*1.1, ph:i*0.7});
    }
    let t=0, raf;
    const draw=()=>{
      t+=0.035; ctx.clearRect(0,0,W,H);
      pts.forEach(p=>{
        const tw=(Math.sin(t+p.ph)+1)/2;
        ctx.globalAlpha=0.2+tw*0.8; ctx.fillStyle=color;
        const s=p.s*(0.5+tw);
        ctx.beginPath();
        ctx.moveTo(p.x,p.y-3*s); ctx.lineTo(p.x+s,p.y-s); ctx.lineTo(p.x+3*s,p.y);
        ctx.lineTo(p.x+s,p.y+s); ctx.lineTo(p.x,p.y+3*s); ctx.lineTo(p.x-s,p.y+s);
        ctx.lineTo(p.x-3*s,p.y); ctx.lineTo(p.x-s,p.y-s); ctx.closePath(); ctx.fill();
      });
      raf=requestAnimationFrame(draw);
    };
    draw();
    return ()=>cancelAnimationFrame(raf);
  },[color,count]);
  return html`<canvas ref=${ref} style=${{position:"absolute",inset:0,width:"100%",height:"100%"}}></canvas>`;
};

/* ===============================================================
   SCENE 4 — ASK AI
================================================================ */
const AskAIStage = () => html`
  <${F}>
    <div style=${{position:"absolute", top:8, left:"50%", marginLeft:-72, width:145, height:145,
        borderRadius:16, border:"1px solid var(--border-faint)", background:"var(--bg)"}}></div>

    <${M.div} style=${{position:"absolute", top:34, left:"50%", marginLeft:-60, width:120, height:34,
        borderRadius:99, background:"var(--bg)", boxShadow:"var(--shadow-medium)",
        display:"flex", alignItems:"center", gap:8, paddingLeft:14}}
      animate=${{y:[0,-3,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>
      <${M.div} style=${{height:4, borderRadius:99, background:"var(--accent)"}}
        variants=${{rest:{width:18, opacity:.5}, hover:{width:26, opacity:1}}} transition=${{duration:.3}}/>
      <${M.div} style=${{height:4, borderRadius:99, background:"var(--cream)"}}
        variants=${{rest:{width:14, opacity:.6}, hover:{width:20, opacity:1}}} transition=${{duration:.3, delay:.05}}/>
    </${M.div}>

    <${M.div} style=${{position:"absolute", top:96, left:65, width:150, height:34}}
      animate=${{y:[0,4,0]}} transition=${{duration:4, repeat:Infinity, ease:"easeInOut"}}>
      <${M.div} style=${{position:"absolute", inset:0, borderRadius:17, background:"var(--accent)"}}
        variants=${{rest:{scale:.96}, hover:{scale:1}}} transition=${{type:"spring", stiffness:200, damping:14}}></${M.div}>
      <div style=${{position:"absolute", left:-6, bottom:-6, width:10, height:10,
        borderRadius:99, background:"var(--accent)"}}></div>
    </${M.div}>
  </${F}>`;

const ASK_AI_META = {
  n:"03", title:"Ask AI", desc:"Instant AI answers, <br/> powered by your docs.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M11.14 18.28C9.97 18.22 8.8 18.02 7.77 17.48C7.77 17.48 5.93 18.83 4.2 18.01C5.49 16.3 5.16 15.15 5.08 14.93C4.94 14.58 4.2 12.77 4.2 11.7C4.2 7.58 7.23 5.1 12 5.1C16.77 5.1 19.8 7.58 19.8 11.7C19.8 11.86 19.8 12.01 19.79 12.16M12.3 15.8C14.94 15.8 16.1 14.64 16.1 12C16.1 14.64 17.26 15.8 19.9 15.8C17.26 15.8 16.1 16.96 16.1 19.6C16.1 16.96 14.94 15.8 12.3 15.8Z"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 5 — DISCUSSION FORUMS
================================================================ */
const rightCircles = [[77,45,20],[69,25,20],[39,30,30],[32,52,26],[15,38,15],[56,59,22],[75,61,14],[99,71,5]];
const rightLines = [
  [24,27,9,"rgba(46,50,125,.6)"],[38,27,6,"rgba(46,50,125,.6)"],[49,27,16,"rgba(255,255,255,.95)"],
  [24,39,11,"rgba(255,255,255,.85)"],[40,39,20,"rgba(255,255,255,.5)"],[65,39,11,"rgba(46,50,125,.5)"],
  [24,51,27,"rgba(255,255,255,.95)"],[56,51,6,"var(--cream)"]];

const leftCircles = [[27,45,20],[35,25,20],[65,30,30],[72,52,26],[89,38,15],[48,59,22],[29,61,14],[5,71,5]];
const leftLines = [
  [38,34,12,"rgba(100,83,243,.5)"],[56,34,16,"var(--bg-opaque)"],
  [38,46,20,"rgba(100,83,243,.22)"],[62,46,10,"rgba(100,83,243,.5)"],
  [38,58,12,"rgba(100,83,243,.45)"],[56,58,16,"var(--bg-opaque)"]];

const forumLines = [
  [14,150,74],[14,232,30],
  [50,150,52],[50,210,52],
  [118,36,60],[118,106,150],
  [150,38,70],[150,116,92]];

const Cloud = ({w, h, vb, circles, lines, fill, shadow}) => html`
  <svg width=${w} height=${h} viewBox=${"0 0 "+vb[0]+" "+vb[1]} fill="none"
    style=${shadow?{filter:"drop-shadow(0 7px 16px rgba(10,10,10,.12))"}:{}}>
    ${circles.map((c,i)=>html`<circle key=${"c"+i} cx=${c[0]} cy=${c[1]} r=${c[2]} fill=${fill}/>`)}
    ${lines.map((l,i)=>html`<rect key=${"r"+i} x=${l[0]} y=${l[1]} width=${l[2]} height="4" rx="2" fill=${l[3]}/>`)}
  </svg>`;

const DiscussionStage = () => html`
  <${F}>
    ${forumLines.map((l,i)=>html`
      <div key=${"f"+i} style=${{position:"absolute", top:l[0], left:l[1], width:l[2],
        height:6, borderRadius:99, background:"rgba(5,5,5,.06)"}}></div>`)}

    <${M.div} style=${{position:"absolute", top:12, left:-2, width:120, height:93, transformOrigin:"34px 66px"}}
      animate=${{rotate:[0,1.3,0], x:[0,-2,0], y:[0,2,0]}}
      transition=${{duration:4.2, repeat:Infinity, ease:"easeInOut"}}
      variants=${{rest:{rotate:0}, hover:{rotate:-3, x:-3}}}>
      <${Cloud} w=${120} h=${93} vb=${[104,81]} circles=${leftCircles} lines=${leftLines}
        fill="var(--bg)" shadow=${true}/>
    </${M.div}>

    <${M.div} style=${{position:"absolute", top:50, right:2, width:135, height:105, transformOrigin:"98px 70px"}}
      animate=${{rotate:[0,-1.7,0], x:[0,2,0], y:[0,-2,0]}}
      transition=${{duration:4.6, repeat:Infinity, ease:"easeInOut"}}
      variants=${{rest:{rotate:0}, hover:{rotate:3, x:3}}}>
      <${Cloud} w=${135} h=${105} vb=${[104,81]} circles=${rightCircles} lines=${rightLines}
        fill="var(--accent)"/>

      <${M.div} style=${{position:"absolute", top:-6, left:6, display:"flex",
          alignItems:"center", gap:4, background:"var(--bg)", borderRadius:99,
          padding:"4px 8px 4px 6px", boxShadow:"var(--shadow-medium)"}}
        variants=${{rest:{y:0}, hover:{y:-3}}}>
        <${M.svg} width="18" height="18" viewBox="0 0 20 20" fill="none"
          variants=${{rest:{rotate:0}, hover:{rotate:[-10,8,0]}}} transition=${{duration:.5}}>
          <path d="M6.5 9.17H4.5C4.13 9.17 3.83 9.46 3.83 9.83V14.83C3.83 15.2 4.13 15.5 4.5 15.5H6.5M6.5 15.5V9.33L9.15 4.19C9.26 3.97 9.49 3.83 9.74 3.83C10.56 3.83 11.19 4.56 11.06 5.37L10.68 7.83H14.17C15.4 7.83 16.33 8.92 16.15 10.13L15.59 13.8C15.44 14.78 14.6 15.5 13.61 15.5H6.5Z"
            stroke="var(--accent)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
        </${M.svg}>
        <span style=${{fontSize:12, fontWeight:700, color:"var(--p8)"}}>8</span>
      </${M.div}>
    </${M.div}>
  </${F}>`;

const DISCUSSION_META = {
  n:"12", title:"Discussion Forums", desc:"Community-driven support <br/> for your product.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M11.13 5.75C10.89 5.99 10.53 6.09 10.2 6.03C9.98 5.99 9.76 5.97 9.54 5.97C7.47 5.97 5.8 7.66 5.8 9.74C5.8 10.92 6.33 11.96 7.16 12.65C7.37 12.82 7.5 13.06 7.53 13.33C7.77 15.17 9.34 16.6 11.24 16.6C12.15 16.6 12.99 16.27 13.64 15.72C13.88 15.52 14.21 15.43 14.53 15.49C14.78 15.54 15.05 15.57 15.32 15.57C17.57 15.57 19.4 13.73 19.4 11.46C19.4 10.35 18.96 9.34 18.26 8.6C18.11 8.45 18.02 8.26 17.99 8.06C17.68 6.1 15.99 4.6 13.96 4.6C12.86 4.6 11.87 5.04 11.13 5.75Z"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.4 18.2C7.4 19.08 6.68 19.8 5.8 19.8C4.92 19.8 4.2 19.08 4.2 18.2C4.2 17.32 4.92 16.6 5.8 16.6C6.68 16.6 7.4 17.32 7.4 18.2Z"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 6 — API REFERENCE
================================================================ */
const MethodPill = ({label, solid}) => html`
  <${M.div} style=${{display:"inline-flex", alignItems:"center", justifyContent:"center",
      padding:"3px 9px", borderRadius:99, fontSize:9, fontWeight:700, letterSpacing:".05em",
      ...(solid ? {background:"var(--accent)", color:"#fff"} : {background:"var(--p1)", color:"var(--p7)"})}}
    variants=${{rest:{scale:.92}, hover:{scale:1}}}
    transition=${{type:"spring", stiffness:300, damping:15}}>${label}</${M.div}>`;

const CodeRow = ({widths, hot=[]}) => html`
  <div style=${{display:"flex", alignItems:"center", gap:6}}>
    ${widths.map((w,i)=>html`
      <${M.div} key=${i} style=${{height:5, borderRadius:99, width:w}}
        variants=${{rest:{backgroundColor: hot.includes(i)?"var(--p3)":"var(--bg-opaque)"},
                    hover:{backgroundColor: hot.includes(i)?"var(--p5)":"var(--bg-opaque)"}}}
        transition=${{duration:.3, delay:i*0.03}}/>`)}
  </div>`;

const FaintCard = ({label, style, delay}) => html`
  <${M.div} style=${{position:"absolute", width:100, height:64, background:"var(--bg)",
      border:"1px solid var(--border-faint)", borderRadius:10, padding:"10px 12px",
      display:"flex", flexDirection:"column", gap:7, ...style}}
    animate=${{y:[0,3,0]}} transition=${{duration:4, repeat:Infinity, ease:"easeInOut", delay}}>
    <div style=${{fontSize:8, letterSpacing:".12em", color:"var(--text-disabled)",
      fontFamily:"ui-monospace,monospace"}}>${label}</div>
    ${[[14,22],[20,10],[26]].map((row,r)=>html`
      <div key=${r} style=${{display:"flex", gap:5}}>
        ${row.map((w,i)=>html`<div key=${i} style=${{height:3, borderRadius:99, width:w,
          background:"var(--bg-opaque)"}}></div>`)}
      </div>`)}
  </${M.div}>`;

const APIReferenceStage = () => html`
  <${F}>
    <${FaintCard} label="YAML" delay=${0} style=${{top:6, left:6}}/>
    <${FaintCard} label="JSON" delay=${0.6} style=${{top:6, right:6}}/>

    <${M.div} style=${{position:"absolute", top:52, left:"50%", x:"-50%", width:196,
        background:"var(--bg)", borderRadius:12, boxShadow:"var(--shadow-medium)",
        padding:16, display:"flex", flexDirection:"column", gap:13}}
      animate=${{y:[0,-4,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>
      <div style=${{position:"absolute", top:12, right:12, width:6, height:6,
        borderRadius:99, background:"var(--cream)"}}></div>
      <div style=${{display:"flex", alignItems:"center", gap:10}}>
        <${MethodPill} label="POST" solid=${true}/>
        <${CodeRow} widths=${[30,16,22]} hot=${[0,2]}/>
      </div>
      <div style=${{marginLeft:18}}><${CodeRow} widths=${[20,34,12]} hot=${[1]}/></div>
      <div style=${{display:"flex", alignItems:"center", gap:10}}>
        <${MethodPill} label="GET" solid=${false}/>
        <${CodeRow} widths=${[26,30]} hot=${[0]}/>
      </div>
    </${M.div}>
  </${F}>`;

const API_REFERENCE_META = {
  n:"02", title:"API Reference", desc:"Auto-generated from <br/> your API spec.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M9.12 7.2L4.32 12L9.12 16.8M14.88 7.2L19.68 12L14.88 16.8"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 7 — RECIPES
================================================================ */
const GutterCard = ({n, active}) => html`
  <div style=${{position:"relative", height:32, width:146, borderRadius:10,
      border:"1px solid var(--border-faint)", background:"var(--bg)",
      display:"flex", alignItems:"center", paddingLeft:14, overflow:"visible"}}>
    <${M.span} animate=${{color: active ? "var(--accent)" : "var(--text-disabled)"}}
      transition=${{duration:.25}}
      style=${{fontSize:12, fontFamily:"ui-monospace,monospace"}}>${n}</${M.span}>
    <${M.div} animate=${{width: active ? 122 : 48,
        backgroundColor: active ? "var(--accent)" : "var(--bg-opaque)"}}
      transition=${{duration:.45, ease:"easeOut"}}
      style=${{position:"absolute", left:36, top:"50%", marginTop:-2.5, height:5, borderRadius:99}}/>
  </div>`;

const codeColor = {v:"var(--accent)", l:"rgba(100,83,243,.4)", g:"var(--bg-opaque)", c:"var(--cream)"};
const codeLines = [
  [[26,"l"],[42,"v"],[26,"l"]],
  [[26,"l"],[46,"v"],[30,"g"]],
  [[32,"v"],[30,"g"],[10,"c"]],
  [[22,"v"],[36,"g"],[26,"g"]],
  [[22,"l"],[36,"v"],[26,"g"]],
  [[26,"l"],[30,"l"],[26,"l"]]];

const RecipesStage = () => {
  const [step, setStep] = useState(1);
  useEffect(()=>{
    const id = setInterval(()=> setStep(s => (s+1) % 3), 1000);
    return ()=> clearInterval(id);
  }, []);
  return html`
  <${F}>
    <div style=${{position:"absolute", top:24, left:0, display:"flex",
        flexDirection:"column", gap:9, zIndex:1}}>
      <${GutterCard} n="1" active=${step===0}/>
      <${GutterCard} n="2" active=${step===1}/>
      <${GutterCard} n="3" active=${step===2}/>
    </div>

    <${M.div} style=${{position:"absolute", top:14, right:2, width:162, zIndex:2,
        background:"var(--bg)", borderRadius:14, boxShadow:"var(--shadow-medium)", padding:14}}
      animate=${{y:[0,-4,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>
      <div style=${{display:"flex", alignItems:"center", justifyContent:"space-between"}}>
        <span style=${{fontSize:9, letterSpacing:".14em", color:"var(--text-disabled)",
          fontFamily:"ui-monospace,monospace"}}>JAVASCRIPT</span>
        <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
          <rect x="6.5" y="6.5" width="10.5" height="10.5" rx="2.5" stroke="var(--text-disabled)" stroke-width="1.3"/>
          <path d="M13 4.5H5.5C4.4 4.5 3.5 5.4 3.5 6.5V13" stroke="var(--text-disabled)" stroke-width="1.3" stroke-linecap="round"/>
        </svg>
      </div>
      <div style=${{height:1, background:"var(--border-faint)", margin:"11px -14px"}}></div>
      <div style=${{display:"flex", flexDirection:"column", gap:9}}>
        ${codeLines.map((segs,r)=>html`
          <div key=${r} style=${{display:"flex", alignItems:"center", gap:9}}>
            <div style=${{width:4, height:4, borderRadius:99, background:"var(--bg-opaque)", flexShrink:0}}></div>
            <div style=${{display:"flex", gap:6}}>
              ${segs.map((s,i)=>html`<div key=${i} style=${{height:5, borderRadius:99,
                width:s[0], background:codeColor[s[1]]}}></div>`)}
            </div>
          </div>`)}
      </div>
    </${M.div}>
  </${F}>`;
};

const RECIPES_META = {
  n:"11", title:"Recipes", desc:"Step-by-step code guides for <br/> APIs and SDKs.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M16.08 16.13C16.08 17.49 14.97 18.6 13.61 18.6C12.24 18.6 11.13 17.49 11.13 16.13C11.13 14.76 12.24 13.65 13.61 13.65C14.97 13.65 16.08 14.76 16.08 16.13Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M6.39 7.99L10.77 11.66L5.4 13.61L6.39 7.99Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M13.61 5.97C13.72 5.55 14.16 5.29 14.59 5.41L17.83 6.27C18.25 6.39 18.51 6.83 18.39 7.25L17.52 10.49C17.41 10.91 16.97 11.17 16.54 11.05L13.31 10.19C12.88 10.07 12.63 9.63 12.74 9.21L13.61 5.97Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 8 — ANALYTICS
================================================================ */
const AnalyticsStage = () => {
  const bars = [22,34,27,46,38,58,44];
  const pts = "8,42 33,30 59,37 84,18 109,26 135,6 160,20";
  return html`
  <${F}>
    <${M.div} style=${{position:"absolute", top:22, left:"50%", x:"-50%", width:200,
        background:"var(--bg)", borderRadius:12, boxShadow:"var(--shadow-medium)", padding:16}}
      animate=${{y:[0,-4,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>

      <div style=${{display:"flex", justifyContent:"space-between", marginBottom:14}}>
        <div style=${{height:5, width:54, borderRadius:99, background:"var(--bg-opaque)"}}></div>
        <div style=${{height:5, width:18, borderRadius:99, background:"var(--bg-opaque)"}}></div>
      </div>

      <div style=${{position:"relative", height:64}}>
        <${M.svg} viewBox="0 0 168 64" preserveAspectRatio="none" fill="none"
          style=${{position:"absolute", inset:0, width:"100%", height:"100%", overflow:"visible"}}>
          <${M.polyline} points=${pts} fill="none" stroke="var(--accent)"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            variants=${{rest:{pathLength:0, opacity:0}, hover:{pathLength:1, opacity:1}}}
            transition=${{duration:.6, ease:"easeInOut"}}/>
          <${M.circle} cx="135" cy="6" r="3.5" fill="var(--accent)"
            variants=${{rest:{scale:0}, hover:{scale:1}}}
            transition=${{type:"spring", stiffness:320, damping:16, delay:.4}}/>
        </${M.svg}>

        <div style=${{position:"absolute", inset:0, display:"flex", alignItems:"flex-end",
            justifyContent:"space-between"}}>
          ${bars.map((h,i)=>html`
            <${M.div} key=${i} class="chartbar"
              style=${{width:16, height:h, borderRadius:4, transformOrigin:"bottom",
                background: i===5 ? "var(--p4)" : i===2 ? "var(--cream)" : "var(--bg-opaque)"}}
              animate=${{scaleY:[0.25, 1, 1, 0.25]}}
              transition=${{duration:3, times:[0,0.3,0.85,1], repeat:Infinity,
                ease:"easeInOut", delay:i*0.12}}/>`)}
        </div>

        <div style=${{position:"absolute", left:0, right:0, bottom:0, height:1,
          background:"var(--border-faint)"}}></div>
      </div>

      <${M.div} style=${{position:"absolute", top:8, left:116, background:"var(--accent)",
          color:"#fff", fontSize:10, fontWeight:700, letterSpacing:".02em",
          padding:"3px 7px", borderRadius:6, boxShadow:"var(--shadow-medium)"}}
        variants=${{rest:{opacity:0, y:6, scale:.9}, hover:{opacity:1, y:0, scale:1}}}
        transition=${{type:"spring", stiffness:300, damping:18}}>+38%</${M.div}>
    </${M.div}>
  </${F}>`;
};

const ANALYTICS_META = {
  n:"04", title:"Analytics", desc:"See what readers search <br/> for — and what they miss.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M4.6 14.8L9.2 10.2L12.4 13.4L19.4 6.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M15.2 6.4H19.4V10.6" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.6 18.6H19.4" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 9 — ALL IN ONE
================================================================ */
// composition centred in the 280-wide box: satellites span 45..235 (centre 140), hub at 140
const aioSats = [
  {tl:[45,20], c:"var(--p5)"}, {tl:[197,20], c:"var(--p4)"},
  {tl:[45,104], c:"var(--cream)"}, {tl:[197,104], c:"var(--p3)"}];
const aioHub = [140,78];

const AllInOneStage = () => html`
  <${F}>
    <svg style=${{position:"absolute", inset:0, width:"100%", height:"100%", pointerEvents:"none"}} fill="none">
      ${aioSats.map((s,i)=>html`<line key=${i} class="aio-line"
        x1=${s.tl[0]+19} y1=${s.tl[1]+19} x2=${aioHub[0]} y2=${aioHub[1]}
        stroke="var(--border-solid)" stroke-width="1.5"/>`)}
    </svg>

    ${aioSats.map((s,i)=>html`
      <${M.div} key=${"d"+i}
        style=${{position:"absolute", left:aioHub[0]-3, top:aioHub[1]-3, width:6, height:6,
          borderRadius:99, background:"var(--accent)"}}
        animate=${{x:[s.tl[0]+19-aioHub[0], 0], y:[s.tl[1]+19-aioHub[1], 0], opacity:[0,1,1,0]}}
        transition=${{duration:1.6, repeat:Infinity, ease:"easeIn", delay:i*0.4}}/>`)}

    ${aioSats.map((s,i)=>html`
      <${M.div} key=${"s"+i}
        style=${{position:"absolute", left:s.tl[0], top:s.tl[1], width:38, height:38,
          background:"var(--bg)", borderRadius:10, boxShadow:"var(--shadow-medium)",
          display:"flex", alignItems:"center", justifyContent:"center", gap:4}}
        animate=${{y:[0,3,0]}} transition=${{duration:3+i*0.3, repeat:Infinity, ease:"easeInOut", delay:i*0.2}}>
        <div style=${{width:6, height:6, borderRadius:99, background:s.c}}></div>
        <div style=${{width:12, height:4, borderRadius:99, background:"var(--bg-opaque)"}}></div>
      </${M.div}>`)}

    <${M.div} style=${{position:"absolute", left:aioHub[0]-26, top:aioHub[1]-26, width:52, height:52,
        background:"var(--accent)", borderRadius:14, boxShadow:"var(--shadow-medium)",
        display:"flex", alignItems:"center", justifyContent:"center"}}
      animate=${{scale:[1,1.06,1]}} transition=${{duration:2.4, repeat:Infinity, ease:"easeInOut"}}>
      <div style=${{width:16, height:16, borderRadius:5, background:"#fff", opacity:.95}}></div>
    </${M.div}>
  </${F}>`;

const ALL_IN_ONE_META = {
  n:"09", title:"All in One", desc:"Every tool your team needs, <br/> in a single place.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <rect x="4.8" y="4.8" width="6.2" height="6.2" rx="1.6" stroke="currentColor" stroke-width="1.25"/>
    <rect x="13" y="4.8" width="6.2" height="6.2" rx="1.6" stroke="currentColor" stroke-width="1.25"/>
    <rect x="4.8" y="13" width="6.2" height="6.2" rx="1.6" stroke="currentColor" stroke-width="1.25"/>
    <rect x="13" y="13" width="6.2" height="6.2" rx="1.6" stroke="currentColor" stroke-width="1.25"/></svg>`,
};

/* ===============================================================
   SCENE 10 — FAST ONBOARDING
================================================================ */
const FastOnboardingStage = () => {
  const [step, setStep] = useState(0);
  useEffect(()=>{
    const id = setInterval(()=> setStep(s => (s+1) % 4), 650);
    return ()=> clearInterval(id);
  }, []);
  return html`
  <${F}>
    <${M.div} style=${{position:"absolute", top:30, left:"50%", x:"-50%", width:188,
        background:"var(--bg)", borderRadius:14, boxShadow:"var(--shadow-medium)", padding:16}}
      animate=${{y:[0,-4,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>

      <div style=${{display:"flex", flexDirection:"column", gap:11, marginBottom:14}}>
        ${[40,30,34].map((w,i)=>{
          const done = i < step;
          return html`
          <div key=${i} style=${{display:"flex", alignItems:"center", gap:10}}>
            <${M.div} animate=${{backgroundColor: done ? "var(--accent)" : "rgba(0,0,0,0)",
                borderColor: done ? "var(--accent)" : "var(--border-solid)"}}
              transition=${{duration:.2}}
              style=${{width:15, height:15, borderRadius:5, border:"1.5px solid", flexShrink:0,
                display:"flex", alignItems:"center", justifyContent:"center"}}>
              <${M.svg} width="9" height="9" viewBox="0 0 10 10" fill="none"
                animate=${{scale: done ? 1 : 0}} transition=${{type:"spring", stiffness:400, damping:18}}>
                <path d="M2 5.2L4.2 7.4L8 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
              </${M.svg}>
            </${M.div}>
            <${M.div} animate=${{backgroundColor: done ? "var(--p3)" : (i===1 ? "var(--cream)" : "var(--bg-opaque)")}}
              transition=${{duration:.25}}
              style=${{height:5, borderRadius:99, width:w}}/>
          </div>`;
        })}
      </div>

      <div style=${{height:6, borderRadius:99, background:"var(--bg-opaque)", overflow:"hidden"}}>
        <${M.div} animate=${{width: (step/3*100)+"%"}} transition=${{duration:.4, ease:"easeOut"}}
          style=${{height:"100%", borderRadius:99, background:"var(--accent)"}}/>
      </div>
    </${M.div}>
  </${F}>`;
};

const FAST_ONBOARDING_META = {
  n:"06", title:"Fast Onboarding", desc:"Get your team productive <br/> in minutes, not weeks.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M13 4.6L6.4 13.2H11L10 19.4L17.2 10.6H12.4L13 4.6Z" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   SCENE 11 — COMPANY CULTURE
================================================================ */
const Avatar = ({color, i}) => html`
  <${M.div} variants=${{rest:{x:0}, hover:{x:(i-2)*15}}}
      transition=${{type:"spring", stiffness:260, damping:18}}
      style=${{marginLeft: i===0 ? 0 : -12, zIndex:5-i}}>
    <${M.div} animate=${{y:[0,-3,0]}}
        transition=${{duration:3+i*0.25, repeat:Infinity, ease:"easeInOut", delay:i*0.15}}
        style=${{width:38, height:38, borderRadius:99, background:color,
          border:"2px solid var(--bg)", boxShadow:"var(--shadow-medium)",
          display:"flex", alignItems:"flex-end", justifyContent:"center", overflow:"hidden"}}>
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <circle cx="13" cy="10" r="4.4" fill="#fff" fill-opacity=".92"/>
        <path d="M5 24c0-4.4 3.6-7 8-7s8 2.6 8 7" fill="#fff" fill-opacity=".92"/>
      </svg>
    </${M.div}>
  </${M.div}>`;

const CompanyCultureStage = () => html`
  <${F}>
    <${M.svg} width="26" height="26" viewBox="0 0 24 24" fill="none"
      style=${{position:"absolute", top:30, left:"50%", marginLeft:-13}}
      animate=${{scale:[1,1.18,1]}} transition=${{duration:1.8, repeat:Infinity, ease:"easeInOut"}}>
      <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0112 8a3.8 3.8 0 017 2.8C19 15.6 12 20 12 20Z" fill="var(--accent)"/>
    </${M.svg}>

    <div style=${{position:"absolute", top:78, left:0, right:0, display:"flex", justifyContent:"center"}}>
      ${["var(--p8)","var(--p5)","var(--accent)","var(--p4)","var(--cream)"].map((c,i)=>html`
        <${Avatar} key=${i} color=${c} i=${i}/>`)}
    </div>
  </${F}>`;

const COMPANY_CULTURE_META = {
  n:"07", title:"Company Culture", desc:"Built by a team that <br/> loves what they do.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="9" r="3" stroke="currentColor" stroke-width="1.25"/>
    <path d="M4 19c0-3 2.2-5 5-5s5 2 5 5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/>
    <path d="M15.5 7.2a3 3 0 010 5.6M17 19c0-2.4-1-4.2-2.6-5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>`,
};

/* ===============================================================
   SCENE 12 — BRAND STORY
================================================================ */
const BrandStoryStage = () => {
  const [step, setStep] = useState(0);
  const nodes = [38,102,166,222];
  const lineW = [40,28,46,34];
  useEffect(()=>{
    const id = setInterval(()=> setStep(s => (s+1) % 4), 1700);
    return ()=> clearInterval(id);
  }, []);
  return html`
  <${F}>
    <${M.div} style=${{position:"absolute", top:30, left:"50%", x:"-50%", width:132,
        background:"var(--bg)", borderRadius:12, boxShadow:"var(--shadow-medium)", padding:12,
        display:"flex", alignItems:"center", gap:10}}
      animate=${{y:[0,-4,0]}} transition=${{duration:3.6, repeat:Infinity, ease:"easeInOut"}}>
      <div style=${{position:"relative", width:24, height:24, borderRadius:7, background:"var(--accent)",
          flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center"}}>
        <div style=${{width:9, height:9, borderRadius:3, background:"#fff", opacity:.95}}></div>
        <div style=${{position:"absolute", top:-2, right:-2, width:6, height:6, borderRadius:99, background:"var(--cream)"}}></div>
      </div>
      <div style=${{display:"flex", flexDirection:"column", gap:6, flex:1}}>
        <div style=${{height:5, width:"72%", borderRadius:99, background:"var(--bg-opaque)"}}></div>
        <${M.div} animate=${{width: lineW[step]}} transition=${{duration:.4}}
          style=${{height:5, borderRadius:99, background:"var(--p3)"}}/>
      </div>
    </${M.div}>

    <div style=${{position:"absolute", left:38, top:118, width:184, height:4, borderRadius:99, background:"var(--bg-opaque)"}}></div>
    <${M.div} animate=${{width: nodes[step]-38}} transition=${{duration:.6, ease:"easeInOut"}}
      style=${{position:"absolute", left:38, top:118, height:4, borderRadius:99, background:"var(--accent)"}}/>

    ${nodes.map((x,i)=>{
      const done = i < step, active = i === step;
      // the line fills first (.6s); the active dot fills/pulses only after it arrives
      return html`
      <div key=${i} style=${{position:"absolute", left:x-10, top:110, width:20, height:20,
          display:"flex", alignItems:"center", justifyContent:"center"}}>
        ${active ? html`<${M.div} style=${{position:"absolute", width:20, height:20, borderRadius:99,
            border:"1.5px solid var(--accent)"}}
          animate=${{scale:[1,1.6], opacity:[0.6,0]}} transition=${{duration:1.2, repeat:Infinity, ease:"easeOut", delay:.6}}/>` : null}
        <${M.div} animate=${{scale: active?1.5:done?1:0.8,
            backgroundColor:(active||done)?"var(--accent)":"var(--border-solid)"}}
          transition=${{duration:.4, ease:"easeOut", delay: active ? .55 : 0}}
          style=${{width:10, height:10, borderRadius:99}}/>
      </div>`;
    })}
  </${F}>`;
};

const BRAND_STORY_META = {
  n:"08", title:"Brand Story", desc:"Tell the story behind <br/> everything you build.",
  icon: html`<svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <path d="M12 6.6C10.5 5.6 8 5.1 6 5.3V17.1C8 16.9 10.5 17.4 12 18.4M12 6.6C13.5 5.6 16 5.1 18 5.3V17.1C16 16.9 13.5 17.4 12 18.4M12 6.6V18.4"
      stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

/* ===============================================================
   Full grid (convenience scene: "all")
================================================================ */
const App = () => html`
  <${Tabs}/>
  <div class="grid" style=${{borderRadius:"0 0 18px 18px", borderTop:"none"}}>
    <div class="col">
      <${BigCell} meta=${GUIDES_META} Stage=${GuidesStage}/>
      <${BigCell} meta=${GLOSSARY_META} Stage=${GlossaryStage}/>
      <${BigCell} meta=${ALL_IN_ONE_META} Stage=${AllInOneStage}/>
    </div>
    <div class="col">
      <${BigCell} meta=${API_REFERENCE_META} Stage=${APIReferenceStage}/>
      <${BigCell} meta=${FAST_ONBOARDING_META} Stage=${FastOnboardingStage}/>
      <${BigCell} meta=${COMPONENTS_META} Stage=${ComponentsStage}/>
    </div>
    <div class="col">
      <${BigCell} meta=${ASK_AI_META} Stage=${AskAIStage}/>
      <${BigCell} meta=${COMPANY_CULTURE_META} Stage=${CompanyCultureStage}/>
      <${BigCell} meta=${RECIPES_META} Stage=${RecipesStage}/>
    </div>
    <div class="col">
      <${BigCell} meta=${ANALYTICS_META} Stage=${AnalyticsStage}/>
      <${BigCell} meta=${BRAND_STORY_META} Stage=${BrandStoryStage}/>
      <${BigCell} meta=${DISCUSSION_META} Stage=${DiscussionStage}/>
    </div>
  </div>`;

/* ---------------------------------------------------------------------
   Registry + public API
--------------------------------------------------------------------- */
const SCENE_DEFS = {
  "guides":            {meta: GUIDES_META,          Stage: GuidesStage},
  "api-reference":     {meta: API_REFERENCE_META,   Stage: APIReferenceStage},
  "ask-ai":            {meta: ASK_AI_META,          Stage: AskAIStage},
  "analytics":         {meta: ANALYTICS_META,       Stage: AnalyticsStage},
  "glossary":          {meta: GLOSSARY_META,        Stage: GlossaryStage},
  "fast-onboarding":   {meta: FAST_ONBOARDING_META, Stage: FastOnboardingStage},
  "company-culture":   {meta: COMPANY_CULTURE_META, Stage: CompanyCultureStage},
  "brand-story":       {meta: BRAND_STORY_META,     Stage: BrandStoryStage},
  "all-in-one":        {meta: ALL_IN_ONE_META,      Stage: AllInOneStage},
  "components":        {meta: COMPONENTS_META,       Stage: ComponentsStage},
  "recipes":           {meta: RECIPES_META,         Stage: RecipesStage},
  "discussion-forums": {meta: DISCUSSION_META,       Stage: DiscussionStage},
  "tabs":              {component: Tabs},   // decorative top bar, no stage
  "all":               {component: App},    // the complete 4-column grid
};

export const sceneNames = Object.keys(SCENE_DEFS);

const normalize = (name) => String(name).trim().toLowerCase().replace(/[\s_]+/g, "-");

/* ---- styles injection (once) ---- */
let stylesInjected = false;
function ensureStyles(){
  if (stylesInjected) return;
  if (!document.getElementById("scenes-css")) {
    const s = document.createElement("style");
    s.id = "scenes-css";
    s.textContent = SCENES_CSS;
    document.head.appendChild(s);
  }
  stylesInjected = true;
}

/* ---- error overlay (same look as feature-grid.html) ---- */
const mountedTargets = new Set();

function escapeHtml(s){
  return String(s).replace(/[&<>]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;"}[ch]));
}

function errorOverlay(target, msg){
  target.innerHTML =
    '<pre style="color:#b00;white-space:pre-wrap;font:13px ui-monospace,monospace;'
    + 'padding:16px;border:1px solid #f3c2c2;border-radius:10px;background:#fff5f5">'
    + 'Render error:\n' + escapeHtml(msg) + '</pre>';
}

let errorHooked = false;
function hookGlobalError(){
  if (errorHooked) return;
  errorHooked = true;
  // Surface any load/runtime error instead of leaving a blank tile.
  window.addEventListener("error", (e) => {
    mountedTargets.forEach((el) => {
      if (el && !el.childElementCount) {
        errorOverlay(el, (e && e.message) || String(e));
      }
    });
  });
}

/**
 * Mount one scene into a target element.
 * @param {string} name   one of `sceneNames` (case/spacing-insensitive)
 * @param {Element|string} target  DOM element or CSS selector
 * @param {{variant?:"tile"|"stage"}} [opts]
 * @returns {import('react-dom/client').Root | null}
 */
export function mountScene(name, target, opts = {}){
  ensureStyles();
  hookGlobalError();

  const el = (typeof target === "string") ? document.querySelector(target) : target;
  if (!el) {
    throw new Error(`mountScene: target not found (${target})`);
  }

  const def = SCENE_DEFS[normalize(name)];
  if (!def) {
    errorOverlay(el, `Unknown scene: "${name}".\nAvailable: ${sceneNames.join(", ")}`);
    return null;
  }

  el.classList.add("scenes-host");
  mountedTargets.add(el);

  const variant = opts.variant || "tile";
  let node;
  if (variant === "stage" && def.Stage) {
    node = html`<${SoloStage} Stage=${def.Stage}/>`;
  } else if (def.Stage) {
    node = html`<${BigCell} meta=${def.meta} Stage=${def.Stage}/>`;
  } else {
    node = html`<${def.component}/>`;   // tabs / all (variant ignored)
  }

  // reducedMotion:"user" → idle/transform animations stop when the OS
  // "reduce motion" setting is on, matching the host page's behaviour.
  node = html`<${MotionConfig} reducedMotion="user">${node}</${MotionConfig}>`;

  try {
    const root = createRoot(el);
    root.render(node);
    return root;
  } catch (err) {
    errorOverlay(el, (err && err.stack) || String(err));
    return null;
  }
}

/** Shorthand: mount only the animated stage (280×160) for an external frame. */
export function mountStage(name, target){
  return mountScene(name, target, {variant: "stage"});
}

export default mountScene;
