/* Варианты шрифтов: coffeeboom.html?font=b … ?font=f (a — исходный). Одни и те же настройки использует fonts.html */
window.CB_FONTS = {
  a: { name: 'Первый вариант: Literata + Golos Text', mood: 'Спокойная книжная антиква + современный гротеск',
       q: 'Literata:opsz,wght@7..72,300;7..72,500&family=Golos+Text:wght@400;500;600',
       serif: '"Literata",Georgia,serif', sans: '"Golos Text",system-ui,sans-serif', css: '' },
  b: { name: 'Элегант: Playfair Display + Manrope', mood: 'Контрастная антиква, как в меню хорошего ресторана',
       q: 'Playfair+Display:ital,wght@0,400;0,500;1,400;1,500&family=Manrope:wght@400;500;600',
       serif: '"Playfair Display",Georgia,serif', sans: '"Manrope",system-ui,sans-serif',
       css: 'h1,h2,h3{font-weight:500;letter-spacing:-.015em} .hero h1 em{font-style:italic}' },
  c: { name: 'Бутик: Cormorant Garamond + Inter', mood: 'Тонкая «журнальная» антиква с курсивом, премиально',
       q: 'Cormorant+Garamond:ital,wght@0,300;0,500;1,300;1,500&family=Inter:wght@400;500;600',
       serif: '"Cormorant Garamond",Georgia,serif', sans: '"Inter",system-ui,sans-serif',
       css: '.hero h1{font-size:clamp(46px,6.9vw,90px);line-height:.98} h2{font-size:clamp(32px,4.2vw,54px)} .hero h1 em{font-style:italic;font-weight:300}' },
  d: { name: 'Выбран · Современный: Unbounded + Onest', mood: 'Широкий геометрический заголовок, смело и молодо',
       q: 'Unbounded:wght@300;400;500&family=Onest:wght@400;500;600',
       serif: '"Unbounded",system-ui,sans-serif', sans: '"Onest",system-ui,sans-serif',
       css: '.hero h1{font-size:clamp(32px,4.5vw,58px);letter-spacing:-.035em;line-height:1.05} h1,h2,h3{font-weight:400} h2{font-size:clamp(24px,2.8vw,34px);letter-spacing:-.025em} .stats b,.kpi b,.lvl b,.tile .num,.calc-res b,.c3-mid{letter-spacing:-.04em}' },
  e: { name: 'Тёплый: Lora + Nunito Sans + рукописный Caveat', mood: 'Уютно, как надпись мелом на доске кофейни',
       q: 'Lora:ital,wght@0,400;0,500;1,400&family=Nunito+Sans:wght@400;600&family=Caveat:wght@500;700',
       serif: '"Lora",Georgia,serif', sans: '"Nunito Sans",system-ui,sans-serif',
       css: 'h1,h2,h3{font-weight:400} .hero h1 em,.own h2 em{font-family:"Caveat",cursive;font-style:normal;font-weight:700;font-size:1.22em;line-height:.9}' },
  f: { name: 'Классика бренда: Prata + Montserrat', mood: 'Заголовки капсом, как на их нынешнем сайте, но изящнее',
       q: 'Prata&family=Montserrat:wght@400;500;600',
       serif: '"Prata",Georgia,serif', sans: '"Montserrat",system-ui,sans-serif',
       css: 'h1,h2,h3{text-transform:uppercase;letter-spacing:.01em;font-weight:400} .hero h1{font-size:clamp(34px,5vw,62px);line-height:1.05} h2{font-size:clamp(24px,3vw,36px)} .c3-top,.calc-head b{text-transform:none}' }
};
(function () {
  if (document.documentElement.hasAttribute('data-font-specimen')) return;
  var m = location.search.match(/[?&]font=([a-f])/), f = m && window.CB_FONTS[m[1]];
  if (!f || m[1] === 'd') return; // D — шрифт по умолчанию
  document.documentElement.classList.remove('f-d');
  var l = document.createElement('link'); l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=' + f.q + '&display=swap';
  document.head.appendChild(l);
  var st = document.createElement('style');
  st.textContent = ':root{--serif:' + f.serif + ';--sans:' + f.sans + '}' + f.css;
  document.head.appendChild(st);
})();
