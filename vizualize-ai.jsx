import { useState, useEffect, useCallback, useRef } from "react";

// ═══════════════════════════════ CONSTANTS ═══════════════════════════════════

const STYLES = [
  { id:"default",    label:"Default",      icon:"🌟", suffix:"" },
  { id:"realistic",  label:"Realistic",    icon:"📷", suffix:", photorealistic, ultra detailed, 8k, sharp focus" },
  { id:"anime",      label:"Anime",        icon:"🎌", suffix:", anime style, studio ghibli, manga, vibrant colors" },
  { id:"oil",        label:"Oil Painting", icon:"🎨", suffix:", oil painting, classical renaissance art, textured brushstrokes" },
  { id:"3d",         label:"3D Render",    icon:"✨", suffix:", 3d render, octane render, cinema4d, cinematic lighting" },
  { id:"watercolor", label:"Watercolor",   icon:"💧", suffix:", watercolor painting, soft edges, artistic flowing colors" },
  { id:"cyberpunk",  label:"Cyberpunk",    icon:"🌆", suffix:", cyberpunk, neon lights, futuristic megacity, rain reflections" },
  { id:"fantasy",    label:"Fantasy",      icon:"🧙", suffix:", fantasy art, magical, epic scene, dramatic lighting" },
  { id:"sketch",     label:"Sketch",       icon:"✏️",  suffix:", detailed pencil sketch, hand drawn, illustration" },
  { id:"pixel",      label:"Pixel Art",    icon:"🕹️", suffix:", pixel art, 16-bit retro, colorful sprite" },
  { id:"minimal",    label:"Minimal",      icon:"⬜", suffix:", minimalist, clean lines, simple elegant design" },
  { id:"portrait",   label:"Portrait",     icon:"👤", suffix:", professional portrait, studio lighting, bokeh background" },
];

const SIZES = [
  { id:"sq",   label:"Square",    ratio:"1:1",    w:512,  h:512  },
  { id:"land", label:"Landscape", ratio:"16:9",   w:768,  h:432  },
  { id:"port", label:"Portrait",  ratio:"9:16",   w:432,  h:768  },
  { id:"wide", label:"Ultrawide", ratio:"21:9",   w:896,  h:384  },
  { id:"hd",   label:"HD",        ratio:"1:1 HD", w:1024, h:1024 },
];

const SAMPLE_PROMPTS = [
  "A majestic golden dragon soaring over mountains at golden sunset",
  "Cyberpunk city at night, neon signs reflecting on wet pavement",
  "Enchanted forest with glowing blue mushrooms and fireflies",
  "Astronaut sitting on a cliff on Mars, Earth visible in the sky",
  "Japanese pagoda surrounded by pink cherry blossoms, misty morning",
  "Underwater ancient city with bioluminescent sea creatures",
  "Lone samurai standing in rain, cherry petals falling around him",
  "White wolf howling at a full moon in a snowy pine forest",
  "Futuristic space station orbiting a colorful gas giant",
  "Cozy library on a rainy evening with warm amber lights inside",
];

const DEMO_IMGS = [
  { p:"golden dragon mountains sunset photorealistic",   style:"Realistic",   s:101 },
  { p:"cyberpunk city neon rain night anime",            style:"Anime",       s:202 },
  { p:"enchanted forest glowing mushrooms fantasy art",  style:"Fantasy",     s:303 },
  { p:"astronaut mars earth sky 3d cinematic",           style:"3D Render",   s:404 },
  { p:"japanese pagoda cherry blossoms watercolor",      style:"Watercolor",  s:505 },
  { p:"underwater ancient city bioluminescent oil",      style:"Oil Painting",s:606 },
  { p:"samurai rain cherry petals pencil sketch",        style:"Sketch",      s:707 },
  { p:"wolf full moon frozen forest realistic",          style:"Realistic",   s:808 },
  { p:"futuristic space station gas giant sci-fi",       style:"3D Render",   s:909 },
  { p:"cozy library rainy evening warm lights pixel",    style:"Pixel Art",   s:1010 },
  { p:"female elf warrior silver hair glowing tattoos",  style:"Fantasy",     s:1111 },
  { p:"steampunk airship victorian city concept art",    style:"Oil Painting",s:1212 },
].map(x => ({
  url: `https://image.pollinations.ai/prompt/${encodeURIComponent(x.p)}?width=400&height=400&nologo=true&seed=${x.s}`,
  prompt: x.p, style: x.style, seed: x.s,
}));

// ═══════════════════════════════ HELPERS ═════════════════════════════════════

function rnd(n = 999999) { return Math.floor(Math.random() * n); }

// FIX: model=flux YO'Q — sekin va ishonchsiz. Default model ishlatiladi.
function makeUrl(prompt, styleId, sizeId, seed) {
  const st = STYLES.find(s => s.id === styleId);
  const sz = SIZES.find(s => s.id === sizeId);
  const text = (prompt + (st?.suffix || "")).trim();
  return (
    "https://image.pollinations.ai/prompt/" +
    encodeURIComponent(text) +
    "?width=" + sz.w +
    "&height=" + sz.h +
    "&nologo=true" +
    "&seed=" + seed
  );
}

// ═══════════════════════════════ TOAST HOOK ══════════════════════════════════

function useToast() {
  const [list, setList] = useState([]);
  const push = useCallback((msg, type = "info") => {
    const id = rnd();
    setList(l => [...l, { id, msg, type }]);
    setTimeout(() => setList(l => l.filter(x => x.id !== id)), 4000);
  }, []);
  const pop = useCallback(id => setList(l => l.filter(x => x.id !== id)), []);
  return { list, push, pop };
}

// ═══════════════════════════════ COMPONENTS ══════════════════════════════════

function Toasts({ list, pop }) {
  const col = { success:"#10b981", error:"#ef4444", info:"#6366f1" };
  const ico = { success:"✅", error:"❌", info:"ℹ️" };
  return (
    <div style={{ position:"fixed", bottom:20, right:20, zIndex:9999, display:"flex", flexDirection:"column", gap:8, maxWidth:340 }}>
      {list.map(t => (
        <div key={t.id} style={{ background:"rgba(8,8,22,0.97)", border:`1px solid ${col[t.type]}55`, borderRadius:12, padding:"12px 14px", backdropFilter:"blur(16px)", display:"flex", alignItems:"flex-start", gap:10, animation:"toastIn .3s ease", boxShadow:"0 8px 24px rgba(0,0,0,0.5)" }}>
          <span style={{ flexShrink:0, fontSize:15, marginTop:1 }}>{ico[t.type]}</span>
          <span style={{ color:"rgba(255,255,255,0.85)", fontSize:13, flex:1, lineHeight:1.5 }}>{t.msg}</span>
          <button onClick={() => pop(t.id)} style={{ background:"none", border:"none", color:"rgba(255,255,255,0.3)", fontSize:18, padding:0, cursor:"pointer", lineHeight:1, flexShrink:0 }}>×</button>
        </div>
      ))}
    </div>
  );
}

function Lightbox({ img, onClose }) {
  useEffect(() => {
    if (!img) return;
    const fn = e => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [img, onClose]);
  if (!img) return null;
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:900, background:"rgba(0,0,0,0.93)", backdropFilter:"blur(18px)", display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div onClick={e => e.stopPropagation()} style={{ maxWidth:820, width:"100%", background:"rgba(6,6,20,0.98)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:20, overflow:"hidden" }}>
        <img src={img.url} alt={img.prompt} style={{ width:"100%", display:"block", maxHeight:"72vh", objectFit:"contain", background:"#03030e" }} />
        <div style={{ padding:"14px 18px", display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:"1px solid rgba(255,255,255,0.06)", flexWrap:"wrap", gap:10 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ color:"rgba(255,255,255,0.65)", fontSize:13, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", marginBottom:5 }}>{img.prompt}</div>
            <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
              {img.style && <span style={{ background:"rgba(99,102,241,0.15)", color:"#c4b5fd", borderRadius:6, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{img.icon} {img.style}</span>}
              {img.ratio && <span style={{ background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.35)", borderRadius:6, padding:"2px 8px", fontSize:11 }}>{img.ratio}</span>}
            </div>
          </div>
          <div style={{ display:"flex", gap:8, flexShrink:0 }}>
            <a href={img.url} target="_blank" rel="noreferrer" style={{ background:"linear-gradient(135deg,#10b981,#059669)", color:"#fff", padding:"9px 18px", borderRadius:9, fontSize:13, fontWeight:700, textDecoration:"none", display:"inline-flex", alignItems:"center", gap:6 }}>📥 Yuklab Olish</a>
            <button onClick={onClose} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.55)", padding:"9px 14px", borderRadius:9, cursor:"pointer", fontFamily:"inherit", fontSize:13 }}>✕</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Navbar({ view, setView, onAuth }) {
  const [sc, setSc] = useState(false);
  useEffect(() => {
    const fn = () => setSc(window.scrollY > 30);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:500, height:60, padding:"0 20px", background:sc?"rgba(3,3,14,0.97)":"transparent", backdropFilter:sc?"blur(28px)":"none", borderBottom:sc?"1px solid rgba(255,255,255,0.055)":"none", transition:"all .4s", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
      <div onClick={() => setView("landing")} style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer", userSelect:"none" }}>
        <div style={{ width:34, height:34, borderRadius:9, background:"linear-gradient(135deg,#6366f1,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, boxShadow:"0 0 18px rgba(99,102,241,0.5)" }}>✦</div>
        <span style={{ color:"#fff", fontFamily:"Syne,sans-serif", fontWeight:800, fontSize:18, letterSpacing:"-0.5px" }}>Vizualize</span>
        <span style={{ background:"rgba(99,102,241,0.18)", border:"1px solid rgba(99,102,241,0.38)", borderRadius:5, padding:"2px 7px", fontSize:10, color:"#a78bfa", fontWeight:700 }}>BETA</span>
      </div>
      <div className="nav-links" style={{ display:"flex", gap:2 }}>
        {[["🏠","Bosh sahifa","landing"],["🎨","Yaratish","generator"],["🖼️","Galereya","gallery"]].map(([ic,lb,v]) => (
          <button key={v} onClick={() => setView(v)} style={{ background:view===v?"rgba(99,102,241,0.15)":"transparent", border:view===v?"1px solid rgba(99,102,241,0.35)":"1px solid transparent", color:view===v?"#c4b5fd":"rgba(255,255,255,0.5)", padding:"7px 14px", borderRadius:9, cursor:"pointer", fontSize:13, fontFamily:"inherit", fontWeight:view===v?600:400, transition:"all .2s" }}>
            {ic} {lb}
          </button>
        ))}
      </div>
      <div style={{ display:"flex", gap:7 }}>
        <button onClick={onAuth} style={{ background:"transparent", border:"1px solid rgba(255,255,255,0.15)", color:"rgba(255,255,255,0.7)", padding:"7px 14px", borderRadius:9, cursor:"pointer", fontSize:13, fontFamily:"inherit" }}>Kirish</button>
        <button onClick={onAuth} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", padding:"7px 16px", borderRadius:9, cursor:"pointer", fontSize:13, fontWeight:700, fontFamily:"inherit", boxShadow:"0 4px 18px rgba(99,102,241,0.45)" }}>Ro'yxat</button>
      </div>
    </nav>
  );
}

// ═══════════════════════════════ LANDING ═════════════════════════════════════

function Landing({ setView }) {
  const [lb, setLb] = useState(null);

  const features = [
    { icon:"⚡", t:"Tezkor generatsiya",   d:"Promptingizni kiriting — AI 15-30 soniyada rasm yaratib beradi" },
    { icon:"🎨", t:"12 professional stil", d:"Realistic, Anime, Oil Paint, Cyberpunk va boshqa stillar" },
    { icon:"📐", t:"5 xil o'lcham",        d:"Square, Portrait, Landscape, Ultrawide va HD formatlar" },
    { icon:"📥", t:"Bepul yuklab olish",   d:"HD sifatdagi rasmni hech qanday to'lovsiz yuklab oling" },
    { icon:"🌍", t:"Har qanday tilda",     d:"O'zbek, Rus, Ingliz — qaysi tilda yozsangiz ham ishlaydi" },
    { icon:"🔒", t:"100% Xavfsiz",         d:"Ma'lumotlaringiz saqlanmaydi, maxfiylik kafolatlanadi" },
  ];

  const plans = [
    { name:"Bepul",    price:"$0",  hot:false, cta:"Boshlash",
      feats:[{t:"10 rasm/kun",ok:true},{t:"Asosiy stillar",ok:true},{t:"512×512",ok:true},{t:"Watermarksiz",ok:false},{t:"HD 1024×1024",ok:false}] },
    { name:"Pro",      price:"$5",  hot:true,  cta:"Pro Olish",
      feats:[{t:"Cheksiz rasm",ok:true},{t:"Barcha 12 stil",ok:true},{t:"HD 1024×1024",ok:true},{t:"Watermarksiz",ok:true},{t:"Shaxsiy galereya",ok:true}] },
    { name:"Business", price:"$15", hot:false, cta:"Bog'lanish",
      feats:[{t:"Pro imkoniyatlar",ok:true},{t:"API kirish",ok:true},{t:"Ko'p foydalanuvchi",ok:true},{t:"Maxsus stillar",ok:true},{t:"Dedicated support",ok:true}] },
  ];

  return (
    <div style={{ minHeight:"100vh", color:"#fff", overflowX:"hidden" }}>

      {/* ── HERO: CSS gradient — tashqi rasm yuklamaymiz (preview da ishlaydi) ── */}
      <section style={{ minHeight:"100vh", display:"flex", alignItems:"center", padding:"80px 24px", paddingTop:"90px", position:"relative", overflow:"hidden" }}>
        {/* Animated gradient bg */}
        <div style={{ position:"absolute", inset:0, background:"radial-gradient(ellipse 80% 70% at 20% 60%,rgba(99,102,241,0.2),transparent 65%),radial-gradient(ellipse 60% 55% at 80% 20%,rgba(168,85,247,0.15),transparent 60%),radial-gradient(ellipse 40% 40% at 90% 80%,rgba(236,72,153,0.08),transparent 60%)" }} />
        <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(99,102,241,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,0.04) 1px,transparent 1px)", backgroundSize:"56px 56px", maskImage:"radial-gradient(ellipse 80% 80% at 50% 50%,black 30%,transparent 100%)" }} />

        <div style={{ maxWidth:1100, margin:"0 auto", width:"100%", position:"relative", display:"grid", gridTemplateColumns:"1fr 1fr", gap:60, alignItems:"center" }} className="hero-grid">
          <div>
            <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(99,102,241,0.1)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:100, padding:"6px 16px", marginBottom:28 }}>
              <span style={{ width:7, height:7, borderRadius:"50%", background:"#10b981", boxShadow:"0 0 10px #10b981", display:"inline-block" }} />
              <span style={{ color:"#a78bfa", fontSize:11, fontWeight:700, letterSpacing:"0.8px" }}>SUN'IY INTELLEKT BILAN RASM YARATING</span>
            </div>
            <h1 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(36px,6vw,58px)", fontWeight:800, lineHeight:1.08, marginBottom:20, letterSpacing:"-2px" }}>
              So'zlardan<br/>
              <span style={{ background:"linear-gradient(135deg,#6366f1,#a78bfa 50%,#ec4899)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Go'zal Rasmlar</span>
            </h1>
            <p style={{ color:"rgba(255,255,255,0.55)", fontSize:17, lineHeight:1.8, marginBottom:32, maxWidth:460 }}>
              Xohlagan narsangizni yozing — AI 15-30 soniyada professional rasm yaratib beradi. <span style={{ color:"#a78bfa", fontWeight:600 }}>100% bepul.</span>
            </p>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:36 }}>
              <button onClick={() => setView("generator")} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", padding:"14px 28px", borderRadius:13, cursor:"pointer", fontSize:15, fontWeight:800, fontFamily:"inherit", boxShadow:"0 10px 32px rgba(99,102,241,0.55)", letterSpacing:"0.2px" }}>
                🎨 Bepul Boshlash
              </button>
              <button onClick={() => setView("gallery")} style={{ background:"rgba(255,255,255,0.055)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.85)", padding:"14px 24px", borderRadius:13, cursor:"pointer", fontSize:15, fontFamily:"inherit" }}>
                🖼️ Galereyani Ko'rish
              </button>
            </div>
            <div style={{ display:"flex", gap:28, paddingTop:28, borderTop:"1px solid rgba(255,255,255,0.07)", flexWrap:"wrap" }}>
              {[["50K+","Foydalanuvchi"],["2M+","Yaratilgan rasm"],["12","AI Stillar"],["100%","Bepul"]].map(([n,l]) => (
                <div key={l}>
                  <div style={{ fontFamily:"Syne,sans-serif", fontSize:24, fontWeight:800 }}>{n}</div>
                  <div style={{ color:"rgba(255,255,255,0.36)", fontSize:12, marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero — CSS art card (tashqi rasm yo'q, doim ishlaydi) */}
          <div className="hero-card-wrap" style={{ position:"relative" }}>
            <div style={{ background:"rgba(8,8,24,0.88)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:22, padding:20, backdropFilter:"blur(24px)", boxShadow:"0 40px 100px rgba(0,0,0,0.6)" }}>
              <div style={{ background:"rgba(255,255,255,0.04)", borderRadius:10, padding:"9px 13px", marginBottom:14, display:"flex", alignItems:"center", gap:9 }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:"#10b981", boxShadow:"0 0 10px #10b981", flexShrink:0 }} />
                <span style={{ color:"rgba(255,255,255,0.45)", fontSize:12, fontStyle:"italic", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>golden dragon soaring over mountains at sunset</span>
              </div>
              {/* Gradient art — always works, no external load */}
              <div style={{ borderRadius:13, overflow:"hidden", aspectRatio:"1", position:"relative", background:"linear-gradient(135deg,#1a0533 0%,#0d1a4a 30%,#0a2a1a 60%,#2a0a0a 100%)" }}>
                <div style={{ position:"absolute", inset:0, background:"radial-gradient(circle at 50% 30%,rgba(255,140,0,0.4) 0%,transparent 50%),radial-gradient(circle at 30% 70%,rgba(99,102,241,0.3) 0%,transparent 40%),radial-gradient(circle at 70% 60%,rgba(168,85,247,0.25) 0%,transparent 45%)" }} />
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:8 }}>
                  <div style={{ fontSize:64 }}>🐉</div>
                  <div style={{ color:"rgba(255,255,255,0.6)", fontSize:13, fontWeight:600, textAlign:"center", padding:"0 20px" }}>AI Generated Art</div>
                  <div style={{ color:"rgba(255,255,255,0.35)", fontSize:11 }}>pollinations.ai • bepul</div>
                </div>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12 }}>
                <div style={{ display:"flex", gap:5 }}>
                  {["Realistic","512×512","seed:42"].map(t => <span key={t} style={{ background:"rgba(99,102,241,0.12)", color:"rgba(255,255,255,0.4)", borderRadius:5, padding:"3px 8px", fontSize:10 }}>{t}</span>)}
                </div>
                <span style={{ color:"rgba(255,255,255,0.2)", fontSize:10 }}>✓ Bepul</span>
              </div>
            </div>
            <div style={{ position:"absolute", bottom:-14, left:-16, background:"rgba(16,185,129,0.12)", border:"1px solid rgba(16,185,129,0.3)", borderRadius:11, padding:"9px 14px", backdropFilter:"blur(12px)" }}>
              <div style={{ color:"#10b981", fontSize:12, fontWeight:700 }}>✓ 100% Bepul</div>
              <div style={{ color:"rgba(255,255,255,0.3)", fontSize:11, marginTop:2 }}>API key shart emas</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section style={{ padding:"80px 24px", background:"rgba(4,4,14,0.5)" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(28px,4vw,42px)", fontWeight:800, letterSpacing:"-1px", marginBottom:12 }}>Nima uchun Vizualize?</h2>
            <p style={{ color:"rgba(255,255,255,0.42)", fontSize:16 }}>Boshqa AI saytlardan farqli — tezroq, chiroyliroq, bepulroq</p>
          </div>
          <div className="features-grid" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {features.map(f => (
              <div key={f.t} style={{ background:"rgba(255,255,255,0.022)", border:"1px solid rgba(255,255,255,0.055)", borderRadius:16, padding:24, transition:"all .3s", cursor:"default" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(99,102,241,0.38)"; e.currentTarget.style.transform="translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.055)"; e.currentTarget.style.transform=""; }}
              >
                <div style={{ fontSize:28, marginBottom:14 }}>{f.icon}</div>
                <div style={{ fontWeight:700, fontSize:15, marginBottom:8, fontFamily:"Syne,sans-serif" }}>{f.t}</div>
                <div style={{ color:"rgba(255,255,255,0.44)", fontSize:13, lineHeight:1.75 }}>{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY PREVIEW ── */}
      <section style={{ padding:"80px 24px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:40 }}>
            <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(26px,4vw,38px)", fontWeight:800, letterSpacing:"-1px", marginBottom:10 }}>Misol rasmlar</h2>
            <p style={{ color:"rgba(255,255,255,0.38)", fontSize:15 }}>Hammasi AI tomonidan yaratilgan</p>
          </div>
          <div className="gallery-preview-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
            {DEMO_IMGS.slice(0, 8).map((img, i) => (
              <div key={i} onClick={() => setLb(img)} style={{ borderRadius:12, overflow:"hidden", aspectRatio:"1", background:"rgba(6,6,20,0.8)", cursor:"pointer", transition:"transform .25s" }}
                onMouseEnter={e => e.currentTarget.style.transform="scale(1.04)"}
                onMouseLeave={e => e.currentTarget.style.transform=""}
              >
                <img src={img.url} alt={img.prompt} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block" }} />
              </div>
            ))}
          </div>
          <div style={{ textAlign:"center", marginTop:24 }}>
            <button onClick={() => setView("gallery")} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.7)", padding:"11px 26px", borderRadius:11, cursor:"pointer", fontSize:14, fontFamily:"inherit" }}>
              Barcha rasmlarni ko'rish →
            </button>
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section style={{ padding:"80px 24px", background:"rgba(4,4,14,0.5)" }}>
        <div style={{ maxWidth:960, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:56 }}>
            <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(26px,4vw,40px)", fontWeight:800, letterSpacing:"-1px", marginBottom:12 }}>Narxlar</h2>
            <p style={{ color:"rgba(255,255,255,0.42)", fontSize:15 }}>Bepul boshlang — kerak bo'lganda yangilang</p>
          </div>
          <div className="plans-grid" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:18 }}>
            {plans.map(plan => (
              <div key={plan.name} style={{ background:plan.hot?"rgba(99,102,241,0.1)":"rgba(255,255,255,0.025)", border:plan.hot?"1px solid rgba(99,102,241,0.5)":"1px solid rgba(255,255,255,0.08)", borderRadius:22, padding:28, position:"relative", transition:"transform .3s" }}
                onMouseEnter={e => e.currentTarget.style.transform="translateY(-6px)"}
                onMouseLeave={e => e.currentTarget.style.transform=""}
              >
                {plan.hot && <div style={{ position:"absolute", top:-12, left:"50%", transform:"translateX(-50%)", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius:100, padding:"5px 16px", fontSize:10, fontWeight:800, color:"#fff", whiteSpace:"nowrap", boxShadow:"0 4px 14px rgba(99,102,241,0.5)" }}>⭐ ENG MASHHUR</div>}
                <div style={{ color:"rgba(255,255,255,0.45)", fontSize:11, fontWeight:700, marginBottom:7, textTransform:"uppercase", letterSpacing:"0.5px" }}>{plan.name}</div>
                <div style={{ display:"flex", alignItems:"baseline", gap:4, marginBottom:22 }}>
                  <span style={{ fontFamily:"Syne,sans-serif", fontSize:40, fontWeight:800 }}>{plan.price}</span>
                  <span style={{ color:"rgba(255,255,255,0.35)", fontSize:13 }}>/oy</span>
                </div>
                <div style={{ marginBottom:22, borderTop:"1px solid rgba(255,255,255,0.06)", paddingTop:18 }}>
                  {plan.feats.map(f => (
                    <div key={f.t} style={{ display:"flex", alignItems:"center", gap:9, padding:"6px 0", color:f.ok?"rgba(255,255,255,0.75)":"rgba(255,255,255,0.22)", fontSize:13 }}>
                      <span style={{ color:f.ok?"#10b981":"rgba(255,255,255,0.18)", flexShrink:0 }}>{f.ok?"✓":"✕"}</span>
                      <span style={{ textDecoration:f.ok?"none":"line-through" }}>{f.t}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setView("generator")} style={{ width:"100%", padding:"12px", background:plan.hot?"linear-gradient(135deg,#6366f1,#8b5cf6)":"rgba(255,255,255,0.07)", border:plan.hot?"none":"1px solid rgba(255,255,255,0.1)", borderRadius:11, color:"#fff", fontWeight:700, cursor:"pointer", fontFamily:"inherit", fontSize:13, boxShadow:plan.hot?"0 8px 22px rgba(99,102,241,0.45)":"none" }}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding:"80px 24px", textAlign:"center" }}>
        <div style={{ maxWidth:580, margin:"0 auto", background:"linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.08))", border:"1px solid rgba(99,102,241,0.3)", borderRadius:26, padding:"60px 40px" }}>
          <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(24px,4vw,36px)", fontWeight:800, letterSpacing:"-1px", marginBottom:14 }}>Hozir sinab ko'ring!</h2>
          <p style={{ color:"rgba(255,255,255,0.52)", marginBottom:28, lineHeight:1.8, fontSize:16 }}>Ro'yxatdan o'tmasdan ham ishlaydi.<br/>Kredit kartasi shart emas.</p>
          <button onClick={() => setView("generator")} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", padding:"15px 38px", borderRadius:13, cursor:"pointer", fontSize:16, fontWeight:800, fontFamily:"inherit", boxShadow:"0 12px 36px rgba(99,102,241,0.6)" }}>
            🎨 Bepul Rasm Yaratish →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding:"28px 24px", borderTop:"1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14 }}>
          <div style={{ display:"flex", alignItems:"center", gap:7 }}>
            <div style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#6366f1,#a78bfa)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>✦</div>
            <span style={{ fontFamily:"Syne,sans-serif", fontWeight:700, color:"rgba(255,255,255,0.5)", fontSize:15 }}>Vizualize</span>
          </div>
          <p style={{ color:"rgba(255,255,255,0.22)", fontSize:12 }}>© 2026 Vizualize · Barcha huquqlar himoyalangan</p>
          <div style={{ display:"flex", gap:18 }}>
            {["Maxfiylik","Shartlar","Aloqa"].map(l => <span key={l} style={{ color:"rgba(255,255,255,0.28)", fontSize:12, cursor:"pointer" }}>{l}</span>)}
          </div>
        </div>
      </footer>

      <Lightbox img={lb} onClose={() => setLb(null)} />
    </div>
  );
}

// ═══════════════════════════════ GENERATOR ═══════════════════════════════════

function Generator({ gallery, setGallery, toast }) {
  const [prompt,  setPrompt]  = useState("");
  const [styleId, setStyleId] = useState("default");
  const [sizeId,  setSizeId]  = useState("sq");
  const [seed,    setSeed]    = useState(() => rnd());
  const [neg,     setNeg]     = useState("");
  const [adv,     setAdv]     = useState(false);

  // ── Rasm holati ──────────────────────────────────────────
  // FIX 1: imgKey → img ni remount qiladi → yangi load boshlaydi
  const [imgKey,  setImgKey]  = useState(0);
  const [imgUrl,  setImgUrl]  = useState("");
  // status: "idle" | "loading" | "done" | "error"
  const [status,  setStatus]  = useState("idle");
  const [hist,    setHist]    = useState([]);
  const [lb,      setLb]      = useState(null);
  const [progress,setProgress]= useState(0);
  const ptimer = useRef(null);

  // FIX 2: useRef — stale closure muammosini hal qiladi
  // handleLoad ichida imgUrl, prompt, styleId, sizeId, seed ni to'g'ri olish uchun
  const genRef = useRef({ url:"", prompt:"", styleId:"default", sizeId:"sq", seed:0 });

  // Progress bar
  const startProgress = () => {
    setProgress(5);
    let v = 5;
    clearInterval(ptimer.current);
    ptimer.current = setInterval(() => {
      v += rnd(5) + 1;
      if (v > 88) v = 88;
      setProgress(v);
    }, 600);
  };
  const stopProgress = (ok) => {
    clearInterval(ptimer.current);
    if (ok) { setProgress(100); setTimeout(() => setProgress(0), 700); }
    else setProgress(0);
  };

  // ── Generate ─────────────────────────────────────────────
  const doGenerate = useCallback((overSeed) => {
    if (!prompt.trim()) { toast("✍️ Iltimos, prompt kiriting!", "error"); return; }
    const s = overSeed !== undefined ? overSeed : seed;
    const url = makeUrl(prompt, styleId, sizeId, s);

    // Ref ga saqlaymiz — handleLoad da ishlatiladi (stale closure yo'q)
    genRef.current = { url, prompt, styleId, sizeId, seed: s };

    setStatus("loading");
    startProgress();

    // FIX 3: imgKey ni oshirish → img remount bo'ladi → yangi src yuklanadi
    // display:none ishlatmaymiz — opacity bilan boshqaramiz
    setImgUrl(url);
    setImgKey(k => k + 1);
  }, [prompt, styleId, sizeId, seed, toast]);

  // ── onLoad: img muvaffaqiyatli yuklandi ─────────────────
  const handleLoad = useCallback(() => {
    // FIX 2: stale closure yo'q — ref dan olamiz
    const { url, prompt, styleId, sizeId, seed } = genRef.current;
    const st = STYLES.find(x => x.id === styleId);
    const sz = SIZES.find(x => x.id === sizeId);
    const item = { url, prompt, style: st?.label, icon: st?.icon, ratio: sz?.ratio, seed, ts: Date.now() };
    setStatus("done");
    stopProgress(true);
    setHist(h => [item, ...h.slice(0, 11)]);
    setGallery(g => [item, ...g.slice(0, 99)]);
    toast("🎉 Rasm tayyor!", "success");
  }, [setGallery, toast]);

  // ── onError: img yuklanmadi ──────────────────────────────
  const handleError = useCallback(() => {
    setStatus("error");
    stopProgress(false);
    // Bu yerda ma'lumotli xabar — Claude preview da bo'lishi mumkin
    toast("Rasm yuklanmadi. Pastdagi link orqali ko'ring.", "error");
  }, [toast]);

  const reGenerate = () => {
    const ns = rnd();
    setSeed(ns);
    doGenerate(ns);
  };

  const randPrompt = () => {
    const p = SAMPLE_PROMPTS[Math.floor(Math.random() * SAMPLE_PROMPTS.length)];
    setPrompt(p);
    toast("🎲 Yangi prompt tanlandi", "info");
  };

  const isLoading = status === "loading";
  const isDone    = status === "done";
  const isError   = status === "error";
  const isIdle    = status === "idle";
  const curItem   = hist[0] || null;

  return (
    <div style={{ minHeight:"100vh", paddingTop:60 }}>

      {/* Progress bar */}
      {progress > 0 && (
        <div style={{ position:"fixed", top:60, left:0, right:0, zIndex:300, height:3, background:"rgba(255,255,255,0.04)" }}>
          <div style={{ height:"100%", background:"linear-gradient(90deg,#6366f1,#a78bfa,#ec4899)", width:`${progress}%`, transition:"width .5s ease", boxShadow:"0 0 10px rgba(99,102,241,0.8)" }} />
        </div>
      )}

      <div className="gen-grid" style={{ padding:"20px 20px 40px", display:"grid", gridTemplateColumns:"340px 1fr", gap:18, maxWidth:1160, margin:"0 auto" }}>

        {/* ══ SIDEBAR ══════════════════════════════════════════ */}
        <div style={{ display:"flex", flexDirection:"column", gap:13, alignSelf:"start", position:"sticky", top:76, maxHeight:"calc(100vh - 90px)", overflowY:"auto", paddingRight:2 }}>

          {/* Prompt */}
          <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:15, padding:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:11 }}>
              <label style={{ color:"#fff", fontSize:13, fontWeight:700 }}>✍️ Prompt</label>
              <button onClick={randPrompt} style={{ background:"rgba(99,102,241,0.12)", border:"1px solid rgba(99,102,241,0.28)", color:"#a78bfa", padding:"4px 10px", borderRadius:7, cursor:"pointer", fontSize:11, fontFamily:"inherit", fontWeight:600 }}>🎲 Tasodifiy</button>
            </div>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => e.ctrlKey && e.key === "Enter" && !isLoading && doGenerate()}
              placeholder="Masalan: A beautiful sunset over mountains with golden clouds and dramatic sky..."
              rows={4}
              style={{ width:"100%", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:9, color:"#fff", padding:"10px 12px", fontSize:13, resize:"vertical", fontFamily:"inherit", outline:"none", boxSizing:"border-box", lineHeight:1.65 }}
            />
            <div style={{ display:"flex", justifyContent:"space-between", marginTop:5 }}>
              <span style={{ color:"rgba(255,255,255,0.25)", fontSize:11 }}>Ctrl+Enter — yaratish</span>
              <span style={{ color:prompt.length > 400 ? "#f87171" : "rgba(255,255,255,0.25)", fontSize:11 }}>{prompt.length}/500</span>
            </div>
          </div>

          {/* Stil */}
          <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:15, padding:16 }}>
            <label style={{ color:"#fff", fontSize:13, fontWeight:700, display:"block", marginBottom:11 }}>🎨 Stil</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
              {STYLES.map(s => (
                <button key={s.id} onClick={() => setStyleId(s.id)} style={{ background:styleId===s.id?"rgba(99,102,241,0.22)":"rgba(255,255,255,0.025)", border:styleId===s.id?"1px solid rgba(99,102,241,0.55)":"1px solid rgba(255,255,255,0.07)", color:styleId===s.id?"#c4b5fd":"rgba(255,255,255,0.5)", padding:"7px 9px", borderRadius:8, cursor:"pointer", fontSize:12, fontFamily:"inherit", display:"flex", alignItems:"center", gap:5, fontWeight:styleId===s.id?600:400, transition:"all .2s", textAlign:"left" }}>
                  <span>{s.icon}</span><span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* O'lcham */}
          <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:15, padding:16 }}>
            <label style={{ color:"#fff", fontSize:13, fontWeight:700, display:"block", marginBottom:11 }}>📐 O'lcham</label>
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              {SIZES.map(s => (
                <button key={s.id} onClick={() => setSizeId(s.id)} style={{ background:sizeId===s.id?"rgba(99,102,241,0.18)":"rgba(255,255,255,0.025)", border:sizeId===s.id?"1px solid rgba(99,102,241,0.5)":"1px solid rgba(255,255,255,0.07)", color:sizeId===s.id?"#c4b5fd":"rgba(255,255,255,0.45)", padding:"9px 12px", borderRadius:8, cursor:"pointer", fontFamily:"inherit", transition:"all .2s", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:13, fontWeight:sizeId===s.id?600:400 }}>{s.label}</span>
                  <div style={{ display:"flex", gap:7 }}>
                    <span style={{ fontSize:11, opacity:0.5 }}>{s.ratio}</span>
                    <span style={{ fontSize:10, opacity:0.3 }}>{s.w}×{s.h}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Advanced */}
          <div style={{ background:"rgba(255,255,255,0.025)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:15, overflow:"hidden" }}>
            <button onClick={() => setAdv(a => !a)} style={{ width:"100%", padding:"12px 16px", background:"transparent", border:"none", color:"rgba(255,255,255,0.5)", cursor:"pointer", fontSize:13, display:"flex", justifyContent:"space-between", alignItems:"center", fontFamily:"inherit" }}>
              <span>⚙️ Qo'shimcha sozlamalar</span>
              <span style={{ fontSize:11, transition:"transform .2s", display:"inline-block", transform:adv?"rotate(180deg)":"" }}>▼</span>
            </button>
            {adv && (
              <div style={{ padding:"0 16px 16px", display:"flex", flexDirection:"column", gap:12 }}>
                <div>
                  <label style={{ color:"rgba(255,255,255,0.42)", fontSize:12, display:"block", marginBottom:6 }}>Negative prompt</label>
                  <textarea value={neg} onChange={e => setNeg(e.target.value)} placeholder="blurry, ugly, low quality, distorted..." rows={2}
                    style={{ width:"100%", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:8, color:"rgba(255,255,255,0.7)", padding:"9px 10px", fontSize:12, fontFamily:"inherit", outline:"none", boxSizing:"border-box", resize:"vertical" }}
                  />
                </div>
                <div>
                  <label style={{ color:"rgba(255,255,255,0.42)", fontSize:12, display:"block", marginBottom:6 }}>Seed: <span style={{ color:"rgba(255,255,255,0.6)" }}>{seed}</span></label>
                  <div style={{ display:"flex", gap:7 }}>
                    <input type="number" value={seed} onChange={e => setSeed(Number(e.target.value))}
                      style={{ flex:1, background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)", borderRadius:8, color:"#fff", padding:"8px 10px", fontSize:12, fontFamily:"inherit", outline:"none" }}
                    />
                    <button onClick={() => setSeed(rnd())} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", color:"#fff", borderRadius:8, padding:"8px 12px", cursor:"pointer" }}>🎲</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Generate tugmasi */}
          <button onClick={() => doGenerate()} disabled={isLoading} style={{ background:isLoading?"rgba(99,102,241,0.25)":"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", padding:"15px", borderRadius:13, cursor:isLoading?"not-allowed":"pointer", fontSize:15, fontWeight:800, fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:9, boxShadow:isLoading?"none":"0 10px 28px rgba(99,102,241,0.5)", transition:"all .3s" }}>
            {isLoading
              ? <><div style={{ width:18, height:18, border:"2px solid rgba(255,255,255,0.25)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin .75s linear infinite" }} />Yaratilmoqda...</>
              : "✨ Rasm Yaratish"
            }
          </button>
        </div>

        {/* ══ NATIJA ═══════════════════════════════════════════ */}
        <div style={{ display:"flex", flexDirection:"column", gap:13 }}>

          {/* Rasm kanvasi */}
          <div style={{ background:"rgba(255,255,255,0.018)", border:"1px solid rgba(255,255,255,0.055)", borderRadius:18, overflow:"hidden", minHeight:440, position:"relative", display:"flex", alignItems:"center", justifyContent:"center", cursor:isDone?"zoom-in":"default" }}
            onClick={() => isDone && curItem && setLb(curItem)}
          >

            {/* ── IDLE ── */}
            {isIdle && (
              <div style={{ textAlign:"center", padding:40 }}>
                <div style={{ fontSize:64, marginBottom:16, opacity:0.15 }}>🖼️</div>
                <div style={{ color:"rgba(255,255,255,0.3)", fontSize:17, fontWeight:600, marginBottom:8 }}>Rasm bu yerda paydo bo'ladi</div>
                <div style={{ color:"rgba(255,255,255,0.18)", fontSize:13, lineHeight:1.8 }}>Prompt yozing va "✨ Rasm Yaratish" tugmasini bosing</div>
                <div style={{ marginTop:20, display:"flex", gap:7, justifyContent:"center", flexWrap:"wrap" }}>
                  {["📷 Realistic","🎌 Anime","🧙 Fantasy","✨ 3D"].map(t => <span key={t} style={{ background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.18)", color:"rgba(255,255,255,0.3)", borderRadius:7, padding:"5px 11px", fontSize:12 }}>{t}</span>)}
                </div>
              </div>
            )}

            {/* ── LOADING ── */}
            {isLoading && (
              <div style={{ textAlign:"center", padding:40 }}>
                <div style={{ position:"relative", width:68, height:68, margin:"0 auto 20px" }}>
                  <div style={{ position:"absolute", inset:0, border:"3px solid rgba(99,102,241,0.12)", borderRadius:"50%" }} />
                  <div style={{ position:"absolute", inset:0, border:"3px solid transparent", borderTopColor:"#6366f1", borderRadius:"50%", animation:"spin .8s linear infinite" }} />
                  <div style={{ position:"absolute", inset:8, border:"2px solid transparent", borderTopColor:"#a78bfa", borderRadius:"50%", animation:"spin 1.3s linear infinite reverse" }} />
                </div>
                <div style={{ color:"rgba(255,255,255,0.6)", fontSize:16, fontWeight:600, marginBottom:8 }}>AI rasm yaratmoqda...</div>
                <div style={{ color:"rgba(255,255,255,0.3)", fontSize:13, marginBottom:18 }}>15–40 soniya davom etishi mumkin</div>
                <div style={{ maxWidth:220, margin:"0 auto", height:3, background:"rgba(255,255,255,0.06)", borderRadius:2, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${progress}%`, background:"linear-gradient(90deg,#6366f1,#a78bfa)", borderRadius:2, transition:"width .5s ease" }} />
                </div>
              </div>
            )}

            {/* ── ERROR: Fallback link ko'rsatiladi ── */}
            {isError && (
              <div style={{ textAlign:"center", padding:40, maxWidth:400 }}>
                <div style={{ fontSize:48, marginBottom:14 }}>⚠️</div>
                <div style={{ color:"rgba(255,255,255,0.6)", fontSize:16, fontWeight:600, marginBottom:8 }}>Rasm yuklanmadi</div>
                <div style={{ color:"rgba(255,255,255,0.38)", fontSize:13, lineHeight:1.7, marginBottom:20 }}>
                  Claude preview da ba'zan tashqi serverlar bloklanadi.
                  Real saytda (GitHub/Vercel) bu muammo bo'lmaydi.
                </div>
                {/* Fallback: to'g'ridan link */}
                {imgUrl && (
                  <a href={imgUrl} target="_blank" rel="noreferrer" style={{ display:"inline-flex", alignItems:"center", gap:7, background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.35)", color:"#a78bfa", padding:"10px 20px", borderRadius:10, textDecoration:"none", fontSize:13, fontWeight:600, marginBottom:14 }}>
                    🔗 Rasmni brauzerda ochish →
                  </a>
                )}
                <div style={{ display:"flex", gap:8, justifyContent:"center" }}>
                  <button onClick={() => doGenerate()} style={{ background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", color:"#fff", padding:"10px 20px", borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:700 }}>🔄 Qayta urinish</button>
                  <button onClick={() => setSeed(rnd())} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", padding:"10px 16px", borderRadius:10, cursor:"pointer", fontFamily:"inherit", fontSize:13 }}>🎲 Yangi seed</button>
                </div>
              </div>
            )}

            {/* ── IMG TAG ──────────────────────────────────────────
              FIX 1: key={imgKey} → har yaratishda remount → yangi load
              FIX 3: opacity bilan ko'rsatiladi, display:none YO'Q
                     display:none ba'zan img ni umuman yuklatmaydi
              FIX 4: position:absolute — loading/error ustida ko'rinmaydi
            ── */}
            {imgUrl && (
              <img
                key={imgKey}
                src={imgUrl}
                alt={prompt}
                onLoad={handleLoad}
                onError={handleError}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  display: "block",
                  // FIX 3: opacity — display:none emas!
                  opacity: isDone ? 1 : 0,
                  transition: "opacity .4s ease",
                  pointerEvents: isDone ? "auto" : "none",
                }}
              />
            )}

            {isDone && (
              <div style={{ position:"absolute", top:10, right:10, background:"rgba(0,0,0,0.55)", borderRadius:7, padding:"4px 9px", fontSize:11, color:"rgba(255,255,255,0.45)", backdropFilter:"blur(8px)", zIndex:2 }}>
                🔍 Kattalashtirish uchun bosing
              </div>
            )}
          </div>

          {/* Action tugmalari */}
          {isDone && curItem && (
            <>
              <div style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:13, padding:"11px 14px", display:"flex", justifyContent:"space-between", alignItems:"center", gap:10, flexWrap:"wrap" }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ color:"rgba(255,255,255,0.62)", fontSize:12, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", marginBottom:5 }}>{curItem.prompt}</div>
                  <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
                    <span style={{ background:"rgba(99,102,241,0.14)", color:"#c4b5fd", borderRadius:6, padding:"2px 8px", fontSize:11, fontWeight:600 }}>{curItem.icon} {curItem.style}</span>
                    <span style={{ background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.35)", borderRadius:6, padding:"2px 8px", fontSize:11 }}>{curItem.ratio}</span>
                    <span style={{ background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.25)", borderRadius:6, padding:"2px 8px", fontSize:11 }}>seed:{curItem.seed}</span>
                  </div>
                </div>
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:9 }}>
                <a href={curItem.url} target="_blank" rel="noreferrer" style={{ background:"linear-gradient(135deg,#10b981,#059669)", color:"#fff", padding:"12px", borderRadius:11, fontSize:14, fontWeight:700, textDecoration:"none", display:"flex", alignItems:"center", justifyContent:"center", gap:6, boxShadow:"0 6px 18px rgba(16,185,129,0.35)" }}>
                  📥 Yuklab Olish
                </a>
                <button onClick={reGenerate} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.85)", padding:"12px", borderRadius:11, cursor:"pointer", fontFamily:"inherit", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                  🔄 Qayta Yaratish
                </button>
                <button onClick={() => navigator.clipboard?.writeText(curItem.url).then(() => toast("🔗 URL nusxalandi","success")).catch(() => toast("Nusxalab bo'lmadi","error"))} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.85)", padding:"12px", borderRadius:11, cursor:"pointer", fontFamily:"inherit", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                  🔗 Ulashish
                </button>
              </div>
            </>
          )}

          {/* Tarix */}
          {hist.length > 1 && (
            <div style={{ background:"rgba(255,255,255,0.018)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:13, padding:14 }}>
              <div style={{ color:"rgba(255,255,255,0.35)", fontSize:11, fontWeight:700, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.6px" }}>🕐 Oxirgi yaratilganlar</div>
              <div style={{ display:"flex", gap:7, overflowX:"auto", paddingBottom:2 }}>
                {hist.slice(1).map((h, i) => (
                  <div key={i} onClick={() => { setImgUrl(h.url); setImgKey(k => k + 1); setStatus("done"); genRef.current = { url:h.url, prompt:h.prompt, styleId:"default", sizeId:"sq", seed:h.seed }; }} title={h.prompt}
                    style={{ width:64, height:64, borderRadius:9, overflow:"hidden", flexShrink:0, cursor:"pointer", border:"2px solid rgba(255,255,255,0.07)", transition:"all .2s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(99,102,241,0.5)"; e.currentTarget.style.transform="scale(1.06)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"; e.currentTarget.style.transform=""; }}
                  >
                    <img src={h.url} alt={h.prompt} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Lightbox img={lb} onClose={() => setLb(null)} />
    </div>
  );
}

// ═══════════════════════════════ GALLERY ════════════════════════════════════

function Gallery({ gallery, toast }) {
  const [liked,  setLiked]  = useState({});
  const [filter, setFilter] = useState("Barchasi");
  const [search, setSearch] = useState("");
  const [lb,     setLb]     = useState(null);

  const all = [...gallery, ...DEMO_IMGS];
  const styles = ["Barchasi", ...new Set(all.map(i => i.style).filter(Boolean))];
  const filtered = all.filter(img =>
    (filter === "Barchasi" || img.style === filter) &&
    (!search || img.prompt.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight:"100vh", padding:"76px 20px 40px", maxWidth:1160, margin:"0 auto" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:28, flexWrap:"wrap", gap:16 }}>
        <div>
          <h2 style={{ fontFamily:"Syne,sans-serif", fontSize:"clamp(24px,4vw,34px)", fontWeight:800, color:"#fff", marginBottom:5, letterSpacing:"-0.8px" }}>🖼️ Galereya</h2>
          <p style={{ color:"rgba(255,255,255,0.35)", fontSize:13 }}>{filtered.length} ta rasm</p>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", fontSize:13, opacity:0.35 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Qidirish..."
              style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:9, color:"#fff", padding:"8px 12px 8px 30px", fontSize:13, fontFamily:"inherit", outline:"none", width:180 }}
            />
          </div>
          <div style={{ display:"flex", gap:5, flexWrap:"wrap" }}>
            {styles.slice(0, 6).map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{ background:filter===f?"rgba(99,102,241,0.2)":"rgba(255,255,255,0.03)", border:filter===f?"1px solid rgba(99,102,241,0.45)":"1px solid rgba(255,255,255,0.08)", color:filter===f?"#c4b5fd":"rgba(255,255,255,0.42)", padding:"6px 13px", borderRadius:8, cursor:"pointer", fontSize:12, fontFamily:"inherit", transition:"all .2s", fontWeight:filter===f?600:400 }}>{f}</button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="gallery-grid" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:12 }}>
          {filtered.map((img, i) => (
            <div key={`${img.seed}-${i}`} onClick={() => setLb(img)}
              style={{ background:"rgba(255,255,255,0.02)", border:"1px solid rgba(255,255,255,0.055)", borderRadius:14, overflow:"hidden", cursor:"pointer", transition:"all .3s" }}
              onMouseEnter={e => { e.currentTarget.style.transform="translateY(-5px)"; e.currentTarget.style.borderColor="rgba(99,102,241,0.3)"; e.currentTarget.style.boxShadow="0 12px 40px rgba(0,0,0,0.5)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform=""; e.currentTarget.style.borderColor="rgba(255,255,255,0.055)"; e.currentTarget.style.boxShadow="none"; }}
            >
              <div style={{ aspectRatio:"1", overflow:"hidden", background:"rgba(6,6,20,0.8)" }}>
                <img src={img.url} alt={img.prompt} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"cover", display:"block", transition:"transform .5s" }}
                  onMouseEnter={e => e.target.style.transform="scale(1.07)"}
                  onMouseLeave={e => e.target.style.transform="scale(1)"}
                />
              </div>
              <div style={{ padding:"11px 13px" }}>
                <div style={{ color:"rgba(255,255,255,0.65)", fontSize:12, marginBottom:8, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{img.prompt}</div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ background:"rgba(99,102,241,0.14)", color:"#c4b5fd", borderRadius:6, padding:"2px 9px", fontSize:10, fontWeight:600 }}>{img.style}</span>
                  <div style={{ display:"flex", gap:3 }}>
                    <button onClick={e => { e.stopPropagation(); setLiked(l => ({...l,[i]:!l[i]})); toast(liked[i]?"Olib tashlandi":"Yoqtirildi ❤️", liked[i]?"info":"success"); }}
                      style={{ background:"transparent", border:"none", cursor:"pointer", fontSize:16, padding:"2px 4px" }}>
                      {liked[i] ? "❤️" : "🤍"}
                    </button>
                    <a href={img.url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ color:"rgba(255,255,255,0.35)", fontSize:13, padding:"2px 4px", textDecoration:"none", display:"inline-flex", alignItems:"center" }}>📥</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ textAlign:"center", padding:"70px 0", color:"rgba(255,255,255,0.2)" }}>
          <div style={{ fontSize:48, marginBottom:14 }}>🔍</div>
          <div style={{ fontSize:17 }}>Hech narsa topilmadi</div>
        </div>
      )}

      <Lightbox img={lb} onClose={() => setLb(null)} />
    </div>
  );
}

// ═══════════════════════════════ AUTH ════════════════════════════════════════

function Auth({ onClose, toast }) {
  const [mode,  setMode]  = useState("login");
  const [email, setEmail] = useState("");
  const [pass,  setPass]  = useState("");
  const [name,  setName]  = useState("");
  const [show,  setShow]  = useState(false);

  const submit = () => {
    if (!email || !pass) { toast("Barcha maydonlarni to'ldiring", "error"); return; }
    toast(mode === "login" ? "Xush kelibsiz! 👋" : "Hisob yaratildi! 🎉", "success");
    onClose();
  };

  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:700, background:"rgba(0,0,0,0.85)", backdropFilter:"blur(16px)", display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div onClick={e => e.stopPropagation()} style={{ background:"#070718", border:"1px solid rgba(255,255,255,0.08)", borderRadius:26, padding:40, width:400, maxWidth:"100%", boxShadow:"0 50px 120px rgba(0,0,0,0.8)", animation:"fadeUp .25s ease" }}>
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ width:52, height:52, background:"linear-gradient(135deg,#6366f1,#a78bfa)", borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px", fontSize:24, boxShadow:"0 8px 26px rgba(99,102,241,0.5)" }}>✦</div>
          <h3 style={{ color:"#fff", fontFamily:"Syne,sans-serif", fontSize:22, fontWeight:800 }}>Vizualize</h3>
          <p style={{ color:"rgba(255,255,255,0.35)", fontSize:13, marginTop:5 }}>{mode === "login" ? "Hisobingizga kiring" : "Bepul hisob oching"}</p>
        </div>

        <div style={{ display:"flex", background:"rgba(255,255,255,0.04)", borderRadius:11, padding:4, marginBottom:20 }}>
          {[["login","Kirish"],["register","Ro'yxatdan o'tish"]].map(([m,l]) => (
            <button key={m} onClick={() => setMode(m)} style={{ flex:1, padding:"9px", background:mode===m?"rgba(99,102,241,0.28)":"transparent", border:"none", borderRadius:8, color:mode===m?"#c4b5fd":"rgba(255,255,255,0.35)", cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:mode===m?700:400, transition:"all .2s" }}>{l}</button>
          ))}
        </div>

        <button style={{ width:"100%", padding:"12px", marginBottom:16, background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:11, color:"rgba(255,255,255,0.78)", cursor:"pointer", fontFamily:"inherit", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center", gap:9 }}>
          🌐 Google bilan {mode === "login" ? "kirish" : "ro'yxatdan o'tish"}
        </button>

        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:16 }}>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.07)" }} />
          <span style={{ color:"rgba(255,255,255,0.25)", fontSize:12 }}>yoki email bilan</span>
          <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.07)" }} />
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:16 }}>
          {mode === "register" && (
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="To'liq ismingiz"
              style={{ padding:"12px 13px", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:10, color:"#fff", fontFamily:"inherit", fontSize:14, outline:"none" }}
            />
          )}
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email manzilingiz"
            style={{ padding:"12px 13px", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:10, color:"#fff", fontFamily:"inherit", fontSize:14, outline:"none" }}
          />
          <div style={{ position:"relative" }}>
            <input type={show ? "text" : "password"} value={pass} onChange={e => setPass(e.target.value)} placeholder="Parol"
              onKeyDown={e => e.key === "Enter" && submit()}
              style={{ width:"100%", padding:"12px 42px 12px 13px", background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:10, color:"#fff", fontFamily:"inherit", fontSize:14, outline:"none", boxSizing:"border-box" }}
            />
            <button onClick={() => setShow(s => !s)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"rgba(255,255,255,0.3)", fontSize:15, padding:0 }}>{show ? "🙈" : "👁️"}</button>
          </div>
        </div>

        {mode === "login" && <div style={{ textAlign:"right", marginBottom:16 }}><span style={{ color:"#a78bfa", fontSize:12, cursor:"pointer" }}>Parolni unutdingizmi?</span></div>}

        <button onClick={submit} style={{ width:"100%", padding:"13px", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:11, color:"#fff", fontWeight:800, cursor:"pointer", fontFamily:"inherit", fontSize:14, boxShadow:"0 8px 26px rgba(99,102,241,0.5)" }}>
          {mode === "login" ? "Kirish →" : "Hisob Yaratish →"}
        </button>

        {mode === "register" && <p style={{ color:"rgba(255,255,255,0.22)", fontSize:11, textAlign:"center", marginTop:16, lineHeight:1.7 }}>Ro'yxatdan o'tish orqali <span style={{ color:"rgba(255,255,255,0.42)", cursor:"pointer" }}>Shartlar</span> va <span style={{ color:"rgba(255,255,255,0.42)", cursor:"pointer" }}>Maxfiylik</span>ga rozilik bildirasiz</p>}
      </div>
    </div>
  );
}

// ═══════════════════════════════ ROOT APP ═══════════════════════════════════

export default function App() {
  const [view,     setView]     = useState("landing");
  const [authOpen, setAuthOpen] = useState(false);
  const [gallery,  setGallery]  = useState([]);
  const { list, push: toast, pop } = useToast();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

        *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
        html { scroll-behavior:smooth; }
        body { background:#03030e; font-family:'DM Sans',sans-serif; color:#fff; min-height:100vh; }

        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-track { background:#03030e; }
        ::-webkit-scrollbar-thumb { background:rgba(99,102,241,0.4); border-radius:3px; }

        input, textarea { color-scheme:dark; }
        input::placeholder, textarea::placeholder { color:rgba(255,255,255,0.2); }

        button { cursor:pointer; transition:opacity .2s, transform .15s; }
        button:not(:disabled):active { transform:scale(0.97) !important; }
        img { user-select:none; -webkit-user-drag:none; }
        a { transition:opacity .2s; }
        a:hover { opacity:0.85; }

        @keyframes spin   { to { transform:rotate(360deg); } }
        @keyframes toastIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:none; } }
        @keyframes fadeUp  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .hero-grid    { grid-template-columns: 1fr !important; }
          .hero-card-wrap { display: none !important; }
          .features-grid { grid-template-columns: repeat(2,1fr) !important; }
          .gallery-preview-grid { grid-template-columns: repeat(3,1fr) !important; }
          .plans-grid   { grid-template-columns: 1fr !important; gap:14px !important; }
          .gen-grid     { grid-template-columns: 1fr !important; }
          .nav-links    { display: none !important; }
        }
        @media (max-width: 540px) {
          .features-grid { grid-template-columns: 1fr !important; }
          .gallery-preview-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>

      <Navbar view={view} setView={setView} onAuth={() => setAuthOpen(true)} />

      <div key={view} style={{ animation:"fadeUp .3s ease" }}>
        {view === "landing"   && <Landing   setView={setView} />}
        {view === "generator" && <Generator gallery={gallery} setGallery={setGallery} toast={toast} />}
        {view === "gallery"   && <Gallery   gallery={gallery} toast={toast} />}
      </div>

      {authOpen && <Auth onClose={() => setAuthOpen(false)} toast={toast} />}
      <Toasts list={list} pop={pop} />
    </>
  );
}
