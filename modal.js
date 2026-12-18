// modal.js — окно «Подробнее» для описания услуги и просмотр фото.
(function () {
  var dialog = document.getElementById('service-modal');
  if (!dialog) return;
  var titleEl = dialog.querySelector('.service-modal-title');
  var metaEl = dialog.querySelector('.service-modal-meta');
  var textEl = dialog.querySelector('.service-modal-text');
  var closeBtn = dialog.querySelector('.service-modal-close');

  function openModal(btn) {
    var li = btn.closest('li');
    if (!li) return;
    var name = li.querySelector('.service-name');
    var full = li.querySelector('.service-full');
    var price = li.querySelector('.service-price');
    var duration = li.querySelector('.service-duration');
    titleEl.textContent = name ? name.textContent.trim() : '';
    textEl.textContent = full
      ? full.textContent.trim().split('\n').map(function (line) { return line.trim(); }).join('\n')
      : '';
    var meta = [];
    if (price && price.textContent.trim()) meta.push(price.textContent.trim());
    if (duration && duration.textContent.trim()) meta.push(duration.textContent.trim());
    metaEl.textContent = meta.join(' · ');
    metaEl.hidden = !meta.length;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest('[data-service-more]');
    if (btn) {
      openModal(btn);
      return;
    }
    if (event.target === dialog) dialog.close();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    });
  }
})();

// Просмотр фото: клик по снимку открывает его на весь экран с листанием.
(function () {
  var section = document.getElementById('photos');
  if (!section) return;
  var imgs = Array.prototype.slice.call(section.querySelectorAll('figure img'));
  if (!imgs.length) return;

  var overlay = document.createElement('div');
  overlay.className = 'photo-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Просмотр фото');
  overlay.hidden = true;

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'photo-lightbox-close';
  closeBtn.setAttribute('aria-label', 'Закрыть просмотр');
  closeBtn.textContent = '×';

  var prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'photo-lightbox-nav photo-lightbox-prev';
  prevBtn.setAttribute('aria-label', 'Предыдущее фото');
  prevBtn.textContent = '‹';

  var nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'photo-lightbox-nav photo-lightbox-next';
  nextBtn.setAttribute('aria-label', 'Следующее фото');
  nextBtn.textContent = '›';

  var fullImg = document.createElement('img');
  fullImg.className = 'photo-lightbox-img';
  fullImg.alt = '';

  var counter = document.createElement('p');
  counter.className = 'photo-lightbox-counter';

  overlay.appendChild(closeBtn);
  overlay.appendChild(prevBtn);
  overlay.appendChild(fullImg);
  overlay.appendChild(nextBtn);
  overlay.appendChild(counter);
  document.body.appendChild(overlay);

  var current = 0;
  var lastFocus = null;
  var touchX = null;
  var touchY = null;

  function highRes(src) {
    return src.replace(/_656x340(\.(?:jpe?g|png|webp)(?:\?.*)?)$/i, '_1920x1080$1');
  }

  function show(index) {
    if (!imgs.length) return;
    current = (index + imgs.length) % imgs.length;
    var source = imgs[current];
    fullImg.src = highRes(source.currentSrc || source.src);
    fullImg.alt = source.alt || '';
    counter.textContent = (current + 1) + ' / ' + imgs.length;
    var many = imgs.length > 1;
    prevBtn.hidden = !many;
    nextBtn.hidden = !many;
    if (many) {
      var next = new Image();
      next.src = highRes(imgs[(current + 1) % imgs.length].currentSrc || imgs[(current + 1) % imgs.length].src);
      var prev = new Image();
      prev.src = highRes(imgs[(current - 1 + imgs.length) % imgs.length].currentSrc || imgs[(current - 1 + imgs.length) % imgs.length].src);
    }
  }

  function open(index, trigger) {
    lastFocus = trigger || document.activeElement;
    show(index);
    overlay.hidden = false;
    document.body.classList.add('photo-lightbox-open');
    closeBtn.focus();
  }

  function close() {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('photo-lightbox-open');
    fullImg.removeAttribute('src');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  imgs.forEach(function (img, index) {
    img.classList.add('photo-zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Открыть фото крупнее');
    img.addEventListener('click', function () {
      open(index, img);
    });
    img.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open(index, img);
      }
    });
  });

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', function () { show(current - 1); });
  nextBtn.addEventListener('click', function () { show(current + 1); });

  overlay.addEventListener('click', function (event) {
    if (event.target === overlay || event.target === fullImg) close();
  });

  overlay.addEventListener('touchstart', function (event) {
    var t = event.touches[0];
    touchX = t ? t.clientX : null;
    touchY = t ? t.clientY : null;
  }, { passive: true });

  overlay.addEventListener('touchend', function (event) {
    if (touchX === null) return;
    var t = event.changedTouches[0];
    if (!t) return;
    var dx = t.clientX - touchX;
    var dy = t.clientY - touchY;
    touchX = null;
    touchY = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      show(dx < 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  document.addEventListener('keydown', function (event) {
    if (overlay.hidden) return;
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft') show(current - 1);
    else if (event.key === 'ArrowRight') show(current + 1);
  });
})();
