
(() => {
  "use strict";

  // KONFIGURASI KONTAK MINESTORE
  const STORE_CONFIG = {
    whatsappNumber: "6287868477225",
    discordLink: "https://discord.gg/p356H85cVX",
    storeName: "MINESTORE"
  };

  const products = [
    {id:1,name:"Rank Premium",category:"Rank & Kit",price:25000,icon:"👑",tag:"POPULAR",description:"Akses fitur premium dan benefit spesial di server."},
    {id:2,name:"Starter Kit",category:"Rank & Kit",price:15000,icon:"⚔️",tag:"STARTER",description:"Paket perlengkapan awal untuk memulai petualangan."},
    {id:3,name:"VIP Kit",category:"Rank & Kit",price:40000,icon:"🎁",tag:"BEST VALUE",description:"Paket item pilihan untuk perjalanan lebih praktis."},
    {id:4,name:"Membership+",category:"Membership",price:55000,icon:"💎",tag:"EXCLUSIVE",description:"Keanggotaan dengan benefit tambahan server."},
    {id:5,name:"Pet Companion",category:"Cosmetic",price:12000,icon:"🐲",tag:"COSMETIC",description:"Tampilan pendamping untuk mempercantik karaktermu."},
    {id:6,name:"Aura Effect",category:"Cosmetic",price:18000,icon:"✨",tag:"GLOW",description:"Efek visual agar karaktermu tampil lebih unik."},
    {id:7,name:"Mystery Crate",category:"Item",price:10000,icon:"📦",tag:"MYSTERY",description:"Kotak kejutan berisi hadiah sesuai pengaturan server."},
    {id:8,name:"Coin Bundle",category:"Item",price:30000,icon:"🪙",tag:"COINS",description:"Bundle koin untuk digunakan di dalam server."},
    {id:9,name:"Elite Rank",category:"Rank & Kit",price:85000,icon:"🏆",tag:"ELITE",description:"Rank tingkat lanjut dengan benefit sesuai ketentuan server."}
  ];

  const $ = id => document.getElementById(id);
  const rupiah = n => new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
  let activeCategory = "Semua", searchTerm = "", sortMode = "featured", cart = loadCart(), toastTimer;

  function loadCart(){try{return JSON.parse(localStorage.getItem("minestore-cart")||"[]").filter(x=>products.some(p=>p.id===x.id)&&Number.isInteger(x.qty)&&x.qty>0)}catch{return []}}
  function saveCart(){try{localStorage.setItem("minestore-cart",JSON.stringify(cart))}catch{}}
  function notify(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300)}

  function filteredProducts(){
    let list=products.filter(p=>(activeCategory==="Semua"||p.category===activeCategory)&&(`${p.name} ${p.category} ${p.description}`).toLowerCase().includes(searchTerm));
    if(sortMode==="low")list.sort((a,b)=>a.price-b.price);if(sortMode==="high")list.sort((a,b)=>b.price-a.price);return list;
  }

  function renderProducts(){
    const list=filteredProducts();$("resultCount").textContent=`Menampilkan ${list.length} produk`;
    $("productGrid").innerHTML=list.map(p=>`<article class="product-card">
      <div class="product-art" data-detail="${p.id}" role="button" tabindex="0" aria-label="Detail ${p.name}"><span class="product-tag">${p.tag}</span><span>${p.icon}</span></div>
      <h3>${p.name}</h3><p class="product-description">${p.description}</p>
      <div class="product-bottom"><span class="price">${rupiah(p.price)}</span><button class="add-button" data-add="${p.id}">＋ Tambah</button></div>
    </article>`).join("");
    $("emptyState").classList.toggle("hidden",list.length!==0);
  }

  function cartTotal(){return cart.reduce((sum,item)=>sum+products.find(p=>p.id===item.id).price*item.qty,0)}

  function renderCart(){
    const count=cart.reduce((s,i)=>s+i.qty,0);$("cartCount").textContent=count;$("cartTotal").textContent=rupiah(cartTotal());
    $("cartItems").innerHTML=cart.length?cart.map(item=>{const p=products.find(x=>x.id===item.id);return `<div class="cart-row"><div class="cart-thumb">${p.icon}</div><div><h4>${p.name}</h4><small>${rupiah(p.price)} / item</small><div class="quantity-controls"><button data-qty="${p.id}" data-change="-1" aria-label="Kurangi ${p.name}">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Tambah ${p.name}">+</button></div></div><button class="remove-button" data-remove="${p.id}" aria-label="Hapus ${p.name}">✕</button></div>`}).join(""):`<div class="empty-state"><span>🛒</span><h3>Keranjang masih kosong</h3><p>Tambahkan produk dari katalog.</p></div>`;
    $("checkoutButton").disabled=!cart.length;$("checkoutButton").style.opacity=cart.length?1:.5;
  }

  function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();renderCart();notify("Produk ditambahkan ke keranjang.")}
  function showModal(id){$(id).classList.remove("hidden");$("overlay").classList.remove("hidden");document.body.style.overflow="hidden"}
  function closeModals(){["productModal","checkoutModal"].forEach(id=>$(id).classList.add("hidden"));if(!$("cartDrawer").classList.contains("open")){$("overlay").classList.add("hidden");document.body.style.overflow=""}}
  function openCart(){closeModals();$("cartDrawer").classList.add("open");$("cartDrawer").setAttribute("aria-hidden","false");$("overlay").classList.remove("hidden");document.body.style.overflow="hidden"}
  function closeCart(){ $("cartDrawer").classList.remove("open");$("cartDrawer").setAttribute("aria-hidden","true");if($("productModal").classList.contains("hidden")&&$("checkoutModal").classList.contains("hidden")){$("overlay").classList.add("hidden");document.body.style.overflow=""}}

  function showProduct(id){const p=products.find(x=>x.id===id);if(!p)return;$("modalContent").innerHTML=`<div class="modal-product"><div class="product-art"><span>${p.icon}</span></div><div><span class="eyebrow">${p.category}</span><h2 id="modalTitle">${p.name}</h2><p>${p.description}</p><span class="price">${rupiah(p.price)}</span><button class="button" data-add="${p.id}">＋ Tambah ke Keranjang</button></div></div>`;showModal("productModal")}

  function openCheckout(){if(!cart.length){notify("Keranjang masih kosong.");return}closeCart();$("checkoutTotal").textContent=rupiah(cartTotal());$("checkoutForm").classList.remove("hidden");$("successPanel").classList.add("hidden");showModal("checkoutModal")}

  function handleClick(e){
    const add=e.target.closest("[data-add]");if(add){addToCart(Number(add.dataset.add));if(!$("productModal").classList.contains("hidden"))closeModals();return}
    const detail=e.target.closest("[data-detail]");if(detail){showProduct(Number(detail.dataset.detail));return}
    const qty=e.target.closest("[data-qty]");if(qty){const item=cart.find(x=>x.id===Number(qty.dataset.qty));if(item){item.qty+=Number(qty.dataset.change);if(item.qty<=0)cart=cart.filter(x=>x!==item);saveCart();renderCart()}return}
    const remove=e.target.closest("[data-remove]");if(remove){cart=cart.filter(x=>x.id!==Number(remove.dataset.remove));saveCart();renderCart();return}
    if(e.target.closest("[data-close-modal]")){closeModals();return}
    const category=e.target.closest("[data-category]");if(category){activeCategory=category.dataset.category;document.querySelectorAll(".category-button").forEach(b=>b.classList.toggle("selected",b===category));renderProducts()}
  }

  document.addEventListener("click",handleClick);
  $("productGrid").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches("[data-detail]")){e.preventDefault();showProduct(Number(e.target.dataset.detail))}});
  $("searchInput").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();renderProducts()});
  $("sortSelect").addEventListener("change",e=>{sortMode=e.target.value;renderProducts()});
  $("openCartButton").addEventListener("click",openCart);$("closeCartButton").addEventListener("click",closeCart);
  $("overlay").addEventListener("click",()=>{closeCart();closeModals()});
  $("checkoutButton").addEventListener("click",openCheckout);


  // CHECKOUT: MEMBUAT RINGKASAN PESANAN
  $("checkoutForm").addEventListener("submit", function(e) {
    e.preventDefault();

    try {
      if (!cart.length) {
        notify("Keranjang masih kosong.");
        return;
      }

      const form = $("checkoutForm");
      const data = new FormData(form);

      const player = data.get("player");
      const discord = data.get("discord") || "-";
      const note = data.get("note") || "-";

      const lines = cart.map(item => {
        const product = products.find(p => p.id === item.id);
        return `- ${product.name} x${item.qty}: ${rupiah(product.price * item.qty)}`;
      }).join("\n");

      const summary = `PESANAN ${STORE_CONFIG.storeName}
Nama pemain: ${player}
Discord: ${discord}

Produk:
${lines}

Total: ${rupiah(cartTotal())}
Catatan: ${note}

Mohon konfirmasi ketersediaan dan instruksi pembayaran kepada admin.`;

      $("orderSummary").textContent = summary;

      // Tampilkan panel ringkasan
      form.classList.add("hidden");
      $("successPanel").classList.remove("hidden");

      // Pastikan panel terlihat
      $("successPanel").style.display = "block";

      // Atur posisi modal ke bagian atas
      $("checkoutModal").scrollTop = 0;

      notify("Ringkasan pesanan berhasil dibuat!");

    } catch (error) {
      console.error("Checkout error:", error);
      notify("Terjadi kesalahan saat membuat pesanan.");
    }
  });

  // TOMBOL WHATSAPP ADMIN
  $("whatsappOrderButton").addEventListener("click",()=>{
    const message=$("orderSummary").textContent;
    const url=`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url,"_blank","noopener,noreferrer");
  });

  // TOMBOL DISCORD SERVER
  $("discordOrderButton").addEventListener("click",()=>{
    window.open(STORE_CONFIG.discordLink,"_blank","noopener,noreferrer");
  });

  $("copyOrderButton").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("orderSummary").textContent);notify("Ringkasan pesanan berhasil disalin.")}catch{notify("Clipboard tidak tersedia. Silakan salin teks secara manual.")}});

  $("loginButton").addEventListener("click",()=>notify("Login belum diaktifkan. Hubungkan sistem akun/backend terlebih dahulu."));
  $("mobileMenuButton").addEventListener("click",()=>{const open=$("mainNav").classList.toggle("open");$("mobileMenuButton").setAttribute("aria-expanded",String(open))});
  $("mainNav").addEventListener("click",e=>{if(e.target.closest("a")){$("mainNav").classList.remove("open");$("mobileMenuButton").setAttribute("aria-expanded","false")}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeCart();closeModals();$("mainNav").classList.remove("open")}});
  $("year").textContent=new Date().getFullYear();renderProducts();renderCart();
})();
