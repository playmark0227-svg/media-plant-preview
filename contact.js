(() => {
  const $=s=>document.querySelector(s);
  const form=$('#consult');
  const fields=form.elements;
  const query=new URLSearchParams(location.search);
  const steps=[...document.querySelectorAll('.desk-steps li')];

  const compose=$('#compose'),review=$('#review'),alert=$('.submit-alert');
  const required=['topic','name','email','phone','message','consent'];
  const revise=$('#revise');
  const placeholders={
    pc_repair:'メーカーや機種名、いつからどんな症状が出ているかを、分かる範囲でお知らせください。',
    system:'時間のかかる作業や、改善したい業務をお聞かせください。',
    infra:'お使いの台数や、つながりにくい場所、見直したい設定などをお知らせください。',
    hpdesign:'Webサイト、印刷物、アニメーション動画の制作やSEO対策について、ご希望の内容と時期をお聞かせください。'
  };
  function updatePrompt(){
    const key=fields.topic.selectedOptions[0]?.dataset.parent||fields.topic.value;
    fields.message.placeholder=Object.hasOwn(placeholders,key)?placeholders[key]:'お困りのことや、ご希望をお書きください。';
  }
  if(query.get('kind')==='request')fields.kind.value='request';
  const choice=[...$('#specific').content.querySelectorAll('option')].find(option=>option.value===query.get('topic'));
  if(choice)fields.topic.add(choice,1);
  if([...fields.topic.options].some(opt=>opt.value===query.get('topic')))fields.topic.value=query.get('topic');
  updatePrompt();
  fields.topic.addEventListener('change',updatePrompt);
  function phone(){return fields.phone.value.normalize('NFKC').trim().replace(/[ー−‐–]/g,'-')}
  function check(key){
    const f=fields[key], value=f.value.trim();
    let message='';
    if(key==='topic'&&!value)message='サービスを選択してください。';
    if(key==='name'&&!value)message='お名前を入力してください。';
    if(key==='email'&&(!f.validity.valid||!/^\S+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value)))message='メールアドレスを正しく入力してください。';
    if(key==='phone'&&value&&(!/^[0-9()+ -]+$/.test(phone())||!/^\d{9,15}$/.test(phone().replace(/\D/g,''))))message='電話番号を市外局番から入力してください。';
    if(key==='message'&&!value)message='ご相談内容を入力してください。';
    if(key==='consent'&&!f.checked)message='プレビューのご案内をご確認ください。';
    const error=$('#err-'+key);
    error.textContent=message;
    error.hidden=!message;
    f.setAttribute('aria-invalid',String(!!message));
    return !message;
  }
  form.addEventListener('input',e=>{
    if(e.target===fields.message)$('#length').textContent=fields.message.value.length+' / 3000';
    if(e.target.getAttribute('aria-invalid')==='true')check(e.target.name);
  });
  function stage(n){
    alert.hidden=true;
    steps.forEach((el,i)=>{if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');el.classList.toggle('passed',i<n)});
    compose.hidden=n!==0;review.hidden=n!==1;


    const el=n===0?form.querySelector(':checked'):review.querySelector('h2');
    el.focus({preventScroll:true});
    $('#desk').scrollIntoView({behavior:'instant',block:'start'});
  }
  let draft;
  function prepare(){
    const invalid=required.filter(k=>!check(k));
    if(invalid.length){
      const first=fields[invalid[0]];
      first.focus({preventScroll:true});
      first.scrollIntoView({block:'center',behavior:'instant'});
      return;
    }
    draft=Object.fromEntries(new FormData(form));
    for(const key of Object.keys(draft))draft[key]=draft[key].trim();
    draft.consent=fields.consent.checked;
    draft.phone=phone();

    const table=$('.review-table');table.replaceChildren();
    for(const [key,title] of Object.entries({kind:'ご用件',topic:'サービス',name:'お名前',company:'会社名',email:'返信先メールアドレス',phone:'お客様の電話番号',area:'お住まい・所在地',message:'ご相談内容'})){
      const term=document.createElement('dt'),definition=document.createElement('dd');
      term.textContent=title;
      definition.textContent=key==='kind'?(draft.kind==='request'?'ご依頼':'お問い合わせ'):key==='topic'?fields.topic.selectedOptions[0].textContent:draft[key]||'未入力';
      table.append(term,definition);
    }
    stage(1);
  }
  revise.addEventListener('click',()=>stage(0));
  form.addEventListener('submit', e=>{e.preventDefault();if(!compose.hidden)prepare()});
  $('#clear-preview').addEventListener('click',()=>{
    form.reset();draft=null;$('.review-table').replaceChildren();
    $('#length').textContent='0 / 3000';updatePrompt();stage(0);
  });
})();
