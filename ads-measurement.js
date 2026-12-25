/* Purpose PV – independent opt-in for Google Analytics and existing Google Ads measurement. */
(() => {
  'use strict';
  const ID = 'AW-18593718876', GA = 'G-8M7L8YNQE2';
  const analyticsOnly = document.currentScript?.hasAttribute('data-purpose-analytics-only') === true;
  const production = /^(www\.)?purposepv\.com$/i.test(location.hostname);
  const labels = { reservation: ID + '/RtqvCMq_3dQdENzElqJF', catering: ID + '/PRejCIn91tQdENzElqJF' };
  const key = 'purpose-ads-measurement-v1', analyticsKey = 'purpose-analytics-v1', pendingKey = 'purpose-catering-submission-v1';
  const denied = { ad_storage:'denied', analytics_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' };
  let adsChoice = null, analyticsChoice = null, loaded = false, adsConfigured = false, analyticsConfigured = false;
  try { adsChoice = localStorage.getItem(key); analyticsChoice = localStorage.getItem(analyticsKey); } catch (_) {}
  const adsAllowed = () => production && !analyticsOnly && adsChoice === 'allow';
  const analyticsAllowed = () => production && analyticsChoice === 'allow';
  function consentState() {
    return {...denied, ad_storage:adsAllowed()?'granted':'denied', ad_user_data:adsAllowed()?'granted':'denied', analytics_storage:analyticsAllowed()?'granted':'denied'};
  }
  function safeReferrer() {
    try { const url = new URL(document.referrer); return /^https?:$/.test(url.protocol) ? url.origin + '/' : ''; } catch (_) { return ''; }
  }
  const pageDetails = () => ({page_location:location.origin + location.pathname, page_referrer:safeReferrer(), page_title:document.title});
  function refreshTag() {
    window['ga-disable-' + GA] = !analyticsAllowed();
    if (!loaded && !adsAllowed() && !analyticsAllowed()) return;
    if (!loaded) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
      gtag('consent','default',denied);
      gtag('consent','update',consentState());
      gtag('js',new Date());
      loaded = true;
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + (analyticsAllowed() ? GA : ID);
      document.head.append(script);
    } else {
      gtag('consent','update',consentState());
    }
    if (adsAllowed() && !adsConfigured) {
      adsConfigured = true;
      gtag('config',ID,{allow_ad_personalization_signals:false});
    }
    if (analyticsAllowed() && !analyticsConfigured) {
      analyticsConfigured = true;
      gtag('config',GA,{...pageDetails(),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
      gtag('event','page_view',{...pageDetails(),send_to:GA});
    }
  }
  window.purposeTrackConversion = function(kind) {
    if (!Object.hasOwn(labels,kind)) return false;
    refreshTag();
    let tracked = false;
    if (adsAllowed()) {
      gtag('event','conversion',{send_to:labels[kind],value:1,currency:'MXN'});
      tracked = true;
    }
    if (analyticsAllowed()) {
      gtag('event','generate_lead',{...pageDetails(),send_to:GA,lead_type:kind});
      tracked = true;
    }
    return tracked;
  };
  refreshTag();
  const style = document.createElement('style');
  style.textContent = '#purpose-ads-choice{position:fixed;z-index:11000;bottom:12px;left:12px;right:12px;max-width:540px;background:#f6f1e8;color:#213c32;border:1px solid #b5a58b;border-radius:8px;padding:12px 14px;box-shadow:0 3px 18px #0002;font:14px/1.45 Arial,sans-serif}#purpose-ads-choice[hidden]{display:none!important}#purpose-ads-choice p{margin:0 0 8px}#purpose-ads-choice label{display:flex!important;align-items:flex-start;gap:8px;font:inherit;margin:8px 0;color:inherit;text-align:left}#purpose-ads-choice input{width:auto!important;flex:none;margin:4px 0 0}#purpose-ads-choice button,#purpose-ads-settings{font:inherit;padding:7px 12px;border:1px solid #28483b;border-radius:4px;background:#fff;color:#213c32;cursor:pointer;margin:4px 8px 0 0}#purpose-ads-choice button:first-of-type{background:#28483b;color:#fff}#purpose-ads-settings{display:block;margin:14px auto;font-size:12px}#purpose-ads-choice a{color:inherit;text-decoration:underline}';
  document.head.append(style);
  const settings = document.createElement('button'); settings.type='button'; settings.id='purpose-ads-settings';
  const panel = document.createElement('section'); panel.id='purpose-ads-choice'; panel.hidden=true;
  const copy=document.createElement('p'), details=document.createElement('p'), privacy=document.createElement('a'), yes=document.createElement('button'), no=document.createElement('button');
  const analyticsLabel=document.createElement('label'), adsLabel=document.createElement('label');
  const analyticsInput=document.createElement('input'), adsInput=document.createElement('input');
  const analyticsText=document.createElement('span'), adsText=document.createElement('span');
  analyticsInput.type=adsInput.type='checkbox';
  analyticsLabel.append(analyticsInput,analyticsText); adsLabel.append(adsInput,adsText);
  yes.type=no.type='button'; privacy.href='https://policies.google.com/technologies/partner-sites'; privacy.target='_blank'; privacy.rel='noopener noreferrer';
  details.append(privacy); panel.append(copy,analyticsLabel);
  if(!analyticsOnly) panel.append(adsLabel);
  panel.append(details,yes,no);
  function language(){return document.documentElement.lang.toLowerCase().startsWith('es')?'es':'en';}
  function render(){
    const es=language()==='es';
    settings.textContent=es?'Preferencias de medición':'Measurement preferences';
    panel.setAttribute('aria-label',settings.textContent);
    copy.textContent=es?'Con tu permiso, usamos cookies y herramientas de Google para entender las visitas a nuestro sitio y medir consultas. Las opciones son voluntarias. No enviamos los datos de tus formularios ni personalizamos anuncios.':'With your permission, we use cookies and Google tools to understand website visits and measure inquiries. These choices are optional. We do not send form details or personalize ads.';
    analyticsText.textContent=es?'Google Analytics: visitas, navegación y consultas.':'Google Analytics: visits, navigation and inquiries.';
    adsText.textContent=es?'Google Ads: medición de anuncios y conversiones.':'Google Ads: advertising and conversion measurement.';
    privacy.textContent=es?'Cómo utiliza Google los datos':'How Google uses data';
    yes.textContent=es?'Guardar preferencias':'Save preferences'; no.textContent=es?(analyticsOnly?'Rechazar analítica':'Rechazar todo'):(analyticsOnly?'Decline analytics':'Decline all');
  }
  function choose(allowAnalytics,allowAds){
    analyticsChoice=allowAnalytics?'allow':'deny';
    if(!analyticsOnly) adsChoice=allowAds?'allow':'deny';
    try{localStorage.setItem(analyticsKey,analyticsChoice);if(!analyticsOnly)localStorage.setItem(key,adsChoice);}catch(_){}
    refreshTag();panel.hidden=true;
  }
  function openPanel(){
    analyticsInput.checked=analyticsChoice==='allow';
    adsInput.checked=adsChoice==='allow';
    panel.hidden=false;
  }
  yes.addEventListener('click',()=>choose(analyticsInput.checked,adsInput.checked));
  no.addEventListener('click',()=>choose(false,false));
  settings.addEventListener('click',()=>{if(panel.hidden)openPanel();else panel.hidden=true;});
  document.body.append(settings,panel);render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if((analyticsChoice!=='allow'&&analyticsChoice!=='deny')||(!analyticsOnly&&adsChoice!=='allow'&&adsChoice!=='deny'))openPanel();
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
