// Milex Construction — frontend wired to the Express API (same origin).
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function api(path, options) {
  return fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, options || {}))
    .then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
        return data;
      });
    });
}

// ---------- Website inquiry form ----------
var inquiryForm = document.getElementById('inquiryForm');
if (inquiryForm) {
  inquiryForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('formMsg');
    var data = Object.fromEntries(new FormData(inquiryForm).entries());
    if (!data.name.trim() || !data.phone.trim() || !data.build.trim()) {
      msg.textContent = 'Please fill name, phone and what you want to build.';
      msg.style.color = '#b3261e';
      return;
    }
    var btn = inquiryForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    msg.style.color = '';
    msg.textContent = 'Sending…';
    api('/api/inquiries', { method: 'POST', body: JSON.stringify(data) })
      .then(function () {
        inquiryForm.reset();
        msg.textContent = 'Thank you! Your inquiry is sent. We will call you soon. For urgent work, call 93282 00266.';
      })
      .catch(function (err) {
        msg.style.color = '#b3261e';
        msg.textContent = err.message + ' You can also call or WhatsApp 93282 00266.';
      })
      .finally(function () { btn.disabled = false; });
  });
}

// ---------- Projects: real defaults first, admin-added projects appended ----------
var projectsGrid = document.getElementById('projectsGrid');
if (projectsGrid) {
  var defaultProjects = window.MILEX_DEFAULT_PROJECTS || [];
  var renderPublicProjects = function (adminProjects) {
    var list = defaultProjects.concat(adminProjects || []).slice(0, 8);
    projectsGrid.innerHTML = list.map(function (p, i) {
      var img = p.image_url
        ? '<div class="project-img p' + ((i % 4) + 1) + '"><img src="' + esc(p.image_url) + '" alt="' + esc(p.title || 'Milex Construction project') + '" loading="lazy"></div>'
        : '<div class="project-img p' + ((i % 4) + 1) + '" aria-hidden="true"></div>';
      var label = [p.title, p.place, p.status].filter(Boolean).join(' · ');
      return '<figure class="project reveal in">' + img + '<figcaption>' + esc(label) + '</figcaption></figure>';
    }).join('');
  };
  renderPublicProjects([]);
  api('/api/projects').then(function (data) {
    renderPublicProjects(data.projects || []);
  }).catch(function () { /* real default projects remain visible */ });
}

// ---------- Admin ----------
var loginForm = document.getElementById('loginForm');
var STATUSES = ['New', 'Contacted', 'Quotation sent', 'Work received', 'Closed'];

function badgeClass(s) {
  return s === 'Contacted' ? 'badge contacted'
    : s === 'Quotation sent' ? 'badge quotation'
    : s === 'Work received' ? 'badge received' : 'badge';
}

function showDash() {
  document.getElementById('loginView').hidden = true;
  document.getElementById('dashView').hidden = false;
  document.getElementById('logoutLink').hidden = false;
  renderAdmin();
  renderProjectsAdmin();
}

function renderAdmin() {
  var msg = document.getElementById('dashMsg');
  api('/api/admin/inquiries').then(function (data) {
    var all = data.inquiries || [];
    var body = document.getElementById('inqBody');
    if (!all.length) {
      body.innerHTML = '<tr><td colspan="6" class="admin-empty">No inquiries yet. New website inquiries will appear here.</td></tr>';
    } else {
      body.innerHTML = all.map(function (r) {
        var date = r.created_at ? new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
        var options = STATUSES.map(function (s) {
          return '<option' + (s === r.status ? ' selected' : '') + '>' + esc(s) + '</option>';
        }).join('');
        return '<tr><td data-label="Name"><strong>' + esc(r.name) + '</strong></td>'
          + '<td data-label="Phone"><a href="tel:' + esc(String(r.phone).replace(/\s/g, '')) + '">' + esc(r.phone) + '</a></td>'
          + '<td data-label="What to build">' + esc(r.build) + '</td><td data-label="Place">' + esc(r.place || '—') + '</td><td data-label="Date">' + esc(date) + '</td>'
          + '<td data-label="Status"><span class="' + badgeClass(r.status) + '">' + esc(r.status) + '</span> '
          + '<select class="status" data-inquiry="' + r.id + '" aria-label="Change status">' + options + '</select></td></tr>';
      }).join('');
    }
    var count = function (s) { return all.filter(function (r) { return r.status === s; }).length; };
    document.getElementById('stNew').textContent = count('New');
    document.getElementById('stContacted').textContent = count('Contacted');
    document.getElementById('stQuotation').textContent = count('Quotation sent');
    document.getElementById('stReceived').textContent = count('Work received');
    msg.textContent = '';
  }).catch(function (err) {
    msg.style.color = '#b3261e';
    msg.textContent = err.message;
  });
}

function renderProjectsAdmin() {
  api('/api/projects').then(function (data) {
    var list = data.projects || [];
    var body = document.getElementById('projBody');
    if (!body) return;
    body.innerHTML = list.length ? list.map(function (p) {
      var thumb = p.image_url ? '<img class="proj-thumb" src="' + esc(p.image_url) + '" alt="">' : '—';
      return '<tr><td data-label="Photo">' + thumb + '</td><td data-label="Project"><strong>' + esc(p.title) + '</strong></td><td data-label="Place">' + esc(p.place || '—') + '</td>'
        + '<td data-label="Status"><span class="badge">' + esc(p.status) + '</span></td>'
        + '<td data-label=""><button class="btn btn-primary btn-small" data-delete-project="' + p.id + '">Delete</button></td></tr>';
    }).join('') : '<tr><td colspan="5" class="admin-empty">No admin projects added yet — the website shows the four default Milex projects.</td></tr>';
  }).catch(function () {});
}

if (loginForm) {
  // Already signed in? Go straight to the dashboard.
  api('/api/admin/me').then(showDash).catch(function () {});

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('loginMsg');
    msg.style.color = '';
    msg.textContent = 'Signing in…';
    api('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('loginUser').value.trim(),
        password: document.getElementById('loginPass').value
      })
    }).then(function () {
      msg.textContent = '';
      showDash();
    }).catch(function (err) {
      msg.style.color = '#b3261e';
      msg.textContent = err.message;
    });
  });

  document.getElementById('logoutLink').addEventListener('click', function (e) {
    e.preventDefault();
    api('/api/admin/logout', { method: 'POST' }).finally(function () { location.reload(); });
  });

  document.getElementById('inqBody').addEventListener('change', function (e) {
    var select = e.target.closest('select[data-inquiry]');
    if (!select) return;
    var msg = document.getElementById('dashMsg');
    api('/api/admin/inquiries/' + select.getAttribute('data-inquiry'), {
      method: 'PATCH',
      body: JSON.stringify({ status: select.value })
    }).then(function () {
      msg.style.color = '';
      msg.textContent = 'Status saved.';
      renderAdmin();
    }).catch(function (err) {
      msg.style.color = '#b3261e';
      msg.textContent = err.message;
      renderAdmin();
    });
  });

  // Gallery photo: preview at once, shrink on the phone/computer itself
  // (max 1600px wide, JPEG) so uploads stay light and fast.
  var chosenPhoto = '';
  var photoInput = document.getElementById('projPhoto');
  var photoPreview = document.getElementById('projPreview');
  var uploadText = document.getElementById('uploadText');
  document.getElementById('uploadBox').addEventListener('click', function () { photoInput.click(); });
  photoInput.addEventListener('change', function () {
    var file = photoInput.files && photoInput.files[0];
    var msg = document.getElementById('projMsg');
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      msg.style.color = '#b3261e';
      msg.textContent = 'Please choose a photo (JPG or PNG).';
      return;
    }
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      var canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      chosenPhoto = canvas.toDataURL('image/jpeg', 0.82);
      photoPreview.src = chosenPhoto;
      photoPreview.hidden = false;
      uploadText.textContent = 'Photo chosen — tap to change';
      msg.style.color = '';
      msg.textContent = '';
      URL.revokeObjectURL(url);
    };
    img.onerror = function () {
      msg.style.color = '#b3261e';
      msg.textContent = 'That photo could not be opened here. Please choose a JPG photo from your gallery.';
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });

  document.getElementById('projectForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = document.getElementById('projMsg');
    var btn = e.target.querySelector('button[type="submit"]');
    btn.disabled = true;
    msg.style.color = '';
    msg.textContent = chosenPhoto ? 'Photo upload ho rahi hai…' : 'Saving…';
    api('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify({
        title: document.getElementById('projTitle').value.trim(),
        place: document.getElementById('projPlace').value.trim(),
        status: document.getElementById('projStatus').value,
        image_url: document.getElementById('projImage').value.trim(),
        photo_data: chosenPhoto
      })
    }).then(function () {
      e.target.reset();
      chosenPhoto = '';
      photoPreview.hidden = true;
      photoPreview.removeAttribute('src');
      uploadText.textContent = '📷 Choose photo from gallery';
      msg.style.color = '';
      msg.textContent = 'Project added — photo is now on the website.';
      renderProjectsAdmin();
    }).catch(function (err) {
      msg.style.color = '#b3261e';
      msg.textContent = err.message;
    }).finally(function () { btn.disabled = false; });
  });

  document.getElementById('projBody').addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-delete-project]');
    if (!btn) return;
    api('/api/admin/projects/' + btn.getAttribute('data-delete-project'), { method: 'DELETE' })
      .then(renderProjectsAdmin)
      .catch(function (err) { document.getElementById('projMsg').textContent = err.message; });
  });
}

// ---------- Premium animations ----------
(function(){
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll reveal
  var revealEls = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    revealEls.forEach(function(el){ io.observe(el); });
  }

  // Animated counters (honest numbers only: 3 cities, 5 services)
  document.querySelectorAll('.count').forEach(function(el){
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduced) { el.textContent = target; return; }
    var start = null, dur = 1300, delay = 1150;
    function tick(ts){
      if (!start) start = ts;
      var t = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    }
    setTimeout(function(){ requestAnimationFrame(tick); }, delay);
  });

  // Header shrink + sticky bar slide-up + steps progress
  var topbar = document.getElementById('topbar');
  var sticky = document.getElementById('stickyBar');
  var stepsWrap = document.querySelector('.steps-wrap');
  var stepsProgress = document.getElementById('stepsProgress');
  var ticking = false;
  function onScroll(){
    var y = window.scrollY || 0;
    if (topbar) topbar.classList.toggle('shrunk', y > 60);
    if (sticky) sticky.classList.toggle('show', y > 320);
    if (stepsWrap && stepsProgress) {
      var r = stepsWrap.getBoundingClientRect();
      var vh = window.innerHeight || 1;
      var p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / Math.max(r.height, 1)));
      if (window.innerWidth > 860) { stepsProgress.style.width = (p * 100) + '%'; stepsProgress.style.height = '100%'; }
      else { stepsProgress.style.height = (p * 100) + '%'; stepsProgress.style.width = '100%'; }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, {passive: true});
  onScroll();
  if (sticky && reduced) sticky.classList.add('show');
})();
