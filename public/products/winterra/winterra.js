/* ==========================================================================
   Winterra — page behaviour
   Extracted from index.html. Loaded with <script defer> just before </body>,
   so the whole DOM is parsed before any of this runs.

   Sections, in original document order:
     1. loader
     2. hero rotator, hero device tilt + tabs
     3. module grid + hover tooltip
     4. pricing columns + comparison table
     5. FAQ
     6. features accordion + synced media
     7. marquee, mobile menu, contact form, reveals, counters, lottie, icons
     8. demo modal / mobile bottom sheet

   Note: tailwind.config stays inline in the <head> — the Tailwind CDN script
   reads it at startup, so it cannot be deferred.
   ========================================================================== */

/* ---------- loader ---------- */
(function(){
  var l=document.getElementById('loader'), t0=Date.now(), MIN=700;
  function hide(){
    var wait=Math.max(0, MIN-(Date.now()-t0));
    setTimeout(function(){
      l.classList.add('done');
      setTimeout(function(){ l.remove(); },500);
    }, wait);
  }
  window.addEventListener('load', hide);
  setTimeout(hide, 12000); /* safety: never block the page forever */
})();

/* ---------- hero rotating word (ReadMe word-cycle) ---------- */
(function(){
  const rot=document.getElementById('rotator');
  if(!rot) return;
  const words=['خانه','پلتفرم','پنجره','تجربه'];
  let i=0;
  const reduceR=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduceR) return;
  setInterval(()=>{
    rot.classList.add('swap');
    setTimeout(()=>{
      i=(i+1)%words.length;
      rot.querySelector('.rw').textContent=words[i];
      rot.classList.remove('swap');
    },400);
  },2600);
})();

/* ---------- hero device: Raychat-style scroll tilt + tabs ---------- */
(function(){
  const device=document.getElementById('heroDevice');
  if(!device) return;
  const reduceD=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_ROT=22;            // max tilt at full scroll (deg)
  const DIST=480;              // px of scroll to reach full tilt
  if(!reduceD){
    let ticking=false;
    const apply=()=>{
      const sc=window.scrollY||window.pageYOffset||0;
      const p=Math.min(Math.max(sc/DIST,0),1);   // 0 → flat, 1 → tilted
      const rot=(MAX_ROT*p).toFixed(2);
      const scale=(1+0.05*p).toFixed(4);
      device.style.transform=`rotateX(${rot}deg) scale(${scale})`;
      ticking=false;
    };
    const onScroll=()=>{ if(!ticking){ requestAnimationFrame(apply); ticking=true; } };
    window.addEventListener('scroll',onScroll,{passive:true});
    apply();
  }
  // tab switching (active state + swap screenshot)
  const shot=document.getElementById('heroShot');
  document.querySelectorAll('.device-tab').forEach(tab=>{
    tab.addEventListener('click',()=>{
      document.querySelectorAll('.device-tab').forEach(t=>t.classList.remove('active'));
      tab.classList.add('active');
      const src=tab.getAttribute('data-shot');
      if(shot && src && shot.getAttribute('src')!==src){
        shot.style.opacity='0';
        setTimeout(()=>{ shot.src=src; shot.style.opacity='1'; },180);
      }
    });
  });
})();

/* ---------- module data ---------- */
const modules = [
  {n:'پست و اعلانات', i:'advertising', d:'اطلاعیه‌های تازه و قبلی شرکت را بخوانید.'},
  {n:'اخبار و فیدها', i:'news', d:'خبرهای شرکت و صنعت را یک‌جا بخوانید.'},
  {n:'تقویم', i:'calendar', d:'رویدادهای شرکت، تولدها و سالگردهای همکاری را ببینید.'},
  {n:'گالری تصاویر/ویدیو', i:'gallery', d:'عکس‌ها و فیلم‌های رویدادهای شرکت را ببینید.'},
  {n:'دانش سازمانی', i:'template', d:'گزارش‌های رسمی واحدها را ببینید و صوت و ویدیوی آموزشی را از جای توقف ادامه دهید.'},
  {n:'لینک‌ها و مسیرهای دیجیتال سازمان', i:'link', d:'سامانه‌ها و ابزارهای کاری را از یک فهرست باز کنید.'},
  {n:'پرسش‌های متداول (FAQ)', i:'faq', d:'پاسخ پرسش‌های رایج دربارهٔ روال کار و خدمات شرکت را پیدا کنید.'},
  {n:'راهنمای نشانگر و اعلان', i:'search', d:'راهنمای نقطه‌های منو و اعلان‌های زنگوله، با توضیح زمان نمایش و روش برطرف‌شدن هرکدام.'},
  {n:'وضعیت کاربر (پروفایل)', i:'businessman', d:'اطلاعات شخصی، تماس، شغل و مهارت‌های خود را ببینید.'},
  {n:'وضعیت حضور', i:'phone', d:'وضعیت حضور و راه تماس با همکاران را ببینید.'},
  {n:'استعدادها و مهارت‌ها', i:'rating', d:'مهارت‌های خود را ثبت کنید و همکاران دارای مهارت مورد نیاز را پیدا کنید.'},
  {n:'آنبوردینگ', i:'approval', d:'راهنماها و ویدیوهای لازم برای روزهای اول کار را ببینید.'},
  {n:'مدیریت و بارگذاری مدارک', i:'folder', d:'مدارک پرسنلی خود را بارگذاری کنید و نتیجهٔ بررسی را ببینید.'},
  {n:'اطلاعات ورود', i:'key', d:'نام کاربری، رمز عبور و پیوند ورود سامانه‌های کاری خود را پیدا کنید.'},
  {n:'فرصت‌های شغلی', i:'briefcase', d:'آگهی‌های استخدام شرکت را ببینید و به افراد مناسب معرفی کنید.'},
  {n:'تحلیل‌های سازمانی', i:'combo_chart', d:'آمار کارکنان، واحدها، مهارت‌ها و حضور را در نمودارها ببینید.'},
  {n:'پیشنهادات', i:'feedback', d:'پیشنهاد خود را ثبت کنید و از نظر واحدهای مرتبط و تصمیم نهایی باخبر شوید.'},
  {n:'تسک بورد', i:'todo_list', d:'وظیفه ثبت کنید، مسئول آن را تعیین کنید و پیشرفت کار را ببینید.'},
  {n:'پروژه‌ها', i:'collaboration', d:'اعضا، وظایف و گفتگوی هر پروژه را در یک‌جا دنبال کنید.'},
  {n:'تسک‌شیت', i:'bullish', d:'گزارش کارهای خود را در یک بازهٔ زمانی ببینید و با مدیرتان به اشتراک بگذارید.'},
  {n:'اختیارات', i:'privacy', d:'ببینید هر واحد چه وظایفی دارد، مسئول هر کار کیست و چه اختیارهایی دارد.'},
  {n:'مدیریت اسناد', i:'document', d:'اسناد و دستورالعمل‌های رسمی مربوط به خود را ببینید.'},
  {n:'پیشخوان برنامه‌ها', i:'home', d:'برنامه‌های آمادهٔ سازمان و میان‌بر به سامانه‌های دیگر را باز کنید.'},
  {n:'سیستم تیکت', i:'customer_support', d:'درخواست پشتیبانی یا دسترسی ثبت کنید و پاسخ را در همان تیکت ببینید.'},
  {n:'رزرو فضا و منابع', i:'conference_call', d:'جای پارک، میز کار، خودرو یا منابع دیگر را برای زمان دلخواه رزرو کنید.'},
  {n:'پیام‌رسان داخلی', i:'sms', d:'با همکاران گفتگوی خصوصی داشته باشید، فایل بفرستید و پیام‌های مهم را نشان کنید.'},
  {n:'گروه‌ها', i:'department', d:'در گروه‌های کاری گفتگو کنید، فایل بفرستید و پیام‌ها را جست‌وجو کنید.'},
  {n:'پرسش نامه انرژی', i:'survey', d:'به پرسش‌های چهار بخش بدن، احساسات، ذهن و روح پاسخ دهید و نتیجه را با دوره‌های قبلی مقایسه کنید.'},
  {n:'یادآوری‌ها', i:'alarm_clock', d:'برای کارهای خود یادآوری بگذارید و در زمان تعیین‌شده اعلان بگیرید.'},
  {n:'اعلان‌های خودکار', i:'synchronize', d:'برای تغییرات سامانه، ارسال خودکار ایمیل یا پیامک تنظیم کنید.'},
  {n:'گزارش ساز هوشمند', i:'edit_image', d:'از توضیحات و فایل‌های خود با کمک هوش مصنوعی گزارش بسازید.'},
  {n:'مکاتبات', i:'ok', d:'نامهٔ اداری را روی سربرگ رسمی آماده کنید، امضا بگیرید و بفرستید.'},
  {n:'دستیار هوش مصنوعی', i:'idea', d:'با دستیار هوش مصنوعی گفتگو کنید و دربارهٔ بخش‌های سامانه راهنمایی بگیرید.'},
  {n:'سایر ویژگی‌های برنامه', i:'services', d:'از ماشین‌حساب، زمان‌سنج، رادیو، آب‌وهوا و ابزار ترجمه استفاده کنید.'},
];
const CDN='/vendor/icons/';
const grid=document.getElementById('moduleGrid');
modules.forEach((m)=>{
  const el=document.createElement('span');
  el.className='reveal inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13.5px] font-medium text-slate-600 border border-slate-200 bg-white transition hover:border-sky hover:text-navy';
  el.innerHTML=`<img src="${CDN}${m.i}.svg" alt="" class="w-4 h-4 shrink-0">${m.n}`;
  el.setAttribute('data-hover', m.d);
  grid.appendChild(el);
});

/* ---------- module pill hover tooltip (independent engine) ---------- */
(function(){
  const style=document.createElement('style');
  style.textContent='.hvtip{position:fixed;z-index:9999;max-width:300px;padding:10px 13px;border-radius:12px;background:var(--peri);color:var(--navy);font-size:12.5px;line-height:1.9;box-shadow:0 14px 34px -10px rgba(46,50,125,.28);pointer-events:none;opacity:0;transform:translateY(4px);transition:opacity .15s ease,transform .15s ease}.hvtip.show{opacity:1;transform:translateY(0)}';
  document.head.appendChild(style);

  const tip=document.body.appendChild(document.createElement('div'));
  tip.className='hvtip';

  const DELAY=120, GAP=10, PAD=8;
  let timer=null, active=null;

  const position=el=>{
    const r=el.getBoundingClientRect();
    const w=tip.offsetWidth, h=tip.offsetHeight;
    let left=Math.max(PAD, Math.min(r.left+r.width/2-w/2, innerWidth-w-PAD));
    let top=r.top-h-GAP;
    if(top<PAD) top=r.bottom+GAP;
    tip.style.left=left+'px';
    tip.style.top=top+'px';
  };

  const show=el=>{
    clearTimeout(timer);
    timer=setTimeout(()=>{
      const text=el.getAttribute('data-hover');
      if(!text) return;
      active=el;
      tip.textContent=text;
      tip.classList.add('show');
      position(el);
    }, DELAY);
  };

  const hide=()=>{
    clearTimeout(timer);
    active=null;
    tip.classList.remove('show');
  };

  document.addEventListener('pointerover', e=>{
    const el=e.target.closest('[data-hover]');
    if(el) show(el);
  });

  document.addEventListener('pointerout', e=>{
    const el=e.target.closest('[data-hover]');
    if(el && (!e.relatedTarget || !el.contains(e.relatedTarget))) hide();
  });

  addEventListener('scroll', ()=> active && position(active), true);
  addEventListener('resize', ()=> active && position(active));
})();


/* ---------- pricing columns (Raychat-style) ---------- */
const SVG={
  base:`<img src="${CDN}bullish.svg" class="w-8 h-8" alt="">`,
  star:`<img src="${CDN}rating.svg" class="w-8 h-8" alt="">`,
  rocket:`<img src="${CDN}approval.svg" class="w-8 h-8" alt="">`,
  building:`<img src="${CDN}vip.svg" class="w-8 h-8" alt="">`,
  user:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>',
  grid:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
  infinity:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"/></svg>',
  check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><path d="M20 6 9 17l-5-5"/></svg>',
};
const plans=[
  {name:'رشد', icon:SVG.base, tag:'شروع سریع با ماژول‌های پایه، مناسب تیم‌های کوچک', price:'۱۹۵٬۰۰۰٬۰۰۰', maint:'۷۸٬۰۰۰٬۰۰۰',
   stats:[['تعداد کاربر',SVG.user,'تا ۲۵']],
   features:['پروفایل کاربر، پست و اعلانات','اخبار و فیدها، تقویم','گالری تصاویر و لینک ابزارهای سازمانی','پشتیبانی با ثبت تیکت','ویدئوهای آموزشی'], cta:'انتخاب پلن'},
  {name:'پریمیوم', icon:SVG.star, highlight:true, badge:'محبوب‌ترین', tag:'ماژول‌های تکمیلی برای سازمان‌های در حال رشد', price:'۵۹۰٬۰۰۰٬۰۰۰', maint:'۲۳۶٬۰۰۰٬۰۰۰',
   stats:[['تعداد کاربر',SVG.user,'تا ۱۰۰']],
   features:['تمام ماژول های پلن رشد','رادیو زنده، تیکتینگ و مدیریت اسناد','تسک بورد و پیام‌رسان داخلی','هوش مصنوعی و سیستم یادآوری','پشتیبانی با ثبت تیکت','ویدئوهای آموزشی'], cta:'انتخاب پلن'},
  {name:'وی آی پی', icon:SVG.rocket, tag:'کامل‌ترین پلن با سفارشی‌سازی و آموزش اختصاصی', price:'۷۸۰٬۰۰۰٬۰۰۰', maint:'۳۱۲٬۰۰۰٬۰۰۰',
   stats:[['تعداد کاربر',SVG.user,'تا ۱۵۰']],
   features:['تمام ماژول های وینترا','سفارشی‌سازی اختصاصی','پشتیبانی با تیکت و تماس تلفنی','ویدئو + ۱۰ ساعت آموزش اختصاصی','همکاری در تهیه محتوا تا سقف ۵۰ ساعت','جلسات مشاوره تا سقف ۱۰ ساعت'], cta:'انتخاب پلن'},
];
const pcols=document.getElementById('pricingCols');
const valHtml=v=> v==='∞'
  ? `<span class="inline-flex items-center gap-1 text-violet font-bold">${SVG.infinity}نامحدود</span>`
  : `<span class="text-violet font-bold text-[14px]">${v}</span>`;
plans.forEach(p=>{
  const col=document.createElement('div');
  col.className='lg:w-1/3 p-6 flex flex-col'+(p.highlight?' relative':'');
  if(p.highlight) col.style.background='linear-gradient(180deg,#f0edff,#ffffff)';
  const stats=p.stats.map(s=>`
    <div class="flex items-center justify-between py-1.5">
      <div class="flex items-center gap-2 text-slate-700"><span class="text-violet">${s[1]}</span><span class="text-[13px] font-medium">${s[0]}</span></div>
      ${valHtml(s[2])}
    </div>`).join('');
  const feats=p.features.map(f=>`
    <div class="flex items-center gap-2 text-[13px] text-slate-700"><span class="text-violet">${SVG.check}</span>${f}</div>`).join('');
  col.innerHTML=`
    ${p.badge?`<span class="absolute top-0 left-1/2 -translate-x-1/2 text-[10.5px] font-bold px-3 py-1 rounded-b-lg text-white" style="background:var(--violet)">${p.badge}</span>`:''}
    <div class="flex items-center gap-2.5 h-10">
      <span class="text-violet">${p.icon}</span>
      <h3 class="font-head font-black text-[22px] ${p.highlight?'text-violet':'text-navy'}">${p.name}</h3>
    </div>
    <p class="mt-3 text-[13.5px] text-slate-500 leading-7 lg:h-16">${p.tag}</p>
    <div class="mt-3 lg:h-20">
      <div class="flex items-center gap-1.5">
        <span class="font-head font-black text-violet" style="font-size:24px">${p.price}</span>
        <span class="text-[13px] text-slate-500">تومان</span>
      </div>
      <p class="mt-1.5 text-[11.5px] text-slate-400 leading-5">قیمت لایسنس (پرداخت یک‌بار)<br>نگهداری سال اول: ${p.maint} تومان</p>
    </div>
    <div class="mt-5">
      <button type="button" class="flex items-center justify-center w-full h-10 rounded-lg text-[14px] font-bold text-white transition" style="background:var(--violet)" data-modal-open>درخواست دمو</button>
    </div>
    <div class="mt-6 h-px w-full bg-slate-100"></div>
    <div class="py-3">${stats}</div>
    <div class="h-px w-full bg-slate-100"></div>
    <div class="mt-4 flex-1 space-y-2.5">${feats}</div>`;
  pcols.appendChild(col);
});

/* ---------- plan comparison table (from Interra Pricing Policy) ---------- */
const planNames=['رشد','پریمیوم','وی آی پی'];
const HILITE=1; // پریمیوم column index (highlighted)
// each module + the lowest plan it's available from (0=رشد, 1=پریمیوم)
const growthModules=['پست و اعلانات','اخبار و فیدها','تقویم','گالری تصاویر/ویدیو','لینک‌ها و مسیرهای دیجیتال سازمان','وضعیت کاربر (پروفایل)'];
const vipModules=['راهنمای نشانگر و اعلان','وضعیت حضور','استعدادها و مهارت‌ها','تحلیل‌های سازمانی','تسک‌شیت','پیشخوان برنامه‌ها','پرسش نامه انرژی','اعلان‌های خودکار','گزارش ساز هوشمند','مکاتبات'];
const moduleRows=modules.map(m=>[m.n,growthModules.includes(m.n)?0:vipModules.includes(m.n)?2:1]).sort((a,b)=>a[1]-b[1]);
const modHead=document.getElementById('modTableHead');
const modBody=document.getElementById('modTableBody');
if(modHead&&modBody){
  modHead.className='bg-navy text-white';
  modHead.innerHTML=`<th class="p-4 text-[13px] font-bold text-right">ماژول</th>`+
    planNames.map((n,i)=>`<th class="p-4 text-[13px] font-bold text-center ${i===HILITE?'bg-white/10':''}" style="width:22%">${n}</th>`).join('');
  const tick=`<img src="${CDN}ok.svg" class="w-5 h-5 inline-block" alt="بله">`;
  const dash=`<img src="${CDN}cancel.svg" class="w-5 h-5 inline-block opacity-50" alt="خیر">`;
  moduleRows.forEach((r,idx)=>{
    const tr=document.createElement('tr');
    tr.className=idx%2?'bg-slate-50/70':'bg-white';
    let cells='';
    for(let i=0;i<3;i++){
      cells+=`<td class="p-3.5 text-center"${i===HILITE?' style="background:#f4f2ff"':''}>${i>=r[1]?tick:dash}</td>`;
    }
    tr.innerHTML=`<td class="p-3.5 font-medium text-slate-700">${r[0]}</td>${cells}`;
    modBody.appendChild(tr);
  });
  // services, support & customization (text values per plan)
  const serviceRows=[
    ['تعداد کاربر مجاز',['تا ۲۵ کاربر','تا ۱۰۰ کاربر','تا ۱۵۰ کاربر']],
    ['کانال پشتیبانی',['ثبت تیکت','ثبت تیکت','ثبت تیکت و تماس تلفنی']],
    ['آموزش',['ویدئو آموزشی','ویدئو آموزشی','ویدئو + ۱۰ ساعت آموزش اختصاصی']],
    ['افزایش ظرفیت کاربران',['هزینه جداگانه','هزینه جداگانه','هزینه جداگانه']],
    ['سفارشی‌سازی اختصاصی',['هزینه جداگانه','هزینه جداگانه',tick]],
    ['همکاری در تهیه محتوا',[dash,dash,'تا سقف ۵۰ ساعت']],
    ['جلسات مشاوره',[dash,dash,'تا سقف ۱۰ ساعت']],
    ['توسعه اختصاصی',[dash,dash,'هزینه جداگانه']],
  ];
  const trh=document.createElement('tr');
  trh.innerHTML=`<td colspan="4" class="p-3.5 font-head font-black text-[13px] text-navy" style="background:#eef1fb">خدمات، پشتیبانی و سفارشی‌سازی</td>`;
  modBody.appendChild(trh);
  serviceRows.forEach((r,idx)=>{
    const tr=document.createElement('tr');
    tr.className=idx%2?'bg-slate-50/70':'bg-white';
    let cells='';
    r[1].forEach((v,i)=>{
      cells+=`<td class="p-3.5 text-center text-[12.5px] text-slate-600"${i===HILITE?' style="background:#f4f2ff"':''}>${v}</td>`;
    });
    tr.innerHTML=`<td class="p-3.5 font-medium text-slate-700">${r[0]}</td>${cells}`;
    modBody.appendChild(tr);
  });
}

/* ---------- FAQ ---------- */
/* FAQ copy + FAQPage JSON-LD live in winterra.blade.php so non-JS crawlers see them.
   This only wires the accordion. */
const faqMore=document.getElementById('faqMore');
if(faqMore){
  faqMore.addEventListener('click',()=>{
    document.querySelectorAll('.faq-extra').forEach(el=>{el.classList.remove('hidden'); el.classList.add('in');});
    document.getElementById('faqMoreWrap').classList.add('hidden');
  });
}
document.querySelectorAll('.faq-q').forEach(btn=>{
  btn.addEventListener('click',()=>{
    /* the button sits inside an <h3>, so walk up to the card to find the answer */
    const body=btn.closest('.card').querySelector('.faq-body');
    const ic=btn.querySelector('.faq-ic');
    const open=body.style.maxHeight && body.style.maxHeight!=='0px';
    document.querySelectorAll('.faq-body').forEach(b=>{b.style.maxHeight='0px';});
    document.querySelectorAll('.faq-q').forEach(b=>b.setAttribute('aria-expanded','false'));
    document.querySelectorAll('.faq-ic').forEach(i=>{i.style.transform='none'; i.textContent='+';});
    if(!open){
      body.style.maxHeight=body.scrollHeight+'px';
      ic.style.transform='rotate(45deg)';
      btn.setAttribute('aria-expanded','true');
    }
  });
});

/* ---------- features accordion + synced media ---------- */
const ICN='/vendor/icons/';
const themes=[
  {t:'محتوا و ارتباطات', i:'advertising', d:'صدای سازمان در یک‌جا؛ از اعلانات و اخبار تا گفت‌وگوها و رویدادها.', mods:['پست و اعلانات','اخبار و فیدها','تقویم','گالری تصاویر','لینک ابزارهای سازمانی','پرسش‌های متداول','فرصت‌های شغلی','پیشنهادات','پیام‌رسان داخلی'], m:'/products/winterra/feat-content.webp', fit:'contain'},
  {t:'عملیات و منابع', i:'combo_chart', d:'کارها روان پیش می‌روند؛ وظایف، گزارش‌ها و رزرو منابع در یک نگاه.', mods:['گزارشات','تسک بورد','رزرو فضا و منابع'], m:'/products/winterra/feat-operations.webp', fit:'contain'},
  {t:'سیستم‌ها و ابزارها', i:'services', d:'زیرساختِ دانش و ابزارها؛ اسناد، تیکت‌ها و سرویس‌های سازمان.', mods:['مدیریت اسناد','سیستم تیکتینگ','پرسشنامه انرژی','رادیو زنده','سایر ویژگی‌های برنامه'], m:'/products/winterra/feat-systems.webp', fit:'contain'},
  {t:'کاربران و سازمان', i:'businessman', d:'مسیرِ کاربران از روز اول؛ پروفایل، آنبوردینگ، مدارک و دسترسی‌ها.', mods:['پروفایل کاربر','آنبوردینگ','مدیریت و بارگذاری مدارک','اطلاعات ورود','اختیارات'], m:'/products/winterra/feat-users.webp', fit:'contain'},
];
const acc=document.getElementById('featAcc');
const featMedia=document.getElementById('featMedia');
const featCaption=document.getElementById('featCaption');
const featDots=document.getElementById('featDots');
const featSection=document.getElementById('features');
const accItems=[];
themes.forEach((th,idx)=>{
  const item=document.createElement('div');
  item.className='acc-item';
  item.addEventListener('mouseenter',()=>{ featSection.classList.add('acc-paused'); if(timer){clearInterval(timer);timer=null;} });
  item.addEventListener('mouseleave',()=>{ featSection.classList.remove('acc-paused'); restart(); });
  const chips=th.mods.map(x=>`<span class="achip">${x}</span>`).join('');
  item.innerHTML=`<div class="lg:hidden relative rounded-xl overflow-hidden border border-slate-100 mb-3 mt-1">
      <img src="${th.m}" alt="نمای ${th.t}" class="w-full block aspect-[16/10] object-cover object-top"${th.fit?` style="object-fit:${th.fit}"`:''}>
      <span class="absolute bottom-2 left-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 text-white text-[11px] backdrop-blur">
        <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2l7 4-7 4z"/></svg> ویدئوی محصول
      </span>
    </div>
    <div class="acc-trigger" role="button" tabindex="0">
      <span class="acc-ic"><img src="${ICN}${th.i}.svg" alt="" class="w-[22px] h-[22px]"></span>
      <h3 class="font-head font-black text-[15px] flex-1">${th.t}</h3>
    </div>
    <div class="acc-body">
      <p class="pb-3 pr-[56px] text-[13px] text-slate-600 leading-7">${th.d}</p>
      <div class="flex flex-wrap gap-1.5 pb-4 pr-[56px]">${chips}</div>
    </div>
    <div class="acc-progress"><span></span></div>`;
  acc.appendChild(item);
  accItems.push(item);
  const dot=document.createElement('button');
  dot.className='fdot'; dot.setAttribute('aria-label',th.t);
  dot.addEventListener('click',()=>{setActive(idx);restart();});
  featDots.appendChild(dot);
  item.querySelector('.acc-trigger').addEventListener('click',()=>{setActive(idx);restart();});
  item.querySelector('.acc-trigger').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setActive(idx);restart();}});
});
let cur=-1, timer=null;
function setActive(idx){
  if(idx===cur) return;
  cur=idx;
  accItems.forEach((it,i)=>{
    const on=i===idx, body=it.querySelector('.acc-body');
    it.classList.toggle('active',on);
    if(on){
      const cap=body.dataset.cap;
      body.style.overflowY=cap?'auto':'';
      body.style.maxHeight=(cap?cap:body.scrollHeight)+'px';
    } else body.style.maxHeight='0px';
  });
  featDots.querySelectorAll('.fdot').forEach((d,i)=>d.classList.toggle('on',i===idx));
  const th=themes[idx];
  if(featMedia.getAttribute('src')!==th.m){
    featMedia.style.opacity='0'; featMedia.style.transform='scale(1.04)';
    setTimeout(()=>{featMedia.src=th.m; featMedia.style.objectFit=th.fit||''; featMedia.style.opacity='1'; featMedia.style.transform='scale(1)';},240);
  }
  featCaption.textContent=th.t;
}
const prefersReduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let featVisible=false;
function restart(){ if(prefersReduce||!featVisible) return; if(timer) clearInterval(timer); timer=setInterval(()=>setActive((cur+1)%themes.length),5000); }
/* lock the accordion column to the tallest panel's natural height so the
   section stays one fixed height and never jumps as different panels open —
   capped at 740px total; only the 9-chip outlier panel would ever need to
   scroll internally to respect that cap */
const SECTION_MAX=740;
function lockAccHeight(){
  if(!window.matchMedia('(min-width:1024px)').matches){
    acc.style.minHeight='';
    accItems.forEach(it=>{ delete it.querySelector('.acc-body').dataset.cap; });
    return;
  }
  const bodies=accItems.map(it=>it.querySelector('.acc-body'));
  bodies.forEach(b=>{ delete b.dataset.cap; b.style.overflowY=''; });
  acc.style.minHeight='';
  const rendered=bodies.reduce((s,b)=>s+b.offsetHeight,0);
  const maxBody=Math.max(...bodies.map(b=>b.scrollHeight));
  let target=acc.offsetHeight-rendered+maxBody;
  acc.style.minHeight=target+'px';
  requestAnimationFrame(()=>{
    const over=featSection.getBoundingClientRect().height-SECTION_MAX;
    if(over>0){
      target-=over;
      acc.style.minHeight=target+'px';
      const outlier=bodies.find(b=>b.scrollHeight===maxBody);
      if(outlier){
        const cap=Math.max(60,maxBody-over);
        outlier.dataset.cap=cap;
        outlier.style.overflowY='auto';
        if(outlier.style.maxHeight!=='0px') outlier.style.maxHeight=cap+'px';
      }
    }
  });
}
requestAnimationFrame(()=>{ setActive(0); lockAccHeight(); });
if(document.fonts) document.fonts.ready.then(lockAccHeight);
window.addEventListener('load',lockAccHeight);
window.addEventListener('resize',lockAccHeight);
/* auto-rotate only while the section is on screen */
new IntersectionObserver(ens=>{
  featVisible=ens[0].isIntersecting;
  if(featVisible){
    const bar=accItems[cur]&&accItems[cur].querySelector('.acc-progress span');
    if(bar){ bar.style.animation='none'; void bar.offsetWidth; bar.style.animation=''; }
    restart();
  } else if(timer){ clearInterval(timer); timer=null; }
},{threshold:.2}).observe(featSection);

/* ---------- companies marquee ---------- */
document.querySelectorAll('.marquee').forEach(mq=>{
  const set=mq.querySelector('.logo-set');
  if(set){
    /* repeat the logos so one set is always wider than the visible strip — otherwise a blank gap sweeps through once per cycle */
    set.innerHTML+=set.innerHTML;
    const clone=set.cloneNode(true); clone.setAttribute('aria-hidden','true'); mq.appendChild(clone);
  }
});

/* ---------- mobile menu ---------- */
const ham=document.getElementById('hamburger');
const menu=document.getElementById('mobileMenu');
ham.addEventListener('click',()=>menu.classList.toggle('hidden-menu'));
menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.classList.add('hidden-menu')));

/* ---------- Persian digit helper (used by counters) ---------- */
const faNum=s=>String(s).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);

/* ---------- contact form ---------- */
// Convert Persian/Arabic digits to English
function normalizeDigits(s){
  var fa='۰۱۲۳۴۵۶۷۸۹',ar='٠١٢٣٤٥٦٧٨٩';
  return String(s).replace(/[۰-۹]/g,function(c){return fa.indexOf(c);})
                   .replace(/[٠-٩]/g,function(c){return ar.indexOf(c);});
}

// Validate Iranian mobile number: 09xxxxxxxxx, 9xxxxxxxxx, +989xxxxxxxxx, 00989xxxxxxxxx
function isValidIranMobile(raw){
  if(!raw) return false;
  let s=normalizeDigits(raw).replace(/[\s\-.()]/g,'');
  return /^(?:0098|\+?98|0)?9\d{9}$/.test(s);
}

// Show inline error under a field, or clear it
function setFieldError(input,msg){
  let errEl=input.nextElementSibling;
  if(errEl&&errEl.classList.contains('field-err')){errEl.remove();}
  input.classList.remove('border-red-400','focus:border-red-400','focus:ring-red-100');
  if(msg){
    input.classList.add('border-red-400');
    errEl=document.createElement('p');
    errEl.className='field-err text-[12px] text-red-600 mt-1';
    errEl.textContent=msg;
    input.parentNode.insertBefore(errEl,input.nextSibling);
  }
}

async function submitContactForm(form, submitBtn, successEl, errorEl) {
  // --- client-side validation ---
  let hasError=false;

  const fullName=form.querySelector('[name="full_name"]');
  if(fullName&&fullName.value.trim().length<2){setFieldError(fullName,'نام و نام خانوادگی باید حداقل ۲ حرف باشد.');hasError=true;}
  else if(fullName) setFieldError(fullName,null);

  const email=form.querySelector('[name="email"]');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())){setFieldError(email,'ایمیل معتبر وارد کنید.');hasError=true;}
  else if(email) setFieldError(email,null);

  const phone=form.querySelector('[name="phone_number"]');
  if(phone){
    if(!phone.value.trim()){setFieldError(phone,'شماره تماس الزامی است.');hasError=true;}
    else if(!isValidIranMobile(phone.value.trim())){setFieldError(phone,'شماره موبایل معتبر وارد کنید. مثال: ۰۹۱۲۳۴۵۶۷۸۹');hasError=true;}
    else setFieldError(phone,null);
  }

  const company=form.querySelector('[name="company_name"]');
  if(company&&company.value.trim().length<1){setFieldError(company,'نام سازمان الزامی است.');hasError=true;}
  else if(company) setFieldError(company,null);

  if(hasError) return;

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  // Omit empty optional fields so backend nullable validation passes
  if (data.text === '') delete data.text;

  submitBtn.textContent = 'در حال ارسال...';
  submitBtn.style.opacity = '.7';
  submitBtn.disabled = true;
  if (errorEl) { errorEl.classList.add('hidden'); errorEl.classList.remove('flex'); }

  try {
    const resp = await fetch('/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
    });
    if (resp.ok) {
      form.querySelectorAll('input:not([type=hidden]),textarea').forEach(i => i.value = '');
      submitBtn.classList.add('hidden');
      successEl.classList.remove('hidden');
      successEl.classList.add('flex');
    } else {
      const err = await resp.json().catch(() => ({}));
      let msg = 'خطا در ارسال فرم. لطفاً دوباره تلاش کنید.';
      if (err.errors) {
        const firstKey = Object.keys(err.errors)[0];
        msg = err.errors[firstKey][0] || msg;
      } else if (err.message) {
        msg = err.message;
      }
      if (errorEl) {
        errorEl.textContent = msg;
        errorEl.classList.remove('hidden');
        errorEl.classList.add('flex');
      }
      submitBtn.textContent = 'ارسال درخواست';
      submitBtn.style.opacity = '1';
      submitBtn.disabled = false;
    }
  } catch (e) {
    if (errorEl) {
      errorEl.textContent = 'خطای شبکه. لطفاً اتصال اینترنت را بررسی کنید.';
      errorEl.classList.remove('hidden');
      errorEl.classList.add('flex');
    }
    submitBtn.textContent = 'ارسال درخواست';
    submitBtn.style.opacity = '1';
    submitBtn.disabled = false;
  }
}

const form = document.getElementById('demoForm');
const submitBtn = document.getElementById('submitBtn');
const success = document.getElementById('formSuccess');
const formError = document.getElementById('formError');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    submitContactForm(form, submitBtn, success, formError);
  });
  // Real-time phone validation on blur
  const phoneInput=form.querySelector('[name="phone_number"]');
  if(phoneInput){
    phoneInput.addEventListener('blur',()=>{
      const v=phoneInput.value.trim();
      if(v&&!isValidIranMobile(v)){setFieldError(phoneInput,'شماره موبایل معتبر وارد کنید. مثال: ۰۹۱۲۳۴۵۶۷۸۹');}
      else if(v&&isValidIranMobile(v)){setFieldError(phoneInput,null);}
    });
  }
}

/* ---------- scroll reveal ---------- */
const io=new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
},{threshold:.12});
const observeReveals=()=>document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
observeReveals();

/* ---------- animated counters: staggered right→left reveal + count-up ---------- */
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function runCounter(el){
  const target=+el.dataset.count;
  const suf=el.dataset.suffix||''; const pre=el.dataset.prefix||'';
  const render=v=>el.textContent=pre+faNum(String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'٬'))+suf;
  if(reduce){ render(target); return; }
  const dur=1400, t0=performance.now();
  const ease=p=>1-Math.pow(2,-10*p);
  const tick=now=>{
    const p=Math.min((now-t0)/dur,1);
    render(Math.round(ease(p)*target));
    if(p<1){ requestAnimationFrame(tick); }
    else { render(target); el.classList.add('stat-pop'); }
  };
  requestAnimationFrame(tick);
}
const statsRow=document.getElementById('statsRow');
if(statsRow){
  // DOM order = RTL visual order, so item 0 (rightmost) appears first — like the reference video
  const items=[...statsRow.querySelectorAll('.stat-item')];
  const show=()=>items.forEach((it,i)=>{
    const go=()=>{ it.classList.add('in'); const n=it.querySelector('[data-count]'); if(n) runCounter(n); };
    reduce?go():setTimeout(go,i*380);
  });
  const sio=new IntersectionObserver((ens)=>{
    ens.forEach(en=>{ if(en.isIntersecting){ sio.disconnect(); show(); } });
  },{threshold:.35});
  sio.observe(statsRow);
}

/* ---------- داستان وینتِـــــرا lottie animation ---------- */
if(window.lottie && window.STORY_ANIM){
  lottie.loadAnimation({container:document.getElementById('storyLottie'), renderer:'svg', loop:true, autoplay:true, animationData:window.STORY_ANIM});
}

/* ---------- render Lucide line icons ---------- */
if(window.lucide){ lucide.createIcons({attrs:{'stroke-width':1.75}}); }


/* ---------- demo modal ---------- */
(function(){
  var modal=document.getElementById('demoModal');
  var form=document.getElementById('modalDemoForm');
  var submitBtn=document.getElementById('modalSubmitBtn');
  var success=document.getElementById('modalFormSuccess');
  if(!modal) return;

  function open(){ modal.classList.remove('hidden'); document.body.style.overflow='hidden'; }
  function close(){ modal.classList.add('hidden'); document.body.style.overflow=''; }

  document.querySelectorAll('[data-modal-open]').forEach(function(btn){
    btn.addEventListener('click', open);
  });
  modal.querySelectorAll('[data-modal-close]').forEach(function(el){
    el.addEventListener('click', function(e){ close(); });
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && !modal.classList.contains('hidden')) close(); });

  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var modalError = document.getElementById('modalFormError');
      submitContactForm(form, submitBtn, success, modalError);
    });
    // Real-time phone validation on blur
    var phoneInput=form.querySelector('[name="phone_number"]');
    if(phoneInput){
      phoneInput.addEventListener('blur',function(){
        var v=phoneInput.value.trim();
        if(v&&!isValidIranMobile(v)){setFieldError(phoneInput,'شماره موبایل معتبر وارد کنید. مثال: ۰۹۱۲۳۴۵۶۷۸۹');}
        else if(v&&isValidIranMobile(v)){setFieldError(phoneInput,null);}
      });
    }
  }
})();
