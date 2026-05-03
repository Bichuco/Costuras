// ══════════════════════════════════════════════════
//  ABUELA MARI — Lógica compartida de la tienda
// ══════════════════════════════════════════════════

const AM = {
  KEYS: {
    config:    'am_config',
    products:  'am_products',
    cart:      'am_cart',
    lastOrder: 'am_lastOrder',
  },

  DEFAULT_CONFIG: {
    shopName:          'Costuras y Bordados la Abuela Mari',
    tagline:           'Tejidos, ganchillo · Jabones, velas y cosmética natural',
    bizumNumber:       '6XX XXX XXX',
    whatsapp:          '',
    email:             '',
    adminPassword:     'abuelaMari2024',
    shippingCost:      4.50,
    freeShippingFrom:  40,
    scriptUrl:         '',
  },

  DEFAULT_PRODUCTS: [
    { id:'p1', name:'Bufanda de lana artesanal',           desc:'Tejida a mano en lana 100% natural. Disponible en varios colores. Cálida y suave.',                price:18, cat:'tejidos',   emoji:'🧣', available:true },
    { id:'p2', name:'Mantel de ganchillo',                 desc:'Hilo de algodón, diseño redondo clásico. Ideal para mesa de centro o comedor.',                    price:35, cat:'tejidos',   emoji:'🧶', available:true },
    { id:'p3', name:'Muñeco amigurumi personalizado',      desc:'Encarga tu amigurumi a medida: animales, personajes… Perfecto como regalo único.',                 price:22, cat:'tejidos',   emoji:'🧸', available:true },
    { id:'p4', name:'Bolsa de macramé',                    desc:'Hilo de algodón trenzado a mano. Resistente y con mucho estilo. Asa larga.',                       price:28, cat:'tejidos',   emoji:'🪢', available:true },
    { id:'p5', name:'Jabón de lavanda y aceite de oliva',  desc:'Sin parabenos ni sulfatos. Con lavanda de Andalucía y aceite de oliva virgen extra.',              price:6,  cat:'cosmetica', emoji:'🧼', available:true },
    { id:'p6', name:'Vela de cera de soja',                desc:'Cera vegetal 100%, mecha de algodón. Aromas: vainilla, canela, romero.',                          price:9,  cat:'cosmetica', emoji:'🕯️', available:true },
    { id:'p7', name:'Crema de manos natural',              desc:'Con manteca de karité y aceite de argán. Hidratación profunda sin químicos.',                     price:8,  cat:'cosmetica', emoji:'🫧', available:true },
    { id:'p8', name:'Set regalo (jabón + vela)',            desc:'Empaquetado a mano con papel kraft y cuerda natural.',                                            price:14, cat:'cosmetica', emoji:'🌿', available:true },
  ],

  getConfig() {
    try { return { ...this.DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem(this.KEYS.config)) }; }
    catch { return { ...this.DEFAULT_CONFIG }; }
  },
  saveConfig(c) { localStorage.setItem(this.KEYS.config, JSON.stringify(c)); },

  getProducts() {
    try {
      const p = JSON.parse(localStorage.getItem(this.KEYS.products));
      return Array.isArray(p) && p.length ? p : [...this.DEFAULT_PRODUCTS];
    } catch { return [...this.DEFAULT_PRODUCTS]; }
  },
  saveProducts(p) { localStorage.setItem(this.KEYS.products, JSON.stringify(p)); },

  getCart() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.cart)) || []; }
    catch { return []; }
  },
  saveCart(c) { localStorage.setItem(this.KEYS.cart, JSON.stringify(c)); },

  addToCart(productId) {
    const product = this.getProducts().find(p => p.id === productId);
    if (!product || !product.available) return;
    const cart = this.getCart();
    const existing = cart.find(i => i.id === productId);
    if (existing) existing.qty += 1;
    else cart.push({ id: product.id, name: product.name, price: product.price, emoji: product.emoji, qty: 1 });
    this.saveCart(cart);
    return cart;
  },

  removeFromCart(productId) {
    const cart = this.getCart().filter(i => i.id !== productId);
    this.saveCart(cart); return cart;
  },

  updateQty(productId, qty) {
    if (qty < 1) return this.removeFromCart(productId);
    const cart = this.getCart();
    const item = cart.find(i => i.id === productId);
    if (item) item.qty = qty;
    this.saveCart(cart); return cart;
  },

  getCartCount()  { return this.getCart().reduce((s, i) => s + i.qty, 0); },
  getSubtotal()   { return this.getCart().reduce((s, i) => s + i.price * i.qty, 0); },

  getShippingCost(subtotal) {
    const cfg = this.getConfig();
    const sub = subtotal !== undefined ? subtotal : this.getSubtotal();
    return sub >= cfg.freeShippingFrom ? 0 : cfg.shippingCost;
  },

  getTotal()  { return this.getSubtotal() + this.getShippingCost(); },
  clearCart() { localStorage.removeItem(this.KEYS.cart); },

  getLastOrder() {
    try { return JSON.parse(localStorage.getItem(this.KEYS.lastOrder)); }
    catch { return null; }
  },
  saveLastOrder(o) { localStorage.setItem(this.KEYS.lastOrder, JSON.stringify(o)); },

  // ── Google Sheets ─────────────────────────────────
  async sendOrderToSheets(order) {
    const cfg = this.getConfig();
    if (!cfg.scriptUrl) return { ok: false, error: 'Sin URL configurada' };
    try {
      const res = await fetch(cfg.scriptUrl, {
        method:   'POST',
        headers:  { 'Content-Type': 'text/plain' },
        body:     JSON.stringify(order),
        redirect: 'follow',
      });
      const json = await res.json().catch(() => ({ success: true }));
      return { ok: json.success !== false };
    } catch (err) {
      console.error('Sheets POST error:', err);
      return { ok: false, error: err.message };
    }
  },

  async fetchOrders() {
    const cfg = this.getConfig();
    if (!cfg.scriptUrl) throw new Error('URL del script no configurada');
    const res  = await fetch(cfg.scriptUrl + '?action=getOrders&t=' + Date.now(), { redirect: 'follow' });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Error al leer pedidos');
    return json.orders || [];
  },

  async updateOrderStatus(orderId, status) {
    const cfg = this.getConfig();
    if (!cfg.scriptUrl) throw new Error('URL del script no configurada');
    const url  = cfg.scriptUrl + '?action=updateStatus&orderId=' + encodeURIComponent(orderId) + '&status=' + encodeURIComponent(status) + '&t=' + Date.now();
    const res  = await fetch(url, { redirect: 'follow' });
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Error al actualizar estado');
    return true;
  },

  formatPrice(n)    { return Number(n).toFixed(2).replace('.', ',') + '\u00a0€'; },
  generateOrderId() { return 'AM-' + Date.now().toString(36).toUpperCase().slice(-6); },
  esc(s)            { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); },
};

// ══════════════════════════════════════════════════
//  AVISO DE COOKIES — se inyecta automáticamente
//  en todas las páginas que carguen tienda.js,
//  excepto el panel de administración.
// ══════════════════════════════════════════════════
(function cookieBanner() {
  // No mostrar en el panel de admin
  if (window.location.pathname.includes('admin')) return;
  // Si ya aceptó, no mostrar
  if (localStorage.getItem('am_cookies_ok') === '1') return;

  const style = document.createElement('style');
  style.textContent = `
    #am-cookie-banner {
      position: fixed;
      bottom: 0; left: 0; right: 0;
      z-index: 9000;
      background: #3a3028;
      color: rgba(255,255,255,0.88);
      padding: 18px 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
      box-shadow: 0 -4px 24px rgba(0,0,0,0.18);
      font-family: 'Lato', sans-serif;
      font-size: 0.82rem;
      line-height: 1.6;
      animation: slideUpBanner 0.4s ease;
    }
    @keyframes slideUpBanner {
      from { transform: translateY(100%); }
      to   { transform: translateY(0); }
    }
    #am-cookie-banner p {
      flex: 1;
      min-width: 240px;
      margin: 0;
      color: rgba(255,255,255,0.8);
    }
    #am-cookie-banner a {
      color: #d4a97a;
      text-decoration: underline;
      cursor: pointer;
    }
    #am-cookie-banner .cookie-btns {
      display: flex;
      gap: 10px;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    #am-cookie-accept {
      background: #b85c38;
      color: white;
      border: none;
      padding: 9px 22px;
      border-radius: 2px;
      font-family: 'Lato', sans-serif;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background 0.2s;
      white-space: nowrap;
    }
    #am-cookie-accept:hover { background: #7a5c3e; }
    #am-cookie-reject {
      background: transparent;
      color: rgba(255,255,255,0.55);
      border: 1px solid rgba(255,255,255,0.2);
      padding: 9px 18px;
      border-radius: 2px;
      font-family: 'Lato', sans-serif;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    #am-cookie-reject:hover { border-color: rgba(255,255,255,0.5); color: white; }

    /* Modal aviso legal */
    #am-cookie-modal {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(58,48,40,0.65);
      z-index: 9100;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    #am-cookie-modal.open { display: flex; }
    #am-cookie-modal-box {
      background: #faf7f2;
      border-radius: 6px;
      max-width: 560px;
      width: 100%;
      max-height: 85vh;
      overflow-y: auto;
      padding: 36px 32px;
      position: relative;
      font-family: 'Lato', sans-serif;
      color: #3a3028;
      animation: fadeUp 0.25s ease;
    }
    @keyframes fadeUp { from{transform:translateY(20px);opacity:0;} to{transform:translateY(0);opacity:1;} }
    #am-cookie-modal-box h2 {
      font-family: 'Playfair Display', serif;
      font-size: 1.4rem;
      margin-bottom: 18px;
      color: #3a3028;
    }
    #am-cookie-modal-box h3 {
      font-family: 'Playfair Display', serif;
      font-size: 1rem;
      margin: 20px 0 8px;
      color: #7a5c3e;
    }
    #am-cookie-modal-box p, #am-cookie-modal-box li {
      font-size: 0.84rem;
      line-height: 1.75;
      color: #5a4a3a;
      margin-bottom: 8px;
    }
    #am-cookie-modal-box ul { padding-left: 18px; }
    #am-cookie-modal-close {
      position: absolute;
      top: 14px; right: 18px;
      background: none; border: none;
      font-size: 1.4rem; cursor: pointer;
      color: #7a5c3e; line-height: 1;
    }
    #am-cookie-modal-box .modal-footer {
      margin-top: 24px;
      display: flex; gap: 10px; flex-wrap: wrap;
    }
  `;
  document.head.appendChild(style);

  // Banner
  const banner = document.createElement('div');
  banner.id = 'am-cookie-banner';
  banner.innerHTML = `
    <p>
      🍪 Esta tienda utiliza cookies técnicas propias para el funcionamiento del carrito y la gestión de pedidos.
      No usamos cookies publicitarias ni de terceros.
      <a onclick="document.getElementById('am-cookie-modal').classList.add('open')">Más información</a>
    </p>
    <div class="cookie-btns">
      <button id="am-cookie-reject">Solo necesarias</button>
      <button id="am-cookie-accept">Aceptar y continuar</button>
    </div>
  `;
  document.body.appendChild(banner);

  // Modal aviso legal
  const modal = document.createElement('div');
  modal.id = 'am-cookie-modal';
  modal.innerHTML = `
    <div id="am-cookie-modal-box">
      <button id="am-cookie-modal-close" onclick="document.getElementById('am-cookie-modal').classList.remove('open')">✕</button>
      <h2>🍪 Política de cookies</h2>
      <p>
        Esta tienda pertenece a <strong>Costuras y Bordados la Abuela Mari</strong>, una tienda artesanal
        de venta directa al consumidor. Nos tomamos en serio tu privacidad y únicamente utilizamos
        las cookies estrictamente necesarias para que la tienda funcione.
      </p>

      <h3>¿Qué son las cookies?</h3>
      <p>
        Las cookies son pequeños archivos de texto que se guardan en tu navegador cuando visitas una página web.
        Permiten que la web recuerde información entre visitas o durante una misma sesión.
      </p>

      <h3>¿Qué cookies utilizamos?</h3>
      <ul>
        <li><strong>Carrito de la compra (am_cart):</strong> Guarda los productos que has añadido al carrito mientras navegas. Se borra al completar el pedido o al cerrar el navegador.</li>
        <li><strong>Último pedido (am_lastOrder):</strong> Guarda temporalmente los datos del pedido para mostrar la página de confirmación. Se sobreescribe con cada nuevo pedido.</li>
        <li><strong>Configuración de la tienda (am_config):</strong> Almacena ajustes de la tienda como el nombre y el número de Bizum. Solo se usa internamente.</li>
        <li><strong>Consentimiento de cookies (am_cookies_ok):</strong> Recuerda si ya has aceptado este aviso para no volverte a molestar.</li>
      </ul>
      <p>No utilizamos cookies de análisis, publicidad, redes sociales ni de terceros de ningún tipo.</p>

      <h3>¿Cómo eliminar las cookies?</h3>
      <p>
        Puedes borrar estos datos en cualquier momento desde los ajustes de tu navegador
        (Configuración → Privacidad → Borrar datos de navegación → Almacenamiento local).
      </p>

      <h3>Base legal</h3>
      <p>
        El uso de estas cookies se basa en el interés legítimo del correcto funcionamiento de la tienda
        y en el consentimiento que nos otorgas al pulsar "Aceptar y continuar".
        Las cookies estrictamente necesarias no requieren consentimiento según la normativa europea (RGPD y LSSI).
      </p>

      <h3>Contacto</h3>
      <p>
        Si tienes alguna duda sobre el uso de tus datos, puedes escribirnos a través del apartado de contacto de la tienda.
      </p>

      <div class="modal-footer">
        <button id="am-cookie-accept" style="background:#b85c38;color:white;border:none;padding:10px 24px;border-radius:2px;font-family:'Lato',sans-serif;font-size:0.76rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;">
          Aceptar y continuar
        </button>
        <button onclick="document.getElementById('am-cookie-modal').classList.remove('open')" style="background:transparent;color:#7a5c3e;border:1.5px solid rgba(122,92,62,0.3);padding:10px 18px;border-radius:2px;font-family:'Lato',sans-serif;font-size:0.76rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;cursor:pointer;">
          Cerrar
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  function acceptCookies() {
    localStorage.setItem('am_cookies_ok', '1');
    banner.style.animation = 'slideUpBanner 0.3s ease reverse';
    setTimeout(() => banner.remove(), 280);
    modal.classList.remove('open');
  }

  // Botones aceptar (banner + modal)
  document.querySelectorAll('#am-cookie-accept').forEach(b => b.addEventListener('click', acceptCookies));

  // Botón "Solo necesarias" — cierra el banner sin guardar preferencia completa
  document.getElementById('am-cookie-reject').addEventListener('click', () => {
    localStorage.setItem('am_cookies_ok', '1'); // las necesarias siempre se usan
    banner.style.animation = 'slideUpBanner 0.3s ease reverse';
    setTimeout(() => banner.remove(), 280);
  });

  // Cerrar modal al hacer clic fuera
  modal.addEventListener('click', e => {
    if (e.target === modal) modal.classList.remove('open');
  });
})();
