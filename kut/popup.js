// UI only: the controls move, but nothing touches a website yet.
{
  const $ = id => document.getElementById(id);

  const tools = [
    { id: 'ads', name: 'Ad Blocker', info: 'Ads and trackers, gone', cat: 'grumpy', on: true },
    { id: 'popups', name: 'Pop-up Blocker', info: 'No more surprise tabs', cat: 'surprised', on: true },
    { id: 'cookies', name: 'Cookie Notice Blocker', info: 'Says no to cookies for you', cat: 'hungry', on: true },
    { id: 'hider', name: 'Element Hider', info: "Tap what you're sick of seeing", cat: 'hiding', on: false },
    { id: 'popout', name: 'Pop-out Video', info: 'Watch while you do other stuff', cat: 'peeking', on: false },
    { id: 'images', name: 'Image Converter', info: 'Change file types or shrink pics', cat: 'butterfly', on: false },
    { id: 'writing', name: 'Writing Helper', info: 'Fixes typos you highlight', cat: 'curious', on: false }
  ];
  const hiddenDefaults = [
    { what: 'Newsletter box', site: 'news.example.com' },
    { what: 'Chat bubble', site: 'shop.example.com' }
  ];
  let hiddenItems = [...hiddenDefaults];

  const drawTools = () => {
    $('rows').innerHTML = tools.map(t => `
      <label class="row" for="${t.id}">
        <img src="cats/${t.cat}.jpg" alt="">
        <span class="text"><b>${t.name}</b><small>${t.info}</small></span>
        <input type="checkbox" role="switch" id="${t.id}"${t.on ? ' checked' : ''}>
      </label>`).join('');
  };

  const drawSite = () => {
    const on = $('site').checked;
    $('siteState').textContent = `${on ? 'Looking after' : 'Napping on'} youtube.com`;
    $('siteCat').src = `cats/${on ? 'waving' : 'sleeping'}.jpg`;
    $('tools').disabled = !on;
    document.documentElement.classList.toggle('is-off', !on);
  };

  const drawVolume = () => {
    const v = +$('volume').value;
    // The thumb's centre stops half a thumb short of each end
    const thumb = matchMedia('(pointer: coarse)').matches ? 26 : 20;
    const part = (v - 10) / 590;
    $('volume').style.setProperty('--fill', `calc(${part * 100}% + ${(0.5 - part) * thumb}px)`);
    $('volume').setAttribute('aria-valuetext', `${v}%`);
    $('volumeOut').textContent = `${v}%`;
    $('reset').hidden = v === 100;
    const cat = `cats/${v > 300 ? 'startled' : 'sunglasses'}.jpg`;
    if ($('volumeCat').getAttribute('src') !== cat) $('volumeCat').src = cat;
    $('volumeCard').classList.toggle('hot', v > 300);
    $('warn').textContent = v > 300 ? 'Careful, that\'s really loud!' : '';
  };
  const setVolume = v => { $('volume').value = v; drawVolume(); };

  const drawHidden = () => {
    $('hiddenList').innerHTML = hiddenItems.map((h, i) => `
      <li><span class="text"><b>${h.what}</b><small>${h.site}</small></span>
      <button type="button" data-i="${i}" aria-label="Show ${h.what} again">Show again</button></li>`).join('')
      || '<li><small>Nothing hidden right now</small></li>';
  };

  const show = settings => {
    $('home').hidden = settings;
    $('settings').hidden = !settings;
    scrollTo(0, 0);
    (settings ? $('settingsTitle') : $('openSettings')).focus({ preventScroll: true });
  };

  if (/^(chrome|moz)-extension:$/.test(location.protocol) && !/Android/.test(navigator.userAgent)) {
    document.documentElement.classList.add('desktop-popup');
  }

  $('site').addEventListener('change', drawSite);
  $('volume').addEventListener('input', drawVolume);
  $('volume').addEventListener('dblclick', () => setVolume(100));
  $('reset').addEventListener('click', () => { setVolume(100); $('volume').focus(); });
  $('openSettings').addEventListener('click', () => show(true));
  $('back').addEventListener('click', () => show(false));
  $('hiddenList').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { hiddenItems.splice(+b.dataset.i, 1); drawHidden(); }
  });
  $('resetAll').addEventListener('click', () => {
    drawTools();
    $('site').checked = true;
    $('dark').checked = false;
    hiddenItems = [...hiddenDefaults];
    drawSite(); setVolume(100); drawHidden();
    $('resetMsg').textContent = 'Done! Everything is back to how it started.';
  });

  drawTools(); drawSite(); drawVolume(); drawHidden();
}
