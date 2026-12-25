/* Purpose PV – consent-gated Google Ads lead measurement. No form fields are sent. */
(() => {
  'use strict';
  const ID = 'AW-18593718876';
  const labels = { reservation: ID + '/RtqvCMq_3dQdENzElqJF', catering: ID + '/PRejCIn91tQdENzElqJF' };
  const key = 'purpose-ads-measurement-v1', pendingKey = 'purpose-catering-submission-v1';
  const denied = { ad_storage:'denied', analytics_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' };
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  function loadTag() {
    if (loaded || choice !== 'allow') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    gtag('consent','default',denied);
    gtag('consent','update',{...denied,ad_storage:'granted',ad_user_data:'granted'});
    gtag('js', new Date());
    gtag('config', ID, {allow_ad_personalization_signals:false});
    const script = document.createElement('script');
    script.async = true; script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(script);
  }
  window.purposeTrackConversion = function(kind) {
    if (choice !== 'allow' || !labels[kind]) return false;
    loadTag();
    gtag('event','conversion',{send_to:labels[kind],value:1,currency:'MXN'});
    return true;
  };
  if (choice === 'allow') loadTag();
  const style = document.createElement('style');
  style.textContent = '#purpose-ads-choice{position:fixed;z-index:11000;bottom:12px;left:12px;right:12px;max-width:540px;background:#f6f1e8;color:#213c32;border:1px solid #b5a58b;border-radius:8px;padding:12px 14px;box-shadow:0 3px 18px #0002;font:14px/1.45 Arial,sans-serif}#purpose-ads-choice p{margin:0 0 8px}#purpose-ads-choice button,#purpose-ads-settings{font:inherit;padding:7px 12px;border:1px solid #28483b;border-radius:4px;background:#fff;color:#213c32;cursor:pointer;margin:0 8px 0 0}#purpose-ads-choice button:first-of-type{background:#28483b;color:#fff}#purpose-ads-settings{display:block;margin:14px auto; font-size:12px}';
  document.head.append(style);
  const settings = document.createElement('button');
  settings.type='button'; settings.id='purpose-ads-settings';
  const panel = document.createElement('section');
  panel.id='purpose-ads-choice';panel.setAttribute('aria-label','Advertising measurement preferences');
  const copy=document.createElement('p'), yes=document.createElement('button'), no=document.createElement('button');
  yes.type=no.type='button';panel.append(copy,yes,no);panel.hidden=true;
  function language(){return document.documentElement.lang.toLowerCase().startsWith('es')?'es':'en';}
  function render(){
    const es=language()==='es';
    settings.textContent=es?'Preferencias de medición':'Measurement preferences';
    panel.setAttribute('aria-label',settings.textContent);
    copy.textContent=es?'Con tu permiso usamos Google Ads para medir qué anuncios generan reservaciones y consultas. No enviamos datos de tus formularios a Google ni usamos esta etiqueta para personalizar anuncios.':'With your permission, we use Google Ads to measure which ads produce reservations and inquiries. We do not send your form details to Google or use this tag for personalized ads.';
    yes.textContent=es?'Permitir':'Allow';no.textContent=es?'No, gracias':'No thanks';
  }
  function choose(value){
    choice=value;try{localStorage.setItem(key,value)}catch(_){}
    if(value==='allow'){
      if(loaded) gtag('consent','update',{...denied,ad_storage:'granted',ad_user_data:'granted'});
      else loadTag();
    }else if(loaded) gtag('consent','update',denied);
    panel.hidden=true;
  }
  yes.addEventListener('click',()=>choose('allow'));no.addEventListener('click',()=>choose('deny'));
  settings.addEventListener('click',()=>{panel.hidden=!panel.hidden;});
  document.body.append(settings,panel);render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if(choice!=='allow'&&choice!=='deny')panel.hidden=false;
  // A native FormSubmit redirect leads to our thank-you page only after acceptance.
  document.querySelectorAll('form[data-purpose-catering]').forEach(form=>{
    form.addEventListener('submit',()=>{
      try {
        const token=crypto.randomUUID();
        const next=new URL('/catering-confirmed.html',location.origin);
        next.searchParams.set('lang',language());
        next.searchParams.set('ref',token);
        form.querySelector('input[name="_next"]').value=next.href;
        sessionStorage.setItem(pendingKey,JSON.stringify({token,at:Date.now()}));
      }catch(_){}
    });
  });
  if(document.body.hasAttribute('data-purpose-catering-confirmed')){
    try {
      const p=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
      const token=new URLSearchParams(location.search).get('ref');
      if(p&&token&&p.token===token&&Date.now()-p.at>=0&&Date.now()-p.at<3600000){
        sessionStorage.removeItem(pendingKey);
        window.purposeTrackConversion('catering');
      }
    }catch(_){}
  }
})();
