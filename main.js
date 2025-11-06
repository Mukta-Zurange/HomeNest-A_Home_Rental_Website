/* main.js - updated: shortlist + 5-step agreement + existing features */
document.addEventListener('DOMContentLoaded', ()=>{

  // --- Basic account link behavior
  const user = JSON.parse(localStorage.getItem('site_user') || 'null');
  document.querySelectorAll('.js-account').forEach(a=>{
    if(user){ a.textContent = user.name || user.email; a.href='profile.html'; }
  });

  // --- Search form (same)
  const searchForm = document.querySelector('#searchForm');
  if(searchForm){
    searchForm.addEventListener('submit', e=>{
      e.preventDefault();
      const data = {
        locality: document.querySelector('#locality').value,
        bhk: document.querySelector('#bhk') ? document.querySelector('#bhk').value : '',
        type: document.querySelector('#ptype') ? document.querySelector('#ptype').value : ''
      };
      sessionStorage.setItem('search_filters', JSON.stringify(data));
      window.location = 'listings.html';
    });
  }

  // --- Signup
  const signupForm = document.querySelector('#signupForm');
  if(signupForm){
    signupForm.addEventListener('submit', e=>{
      e.preventDefault();
      const name = document.querySelector('#su_name').value.trim();
      const email = document.querySelector('#su_email').value.trim();
      const phone = document.querySelector('#su_phone').value.trim();
      const pwd = document.querySelector('#su_pwd').value;
      if(!name || !email || !pwd){ alert('Please fill name, email and password'); return; }
      if(!email.includes('@')){ alert('Enter valid email'); return; }
      const u = { name, email, phone };
      localStorage.setItem('site_user', JSON.stringify(u));
      localStorage.setItem('site_user_pwd', pwd);
      alert('Signed up — you can sign in now');
      window.location = 'signin.html';
    });
  }

  // --- Signin
  const signinForm = document.querySelector('#signinForm');
  if(signinForm){
    signinForm.addEventListener('submit', e=>{
      e.preventDefault();
      const email = document.querySelector('#in_email').value.trim();
      const pwd = document.querySelector('#in_pwd').value;
      const stored = JSON.parse(localStorage.getItem('site_user') || 'null');
      const storedPwd = localStorage.getItem('site_user_pwd') || '';
      if(!stored || stored.email !== email || storedPwd !== pwd){
        alert('Invalid credentials. Or signup first.');
        return;
      }
      alert('Signed in');
      window.location = 'listings.html';
    });
  }

  // --- Profile load & save
  const profileName = document.querySelector('#profileName');
  if(profileName){
    const u = JSON.parse(localStorage.getItem('site_user') || 'null');
    if(u){ profileName.textContent = u.name || u.email; document.querySelector('#pf_email').value = u.email||''; document.querySelector('#pf_phone').value = u.phone||''; document.querySelector('#pf_name').value = u.name||''; }
    else profileName.textContent = 'Guest';
  }
  const profileForm = document.querySelector('#profileForm');
  if(profileForm){
    profileForm.addEventListener('submit', e=>{
      e.preventDefault();
      const name = document.querySelector('#pf_name').value.trim();
      const email = document.querySelector('#pf_email').value.trim();
      const phone = document.querySelector('#pf_phone').value.trim();
      localStorage.setItem('site_user', JSON.stringify({name,email,phone}));
      alert('Profile saved');
      window.location = 'profile.html';
    });
  }

  // --- Demo property dataset (shared)
  const demo = [
    {id:1,title:'2 BHK Apartment - Kothrud',price:'₹18,000 /mo',img:'https://picsum.photos/seed/p1/800/600',area:'Kothrud',baths:2,areaSize:'850 sq.ft'},
    {id:2,title:'1 RK Studio - Wakad',price:'₹9,500 /mo',img:'https://picsum.photos/seed/p2/800/600',area:'Wakad',baths:1,areaSize:'420 sq.ft'},
    {id:3,title:'3 BHK Villa - Baner',price:'₹42,000 /mo',img:'https://picsum.photos/seed/p3/800/600',area:'Baner',baths:3,areaSize:'1450 sq.ft'}
  ];

  // --- Listing render (listings.html)
  const listingContainer = document.querySelector('#listingContainer');
  if(listingContainer){
    const shortlist = JSON.parse(localStorage.getItem('shortlist') || '[]');
    listingContainer.innerHTML = demo.map(p=>{
      const isShort = shortlist.some(s=>s.id===p.id);
      return `
      <div class="prop-card">
        <img src="${p.img}" alt="${p.title}">
        <div class="prop-info">
          <div class="prop-row">
            <div>
              <div style="font-weight:800">${p.title}</div>
              <div class="small muted">${p.area} • ${p.areaSize} • ${p.baths} baths</div>
            </div>
            <div style="text-align:right">
              <div class="price">${p.price}</div>
              <div style="margin-top:6px">
                <button class="btn" onclick="toggleShortlist(${p.id})">${isShort? '♥ Shortlisted' : '♡ Shortlist'}</button>
              </div>
            </div>
          </div>
          <div style="margin-top:10px">
            <span class="feature-pill">Furnished</span>
            <span class="feature-pill">Immediate Move-in</span>
          </div>
          <div class="actions">
            <button class="btn btn-outline" onclick="viewDetails(${p.id})">View</button>
            <button class="btn btn-primary" onclick="contactOwner(${p.id})">Get Owner Details</button>
          </div>
        </div>
      </div>`}).join('');
  }

  // --- Shortlist page render
  const shortlistContainer = document.querySelector('#shortlistContainer');
  if(shortlistContainer){
    const shortlist = JSON.parse(localStorage.getItem('shortlist') || '[]');
    if(shortlist.length===0){
      shortlistContainer.innerHTML = '<div class="small muted center">No properties shortlisted yet. Go to Listings to add.</div>';
    } else {
      shortlistContainer.innerHTML = shortlist.map(p=>`
        <div class="prop-card">
          <img src="${p.img}" alt="${p.title}">
          <div class="prop-info">
            <div class="prop-row">
              <div>
                <div style="font-weight:800">${p.title}</div>
                <div class="small muted">${p.area} • ${p.areaSize} • ${p.baths} baths</div>
              </div>
              <div class="price">${p.price}</div>
            </div>
            <div class="actions">
              <button class="btn btn-outline" onclick="viewDetails(${p.id})">View</button>
              <button class="btn btn-primary" onclick="removeFromShortlist(${p.id})">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }
  }

  // --- Property details page
  const pdTitle = document.querySelector('#pd_title');
  if(pdTitle){
    // load id from session or default to first
    const id = parseInt(sessionStorage.getItem('prop_id') || '1');
    const p = demo.find(x=>x.id===id) || demo[0];
    pdTitle.textContent = p.title;
    document.querySelector('#pd_price').textContent = p.price;
    document.querySelector('#pd_area').textContent = `${p.area} • ${p.areaSize} • ${p.baths} baths`;
    document.querySelector('#pd_desc').textContent = 'Beautiful space. Demo description.';
  }

  // --- Payment page simple handler (keeps demo)
  // nothing extra

  // --- Agreement final review page: populate from saved steps
  const agreReview = document.querySelector('#agreementReview');
  if(agreReview){
    const landlord = JSON.parse(localStorage.getItem('agreement_landlord')||'null');
    const tenant = JSON.parse(localStorage.getItem('agreement_tenant')||'null');
    const w1 = JSON.parse(localStorage.getItem('agreement_witness1')||'null');
    const w2 = JSON.parse(localStorage.getItem('agreement_witness2')||'null');
    const contract = JSON.parse(localStorage.getItem('agreement_contract')||'null');

    agreReview.innerHTML = `
      <h3>Contract Summary</h3>
      <div class="small muted"><strong>Landlord:</strong> ${landlord ? landlord.name : '—'}</div>
      <div class="small muted"><strong>Tenant:</strong> ${tenant ? tenant.name : '—'}</div>
      <div class="small muted"><strong>Witness 1:</strong> ${w1 ? w1.name : '—'}</div>
      <div class="small muted"><strong>Witness 2:</strong> ${w2 ? w2.name : '—'}</div>
      <div style="margin-top:10px" class="small muted"><strong>Contract:</strong> ${contract ? (contract.address + ' • ' + (contract.duration || '—') + ' months') : '—'}</div>
      <div style="margin-top:12px">
        <button class="btn btn-primary" onclick="alert('Agreement finalised (demo)')">Finalize</button>
        <button class="btn btn-outline" onclick="window.print()">Print</button>
      </div>
    `;
  }

}); // DOMContentLoaded

// ----------------- Global helper functions -----------------

function viewDetails(id){
  sessionStorage.setItem('prop_id', id);
  window.location = 'property.html';
}
function contactOwner(id){
  alert('Owner details demo: contact sent.');
}

// --- Shortlist helpers
function toggleShortlist(id){
  const demo = [
    {id:1,title:'2 BHK Apartment - Kothrud',price:'₹18,000 /mo',img:'https://picsum.photos/seed/p1/800/600',area:'Kothrud',baths:2,areaSize:'850 sq.ft'},
    {id:2,title:'1 RK Studio - Wakad',price:'₹9,500 /mo',img:'https://picsum.photos/seed/p2/800/600',area:'Wakad',baths:1,areaSize:'420 sq.ft'},
    {id:3,title:'3 BHK Villa - Baner',price:'₹42,000 /mo',img:'https://picsum.photos/seed/p3/800/600',area:'Baner',baths:3,areaSize:'1450 sq.ft'}
  ];
  const p = demo.find(x=>x.id===id);
  let shortlist = JSON.parse(localStorage.getItem('shortlist') || '[]');
  if(shortlist.some(s=>s.id===id)){
    shortlist = shortlist.filter(s=>s.id!==id);
    localStorage.setItem('shortlist', JSON.stringify(shortlist));
    alert('Removed from shortlist');
  } else {
    shortlist.push(p);
    localStorage.setItem('shortlist', JSON.stringify(shortlist));
    alert('Added to shortlist');
  }
  location.reload();
}
function removeFromShortlist(id){
  let shortlist = JSON.parse(localStorage.getItem('shortlist') || '[]');
  shortlist = shortlist.filter(s=>s.id!==id);
  localStorage.setItem('shortlist', JSON.stringify(shortlist));
  location.reload();
}

// --- Agreement step helper: save a JS object under key then navigate
// usage: on each agreement page call saveAgreementStep('agreement_landlord', data, 'nextpage.html')
function saveAgreementStep(key, data, nextPage){
  localStorage.setItem(key, JSON.stringify(data));
  if(nextPage) window.location = nextPage;
}
function addToShortlist(propertyTitle, imageSrc) {
    let list = JSON.parse(localStorage.getItem('shortlist')) || [];
    
    // Check if already exists
    if (!list.some(p => p.title === propertyTitle)) {
        list.push({ title: propertyTitle, image: imageSrc });
        localStorage.setItem('shortlist', JSON.stringify(list));
        alert(propertyTitle + " added to shortlist!");
    } else {
        alert(propertyTitle + " is already in shortlist.");
    }
}
function goToAgreement() {
    window.location.href = "agreement.html";
}
