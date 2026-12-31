// UI only: the controls move, but nothing touches a website yet.
{
  const $ = id => document.getElementById(id);

  const tools = [
    { id: 'ads', name: 'Ad Blocker', info: 'Blocks ads and trackers', on: true,
      icon: '<path d="M12 3 5 6v5c0 4.500 3 8 7 10 4-2 7-5.500 7-10V6z"/><path d="m9 12 2 2 4-4"/>' },
    { id: 'popups', name: 'Pop-up Blocker', info: 'Stops surprise tabs and windows', on: true,
      icon: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9h16M10 12l4 4M14 12l-4 4"/>' },
    { id: 'cookies', name: 'Cookie Notice Blocker', info: 'Rejects or hides cookie notices', on: true,
      icon: '<path d="M12 4a8 8 0 1 0 8 8 3 3 0 0 1-4-4 3 3 0 0 1-4-4z"/><path d="M9 11h.01M10 16h.01M15 15h.01"/>' },
    { id: 'hider', name: 'Element Hider', info: 'Tap things on a page to hide them', on: false,
      icon: '<path d="M4 4l16 16M10 6.300A9 9 0 0 1 12 6c5 0 8 4 9 6a14 14 0 0 1-2.500 3.300M6.500 8A14 14 0 0 0 3 12c1 2 4 6 9 6a9 9 0 0 0 4-1"/>' },
    { id: 'popout', name: 'Pop-out Video', info: 'Adds a pop-out button to videos', on: false,
      icon: '<path d="M20 11V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h5"/><rect x="13" y="14" width="8" height="6" rx="1"/>' },
    { id: 'images', name: 'Image Converter', info: 'Changes image types and sizes', on: false,
      icon: '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="9" r="1.500"/><path d="m5 18 5-5 3 3 2-2 4 4"/>' },
    { id: 'writing', name: 'Writing Helper', info: 'Fixes text you highlight', on: false,
      icon: '<path d="m4 20 1-4L16 5l3 3L8 19zM13.500 7.500l3 3"/>' }
  ];
  const hiddenDefaults = [
    { what: 'Newsletter box', site: 'news.example.com' },
    { what: 'Chat bubble', site: 'shop.example.com' }
  ];
  let hiddenItems = [...hiddenDefaults];

  const drawTools = () => {
    $('rows').innerHTML = tools.map(t => `
      <label class="row" for="${t.id}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${t.icon}</svg>
        <span class="text"><b>${t.name}</b><small>${t.info}</small></span>
        <input type="checkbox" role="switch" id="${t.id}"${t.on ? ' checked' : ''}>
      </label>`).join('');
  };

  const drawSite = () => {
    const on = $('site').checked;
    $('siteState').textContent = `${on ? 'On' : 'Off'} for youtube.com`;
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
    $('volumeCard').classList.toggle('hot', v > 300);
    $('warn').textContent = v > 300 ? 'Very loud, protect your ears' : '';
  };
  const setVolume = v => { $('volume').value = v; drawVolume(); };

  const drawHidden = () => {
    $('hiddenList').innerHTML = hiddenItems.map((h, i) => `
      <li><span class="text"><b>${h.what}</b><small>${h.site}</small></span>
      <button type="button" data-i="${i}" aria-label="Show ${h.what} again">Show again</button></li>`).join('')
      || '<li><small>Nothing hidden</small></li>';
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
    $('resetMsg').textContent = 'Everything is back to how it started';
  });

  drawTools(); drawSite(); drawVolume(); drawHidden();
}
