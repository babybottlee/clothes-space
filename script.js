// Central script used by index.html and product.html
// Works offline via localStorage. Key: cs_items_v2

(function(){
  // ---------------------------
  // Category tree (from photos)
  // ---------------------------
  const CATEGORIES = [
    {
      id: 'clothes',
      title: 'Одежда',
      children: [
        {id:'clothes_outer', title:'Верхняя одежда', children:[
          {id:'coat', title:'Пальто'},
          {id:'down', title:'Пуховики'},
          {id:'jackets', title:'Куртки'},
          {id:'wind', title:'Ветровки'},
          {id:'rain', title:'Плащи'},
          {id:'fur', title:'Шубы'},
          {id:'vest', title:'Жилеты'}
        ]},
        {id:'blazers', title:'Пиджаки'},
        {id:'dresses', title:'Платья'},
        {id:'skirts', title:'Юбки'},
        {id:'trousers', title:'Брюки'},
        {id:'jeans', title:'Джинсы'},
        {id:'sport_pants', title:'Спортивные штаны'},
        {id:'shorts', title:'Шорты'},
        {id:'sweaters', title:'Свитеры'},
        {id:'jumpers', title:'Кофты'},
        {id:'tees', title:'Футболки и топы', children:[
          {id:'tshirts', title:'Футболки'},
          {id:'longsleeve', title:'Лонгсливы'},
          {id:'polo', title:'Поло'},
          {id:'tops', title:'Топы'},
          {id:'singlets', title:'Майки'}
        ]},
        {id:'shirts', title:'Рубашки и блузки', children:[
          {id:'shirts_main', title:'Рубашки'},
          {id:'blouses', title:'Блузки'}
        ]},
        {id:'underwear', title:'Нижнее бельё', children:[
          {id:'briefs', title:'Трусы'},
          {id:'bras', title:'Бюстгальтеры'}
        ]},
        {id:'sportwear', title:'Спортивная одежда', children:[
          {id:'sport_suits', title:'Спортивные костюмы'},
          {id:'leggings', title:'Легинсы'},
          {id:'sport_shorts', title:'Шорты'},
          {id:'sport_tops', title:'Майки'}
        ]}
      ]
    },
    {
      id:'shoes', title:'Обувь', children:[
        {id:'sneakers', title:'Кроссовки', children:[
          {id:'sneakers_sport', title:'Спортивные кроссовки'},
          {id:'sneakers_cas', title:'Кроссовки (повседневные)'}
        ]},
        {id:'shoes_formal', title:'Туфли'},
        {id:'boots', title:'Ботинки'},
        {id:'sandals', title:'Сандалии и босоножки'}
      ]
    },
    {
      id:'acc', title:'Аксессуары', children:[
        {id:'headwear', title:'Головные уборы', children:[
          {id:'hats', title:'Шапки'},
          {id:'caps', title:'Бейсболки'},
          {id:'panamas', title:'Панамы'}
        ]},
        {id:'scarves', title:'Шарфы'},
        {id:'gloves', title:'Перчатки'},
        {id:'belts', title:'Ремни'},
        {id:'bags', title:'Сумки'},
        {id:'backpacks', title:'Рюкзаки'},
        {id:'glasses', title:'Очки'},
        {id:'jewelry', title:'Украшения', children:[
          {id:'rings', title:'Кольца'},
          {id:'earrings', title:'Серьги'},
          {id:'bracelets', title:'Браслеты'},
          {id:'chains', title:'Цепочки'},
          {id:'pendants', title:'Подвески'},
          {id:'watches', title:'Часы'}
        ]},
        {id:'ties', title:'Галстуки'}
      ]
    }
  ];

  // ---------------------------
  // Storage helpers
  // ---------------------------
  const STORAGE_KEY = 'cs_items_v2';
  function loadItems(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e){ return []; } }
  function saveItems(items){ localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }

  // create demo sample items if empty
  function ensureSampleData(){
    let items = loadItems();
    if(items.length === 0){
      const s1 = {
        id: Date.now(),
        title: 'Демо куртка BrandX',
        price: '7490',
        description: 'Демоверсия: тёплая куртка, размер M.',
        images: [svgDataUrl('#c7d3ff','Куртка BrandX')],
        categoryPath: ['clothes','clothes_outer','jackets'],
        sources: [{merchant:'DemoShop', price:'7490', link:'https://example.com'}],
        liked: false,
        createdAt: Date.now()
      };
      const s2 = {
        id: Date.now()+1,
        title: 'Демо кроссовки SportY',
        price: '8990',
        description: 'Демоверсия: кроссовки спортивные.',
        images: [svgDataUrl('#ffd6c7','Кроссовки SportY')],
        categoryPath: ['shoes','sneakers','sneakers_sport'],
        sources: [{merchant:'SneakerDemo', price:'8990', link:'https://example.com'}],
        liked: false,
        createdAt: Date.now()+1
      };
      saveItems([s1,s2]);
    }
  }

  function svgDataUrl(bg, text){
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><rect width='100%' height='100%' fill='${bg}'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-size='48' fill='#222' font-family='Arial'>${escapeHtml(text)}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function escapeHtml(s){ return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

  // flatten categories for select
  function flattenCats(tree){
    const out = [];
    function walk(node, path){
      out.push({id: node.id, title: node.title, path: path.concat(node.title)});
      if(Array.isArray(node.children)) node.children.forEach(c=> walk(c, path.concat(node.title)));
    }
    tree.forEach(root=> walk(root, []));
    return out;
  }
  const flatCats = flattenCats(CATEGORIES);

  const page = document.body.getAttribute('data-page') || 'index';

  // ---------------------------
  // INDEX PAGE
  // ---------------------------
  if(page === 'index'){
    ensureSampleData();

    // elements
    const catalogToggle = document.getElementById('catalogToggle');
    const catalogPanel = document.getElementById('catalogPanel');
    const catalogTree = document.getElementById('catalogTree');
    const applyCatalog = document.getElementById('applyCatalog');
    const clearCatalog = document.getElementById('clearCatalog');
    const itemsList = document.getElementById('itemsList');
    const noItems = document.getElementById('noItems');
    const searchInput = document.getElementById('searchInput');
    const logoBtn = document.getElementById('logoBtn');
    const profileBtn = document.getElementById('profileBtn');

    const profileModal = document.getElementById('profileModal');
    const uploadModal = document.getElementById('uploadModal');
    const closeProfile = document.getElementById('closeProfile');
    const openUpload = document.getElementById('openUpload');
    const closeUpload = document.getElementById('closeUpload');
    const saveItemBtn = document.getElementById('saveItem') || document.getElementById('saveItem'); // may be undefined in some builds
    const cancelUpload = document.getElementById('cancelUpload');
    const u_category = document.getElementById('u_category');
    const u_files = document.getElementById('u_files');

    const myItemsEl = document.getElementById('myItems');
    const favoritesListEl = document.getElementById('favoritesList');
    const favTitle = document.getElementById('favTitle');
    const resultsTitle = document.getElementById('resultsTitle');

    // state
    let selectedCats = new Set();
    let filterApplied = false;

    // render root categories only initially
    function renderCatRoots(){
      catalogTree.innerHTML = '';
      CATEGORIES.forEach(root => {
        const node = document.createElement('div'); node.className = 'cat-node';
        const exp = document.createElement('button'); exp.className = 'btn'; exp.textContent = '+';
        exp.title = 'Развернуть';
        const label = document.createElement('span'); label.textContent = root.title; label.style.marginLeft='8px'; label.style.cursor='pointer';
        node.appendChild(exp); node.appendChild(label);
        // expand handler: render child tree under this node
        exp.addEventListener('click', ()=>{
          if(node.querySelector('.cat-branch')){
            // already expanded -> collapse
            const branch = node.querySelector('.cat-branch');
            branch.remove();
            exp.textContent = '+';
          } else {
            const branch = document.createElement('div'); branch.className = 'cat-branch';
            // render children recursively, but collapsed by default (show checkboxes)
            function recRender(arr, container){
              arr.forEach(n=>{
                const r = document.createElement('div'); r.className='cat-node';
                const cb = document.createElement('input'); cb.type='checkbox'; cb.dataset.id = n.id; cb.id = 'cb_' + n.id;
                cb.addEventListener('change', (e)=> { if(e.target.checked) selectedCats.add(n.id); else selectedCats.delete(n.id); });
                const lbl = document.createElement('label'); lbl.htmlFor = cb.id; lbl.style.marginLeft='8px'; lbl.textContent = n.title;
                r.appendChild(cb); r.appendChild(lbl);
                container.appendChild(r);
                if(n.children && n.children.length){
                  const sub = document.createElement('div'); sub.className='cat-branch';
                  recRender(n.children, sub);
                  container.appendChild(sub);
                }
              });
            }
            recRender(root.children || [], branch);
            node.appendChild(branch); exp.textContent = '−';
          }
        });
        catalogTree.appendChild(node);
      });
    }

    // populate upload category select (flat)
    function populateCategorySelect(){
      u_category.innerHTML = '';
      flatCats.forEach(c=>{
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.path.join(' → ');
        u_category.appendChild(opt);
      });
    }

    // toggle catalog panel
    catalogToggle.addEventListener('click', ()=>{
      const isHidden = catalogPanel.classList.contains('hidden');
      if(isHidden){
        catalogPanel.classList.remove('hidden'); catalogToggle.setAttribute('aria-expanded','true');
      } else {
        catalogPanel.classList.add('hidden'); catalogToggle.setAttribute('aria-expanded','false');
      }
    });

    clearCatalog.addEventListener('click', ()=>{
      selectedCats.clear();
      catalogPanel.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
      filterApplied = false; resultsTitle.classList.add('hidden');
      renderItems(loadItems());
    });

    applyCatalog.addEventListener('click', ()=>{
      applyFilters();
      catalogPanel.classList.add('hidden'); catalogToggle.setAttribute('aria-expanded','false');
      filterApplied = true; resultsTitle.classList.remove('hidden');
    });

    // render item card
    function createCardElement(item){
      const card = document.createElement('div'); card.className = 'item-card'; card.dataset.id = item.id;
      const img = document.createElement('img'); img.src = item.images?.[0] || svgDataUrl('#eee','no image'); img.alt = item.title;
      const h = document.createElement('h4'); h.textContent = item.title;
      const price = document.createElement('div'); price.className = 'price'; price.textContent = item.price ? item.price + ' ₽' : '';
      const meta = document.createElement('div'); meta.className = 'meta';
      const like = document.createElement('button'); like.className = 'btn like';
      like.innerHTML = item.liked ? '❤' : '♡';
      if(item.liked) like.classList.add('like-active');
      like.addEventListener('click', (e)=>{
        e.stopPropagation();
        toggleLike(item.id, like);
      });

      meta.appendChild(like);
      card.appendChild(img); card.appendChild(h); card.appendChild(price); card.appendChild(meta);

      card.addEventListener('click', ()=> location.href = 'product.html?id=' + encodeURIComponent(item.id));
      return card;
    }

    function renderItems(list){
      itemsList.innerHTML = '';
      if(!list || list.length === 0){
        noItems.style.display = 'block';
        resultsTitle.classList.toggle('hidden', !filterApplied && !searchInput.value.trim());
        return;
      }
      noItems.style.display = 'none';
      list.forEach(it => itemsList.appendChild(createCardElement(it)));
      // show results title if filtering/search active
      resultsTitle.classList.toggle('hidden', !(filterApplied || searchInput.value.trim()));
    }

    // apply filters & search
    function applyFilters(){
      const q = (searchInput.value || '').trim().toLowerCase();
      const cats = Array.from(selectedCats);
      let list = loadItems();
      if(cats.length){
        list = list.filter(it => Array.isArray(it.categoryPath) && it.categoryPath.some(c => cats.includes(c)));
      }
      if(q){
        list = list.filter(it => (it.title + ' ' + it.description + ' ' + (it.price||'')).toLowerCase().includes(q));
      }
      renderItems(list);
    }

    // toggle like
    function toggleLike(id, btnElement){
      const all = loadItems();
      const idx = all.findIndex(x=> x.id === id);
      if(idx === -1) return;
      all[idx].liked = !all[idx].liked;
      saveItems(all);
      // update button visuals
      if(btnElement){
        btnElement.innerHTML = all[idx].liked ? '❤' : '♡';
        btnElement.classList.toggle('like-active', all[idx].liked);
      }
      renderMyItems();
    }

    // profile modal
    profileBtn.addEventListener('click', ()=>{
      profileModal.classList.remove('hidden'); profileModal.setAttribute('aria-hidden','false');
      renderMyItems(); renderFavorites();
    });
    closeProfile.addEventListener('click', ()=>{
      profileModal.classList.add('hidden'); profileModal.setAttribute('aria-hidden','true');
    });

    // open upload
    openUpload.addEventListener('click', ()=>{
      uploadModal.classList.remove('hidden'); uploadModal.setAttribute('aria-hidden','false');
    });
    closeUpload.addEventListener('click', ()=> { uploadModal.classList.add('hidden'); uploadModal.setAttribute('aria-hidden','true'); });
    cancelUpload.addEventListener('click', ()=> { uploadModal.classList.add('hidden'); uploadModal.setAttribute('aria-hidden','true'); });

    // save new item
    const saveBtn = document.getElementById('saveItem');
    saveBtn.addEventListener('click', async ()=>{
      const title = document.getElementById('u_title').value.trim();
      const price = document.getElementById('u_price').value.trim();
      const desc = document.getElementById('u_desc').value.trim();
      const cat = u_category.value;
      const buy = document.getElementById('u_buy').value.trim();
      const files = Array.from(u_files.files || []);
      if(!title || !price){ alert('Укажите название и цену'); return; }

      const images = [];
      for(const f of files){
        const data = await fileToDataURL(f);
        images.push(data);
      }
      if(images.length === 0) images.push(svgDataUrl('#f0f0f0', title));

      const itm = { id: Date.now(), title, price, description: desc, images, categoryPath: [cat], sources: buy ? [{merchant:'Поставщик', price, link: buy}] : [], liked:false, createdAt: Date.now() };
      const all = loadItems(); all.unshift(itm); saveItems(all);
      uploadModal.classList.add('hidden'); uploadModal.setAttribute('aria-hidden','true');
      renderItems(all); renderMyItems(); alert('Товар сохранён локально.');
      // reset
      document.getElementById('u_title').value=''; document.getElementById('u_price').value=''; document.getElementById('u_desc').value=''; u_files.value='';
    });

    function fileToDataURL(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(); r.readAsDataURL(file); }); }

    // render my items and favorites inside profile
    function renderMyItems(){
      myItemsEl.innerHTML = '';
      const all = loadItems();
      if(all.length === 0){ myItemsEl.innerHTML = '<div class="muted">У вас нет товаров</div>'; return; }
      all.forEach(i=> myItemsEl.appendChild(createCardElement(i)));
    }
    function renderFavorites(){
      const all = loadItems();
      const liked = all.filter(i=> i.liked);
      favoritesListEl.innerHTML = '';
      if(liked.length === 0){ favoritesListEl.innerHTML = '<div class="muted">Нет понравившихся</div>'; favTitle.classList.add('hidden'); return; }
      favTitle.classList.remove('hidden');
      liked.forEach(i=> favoritesListEl.appendChild(createCardElement(i)));
    }

    // logo reset
    logoBtn.addEventListener('click', ()=> {
      selectedCats.clear();
      catalogPanel.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
      document.getElementById('searchInput').value = '';
      filterApplied = false;
      renderItems(loadItems());
      resultsTitle.classList.add('hidden');
    });

    // search live
    searchInput.addEventListener('input', ()=> {
      applyFilters();
      filterApplied = !!searchInput.value.trim();
    });

    // init
    renderCatRoots();
    populateCategorySelect();
    renderItems(loadItems());
    renderMyItems();
    renderFavorites();
  } // end index

  // ---------------------------
  // PRODUCT PAGE
  // ---------------------------
  if(page === 'product'){
    function getParam(n){ const p = new URLSearchParams(location.search); return p.get(n); }
    const id = Number(getParam('id'));
    const all = loadItems();
    const item = all.find(i=> i.id === id);
    const backBtn = document.getElementById('backToIndex');
    const logoP = document.getElementById('logoBtnP');

    if(!item){
      document.getElementById('p_title').textContent = 'Товар не найден'; return;
    }

    document.getElementById('p_title').textContent = item.title;
    document.getElementById('p_price').textContent = item.price ? item.price + ' ₽' : '';
    document.getElementById('p_desc').textContent = item.description || '';

    const sourcesEl = document.getElementById('sources'); sourcesEl.innerHTML = '';
    (item.sources || []).forEach(s=>{
      const d = document.createElement('div'); d.className = 'source';
      d.innerHTML = `<div><strong>${escapeHtml(s.merchant)}</strong><div class="muted">${escapeHtml(s.price)} ${escapeHtml(s.currency||'RUB')}</div></div>
        <div><a class="btn" href="${escapeHtml(s.link)}" target="_blank" rel="noopener">Купить</a></div>`;
      sourcesEl.appendChild(d);
    });

    const track = document.getElementById('galleryTrack'); const dotsWrap = document.getElementById('dots');
    track.innerHTML = ''; dotsWrap.innerHTML = '';
    const imgs = item.images || [];
    imgs.forEach((src, idx)=>{
      const img = document.createElement('img'); img.src = src; img.alt = item.title + ' ' + (idx+1);
      track.appendChild(img);
      const dot = document.createElement('span'); dot.className = 'dot' + (idx===0?' active':''); dot.dataset.idx = idx;
      dot.addEventListener('click', ()=> { goTo(idx); }); dotsWrap.appendChild(dot);
    });

    let slideIndex = 0;
    function update(){ track.style.transform = `translateX(-${slideIndex * 100}%)`; dotsWrap.querySelectorAll('.dot').forEach((d,i)=> d.classList.toggle('active', i===slideIndex)); }
    function goTo(i){ slideIndex = i % imgs.length; update(); }
    document.getElementById('prevBtn').addEventListener('click', ()=> { slideIndex = (slideIndex - 1 + imgs.length) % imgs.length; update(); });
    document.getElementById('nextBtn').addEventListener('click', ()=> { slideIndex = (slideIndex + 1) % imgs.length; update(); });

    // swipe
    let startX = 0, dragging=false;
    track.addEventListener('touchstart', e=>{ startX = e.touches[0].clientX; dragging=true; }, {passive:true});
    track.addEventListener('touchmove', e=>{ if(!dragging) return; const diff = e.touches[0].clientX - startX; if(Math.abs(diff) > 60){ dragging=false; if(diff>0) document.getElementById('prevBtn').click(); else document.getElementById('nextBtn').click(); } }, {passive:true});
    track.addEventListener('touchend', ()=> dragging=false);

    // like control
    const p_like = document.getElementById('p_like');
    function updateLikeButton(){
      const st = loadItems(); const it = st.find(x=> x.id === item.id);
      p_like.textContent = it && it.liked ? '❤' : '♡';
      p_like.classList.toggle('liked', it && it.liked);
    }
    p_like.addEventListener('click', ()=>{
      const st = loadItems(); const idx = st.findIndex(x=> x.id === item.id); if(idx===-1) return;
      st[idx].liked = !st[idx].liked; saveItems(st); updateLikeButton();
    });
    updateLikeButton();

    // buy button
    const buyBtn = document.getElementById('buyBtn');
    if(item.sources && item.sources.length) buyBtn.href = item.sources[0].link; else buyBtn.href = '#';

    // similar simple rule
    const similarWrap = document.getElementById('p_similar'); similarWrap.innerHTML = '';
    const sim = loadItems().filter(it => it.id !== item.id && Array.isArray(it.categoryPath) && Array.isArray(item.categoryPath) && it.categoryPath[0] === item.categoryPath[0]).slice(0,6);
    sim.forEach(s=>{ const c=document.createElement('div'); c.className='item-card'; c.innerHTML = `<img src="${s.images?.[0]||svgDataUrl('#eee','no image')}" alt=""><h4>${escapeHtml(s.title)}</h4><div class="price">${escapeHtml(s.price)} ₽</div>`; c.addEventListener('click', ()=> location.href = 'product.html?id=' + s.id); similarWrap.appendChild(c); });

    backBtn.addEventListener('click', ()=> location.href = 'index.html');
    logoP.addEventListener('click', ()=> location.href = 'index.html');

    update();
  }

  // ---------------------------
  // helpers & expose
  // ---------------------------
  function loadItems(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e){ return []; } }
  function saveItems(items){ localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }
  window.CS = { loadItems, saveItems, CATEGORIES };
})();
