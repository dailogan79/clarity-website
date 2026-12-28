// Tap a picture to see it full screen; tap it again to zoom closer.
(function () {
  var pics = document.querySelectorAll('.shots img');
  if (!pics.length) return;

  var css = document.createElement('style');
  css.textContent =
    '.shots img{cursor:zoom-in}' +
    '.zoomer{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;background:rgba(14,24,54,.96)}' +
    '.zoomer[hidden]{display:none}' +
    '.zoomer-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;color:#fff;font-weight:700;font-size:16px}' +
    '.zoomer-bar button{flex:none;min-width:88px;min-height:44px;border:0;border-radius:22px;background:#fff;color:#254b91;font:inherit;cursor:pointer}' +
    '.zoomer-stage{flex:1;min-height:0;overflow:auto;display:flex;padding:0 8px 12px;-webkit-overflow-scrolling:touch}' +
    '.zoomer-stage img{margin:auto;max-width:100%;max-height:100%;border-radius:18px;cursor:zoom-in}' +
    '.zoomer-stage.big img{max-width:none;max-height:none;width:min(200vw,1080px);cursor:zoom-out}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'zoomer';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<div class="zoomer-bar"><span></span><button type="button">Close</button></div><div class="zoomer-stage"><img alt=""></div>';
  document.body.appendChild(box);

  var title = box.querySelector('span');
  var shut = box.querySelector('button');
  var stage = box.querySelector('.zoomer-stage');
  var full = stage.querySelector('img');
  var from = null;

  function open(pic) {
    var caption = pic.parentNode.querySelector('figcaption strong');
    from = pic;
    title.textContent = caption ? caption.textContent : pic.alt;
    full.src = pic.currentSrc || pic.src;
    full.alt = pic.alt;
    box.setAttribute('aria-label', title.textContent);
    stage.classList.remove('big');
    box.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    history.pushState({ zoom: true }, '');   // so the phone's Back button closes the picture, not the page
    shut.focus({ preventScroll: true });
  }

  function hide() {
    if (box.hidden) return;
    box.hidden = true;
    document.documentElement.style.overflow = '';
    if (from) from.focus({ preventScroll: true });
  }

  function close() { history.back(); }

  Array.prototype.forEach.call(pics, function (pic) {
    pic.tabIndex = 0;
    pic.setAttribute('role', 'button');
    pic.setAttribute('aria-label', pic.alt + '. Open full screen');
    pic.addEventListener('click', function () { open(pic); });
    pic.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(pic); }
    });
  });

  full.addEventListener('click', function (e) {
    var was = full.getBoundingClientRect();
    var fx = (e.clientX - was.left) / was.width;
    var fy = (e.clientY - was.top) / was.height;
    if (stage.classList.toggle('big')) {     // keep the spot that was tapped under the finger
      var frame = stage.getBoundingClientRect();
      stage.scrollLeft = full.offsetWidth * fx - (e.clientX - frame.left);
      stage.scrollTop = full.offsetHeight * fy - (e.clientY - frame.top);
    }
  });
  stage.addEventListener('click', function (e) { if (e.target === stage) close(); });
  shut.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  window.addEventListener('popstate', hide);
})();
