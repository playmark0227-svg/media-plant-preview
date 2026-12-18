// Preserve bookmarks from the former single-page navigation.
function followOldSection() {
  if (location.pathname !== '/media-plant-preview/') return;
  const dest = location.hash === '#services' ? '/media-plant-preview/services/' : location.hash === '#flow' ? '/media-plant-preview/flow/' : '';
  if (dest) location.replace(dest + location.search);
}
followOldSection();
window.addEventListener('hashchange',followOldSection);

const select = s => document.querySelector(s);
const menu = select('.burger');
const nav = select('#navigation');
const mobile = matchMedia('(max-width: 960px)');
function setNav(open) {
  nav.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('expanded');
  setNav(open);
  if (open) nav.querySelector('a').focus({preventScroll:true});
});
mobile.addEventListener('change', () => setNav(false));
document.addEventListener('click', e => {
  if (e.target.closest('a') || !e.target.closest('.navwrap')) setNav(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.navwrap')) setNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key==='Escape' && nav.classList.contains('expanded')) {
    setNav(false);
    menu.focus();
  }
});
const finder = select('#finder');
if (finder) {
  const choices = select('.choices');
  const question = select('#question');
  let previous;
  const reset = () => {
    finder.querySelectorAll('.result').forEach(el => el.hidden = true);
    question.hidden = choices.hidden = false;
    finder.setAttribute('aria-labelledby', 'question');
  };
  select('.find').addEventListener('click', () => {
    reset();
    finder.showModal();
    question.focus();
  });
  finder.addEventListener('click', e => {
    const choice = e.target.closest('[data-issue]');
    if (choice) {
      previous = choice;
      choices.hidden = question.hidden = true;
      const result = select('#result-'+choice.dataset.issue);
      result.hidden = false;
      const heading = result.querySelector('h3');
      heading.id = 'answer-'+choice.dataset.issue;
      finder.setAttribute('aria-labelledby', heading.id);
      heading.focus();
    } else if (e.target.closest('.back')) {
      reset();
      previous.focus();
    } else if (e.target.closest('.close,a')) {
      finder.close();
    } else if (e.target === finder) {
      const rect = finder.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) finder.close();
    }
  });
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.style.setProperty('--delay', Math.min(stagger++, 3) * 60 + 'ms');
      target.classList.add('reveal');
      reveal.unobserve(target);
    }
  });
  document.querySelectorAll('.title,.flow li,.service-entry,.hokkaido,.item').forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) reveal.observe(el);
  });
}

const header = select('.top');
const setHeader = () => header.classList.toggle('scrolled', window.scrollY > 6);
setHeader();
window.addEventListener('scroll', setHeader, {passive: true});

const effort = select('#effort');
if (effort) {
  const fields = [...effort.querySelectorAll('input')];
  const output = effort.querySelector('output');
  function calculate(){
    const invalid=fields.find(field=>!field.value || !field.validity.valid);
    if(invalid){
      const unit=invalid.parentNode.lastChild.textContent;
      output.textContent=invalid.min+'〜'+invalid.max+unit+'の範囲で入力してください。';
      return;
    }
    const [minutes,count,days]=fields.map(field=>field.valueAsNumber);
    const total=Math.round(minutes*count*days*10)/10;
    const hours=Math.floor(total/60);
    const rest=Math.round((total-hours*60)*10)/10;
    output.textContent='月の作業時間　'+(hours?hours.toLocaleString('ja-JP')+'時間':'')+(rest?rest+'分':'');
  }
  effort.addEventListener('input',calculate);
  calculate();
  effort.hidden=false;
}
