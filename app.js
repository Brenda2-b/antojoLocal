import { seedSellers, seedProducts, seedZones, categories, deliveryLabels } from "./data.js";
import { supabase } from "./supabaseClient.js";

const STORAGE_KEYS = {
  session: "antojolocal.session.v1"
};
const METADATA_PREFIX = "antojolocal:v1:";
const DEFAULT_ZONE = "Centro";
const DEFAULT_COORDINATES = { latitude: 19.4326, longitude: -99.1332 };
const CURRENCY = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const WEATHER_ICONS = {
  clear: "☀",
  cloudy: "☁",
  rain: "🌧",
  snow: "❄",
  storm: "⛈",
  unknown: "⌖"
};
const WEATHER_CODES = {
  0: "Despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Neblina",
  51: "Llovizna",
  53: "Llovizna",
  55: "Llovizna intensa",
  56: "Llovizna helada",
  57: "Llovizna helada",
  61: "Lluvia ligera",
  63: "Lluvia",
  65: "Lluvia intensa",
  66: "Lluvia helada",
  67: "Lluvia helada intensa",
  71: "Nevada ligera",
  73: "Nevada",
  75: "Nevada intensa",
  77: "Granizo pequeño",
  80: "Chubascos ligeros",
  81: "Chubascos",
  82: "Chubascos intensos",
  85: "Chubascos de nieve",
  86: "Nevada intensa",
  95: "Tormenta",
  96: "Tormenta con granizo",
  99: "Tormenta fuerte con granizo"
};
const WEATHER_FALLBACKS = {
  "centro": { temperature: 22, description: "Despejado" },
  "san mateo": { temperature: 21, description: "Parcialmente nublado" },
  "las vegas": { temperature: 24, description: "Despejado" },
  "el carmen": { temperature: 23, description: "Despejado" }
};
const FALLBACK_CALLING_CODES = [
  { code: "+52", flag: "🇲🇽", countryName: "México" },
  { code: "+1", flag: "🇺🇸", countryName: "Estados Unidos / Canadá" },
  { code: "+54", flag: "🇦🇷", countryName: "Argentina" },
  { code: "+55", flag: "🇧🇷", countryName: "Brasil" },
  { code: "+56", flag: "🇨🇱", countryName: "Chile" },
  { code: "+57", flag: "🇨🇴", countryName: "Colombia" },
  { code: "+34", flag: "🇪🇸", countryName: "España" },
  { code: "+502", flag: "🇬🇹", countryName: "Guatemala" },
  { code: "+503", flag: "🇸🇻", countryName: "El Salvador" },
  { code: "+504", flag: "🇭🇳", countryName: "Honduras" },
  { code: "+505", flag: "🇳🇮", countryName: "Nicaragua" },
  { code: "+506", flag: "🇨🇷", countryName: "Costa Rica" },
  { code: "+507", flag: "🇵🇦", countryName: "Panamá" },
  { code: "+51", flag: "🇵🇪", countryName: "Perú" },
  { code: "+58", flag: "🇻🇪", countryName: "Venezuela" }
];

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const elements = {
  accountButton: $("#account-button"),
  adminButton: $("#admin-button"),
  currentZone: $("#current-zone"),
  zoneOptions: $("#zone-options"),
  weatherBadge: $("#weather-badge"),
  weatherText: $("#weather-text"),
  search: $("#search-input"),
  category: $("#category-filter"),
  delivery: $("#delivery-filter"),
  grid: $("#product-grid"),
  emptyState: $("#empty-state"),
  resultsCount: $("#results-count"),
  gridViewButton: $("#grid-view-button"),
  mapViewButton: $("#map-view-button"),
  map: $("#catalog-map"),
  sellerCta: $("#seller-cta"),
  dashboard: $("#seller-dashboard"),
  sellerReviewNotice: $("#seller-review-notice"),
  adminDashboard: $("#admin-dashboard"),
  adminSellersTab: $("#admin-sellers-tab"),
  adminReportsTab: $("#admin-reports-tab"),
  adminSellers: $("#admin-sellers"),
  adminReports: $("#admin-reports"),
  adminMessage: $("#admin-message"),
  sellerList: $("#seller-list"),
  sellerAvailability: $("#seller-availability"),
  sellerStatusLabel: $("#seller-status-label"),
  sellerOrders: $("#seller-orders"),
  sellerOrdersMessage: $("#seller-orders-message"),
  authDialog: $("#auth-dialog"),
  loginTab: $("#login-tab"),
  registerTab: $("#register-tab"),
  loginForm: $("#login-panel"),
  registerForm: $("#register-panel"),
  loginMessage: $("#login-message"),
  registerMessage: $("#register-message"),
  sellerEvidenceSection: $("#seller-evidence-section"),
  sellerEvidenceFile: $("#seller-evidence-file"),
  sellerEvidencePreview: $("#seller-evidence-preview"),
  sellerEvidencePreviewImage: $("#seller-evidence-preview-image"),
  sellerEvidenceMessage: $("#seller-evidence-message"),
  sellerBusinessReference: $("#seller-business-reference"),
  registrationLocationLabel: $("#registration-location-label"),
  registrationLocationHelp: $("#registration-location-help"),
  otpStep: $("#otp-step"),
  otpForm: $("#otp-form"),
  otpCode: $("#otp-code"),
  otpNotice: $("#otp-notice"),
  otpMessage: $("#otp-message"),
  otpResendButton: $("#otp-resend-button"),
  otpBackButton: $("#otp-back-button"),
  callingCode: $("#calling-code"),
  detailDialog: $("#detail-dialog"),
  detailContent: $("#detail-content"),
  checkoutDialog: $("#checkout-dialog"),
  checkoutForm: $("#checkout-form"),
  checkoutBuyerEmailField: $("#checkout-buyer-email-field"),
  checkoutSummary: $("#checkout-summary"),
  checkoutMessage: $("#checkout-message"),
  guestEmailDialog: $("#guest-email-dialog"),
  guestEmailForm: $("#guest-email-form"),
  guestEmailMessage: $("#guest-email-message"),
  ticketDialog: $("#purchase-ticket-dialog"),
  ticketContent: $("#purchase-ticket-content"),
  ticketEmailStatus: $("#ticket-email-status"),
  cardPaymentFields: $("#card-payment-fields"),
  speiPaymentFields: $("#spei-payment-fields"),
  walletPaymentFields: $("#wallet-payment-fields"),
  speiReference: $("#spei-reference"),
  ordersButton: $("#my-orders-button"),
  ordersDialog: $("#orders-dialog"),
  ordersList: $("#orders-list"),
  reportDialog: $("#report-dialog"),
  reportForm: $("#report-form"),
  reportMessage: $("#report-message"),
  chatDialog: $("#chat-dialog"),
  chatTitle: $("#chat-title"),
  chatOrderLabel: $("#chat-order-label"),
  chatMessage: $("#chat-message"),
  chatMessages: $("#chat-messages"),
  chatForm: $("#chat-form"),
  chatInput: $("#chat-input"),
  productDialog: $("#product-dialog"),
  productForm: $("#product-form"),
  productMessage: $("#product-message"),
  localFields: $("#local-fields"),
  menuItems: $("#menu-items"),
  infoDialog: $("#info-dialog"),
  projectRepo: $("#project-repo"),
  evidencePreviewDialog: $("#seller-evidence-preview-dialog"),
  evidencePreviewImage: $("#seller-evidence-preview-large"),
  toast: $("#toast")
};

let users = [];
let products = [];
let productReviews = [];
let orders = [];
let sellerOrders = [];
let activeReportProductId = null;
let activeDetailProductId = null;
let activeChatOrderId = null;
let chatRefreshInterval = 0;
let chatRequestNumber = 0;
let currentUser = null;
let savedSession = readSession();
let pendingRegistration = null;
let emailJsReady = false;
let otpSendInProgress = false;
let otpSendRequestId = 0;
let otpResendAvailableAt = 0;
let otpResendInterval = 0;
let currentCheckoutProductId = null;
let pendingGuestPickupProductId = null;
let activeView = "grid";
let catalogMap = null;
let registrationMap = null;
let productMap = null;
let detailMap = null;
let catalogMarkers = [];
let toastTimer = 0;
let weatherRequestNumber = 0;
let weatherRequestController = null;
let registrationEvidenceData = "";
let registrationEvidenceProcessing = false;
let registrationEvidenceRequestId = 0;
const registrationMarker = { current: null };
const productMarker = { current: null };

try {
  if (globalThis.emailjs && typeof globalThis.emailjs.init === "function") {
    emailjs.init("vAXF5XpX15JvdzGUx");
    emailJsReady = true;
  }
} catch {
  emailJsReady = false;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function hasCoordinates(point) {
  return Boolean(point && point.latitude !== null && point.latitude !== "" &&
    point.longitude !== null && point.longitude !== "" &&
    Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude)));
}

function readSession() {
  const saved = localStorage.getItem(STORAGE_KEYS.session);
  if (!saved) return null;
  try {
    const session = JSON.parse(saved);
    if (typeof session === "string") return session;
    if (!session || typeof session !== "object") return null;
    if (typeof session.userId === "string") return session.userId;
    if (typeof session.id === "string") return session.id;
    return session.user && typeof session.user.id === "string" ? session.user.id : null;
  } catch (error) {
    console.error("No se pudo recuperar la sesión guardada.", error);
    return null;
  }
}

function persistSession(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ userId: user.id }));
    else localStorage.removeItem(STORAGE_KEYS.session);
    return true;
  } catch (error) {
    console.error("No se pudo guardar la sesión activa.", error);
    showToast("No se pudo guardar la sesión en este dispositivo.");
    return false;
  }
}

// Pack fields absent from the fixed Supabase schema into the two available text columns.
function encodeMetadata(value) {
  const json = JSON.stringify(value);
  return `${METADATA_PREFIX}${bytesToBase64(new TextEncoder().encode(json))}`;
}

function decodeMetadata(value) {
  if (typeof value !== "string" || !value.startsWith(METADATA_PREFIX)) return null;
  try {
    const encoded = value.slice(METADATA_PREFIX.length);
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    console.error("No se pudieron leer los metadatos extendidos de Supabase.", error);
    return null;
  }
}

function normalizeRole(role) {
  const value = String(role || "").trim().toLocaleLowerCase("es-MX");
  if (!value) return "buyer";
  if (value === "buyer" || value === "comprador") return "buyer";
  if (value === "seller" || value === "vendedor") return "seller";
  return value;
}

function isBuyerAccount(user) {
  if (!user || !user.id) return false;
  const role = normalizeRole(user.role);
  return role !== "admin" && role !== "seller";
}

function decodeUser(row) {
  const metadata = decodeMetadata(row.zone);
  return {
    ...row,
    role: normalizeRole(row.role),
    identity: row.email,
    zone: metadata && metadata.zone || row.zone || "",
    phone: metadata && metadata.phone || "",
    available: metadata && metadata.available !== undefined ? metadata.available : true,
    latitude: metadata && metadata.latitude !== undefined ? metadata.latitude : null,
    longitude: metadata && metadata.longitude !== undefined ? metadata.longitude : null,
    businessReference: metadata && metadata.businessReference || "",
    businessEvidence: metadata && metadata.businessEvidence || "",
    posible_duplicado: Boolean(metadata && metadata.posible_duplicado)
  };
}

function encodeUser(user) {
  const row = {
    id: user.id,
    name: user.name,
    email: user.email || user.identity,
    role: normalizeRole(user.role),
    verified: Boolean(user.verified),
    zone: encodeMetadata({
      zone: user.zone || "",
      phone: user.phone || "",
      available: user.available !== false,
      latitude: hasCoordinates(user) ? Number(user.latitude) : null,
      longitude: hasCoordinates(user) ? Number(user.longitude) : null,
      businessReference: user.businessReference || "",
      businessEvidence: user.businessEvidence || "",
      posible_duplicado: Boolean(user.posible_duplicado)
    }),
    created_at: user.created_at || new Date().toISOString()
  };
  if (typeof user.password === "string") row.password = user.password;
  return row;
}

function decodeProduct(row) {
  const savedMetadata = decodeMetadata(row.image);
  const metadata = savedMetadata || {};
  const hasLocal = row.lat !== null && row.lng !== null;
  const hasDelivery = row.radius_km !== null && row.radius_km !== undefined;
  return {
    id: row.id,
    sellerId: row.seller_id,
    name: row.title,
    sellerName: row.seller_name,
    description: row.description || "",
    price: Number(row.price) || 0,
    category: row.category || "Otros",
    zone: row.zone || "",
    latitude: row.lat,
    longitude: row.lng,
    deliveryRadiusKm: row.radius_km,
    delivery: metadata.delivery || (hasLocal && hasDelivery ? "both" : hasDelivery ? "delivery" : "local"),
    address: metadata.address || row.zone || "",
    menu: Array.isArray(metadata.menu) ? metadata.menu : [],
    emoji: metadata.emoji || "🍽️",
    imageTone: metadata.imageTone || "image-orange",
    image: savedMetadata ? metadata.image || "" : row.image || "",
    createdAt: row.created_at
  };
}

function encodeProduct(product) {
  const hasLocal = ["local", "both"].includes(product.delivery) && hasCoordinates(product);
  const hasDelivery = ["delivery", "both"].includes(product.delivery);
  return {
    id: product.id,
    seller_id: product.sellerId,
    seller_name: product.sellerName || (sellerFor(product) && sellerFor(product).name) || "Vendedor local",
    title: product.name,
    description: product.description || "",
    price: Number(product.price) || 0,
    category: product.category || "Otros",
    zone: product.zone || "",
    lat: hasLocal ? Number(product.latitude) : null,
    lng: hasLocal ? Number(product.longitude) : null,
    radius_km: hasDelivery ? deliveryRadius(product) : null,
    image: encodeMetadata({
      image: product.image || "",
      emoji: product.emoji || "🍽️",
      imageTone: product.imageTone || "image-orange",
      address: product.address || "",
      delivery: product.delivery || "local",
      menu: Array.isArray(product.menu) ? product.menu : []
    }),
    created_at: product.createdAt || new Date().toISOString()
  };
}

function toOrderRow(order) {
  return {
    id: order.id,
    buyer_id: order.buyerId || "",
    buyer_name: order.buyerName,
    buyer_email: order.buyerEmail || "",
    seller_id: order.sellerId,
    seller_name: order.sellerName,
    product_id: order.productId,
    product_title: order.productName,
    quantity: Number(order.quantity) || 1,
    total: Number(order.amount) || 0,
    delivery_mode: order.deliveryMethod,
    payment_method: order.paymentMethod,
    card_last4: order.cardLast4 || "",
    escrow_status: "held",
    order_status: "pending",
    seller_notified: false,
    created_at: order.createdAt
  };
}

function fromOrderRow(row) {
  return {
    id: row.id,
    folio: `#AL-${String(row.id).slice(-8).toUpperCase()}`,
    buyerId: row.buyer_id || null,
    buyerName: row.buyer_name || "Invitado",
    buyerEmail: row.buyer_email || "",
    productId: row.product_id,
    productName: row.product_title,
    sellerId: row.seller_id,
    sellerName: row.seller_name || "Vendedor local",
    amount: Number(row.total) || 0,
    deliveryMethod: row.delivery_mode,
    paymentMethod: row.payment_method,
    status: row.order_status || "pending",
    escrowStatus: row.escrow_status === "released" ? "released" : "held",
    quantity: Number(row.quantity) || 1,
    createdAt: row.created_at,
    reference: ""
  };
}

async function loadCollection(table, columns = "*") {
  const { data, error } = await supabase.from(table).select(columns);
  if (error) throw error;
  return data || [];
}

async function saveUser(user, insert = false) {
  const query = insert
    ? supabase.from("users").insert(encodeUser(user))
    : supabase.from("users").update(encodeUser(user)).eq("id", user.id);
  const { error } = await query;
  if (error) throw error;
}

async function saveProduct(product) {
  const { error } = await supabase.from("products").upsert(encodeProduct(product), { onConflict: "id" });
  if (error) throw error;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function makeId(prefix) {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
    return `${prefix}-${globalThis.crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function reportSupabaseError(error, target, operation) {
  const detail = error && typeof error.message === "string" && error.message.trim()
    ? error.message
    : String(error || "Error desconocido de Supabase.");
  const message = `${operation}: ${detail}`;
  if (target) target.textContent = message;
  else showToast(message);
  console.error(message, error);
  return message;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3300);
}

function currentZone() {
  return elements.currentZone.value.trim() || DEFAULT_ZONE;
}

function normalized(value) {
  return String(value ?? "").trim().toLocaleLowerCase("es-MX");
}

function getCoordinates(zone = currentZone(), preferredCoordinates = null) {
  if (hasCoordinates(preferredCoordinates)) {
    return {
      latitude: Number(preferredCoordinates.latitude),
      longitude: Number(preferredCoordinates.longitude)
    };
  }
  const normalizedZone = normalized(zone);
  if (seedZones[zone]) return seedZones[zone];
  const zoneOwner = users.find(user => normalized(user.zone) === normalizedZone && hasCoordinates(user));
  if (zoneOwner) return { latitude: Number(zoneOwner.latitude), longitude: Number(zoneOwner.longitude) };
  const zoneProduct = products.find(product => normalized(product.zone) === normalizedZone && hasCoordinates(product));
  if (zoneProduct) return { latitude: Number(zoneProduct.latitude), longitude: Number(zoneProduct.longitude) };
  return DEFAULT_COORDINATES;
}

function getZoneCoordinates(zone) {
  const key = Object.keys(seedZones).find(name => normalized(name) === normalized(zone));
  if (key) return seedZones[key];
  const zoneOwner = users.find(user => normalized(user.zone) === normalized(zone) && hasCoordinates(user));
  if (zoneOwner) return { latitude: Number(zoneOwner.latitude), longitude: Number(zoneOwner.longitude) };
  const zoneProduct = products.find(product => normalized(product.zone) === normalized(zone) && hasCoordinates(product));
  return zoneProduct ? { latitude: Number(zoneProduct.latitude), longitude: Number(zoneProduct.longitude) } : null;
}

function distanceBetweenZones(fromZone, toZone) {
  const from = getZoneCoordinates(fromZone);
  const to = getZoneCoordinates(toZone);
  return distanceBetweenCoordinates(from, to);
}

function distanceBetweenCoordinates(from, to) {
  if (!hasCoordinates(from) || !hasCoordinates(to)) return null;
  const fromLatitude = Number(from.latitude);
  const fromLongitude = Number(from.longitude);
  const toLatitude = Number(to.latitude);
  const toLongitude = Number(to.longitude);
  if (Math.abs(fromLatitude) > 90 || Math.abs(toLatitude) > 90 ||
    Math.abs(fromLongitude) > 180 || Math.abs(toLongitude) > 180) return null;
  const radians = degrees => degrees * Math.PI / 180;
  const latitudeDelta = radians(toLatitude - fromLatitude);
  const longitudeDelta = radians(toLongitude - fromLongitude);
  const value = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(fromLatitude)) * Math.cos(radians(toLatitude)) *
    Math.sin(longitudeDelta / 2) ** 2;
  const clampedValue = Math.min(1, Math.max(0, value));
  return 6371 * 2 * Math.atan2(Math.sqrt(clampedValue), Math.sqrt(1 - clampedValue));
}

function deliveryRadius(product) {
  const radius = Number(product.deliveryRadiusKm);
  return [2, 5, 8, 12, 15].includes(radius) ? radius : 5;
}

function productDistance(product) {
  const seller = sellerFor(product);
  return distanceBetweenZones(seller && seller.zone || product.zone, currentZone());
}

function productOffersDelivery(product) {
  return ["delivery", "both"].includes(product.delivery);
}

function updateZoneOptions() {
  const zones = new Set([
    ...Object.keys(seedZones),
    ...users.map(user => user.zone),
    ...products.map(product => product.zone)
  ].filter(Boolean));
  const selectedZone = currentZone();
  zones.add(selectedZone);
  elements.zoneOptions.innerHTML = Array.from(zones)
    .sort((left, right) => left.localeCompare(right, "es-MX"))
    .map(zone => `<option value="${escapeHtml(zone)}"></option>`)
    .join("");
}

function sellerFor(product) {
  return users.find(user => user.id === product.sellerId) ||
    seedSellers.find(user => user.id === product.sellerId) || null;
}

function sellerIsAvailable(seller) {
  return !seller || seller.available !== false;
}

function sellerIsApproved(seller) {
  if (!seller) return false;
  if (seedSellers.some(seed => seed.id === seller.id)) return true;
  return seller.verified === true;
}

function deliveryText(delivery) {
  return deliveryLabels[delivery] || "Entrega por confirmar";
}

function productPrice(product) {
  return CURRENCY.format(Number(product.price) || 0);
}

function reviewsForProduct(productId) {
  return productReviews.filter(review => review.product_id === productId && review.review_type === "review");
}

function productRatingSummary(productId) {
  const reviews = reviewsForProduct(productId);
  const average = reviews.length
    ? reviews.reduce((total, review) => total + Number(review.rating || 0), 0) / reviews.length
    : 0;
  return { count: reviews.length, average };
}

function ratingSummaryMarkup(productId) {
  const summary = productRatingSummary(productId);
  return summary.count
    ? `<span class="product-rating-summary" aria-label="Calificación promedio ${summary.average.toFixed(1)} de 5">★ ${summary.average.toFixed(1)} · ${summary.count} ${summary.count === 1 ? "opinión" : "opiniones"}</span>`
    : '<span class="product-rating-summary is-empty">Sin opiniones</span>';
}

function matchingProducts() {
  const zone = normalized(currentZone());
  const query = normalized(elements.search.value);
  const category = elements.category.value;
  const delivery = elements.delivery.value;
  return products.filter(product => {
    if (!sellerIsApproved(sellerFor(product))) return false;
    const inZone = normalized(product.zone) === zone;
    if (!inZone && !productOffersDelivery(product)) return false;
    if (category && product.category !== category) return false;
    if (delivery === "local" && (!["local", "both"].includes(product.delivery) || !inZone)) return false;
    if (delivery === "delivery" && !productOffersDelivery(product)) return false;
    if (query) {
      const seller = sellerFor(product);
      const searchable = [
        product.name, product.category, product.description, product.zone,
        seller && seller.name, ...(Array.isArray(product.menu) ? product.menu.map(item => item.name) : [])
      ].join(" ");
      if (!normalized(searchable).includes(query)) return false;
    }
    return true;
  });
}

function renderCatalog() {
  updateZoneOptions();
  const matches = matchingProducts();
  elements.resultsCount.textContent = `${matches.length} ${matches.length === 1 ? "antojo" : "antojos"} en ${currentZone()}`;
  elements.grid.innerHTML = matches.map(product => {
    const seller = sellerFor(product);
    const available = sellerIsAvailable(seller);
    const sellerName = seller ? seller.name : product.sellerName || "Vendedor local";
    const emoji = product.emoji || "🍽️";
    const tone = product.imageTone || "image-orange";
    const distance = productDistance(product);
    const deliverySummary = productOffersDelivery(product)
      ? `Entrega hasta ${deliveryRadius(product)} km · ${distance === null ? "Distancia no disponible" : `A ${distance.toFixed(1)} km de ti`}`
      : "Para recoger";
    const verifiedBadge = seller && seller.verified ? '<span class="verified-badge" aria-label="Perfil verificado" title="Perfil verificado">Perfil verificado ✓</span>' : "";
    return `
      <article class="product-card">
        <div class="product-image ${escapeHtml(tone)}">
          <span class="food-emoji" aria-hidden="true">${escapeHtml(emoji)}</span>
          <span class="product-tag">${escapeHtml(product.category || "Antojito")}</span>
          <span class="product-status ${available ? "" : "is-closed"}">${available ? "Disponible" : "Cerrado"}</span>
        </div>
        <div class="product-card-body">
          <div class="product-card-title-line">
            <h3>${escapeHtml(product.name)}</h3><span class="product-price">${escapeHtml(productPrice(product))}</span>
          </div>
          ${ratingSummaryMarkup(product.id)}
          <p class="product-card-description">${escapeHtml(product.description)}</p>
          <div class="product-card-meta"><span>⌖ ${escapeHtml(product.zone)}</span><span>${escapeHtml(deliverySummary)}</span></div>
          <div class="product-card-footer">
            <span class="seller-byline"><span class="seller-avatar">${escapeHtml(initials(sellerName))}</span>${escapeHtml(sellerName)}${verifiedBadge}</span>
            <button class="detail-link" type="button" data-detail-id="${escapeHtml(product.id)}">Ver detalle <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </article>`;
  }).join("");
  elements.emptyState.hidden = matches.length > 0;
  elements.grid.hidden = activeView !== "grid" || matches.length === 0;
  elements.map.hidden = activeView !== "map";
  if (activeView === "map") {
    ensureCatalogMap();
    window.setTimeout(() => refreshCatalogMap(matches), 80);
  }
}

function initials(name) {
  return String(name || "?").trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toLocaleUpperCase("es-MX");
}

function setActiveView(view) {
  activeView = view;
  const isGrid = view === "grid";
  elements.gridViewButton.classList.toggle("is-active", isGrid);
  elements.gridViewButton.setAttribute("aria-pressed", String(isGrid));
  elements.mapViewButton.classList.toggle("is-active", !isGrid);
  elements.mapViewButton.setAttribute("aria-pressed", String(!isGrid));
  renderCatalog();
}

function hasLeaflet() {
  return typeof window.L !== "undefined";
}

function makeMap(container, center, zoom = 13) {
  if (!hasLeaflet()) {
    container.innerHTML = '<div class="map-fallback">No se pudo cargar el mapa. Revisa tu conexión a internet e inténtalo de nuevo.</div>';
    return null;
  }
  const map = window.L.map(container, { scrollWheelZoom: false }).setView([center.latitude, center.longitude], zoom);
  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>'
  }).addTo(map);
  return map;
}

function ensureCatalogMap() {
  if (!catalogMap) {
    catalogMap = makeMap(elements.map, getCoordinates());
    if (catalogMap) {
      elements.map.addEventListener("click", event => {
        const detailButton = event.target.closest("[data-detail-id]");
        if (detailButton) openProductDetail(detailButton.dataset.detailId);
      });
    }
  }
  if (catalogMap) {
    catalogMap.setView([getCoordinates().latitude, getCoordinates().longitude], 13);
    window.setTimeout(() => catalogMap && catalogMap.invalidateSize(), 50);
  }
}

function refreshCatalogMap(matches = matchingProducts()) {
  if (!catalogMap) return;
  catalogMarkers.forEach(marker => catalogMap.removeLayer(marker));
  catalogMarkers = [];
  const localProducts = matches.filter(product =>
    ["local", "both"].includes(product.delivery) &&
    hasCoordinates(product) &&
    sellerIsAvailable(sellerFor(product))
  );
  localProducts.forEach(product => {
    const seller = sellerFor(product);
    const markerIcon = window.L.divIcon({
      className: "custom-food-marker",
      html: `<span aria-hidden="true">${escapeHtml(product.emoji || "🍽️")}</span>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    });
    const marker = window.L.marker([Number(product.latitude), Number(product.longitude)], { icon: markerIcon });
    const popup = `<strong>${escapeHtml(product.name)}</strong><br>${escapeHtml(seller ? seller.name : product.sellerName || "Vendedor local")}<br><button class="map-popup-button" type="button" data-detail-id="${escapeHtml(product.id)}">Ver detalle</button>`;
    marker.bindPopup(popup).addTo(catalogMap);
    catalogMarkers.push(marker);
  });
  if (catalogMarkers.length > 0) {
    const group = window.L.featureGroup(catalogMarkers);
    catalogMap.fitBounds(group.getBounds().pad(0.18), { maxZoom: 15 });
  }
}

function setWeatherIcon(icon) {
  const iconElement = $("#weather-badge > span:first-child");
  if (iconElement) iconElement.textContent = icon;
}

function weatherIcon(code) {
  if (code === 0 || code === 1) return WEATHER_ICONS.clear;
  if ([2, 3, 45, 48].includes(code)) return WEATHER_ICONS.cloudy;
  if (code >= 51 && code <= 67 || code >= 80 && code <= 82) return WEATHER_ICONS.rain;
  if (code >= 71 && code <= 77 || code === 85 || code === 86) return WEATHER_ICONS.snow;
  if (code >= 95) return WEATHER_ICONS.storm;
  return WEATHER_ICONS.unknown;
}

async function updateWeather() {
  const requestNumber = ++weatherRequestNumber;
  const zone = currentZone();
  const coordinates = getCoordinates(zone);
  const fallback = WEATHER_FALLBACKS[normalized(zone)] || { temperature: 22, description: "Despejado" };
  if (weatherRequestController) weatherRequestController.abort();
  const controller = new AbortController();
  weatherRequestController = controller;
  const timeoutId = window.setTimeout(() => controller.abort(), 4000);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${coordinates.latitude}&longitude=${coordinates.longitude}&current_weather=true`;
  elements.weatherText.textContent = `${fallback.temperature}°C · ${fallback.description} en ${zone}`;
  setWeatherIcon(weatherIcon(fallback.description === "Despejado" ? 0 : 2));
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`Open-Meteo respondió ${response.status}.`);
    const data = await response.json();
    if (requestNumber !== weatherRequestNumber) return;
    if (!data || !data.current_weather ||
      data.current_weather.temperature === null || data.current_weather.temperature === undefined ||
      data.current_weather.weathercode === null || data.current_weather.weathercode === undefined) {
      throw new Error("Open-Meteo no devolvió los datos actuales del clima.");
    }
    const temperature = Number(data.current_weather.temperature);
    const weatherCode = Number(data.current_weather.weathercode);
    if (!Number.isFinite(temperature) || !Number.isFinite(weatherCode)) {
      throw new Error("Open-Meteo no devolvió los datos actuales del clima.");
    }
    elements.weatherText.textContent = `${Math.round(temperature)}°C · ${WEATHER_CODES[weatherCode] || fallback.description} en ${zone}`;
    setWeatherIcon(weatherIcon(weatherCode));
  } catch {
    if (requestNumber === weatherRequestNumber) {
      elements.weatherText.textContent = `${fallback.temperature}°C · ${fallback.description} en ${zone}`;
      setWeatherIcon(weatherIcon(fallback.description === "Despejado" ? 0 : 2));
    }
  } finally {
    window.clearTimeout(timeoutId);
    if (requestNumber === weatherRequestNumber) weatherRequestController = null;
  }
}

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
}

function openAuth(mode = "login") {
  setAuthMode(mode);
  elements.loginMessage.textContent = "";
  elements.registerMessage.textContent = "";
  openDialog(elements.authDialog);
  if (mode === "register") {
    loadCallingCodes();
    window.setTimeout(initializeRegistrationMap, 100);
  }
}

function setAuthMode(mode) {
  const register = mode === "register";
  pendingRegistration = null;
  resetOtpResendCooldown();
  elements.otpStep.hidden = true;
  $(".auth-tabs").hidden = false;
  elements.otpForm.reset();
  elements.otpMessage.textContent = "";
  elements.loginTab.classList.toggle("is-active", !register);
  elements.registerTab.classList.toggle("is-active", register);
  elements.loginTab.setAttribute("aria-selected", String(!register));
  elements.registerTab.setAttribute("aria-selected", String(register));
  elements.loginForm.hidden = register;
  elements.registerForm.hidden = !register;
  if (register) {
    updateSellerEvidenceVisibility();
    loadCallingCodes();
    window.setTimeout(initializeRegistrationMap, 100);
  }
}

function updateSellerEvidenceVisibility() {
  const isSeller = elements.registerForm.elements.role.value === "seller";
  elements.sellerEvidenceSection.hidden = !isSeller;
  elements.sellerEvidenceFile.required = isSeller;
  elements.sellerBusinessReference.required = isSeller;
  elements.registrationLocationLabel.textContent = isSeller
    ? "Marca la ubicación exacta de tu puesto en el mapa (obligatorio)"
    : "Marca tu punto en el mapa";
  elements.registrationLocationHelp.textContent = isSeller
    ? "Los vendedores deben colocar el pin donde se encuentra el puesto."
    : "Obligatorio para vendedores; opcional para compradores.";
  if (!isSeller) clearSellerEvidence();
  else window.setTimeout(initializeRegistrationMap, 100);
}

function clearSellerEvidence() {
  registrationEvidenceRequestId += 1;
  registrationEvidenceData = "";
  registrationEvidenceProcessing = false;
  elements.sellerEvidenceFile.value = "";
  elements.sellerEvidencePreview.hidden = true;
  elements.sellerEvidencePreviewImage.removeAttribute("src");
  elements.sellerEvidenceMessage.textContent = "";
  elements.sellerBusinessReference.value = "";
}

async function processSellerEvidenceFile(event) {
  const file = event.currentTarget.files && event.currentTarget.files[0];
  const requestId = ++registrationEvidenceRequestId;
  registrationEvidenceData = "";
  registrationEvidenceProcessing = false;
  elements.sellerEvidencePreview.hidden = true;
  elements.sellerEvidencePreviewImage.removeAttribute("src");
  elements.sellerEvidenceMessage.textContent = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    elements.sellerEvidenceFile.value = "";
    elements.sellerEvidenceMessage.textContent = "Selecciona un archivo de imagen.";
    return;
  }
  if (file.size > 8 * 1024 * 1024) {
    elements.sellerEvidenceFile.value = "";
    elements.sellerEvidenceMessage.textContent = "La fotografía debe pesar menos de 8 MB antes de optimizarla.";
    return;
  }
  registrationEvidenceProcessing = true;
  elements.sellerEvidenceMessage.textContent = "Optimizando fotografía...";
  try {
    const bitmap = await createImageBitmap(file);
    let imageData;
    let width;
    let height;
    try {
      const scale = Math.min(1, 600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("No se pudo preparar el lienzo para la fotografía.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      imageData = canvas.toDataURL("image/jpeg", 0.76);
      width = canvas.width;
      height = canvas.height;
    } finally {
      bitmap.close();
    }
    if (requestId !== registrationEvidenceRequestId) return;
    registrationEvidenceData = imageData;
    elements.sellerEvidencePreviewImage.src = imageData;
    elements.sellerEvidencePreview.hidden = false;
    elements.sellerEvidenceMessage.textContent =
      `Fotografía optimizada a ${width} × ${height} px y lista para enviar.`;
  } catch (error) {
    if (requestId === registrationEvidenceRequestId) {
      elements.sellerEvidenceFile.value = "";
      elements.sellerEvidenceMessage.textContent = "No se pudo procesar la fotografía. Prueba con otra imagen.";
      console.error("No se pudo optimizar la evidencia fotográfica del vendedor.", error);
    }
  } finally {
    if (requestId === registrationEvidenceRequestId) registrationEvidenceProcessing = false;
  }
}

function populateCallingCodeSelect(select, options, selectedCode = "+52") {
  const sorted = [...options].sort((left, right) => {
    if (left.code === "+52") return -1;
    if (right.code === "+52") return 1;
    return left.countryName.localeCompare(right.countryName, "es-MX") || left.code.localeCompare(right.code);
  });
  select.innerHTML = sorted.map(entry =>
    `<option value="${escapeHtml(entry.code)}">${escapeHtml(entry.flag)} ${escapeHtml(entry.code)}</option>`
  ).join("");
  select.value = sorted.some(entry => entry.code === selectedCode) ? selectedCode : "+52";
}

function setCallingCodeOptions(options) {
  populateCallingCodeSelect(elements.callingCode, options, elements.callingCode.value || "+52");
}

function phoneFromFields(codeSelect, phoneInput) {
  const code = String(codeSelect.value || "+52").trim();
  const codeDigits = code.replace(/\D/g, "");
  const rawPhone = String(phoneInput.value || "").trim();
  if (!/^\+\d{1,4}$/.test(code) || !codeDigits) {
    throw new Error("Selecciona una lada telefónica válida.");
  }
  let localDigits = rawPhone.replace(/\D/g, "");
  const explicitPrefix = /^\s*\+/.test(rawPhone) || new RegExp(`^\\s*${codeDigits}[\\s-]`).test(rawPhone);
  if (explicitPrefix && localDigits.startsWith(codeDigits)) {
    localDigits = localDigits.slice(codeDigits.length);
  }
  if (localDigits.length < 7 || codeDigits.length + localDigits.length > 15) {
    throw new Error("Escribe un teléfono válido de 7 a 15 dígitos.");
  }
  return `+${codeDigits}${localDigits}`;
}

function bytesToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

async function hashPassword(password, salt = null) {
  if (!globalThis.crypto || !crypto.subtle || typeof crypto.getRandomValues !== "function") {
    throw new Error("Este navegador no permite proteger contraseñas. Usa una conexión HTTPS.");
  }
  const actualSalt = salt || crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: actualSalt,
    iterations: 210000,
    hash: "SHA-256"
  }, key, 256);
  return `pbkdf2$210000$${bytesToBase64(actualSalt)}$${bytesToBase64(new Uint8Array(bits))}`;
}

async function verifyPassword(password, storedValue) {
  if (typeof storedValue !== "string") return false;
  const match = /^pbkdf2\$(\d+)\$([^$]+)\$([^$]+)$/.exec(storedValue);
  if (!match) return storedValue === password;
  const iterations = Number(match[1]);
  if (!Number.isSafeInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
  const candidate = await hashPassword(password, Uint8Array.from(atob(match[2]), character => character.charCodeAt(0)));
  return candidate === storedValue;
}

function setAdminTab(tab) {
  const showReports = tab === "reports";
  elements.adminSellersTab.classList.toggle("is-active", !showReports);
  elements.adminSellersTab.setAttribute("aria-selected", String(!showReports));
  elements.adminReportsTab.classList.toggle("is-active", showReports);
  elements.adminReportsTab.setAttribute("aria-selected", String(showReports));
  elements.adminSellers.hidden = showReports;
  elements.adminReports.hidden = !showReports;
  if (showReports) loadAdminReports();
  else loadAdminSellers();
}

async function loadAdminSellers() {
  if (!currentUser || currentUser.role !== "admin") return;
  elements.adminMessage.textContent = "";
  try {
    const { data, error } = await supabase.from("users")
      .select("id,name,email,role,verified,zone,created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const sellers = (data || []).map(decodeUser).filter(user => user.role === "seller");
    users = [...users.filter(user => user.role !== "seller"), ...sellers];
    renderAdminSellers();
  } catch (error) {
    elements.adminSellers.innerHTML = "";
    reportSupabaseError(error, elements.adminMessage, "No se pudieron cargar los vendedores");
  }
}

function renderAdminSellers() {
  const sellers = users.filter(user => user.role === "seller");
  elements.adminSellers.innerHTML = sellers.length ? sellers.map(seller => {
    const evidence = sellerEvidenceImage(seller);
    const coordinates = hasCoordinates(seller)
      ? `${Number(seller.latitude).toFixed(6)}, ${Number(seller.longitude).toFixed(6)}`
      : "No capturadas";
    return `
      <article class="admin-item admin-seller-item">
        <div class="admin-seller-details">
          ${evidence
            ? `<button class="admin-evidence-preview" type="button" data-seller-evidence="${escapeHtml(seller.id)}" aria-label="Ampliar evidencia de ${escapeHtml(seller.name)}">
                 <img src="${escapeHtml(evidence)}" alt="Evidencia del puesto de ${escapeHtml(seller.name)}">
               </button>`
            : '<span class="admin-evidence-missing">Sin fotografía de evidencia</span>'}
          <div class="admin-seller-information">
            <strong>${escapeHtml(seller.name)}</strong>
            <p>${escapeHtml(seller.email || seller.identity || "")} · ${escapeHtml(seller.zone || "Zona sin indicar")}</p>
            <p><strong>Referencia física:</strong> ${escapeHtml(seller.businessReference || "No capturada")}</p>
            <p><strong>Coordenadas:</strong> ${escapeHtml(coordinates)}</p>
            ${seller.posible_duplicado
              ? '<span class="admin-duplicate-warning">⚠ Posible puesto duplicado a menos de 20 m</span>'
              : ""}
            <span class="admin-item-status ${seller.verified ? "is-verified" : ""}">${seller.verified ? "Verificado" : "Pendiente"}</span>
          </div>
        </div>
        <div class="admin-item-actions">
          ${seller.verified
            ? `<button class="admin-reject" type="button" data-seller-verification="false" data-seller-id="${escapeHtml(seller.id)}">Suspender</button>`
            : `<button class="admin-approve" type="button" data-seller-verification="true" data-seller-id="${escapeHtml(seller.id)}">Aprobar</button>
               <button class="admin-reject" type="button" data-seller-verification="false" data-seller-id="${escapeHtml(seller.id)}">Rechazar</button>`}
        </div>
      </article>`;
  }).join("") : '<div class="empty-state"><h3>No hay vendedores registrados</h3></div>';
}

function sellerEvidenceImage(seller) {
  const image = String(seller && seller.businessEvidence || "");
  return /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(image) ? image : "";
}

function openSellerEvidence(sellerId) {
  const seller = users.find(user => user.id === sellerId && user.role === "seller");
  const image = sellerEvidenceImage(seller);
  if (!seller || !image) return;
  elements.evidencePreviewImage.src = image;
  elements.evidencePreviewImage.alt = `Evidencia del puesto de ${seller.name}`;
  openDialog(elements.evidencePreviewDialog);
}

async function loadAdminReports() {
  if (!currentUser || currentUser.role !== "admin") return;
  elements.adminMessage.textContent = "";
  try {
    const { data, error } = await supabase.from("product_reviews")
      .select("id,product_id,order_id,buyer_id,buyer_name,rating,review_type,comment,resolved,created_at")
      .like("review_type", "report:%")
      .order("created_at", { ascending: false });
    if (error) throw error;
    const reports = data || [];
    elements.adminReports.innerHTML = reports.length ? reports.map(review => {
      const product = products.find(item => String(item.id) === String(review.product_id));
      const reason = String(review.review_type || "").slice("report:".length);
      return `
        <article class="admin-item">
          <div>
            <strong>${escapeHtml(reason || "Denuncia")} · ${escapeHtml(product ? product.name : "Publicación no disponible")}</strong>
            <p>${escapeHtml(review.buyer_name || "Usuario")} · ${escapeHtml(review.comment || "Sin comentarios")} · ${escapeHtml(review.created_at || "")}</p>
            <span class="admin-item-status ${review.resolved ? "is-verified" : ""}">${review.resolved ? "Atendido" : "Pendiente"}</span>
          </div>
          <div class="admin-item-actions">
            ${review.resolved ? "" : `<button type="button" data-resolve-review="${escapeHtml(review.id)}">Marcar atendido</button>`}
            ${product ? `<button class="admin-reject" type="button" data-remove-reported-product="${escapeHtml(product.id)}">Dar de baja publicación</button>` : ""}
          </div>
        </article>`;
    }).join("") : '<div class="empty-state"><h3>No hay denuncias pendientes</h3></div>';
  } catch (error) {
    elements.adminReports.innerHTML = "";
    reportSupabaseError(error, elements.adminMessage, "No se pudieron cargar las denuncias");
  }
}

async function loadProductReviews() {
  const { data, error } = await supabase.from("product_reviews")
    .select("id,product_id,order_id,buyer_id,buyer_name,rating,review_type,comment,resolved,created_at")
    .eq("review_type", "review")
    .order("created_at", { ascending: false });
  if (error) throw error;
  productReviews = data || [];
}

async function findReviewOrderId(productId) {
  const queries = [
    () => supabase.from("orders").select("id")
      .eq("buyer_id", currentUser.id)
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    () => supabase.from("orders").select("id")
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    () => supabase.from("orders").select("id")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
  ];

  for (const query of queries) {
    const { data, error } = await query();
    if (error) throw error;
    if (data && data.id !== null && data.id !== undefined) return data.id;
  }
  return null;
}

async function submitProductReview(event) {
  event.preventDefault();
  const target = event.target;
  const form = target instanceof HTMLFormElement
    ? target
    : target && typeof target.closest === "function"
      ? target.closest("form[data-review-product]")
      : null;
  if (!form) {
    const message = $("[data-review-message]", elements.detailContent);
    if (message) message.textContent = "No se encontró el formulario de reseña. Inténtalo nuevamente.";
    console.error("No se pudo identificar el formulario de reseña.", target);
    return;
  }
  const productId = form.dataset.reviewProduct || activeDetailProductId;
  const product = products.find(item => String(item.id) === String(productId));
  const message = $("[data-review-message]", form);
  if (!currentUser || !currentUser.id) {
    message.textContent = "Inicia sesión con una cuenta de comprador para publicar una reseña.";
    return;
  }
  if (!isBuyerAccount(currentUser)) {
    message.textContent = "Solo los compradores pueden publicar reseñas.";
    return;
  }
  if (!productId) {
    message.textContent = "No se pudo identificar la publicación abierta.";
    return;
  }
  if (product && String(currentUser.id) === String(product.sellerId)) {
    message.textContent = "No puedes publicar una reseña en tu propia publicación.";
    return;
  }
  const selectedRating = $('input[name="rating"]:checked', form);
  const commentField = $('textarea[name="comment"]', form);
  const rating = selectedRating ? Number(selectedRating.value) : NaN;
  const comment = String(commentField ? commentField.value : "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length < 5) {
    message.textContent = "Selecciona de 1 a 5 estrellas y escribe un comentario de al menos 5 caracteres.";
    return;
  }
  const submitButton = $('button[type="submit"]', form);
  submitButton.disabled = true;
  message.textContent = "";
  let orderId;
  try {
    orderId = await findReviewOrderId(productId);
  } catch (error) {
    submitButton.disabled = false;
    reportSupabaseError(error, message, "No se pudo buscar un pedido para asociar la reseña");
    return;
  }
  if (orderId === null || orderId === undefined) {
    submitButton.disabled = false;
    message.textContent = "No se puede publicar la reseña porque aún no existe ningún pedido en la plataforma.";
    return;
  }
  const review = {
    id: crypto.randomUUID(),
    product_id: productId,
    order_id: orderId,
    buyer_id: currentUser.id,
    buyer_name: currentUser.name,
    rating,
    review_type: "review",
    comment,
    resolved: false,
    created_at: new Date().toISOString()
  };
  try {
    const { error } = await supabase.from("product_reviews").insert(review);
    if (error) throw error;
  } catch (error) {
    submitButton.disabled = false;
    reportSupabaseError(error, message, "No se pudo guardar la reseña");
    return;
  }
  const optimisticReviews = [review, ...productReviews.filter(item => item.id !== review.id)];
  productReviews = optimisticReviews;
  renderProductReviewUpdates(productId);
  let reviewRefreshError = null;
  try {
    await loadProductReviews();
  } catch (error) {
    productReviews = optimisticReviews;
    reviewRefreshError = error;
    reportSupabaseError(error, null, "La reseña se guardó, pero no se pudieron recargar las opiniones");
  }
  renderProductReviewUpdates(productId);
  const refreshedMessage = $("[data-review-message]", elements.detailDialog);
  if (reviewRefreshError && refreshedMessage) {
    refreshedMessage.textContent = `La reseña se guardó, pero no se pudieron recargar las opiniones: ${reviewRefreshError.message || reviewRefreshError}`;
  } else if (refreshedMessage) {
    refreshedMessage.textContent = "Reseña publicada. Gracias por compartir tu opinión.";
  } else {
    showToast("Gracias por compartir tu opinión.");
  }
}

function renderProductReviewUpdates(productId) {
  renderCatalog();
  if (currentUser && currentUser.role === "seller") renderSellerProducts();
  const product = products.find(item => String(item.id) === String(productId));
  if (product && elements.detailDialog.open && String(activeDetailProductId) === String(productId)) {
    openProductDetail(activeDetailProductId);
  }
}

function openReportDialog(productId) {
  activeReportProductId = productId || activeDetailProductId;
  if (!activeReportProductId) {
    showToast("No se pudo identificar la publicación abierta.");
    return;
  }
  elements.reportForm.reset();
  elements.reportMessage.textContent = "";
  closeDialog(elements.detailDialog);
  openDialog(elements.reportDialog);
}

async function submitProductReport(event) {
  event.preventDefault();
  const productId = activeReportProductId;
  if (!productId) {
    elements.reportMessage.textContent = "No se pudo identificar la publicación denunciada.";
    return;
  }
  if (!currentUser || !currentUser.id) {
    elements.reportMessage.textContent = "Inicia sesión con una cuenta de comprador para enviar una denuncia.";
    return;
  }
  if (!isBuyerAccount(currentUser)) {
    elements.reportMessage.textContent = "Solo los compradores pueden enviar una denuncia.";
    return;
  }
  const data = new FormData(elements.reportForm);
  const reason = String(data.get("reason") || "").trim();
  const description = String(data.get("description") || "").trim();
  if (!reason || description.length < 10) {
    elements.reportMessage.textContent = "Selecciona un motivo y describe lo ocurrido con al menos 10 caracteres.";
    return;
  }
  const submitButton = $('button[type="submit"]', elements.reportForm);
  submitButton.disabled = true;
  elements.reportMessage.textContent = "";
  let orderId;
  try {
    orderId = await findReviewOrderId(productId);
  } catch (error) {
    submitButton.disabled = false;
    reportSupabaseError(error, elements.reportMessage, "No se pudo buscar un pedido para asociar la denuncia");
    return;
  }
  if (orderId === null || orderId === undefined) {
    submitButton.disabled = false;
    elements.reportMessage.textContent = "No se puede enviar la denuncia porque aún no existe ningún pedido en la plataforma.";
    return;
  }
  const report = {
    id: crypto.randomUUID(),
    product_id: productId,
    order_id: orderId,
    buyer_id: currentUser.id,
    buyer_name: currentUser.name,
    rating: 1,
    review_type: `report:${reason}`,
    comment: description,
    resolved: false,
    created_at: new Date().toISOString()
  };
  try {
    const { error } = await supabase.from("product_reviews").insert(report);
    if (error) throw error;
  } catch (error) {
    submitButton.disabled = false;
    reportSupabaseError(error, elements.reportMessage, "No se pudo enviar la denuncia");
    return;
  }
  submitButton.disabled = false;
  closeDialog(elements.reportDialog);
  showToast("Denuncia enviada de forma privada al Administrador.");
}

async function setSellerVerification(sellerId, verified) {
  if (!currentUser || currentUser.role !== "admin") return;
  const seller = users.find(user => user.id === sellerId && user.role === "seller");
  if (!seller) return;
  elements.adminMessage.textContent = "";
  try {
    const { error } = await supabase.from("users")
      .update({ verified }).eq("id", sellerId);
    if (error) throw error;
  } catch (error) {
    reportSupabaseError(error, elements.adminMessage, "No se pudo actualizar el estado del vendedor");
    return;
  }
  users = users.map(user => user.id === sellerId ? { ...user, verified } : user);
  renderAdminSellers();
  renderCatalog();
  showToast(verified ? "Vendedor aprobado." : "Vendedor suspendido.");
}

async function resolveProductReview(reviewId) {
  if (!currentUser || currentUser.role !== "admin") return;
  try {
    const { error } = await supabase.from("product_reviews")
      .update({ resolved: true }).eq("id", reviewId);
    if (error) throw error;
  } catch (error) {
    reportSupabaseError(error, elements.adminMessage, "No se pudo marcar el reporte como atendido");
    return;
  }
  await loadAdminReports();
  showToast("Reporte marcado como atendido.");
}

async function removeReportedProduct(productId) {
  if (!currentUser || currentUser.role !== "admin") return;
  try {
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (error) throw error;
  } catch (error) {
    reportSupabaseError(error, elements.adminMessage, "No se pudo dar de baja la publicación");
    return;
  }
  products = products.filter(product => product.id !== productId);
  renderCatalog();
  await loadAdminReports();
  showToast("Publicación dada de baja.");
}

function updateAccountUI() {
  if (!currentUser) {
    elements.accountButton.textContent = "Ingresar";
    elements.accountButton.removeAttribute("aria-label");
    elements.adminButton.hidden = true;
    elements.dashboard.hidden = true;
    elements.adminDashboard.hidden = true;
    const cta = $(".seller-callout");
    if (cta) cta.hidden = false;
    return;
  }
  elements.accountButton.textContent = "Cerrar sesión";
  elements.accountButton.setAttribute("aria-label", `Cerrar sesión de ${currentUser.name}`);
  const isSeller = currentUser.role === "seller";
  const isAdmin = currentUser.role === "admin";
  elements.adminButton.hidden = !isAdmin;
  elements.dashboard.hidden = !isSeller;
  elements.adminDashboard.hidden = !isAdmin;
  if (isSeller) {
    elements.sellerReviewNotice.hidden = currentUser.verified === true;
    $("#new-product-button").hidden = currentUser.verified !== true;
    elements.sellerAvailability.checked = currentUser.available !== false;
    elements.sellerAvailability.disabled = currentUser.verified !== true;
    elements.sellerStatusLabel.textContent = currentUser.verified
      ? currentUser.available === false ? "Cerrado por hoy" : "Disponible ahora"
      : "Pendiente de aprobación";
    renderSellerProducts();
    loadSellerOrders();
  }
  const cta = $(".seller-callout");
  if (isAdmin) renderAdminSellers();
  if (cta) cta.hidden = isSeller || isAdmin;
}

function showAdminDashboard() {
  if (!currentUser || currentUser.role !== "admin") return;
  elements.adminDashboard.hidden = false;
  setAdminTab("sellers");
  elements.adminDashboard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function startSession(user) {
  user = { ...user, role: normalizeRole(user.role) };
  if (!persistSession(user)) return;
  currentUser = user;
  if (user.zone) elements.currentZone.value = user.zone;
  savedSession = user.id;
  updateAccountUI();
  renderCatalog();
  updateWeather();
  closeDialog(elements.authDialog);
  if (user.role === "admin") showAdminDashboard();
  showToast(`¡Hola, ${user.name}!`);
}

function signOut() {
  currentUser = null;
  savedSession = null;
  persistSession(null);
  updateAccountUI();
  renderCatalog();
  showToast("Has cerrado sesión.");
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
}

function loadCallingCodes() {
  if (elements.callingCode.dataset.loaded === "true") return;
  setCallingCodeOptions(FALLBACK_CALLING_CODES);
  elements.callingCode.innerHTML = FALLBACK_CALLING_CODES.map(entry =>
    `<option value="${escapeHtml(entry.code)}">${escapeHtml(entry.flag)} ${escapeHtml(entry.code)} · ${escapeHtml(entry.countryName)}</option>`
  ).join("");
  elements.callingCode.value = "+52";
  elements.callingCode.dataset.loaded = "true";
}

function mapClickToHiddenFields(map, marker, form) {
  map.on("click", event => {
    const latitude = event.latlng.lat;
    const longitude = event.latlng.lng;
    if (marker.current) marker.current.setLatLng(event.latlng);
    else marker.current = window.L.marker(event.latlng).addTo(map);
    form.elements.latitude.value = latitude.toFixed(6);
    form.elements.longitude.value = longitude.toFixed(6);
  });
}

function initializeRegistrationMap() {
  if (!elements.authDialog.open || elements.registerForm.hidden || !hasLeaflet()) return;
  const container = $("#registration-map");
  const form = elements.registerForm;
  if (!registrationMap) {
    registrationMap = makeMap(container, getCoordinates(form.elements.zone.value || currentZone()));
    if (registrationMap) mapClickToHiddenFields(registrationMap, registrationMarker, form);
  }
  if (!registrationMap) return;
  const chosenZone = form.elements.zone.value.trim() || currentZone();
  const center = getCoordinates(chosenZone);
  registrationMap.setView([center.latitude, center.longitude], 13);
  if (form.elements.latitude.value && form.elements.longitude.value) {
    setMapMarker(registrationMap, registrationMarker, form.elements.latitude.value, form.elements.longitude.value);
  }
  window.setTimeout(() => registrationMap && registrationMap.invalidateSize(), 60);
}

function setMapMarker(map, markerState, latitude, longitude) {
  if (!map || !Number.isFinite(Number(latitude)) || !Number.isFinite(Number(longitude))) return;
  const point = [Number(latitude), Number(longitude)];
  if (markerState.current) markerState.current.setLatLng(point);
  else markerState.current = window.L.marker(point).addTo(map);
}

async function submitRegistration(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const identity = String(data.get("identity") || "").trim().toLocaleLowerCase("es-MX");
  const password = String(data.get("password") || "");
  const phoneValue = String(data.get("phone") || "").trim();
  const phoneDigits = phoneValue.replace(/\D/g, "");
  const callingCode = String(data.get("callingCode") || "+52");
  const zone = String(data.get("zone") || "").trim();
  const role = String(data.get("role") || "buyer");
  if (!["buyer", "seller"].includes(role)) {
    elements.registerMessage.textContent = "Selecciona un tipo de cuenta válido.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)) {
    elements.registerMessage.textContent = "Escribe un correo electrónico válido.";
    return;
  }
  if (!/^[\d\s()+-]+$/.test(phoneValue) || phoneDigits.length !== 10) {
    elements.registerMessage.textContent = "Escribe un teléfono válido de exactamente 10 dígitos.";
    return;
  }
  if (role === "seller" && registrationEvidenceProcessing) {
    elements.registerMessage.textContent = "Espera a que termine la optimización de la fotografía.";
    return;
  }
  if (role === "seller" && !registrationEvidenceData) {
    elements.registerMessage.textContent = "Agrega una fotografía clara del puesto, cocina o fachada.";
    return;
  }
  const businessReference = String(data.get("businessReference") || "").trim();
  if (role === "seller" && businessReference.length < 8) {
    elements.registerMessage.textContent = "Escribe una referencia física exacta de al menos 8 caracteres.";
    return;
  }
  const latitude = form.elements.latitude.value ? Number(form.elements.latitude.value) : null;
  const longitude = form.elements.longitude.value ? Number(form.elements.longitude.value) : null;
  const location = { latitude, longitude };
  if (role === "seller" && (!hasCoordinates(location) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180)) {
    elements.registerMessage.textContent = "Marca el pin obligatorio en el mapa para indicar la ubicación exacta del puesto.";
    return;
  }
  let existingUsers;
  let identityExists;
  let registrationPhone;
  try {
    const { data: rows, error } = await supabase.from("users").select("id,email,role,zone");
    if (error) throw error;
    existingUsers = (rows || []).map(decodeUser);
    identityExists = existingUsers.some(user => normalized(user.email) === normalized(identity));
    if (role === "seller") registrationPhone = phoneFromFields(elements.callingCode, form.elements.phone);
  } catch (error) {
    reportSupabaseError(error, elements.registerMessage, "No se pudieron validar los datos del registro");
    return;
  }
  if (identityExists) {
    elements.registerMessage.textContent = "Ese correo o usuario ya está registrado.";
    return;
  }
  if (role === "seller") {
    const phoneDigitsWithCode = registrationPhone.replace(/\D/g, "");
    const phoneExists = existingUsers.some(user =>
      user.phone && user.phone.replace(/\D/g, "") === phoneDigitsWithCode
    );
    if (phoneExists) {
      elements.registerMessage.textContent = "Ese teléfono ya está asociado a una cuenta registrada.";
      return;
    }
  }
  if (!zone) {
    elements.registerMessage.textContent = "Escribe tu zona o colonia habitual.";
    return;
  }
  const posibleDuplicado = role === "seller" && existingUsers.some(user => {
    if (user.role !== "seller" || !hasCoordinates(user)) return false;
    const distance = distanceBetweenCoordinates(location, user);
    return distance !== null && distance <= 0.02;
  });
  pendingRegistration = {
    otpCode: null,
    user: {
      id: makeId("user"),
      name,
      identity,
      password,
      phone: registrationPhone || `${callingCode}${phoneDigits}`,
      role,
      zone,
      latitude,
      longitude,
      businessReference: role === "seller" ? businessReference : "",
      businessEvidence: role === "seller" ? registrationEvidenceData : "",
      posible_duplicado: posibleDuplicado,
      available: true
    }
  };
  resetOtpResendCooldown();
  elements.otpMessage.textContent = "";
  elements.otpForm.reset();
  elements.otpNotice.textContent = "Enviando código a tu correo...";
  elements.registerForm.hidden = true;
  elements.otpStep.hidden = false;
  $(".auth-tabs").hidden = true;
  elements.otpCode.focus();
  await sendRegistrationOtp();
}

function generateOtp() {
  if (globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function") {
    const value = new Uint32Array(1);
    globalThis.crypto.getRandomValues(value);
    return String(value[0] % 1000000).padStart(6, "0");
  }
  return String(Math.floor(Math.random() * 1000000)).padStart(6, "0");
}

async function sendRegistrationOtp() {
  if (!pendingRegistration || otpSendInProgress || Date.now() < otpResendAvailableAt) return false;
  const registration = pendingRegistration;
  const requestId = ++otpSendRequestId;
  otpSendInProgress = true;
  registration.otpCode = null;
  elements.otpCode.value = "";
  elements.otpCode.disabled = true;
  elements.otpForm.querySelector('button[type="submit"]').disabled = true;
  elements.otpResendButton.disabled = true;
  elements.otpNotice.textContent = "Enviando código a tu correo...";
  elements.otpMessage.textContent = "";
  try {
    if (!emailJsReady || !globalThis.emailjs || typeof emailjs.send !== "function") {
      throw new Error("El servicio de correo no está disponible.");
    }
    const generatedOtp = generateOtp();
    registration.otpCode = generatedOtp;
    await emailjs.send("service_cc2uhka", "template_xq67b9e", {
      to_email: registration.user.identity,
      to_name: registration.user.name,
      otp_code: generatedOtp
    });
    if (pendingRegistration !== registration || requestId !== otpSendRequestId) return false;
    elements.otpNotice.textContent = `Hemos enviado un código de 6 dígitos a ${registration.user.identity}. Revisa tu bandeja de entrada o spam.`;
    startOtpResendCooldown();
    return true;
  } catch {
    if (pendingRegistration === registration && requestId === otpSendRequestId) {
      registration.otpCode = null;
      elements.otpNotice.textContent = "";
      elements.otpMessage.textContent = "No pudimos enviar el código. Revisa tu conexión e inténtalo nuevamente.";
      elements.otpResendButton.disabled = false;
    }
    return false;
  } finally {
    if (requestId === otpSendRequestId) {
      otpSendInProgress = false;
      if (pendingRegistration === registration) {
        elements.otpCode.disabled = false;
        elements.otpForm.querySelector('button[type="submit"]').disabled = !registration.otpCode;
      }
    }
  }
}

function startOtpResendCooldown() {
  window.clearInterval(otpResendInterval);
  otpResendAvailableAt = Date.now() + 30000;
  const updateButton = () => {
    const secondsRemaining = Math.ceil((otpResendAvailableAt - Date.now()) / 1000);
    if (secondsRemaining <= 0) {
      window.clearInterval(otpResendInterval);
      otpResendInterval = 0;
      elements.otpResendButton.disabled = false;
      elements.otpResendButton.textContent = "Reenviar código";
      return;
    }
    elements.otpResendButton.disabled = true;
    elements.otpResendButton.textContent = `Reenviar código (${secondsRemaining} s)`;
  };
  updateButton();
  otpResendInterval = window.setInterval(updateButton, 1000);
}

function resetOtpResendCooldown() {
  window.clearInterval(otpResendInterval);
  otpResendInterval = 0;
  otpResendAvailableAt = 0;
  elements.otpResendButton.disabled = false;
  elements.otpResendButton.textContent = "Reenviar código";
}

async function submitOtpVerification(event) {
  event.preventDefault();
  if (!pendingRegistration || !pendingRegistration.otpCode) {
    elements.otpMessage.textContent = "Primero envía correctamente el código a tu correo.";
    return;
  }
  if (elements.otpCode.value !== pendingRegistration.otpCode) {
    elements.otpMessage.textContent = "El código no coincide. Revisa el aviso e inténtalo de nuevo.";
    return;
  }
  const registration = pendingRegistration;
  let user;
  try {
    const hashedPassword = await hashPassword(registration.user.password);
    user = {
      ...registration.user,
      password: hashedPassword,
      verified: registration.user.role !== "seller"
    };
    await saveUser(user, true);
  } catch (error) {
    reportSupabaseError(error, elements.otpMessage, "No se pudo guardar la cuenta en Supabase");
    return;
  }
  const publicUser = { ...user };
  delete publicUser.password;
  users = [...users, publicUser];
  if (!persistSession(publicUser)) {
    elements.otpMessage.textContent = "La cuenta se creó, pero no se pudo guardar la sesión.";
    return;
  }
  currentUser = publicUser;
  savedSession = publicUser.id;
  pendingRegistration = null;
  resetOtpResendCooldown();
  elements.registerForm.reset();
  elements.registerForm.elements.role.value = "buyer";
  updateSellerEvidenceVisibility();
  elements.registerForm.elements.latitude.value = "";
  elements.registerForm.elements.longitude.value = "";
  if (registrationMap && registrationMarker.current) {
    registrationMap.removeLayer(registrationMarker.current);
    registrationMarker.current = null;
  }
  elements.currentZone.value = publicUser.zone;
  updateZoneOptions();
  updateAccountUI();
  renderCatalog();
  updateWeather();
  closeDialog(elements.authDialog);
  showToast(publicUser.role === "seller"
    ? "¡Registro verificado! Tu perfil de vendedor está pendiente de aprobación."
    : `¡Perfil verificado! Bienvenido, ${publicUser.name}.`);
}

function showLoginError(message) {
  elements.loginMessage.textContent = message;
}

async function submitLogin(event) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const email = String(data.get("identity") || "").trim().toLocaleLowerCase("es-MX");
  const password = String(data.get("password") || "");
  try {
    const { data: row, error } = await supabase.from("users")
      .select("id,name,email,password,role,verified,zone,created_at")
      .eq("email", email)
      .maybeSingle();
    if (error) throw error;
    if (!row || !(await verifyPassword(password, row.password))) {
      showLoginError("No encontramos esa cuenta. Revisa tus datos o regístrate.");
      return;
    }
    if (!String(row.password).startsWith("pbkdf2$")) {
      const hashedPassword = await hashPassword(password);
      const { error: updateError } = await supabase.from("users")
        .update({ password: hashedPassword }).eq("id", row.id);
      if (updateError) throw updateError;
    }
    const user = decodeUser(row);
    delete user.password;
    elements.loginForm.reset();
    startSession(user);
  } catch (error) {
    reportSupabaseError(error, elements.loginMessage, "No se pudo iniciar sesión con Supabase");
  }
}

function sellerProducts() {
  if (!currentUser || currentUser.role !== "seller") return [];
  return products.filter(product => product.sellerId === currentUser.id);
}

function renderSellerProducts() {
  const ownProducts = sellerProducts();
  if (ownProducts.length === 0) {
    elements.sellerList.innerHTML = '<div class="empty-state"><span>🍋</span><h3>Tu menú empieza aquí</h3><p>Agrega tu primera publicación para que tu colonia te encuentre.</p></div>';
    return;
  }
  elements.sellerList.innerHTML = ownProducts.map(product => `
    <article class="seller-item">
      <div><strong>${escapeHtml(product.name)}</strong><p>${escapeHtml(product.zone)} · ${escapeHtml(product.category)} · ${escapeHtml(productPrice(product))}</p>
        ${ratingSummaryMarkup(product.id)}
      </div>
      <div class="seller-item-actions">
        <button type="button" data-seller-reviews="${escapeHtml(product.id)}">Ver opiniones</button>
        <button type="button" data-edit-product="${escapeHtml(product.id)}">Editar</button>
        <button class="delete-button" type="button" data-delete-product="${escapeHtml(product.id)}">Eliminar</button>
      </div>
    </article>`).join("");
}

function escrowPaymentLabel(order) {
  return order.escrowStatus === "released" ? "Pago liberado" : "Pago retenido";
}

function canOpenOrderChat(order) {
  return Boolean(currentUser && order &&
    (order.buyerId === currentUser.id || order.sellerId === currentUser.id));
}

function renderSellerOrders() {
  elements.sellerOrders.innerHTML = sellerOrders.length ? sellerOrders.map(order => `
    <article class="order-summary">
      <div class="order-summary-heading"><strong>${escapeHtml(order.folio)}</strong><span>${escapeHtml(escrowPaymentLabel(order))}</span></div>
      <p>${escapeHtml(order.productName)} · ${escapeHtml(CURRENCY.format(Number(order.amount) || 0))}</p>
      <small>Comprador: ${escapeHtml(order.buyerName)} · ${escapeHtml(order.deliveryMethod)}</small>
      <small>Pedido: ${escapeHtml(order.status)} · ${escapeHtml(order.paymentMethod)}</small>
      <div class="seller-item-actions"><button type="button" data-order-chat="${escapeHtml(order.id)}">Abrir chat</button></div>
    </article>`).join("") : '<div class="empty-state"><span>🧾</span><h3>Aún no has recibido pedidos</h3></div>';
}

async function loadSellerOrders() {
  if (!currentUser || currentUser.role !== "seller") return;
  elements.sellerOrdersMessage.textContent = "";
  try {
    const { data, error } = await supabase.from("orders").select("*")
      .eq("seller_id", currentUser.id)
      .order("created_at", { ascending: false });
    if (error) throw error;
    sellerOrders = (data || []).map(fromOrderRow);
    renderSellerOrders();
  } catch (error) {
    reportSupabaseError(error, elements.sellerOrdersMessage, "No se pudieron cargar los pedidos recibidos");
  }
}

function setProductDeliveryFields() {
  const delivery = elements.productForm.elements.delivery.value;
  const needsLocal = delivery === "local" || delivery === "both";
  const needsDelivery = delivery === "delivery" || delivery === "both";
  elements.localFields.hidden = !needsLocal;
  $("#delivery-radius-field").hidden = !needsDelivery;
  const address = elements.productForm.elements.address;
  elements.productForm.elements.deliveryRadiusKm.required = needsDelivery;
  address.required = needsLocal;
  if (needsLocal) {
    window.setTimeout(() => {
      if (productMap) productMap.invalidateSize();
    }, 60);
  }
}

function addMenuItemRow(item = {}) {
  const row = document.createElement("div");
  row.className = "menu-item-row";
  row.innerHTML = `
    <input type="text" name="menuName" maxlength="70" aria-label="Nombre del ítem del menú" placeholder="Ej. Sabor o tamaño" value="${escapeHtml(item.name || "")}">
    <input type="number" name="menuPrice" min="1" step="0.5" aria-label="Precio del ítem del menú" placeholder="Precio" value="${item.price ? escapeHtml(item.price) : ""}">
    <button class="remove-menu-item" type="button" aria-label="Quitar ítem">×</button>`;
  $(".remove-menu-item", row).addEventListener("click", () => row.remove());
  elements.menuItems.append(row);
}

function resetProductForm() {
  elements.productForm.reset();
  elements.productForm.elements.productId.value = "";
  elements.productForm.elements.delivery.value = "local";
  elements.productForm.elements.latitude.value = "";
  elements.productForm.elements.longitude.value = "";
  elements.productForm.elements.address.value = "";
  elements.menuItems.replaceChildren();
  elements.productMessage.textContent = "";
  setProductDeliveryFields();
  if (productMap) {
    if (productMarker.current) {
      productMap.removeLayer(productMarker.current);
      productMarker.current = null;
    }
    const center = getCoordinates(currentUser && currentUser.zone || currentZone(), currentUser);
    productMap.setView([center.latitude, center.longitude], 14);
  }
}

function initializeProductMap(product = null) {
  if (!hasLeaflet()) return;
  const container = $("#product-map");
  if (!productMap) {
    const center = product ? getCoordinates(product.zone, product) :
      getCoordinates(currentUser && currentUser.zone || currentZone(), currentUser);
    productMap = makeMap(container, center, 14);
    if (productMap) mapClickToHiddenFields(productMap, productMarker, elements.productForm);
  }
  if (!productMap) return;
  const center = product ? getCoordinates(product.zone, product) :
    getCoordinates(currentUser && currentUser.zone || currentZone(), currentUser);
  productMap.setView([center.latitude, center.longitude], 14);
  if (product && hasCoordinates(product)) {
    setMapMarker(productMap, productMarker, product.latitude, product.longitude);
  } else if (productMarker.current) {
    productMap.removeLayer(productMarker.current);
    productMarker.current = null;
  }
  window.setTimeout(() => productMap && productMap.invalidateSize(), 60);
}

function openNewProduct() {
  if (!currentUser || currentUser.role !== "seller") {
    openAuth("register");
    elements.registerForm.elements.role.value = "seller";
    updateSellerEvidenceVisibility();
    return;
  }
  if (!sellerIsApproved(currentUser)) {
    showToast("Tu cuenta debe ser aprobada antes de publicar.");
    return;
  }
  resetProductForm();
  $("#product-dialog-title").textContent = "Nueva publicación";
  openDialog(elements.productDialog);
  window.setTimeout(() => initializeProductMap(), 100);
}

function openEditProduct(productId) {
  const product = products.find(item => item.id === productId && currentUser && item.sellerId === currentUser.id);
  if (!product) {
    showToast("No se encontró esa publicación.");
    return;
  }
  resetProductForm();
  $("#product-dialog-title").textContent = "Editar publicación";
  elements.productForm.elements.productId.value = product.id;
  elements.productForm.elements.name.value = product.name;
  elements.productForm.elements.category.value = product.category;
  elements.productForm.elements.price.value = product.price;
  elements.productForm.elements.description.value = product.description;
  elements.productForm.elements.delivery.value = product.delivery;
  elements.productForm.elements.deliveryRadiusKm.value = String(deliveryRadius(product));
  elements.productForm.elements.address.value = product.address || "";
  elements.productForm.elements.latitude.value = Number.isFinite(Number(product.latitude)) ? product.latitude : "";
  elements.productForm.elements.longitude.value = Number.isFinite(Number(product.longitude)) ? product.longitude : "";
  (product.menu || []).forEach(item => addMenuItemRow(item));
  setProductDeliveryFields();
  openDialog(elements.productDialog);
  window.setTimeout(() => initializeProductMap(product), 100);
}

function readProductMenu() {
  const names = $$('input[name="menuName"]', elements.menuItems);
  const prices = $$('input[name="menuPrice"]', elements.menuItems);
  const menu = [];
  for (let index = 0; index < names.length; index += 1) {
    const name = names[index].value.trim();
    const price = Number(prices[index].value);
    if (!name && !prices[index].value) continue;
    if (!name || !Number.isFinite(price) || price <= 0) {
      throw new Error("Completa el nombre y un precio válido de cada ítem del menú.");
    }
    menu.push({ name, price });
  }
  return menu;
}

async function submitProduct(event) {
  event.preventDefault();
  if (!currentUser || currentUser.role !== "seller") {
    elements.productMessage.textContent = "Inicia sesión con una cuenta de vendedor para publicar.";
    return;
  }
  if (!sellerIsApproved(currentUser)) {
    elements.productMessage.textContent = "Tu cuenta debe ser aprobada por un administrador antes de publicar.";
    return;
  }
  const form = elements.productForm;
  const data = new FormData(form);
  const delivery = String(data.get("delivery"));
  const needsLocal = delivery === "local" || delivery === "both";
  const deliveryRadiusValue = Number(data.get("deliveryRadiusKm"));
  const needsDelivery = delivery === "delivery" || delivery === "both";
  let menu;
  try {
    menu = readProductMenu();
  } catch (error) {
    elements.productMessage.textContent = error.message;
    return;
  }
  const latitude = String(data.get("latitude") || "");
  const longitude = String(data.get("longitude") || "");
  if (needsLocal && (!data.get("address") || !latitude || !longitude)) {
    elements.productMessage.textContent = "Para publicar con entrega en local, agrega la dirección y marca el punto exacto en el mapa.";
    return;
  }
  if (needsDelivery && ![2, 5, 8, 12, 15].includes(deliveryRadiusValue)) {
    elements.productMessage.textContent = "Selecciona un radio de entrega válido.";
    return;
  }
  const existingId = String(data.get("productId") || "");
  const existing = products.find(product => product.id === existingId && product.sellerId === currentUser.id);
  if (!existing) {
    let activeProducts;
    try {
      const { data: sellerProducts, error } = await supabase.from("products")
        .select("id").eq("seller_id", currentUser.id).limit(5);
      if (error) throw error;
      activeProducts = sellerProducts || [];
    } catch (error) {
      reportSupabaseError(error, elements.productMessage, "No se pudo comprobar el límite de publicaciones");
      return;
    }
    if (activeProducts.length >= 5) {
      elements.productMessage.textContent = "Ya tienes 5 publicaciones activas, el máximo permitido por vendedor.";
      return;
    }
  }
  const nextProduct = {
    id: existing ? existing.id : makeId("product"),
    sellerId: currentUser.id,
    sellerName: currentUser.name,
    name: String(data.get("name")).trim(),
    category: String(data.get("category")),
    price: Number(data.get("price")),
    description: String(data.get("description")).trim(),
    delivery,
    deliveryRadiusKm: needsDelivery ? deliveryRadiusValue : null,
    address: needsLocal ? String(data.get("address")).trim() : "",
    zone: currentUser.zone,
    latitude: needsLocal ? Number(latitude) : null,
    longitude: needsLocal ? Number(longitude) : null,
    emoji: existing ? existing.emoji : "🍽️",
    imageTone: existing ? existing.imageTone : "image-orange",
    menu
  };
  const nextProducts = existing
    ? products.map(product => product.id === existing.id ? nextProduct : product)
    : [nextProduct, ...products];
  try {
    await saveProduct(nextProduct);
  } catch (error) {
    reportSupabaseError(error, elements.productMessage, "No se pudo guardar la publicación en Supabase");
    return;
  }
  products = nextProducts;
  closeDialog(elements.productDialog);
  renderCatalog();
  renderSellerProducts();
  showToast(existing ? "Publicación actualizada." : "¡Tu publicación ya está en AntojoLocal!");
}

async function deleteProduct(productId) {
  const product = products.find(item => item.id === productId && currentUser && item.sellerId === currentUser.id);
  if (!product) {
    showToast("No se encontró esa publicación.");
    return;
  }
  if (!window.confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return;
  try {
    const { error } = await supabase.from("products").delete().eq("id", productId).eq("seller_id", currentUser.id);
    if (error) throw error;
  } catch (error) {
    reportSupabaseError(error, null, "No se pudo eliminar la publicación");
    return;
  }
  products = products.filter(item => item.id !== productId);
  renderSellerProducts();
  renderCatalog();
  showToast("Publicación eliminada.");
}

async function updateSellerAvailability(available) {
  if (!currentUser || currentUser.role !== "seller") return;
  if (!sellerIsApproved(currentUser)) return;
  const previous = currentUser.available;
  const updatedUser = { ...currentUser, available };
  try {
    await saveUser(updatedUser);
  } catch (error) {
    elements.sellerAvailability.checked = previous !== false;
    reportSupabaseError(error, null, "No se pudo actualizar la disponibilidad");
    return;
  }
  currentUser = updatedUser;
  users = users.map(user => user.id === currentUser.id ? currentUser : user);
  elements.sellerStatusLabel.textContent = available ? "Disponible ahora" : "Cerrado por hoy";
  elements.sellerStatusLabel.style.color = available ? "" : "#8b7971";
  renderCatalog();
  showToast(available ? "Tu puesto aparece disponible." : "Tu puesto aparece cerrado por hoy.");
}

function buildOrderPanel(product, available) {
  const offersDelivery = productOffersDelivery(product);
  const radius = deliveryRadius(product);
  const distance = productDistance(product);
  const outOfRange = distance === null || distance > radius;
  const distanceText = distance === null ? "Distancia no disponible" : `A ${distance.toFixed(1)} km de ti`;
  const deliveryOption = offersDelivery ? `
    <label class="order-choice">
      <input type="radio" name="order-method" value="delivery" ${outOfRange || !available ? "disabled" : ""}>
      <span><strong>A domicilio</strong><small>Entrega hasta ${radius} km · ${escapeHtml(distanceText)}</small></span>
    </label>` : "";
  const rangeMessage = offersDelivery && outOfRange
    ? `<p class="delivery-warning">${distance === null ? "No se pudo calcular tu distancia. " : ""}Fuera del rango de entrega de este vendedor. Recoge en punto.</p>`
    : "";
  return `
    <section class="order-panel" aria-label="Opciones de pedido">
      <h3 class="detail-section-title">Haz tu pedido</h3>
      ${deliveryOption}
      <label class="order-choice">
        <input type="radio" name="order-method" value="pickup" checked>
        <span><strong>Recoger en punto</strong><small>${escapeHtml(product.address || product.zone)}</small></span>
      </label>
      ${rangeMessage}
      <button class="button button-primary button-full" type="button" data-start-order="${escapeHtml(product.id)}" ${available ? "" : "disabled"}>${available ? "Continuar con pedido" : "Vendedor cerrado por hoy"}</button>
    </section>`;
}

function buildDetailContent(product) {
  const seller = sellerFor(product);
  const sellerName = seller ? seller.name : product.sellerName || "Vendedor local";
  const menu = Array.isArray(product.menu) ? product.menu : [];
  const available = sellerIsAvailable(seller);
  const hasLocation = ["local", "both"].includes(product.delivery) && hasCoordinates(product);
  const verifiedBadge = seller && seller.verified ? '<span class="verified-badge" aria-label="Perfil verificado" title="Perfil verificado">Perfil verificado ✓</span>' : "";
  const menuHtml = menu.length ? `
    <h3 class="detail-section-title">Menú</h3>
    ${menu.map(item => `<div class="detail-menu-row"><span>${escapeHtml(item.name)}</span><strong>${escapeHtml(CURRENCY.format(Number(item.price) || 0))}</strong></div>`).join("")}` : "";
  const locationHtml = hasLocation ? `
    <h3 class="detail-section-title">Punto de venta</h3>
    <p class="detail-address">${escapeHtml(product.address || product.zone)}</p>
    <div class="detail-map" id="detail-map" aria-label="Mapa del local"></div>` : "";
  const orderPanel = buildOrderPanel(product, available);
  const reviewsHtml = buildProductReviews(product);
  return `
    <div class="detail-hero ${escapeHtml(product.imageTone || "image-orange")}">${escapeHtml(product.emoji || "🍽️")}</div>
    <div class="detail-body">
      <span class="eyebrow">${escapeHtml(product.category || "Antojito")} · ${escapeHtml(product.zone)}</span>
      <div class="detail-title-row"><h2 id="detail-title">${escapeHtml(product.name)}</h2><strong class="product-price">${escapeHtml(productPrice(product))}</strong></div>
      <div class="detail-meta"><span>${escapeHtml(deliveryText(product.delivery))}</span><span>${available ? "Disponible ahora" : "Cerrado por hoy"}</span><span>Por ${escapeHtml(sellerName)}${verifiedBadge}</span></div>
      <p class="detail-description">${escapeHtml(product.description)}</p>
      ${menuHtml}${orderPanel}${reviewsHtml}${locationHtml}
      <button class="button button-outline button-full report-product-button" type="button" data-report-product="${escapeHtml(product.id)}">Denunciar publicación / vendedor</button>
    </div>`;
}

function buildProductReviews(product) {
  const reviews = reviewsForProduct(product.id).sort((left, right) =>
    String(right.created_at || "").localeCompare(String(left.created_at || ""))
  );
  const summary = productRatingSummary(product.id);
  const canReview = isBuyerAccount(currentUser) && currentUser.id !== product.sellerId;
  const reviewForm = canReview ? `
    <form class="product-review-form" data-review-product="${escapeHtml(product.id)}">
      <fieldset class="rating-selector">
        <legend>Tu calificación</legend>
        <div class="rating-options">
          ${[1, 2, 3, 4, 5].map(rating => `
            <label class="rating-choice">
              <input type="radio" name="rating" value="${rating}" required>
              <span aria-label="${rating} ${rating === 1 ? "estrella" : "estrellas"}">${"★".repeat(rating)}<small>${rating}</small></span>
            </label>`).join("")}
        </div>
      </fieldset>
      <label>Tu experiencia<textarea name="comment" rows="3" maxlength="1000" minlength="5" required placeholder="Cuéntanos cómo te fue"></textarea></label>
      <p class="form-message" data-review-message role="status"></p>
      <button class="button button-primary button-full" type="submit">Publicar reseña</button>
    </form>` : currentUser && isBuyerAccount(currentUser)
    ? '<p class="form-message">No puedes publicar una reseña en tu propia publicación.</p>'
    : currentUser
    ? '<p class="form-message">Las reseñas están disponibles para compradores.</p>'
    : '<p class="form-message">Inicia sesión como comprador para publicar una reseña.</p>';
  const reviewsList = reviews.length ? reviews.map(review => `
    <article class="product-review">
      <div class="product-review-heading"><strong>${escapeHtml(review.buyer_name || "Comprador")}</strong><span>${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))} <small>${escapeHtml(review.rating)}/5</small></span></div>
      <p>${escapeHtml(review.comment || "")}</p>
      <time datetime="${escapeHtml(review.created_at || "")}">${escapeHtml(formatReviewDate(review.created_at))}</time>
    </article>`).join("") : '<p class="empty-reviews">Aún no hay opiniones para esta publicación.</p>';
  return `
    <section class="product-reviews" aria-labelledby="product-reviews-title">
      <h3 class="detail-section-title" id="product-reviews-title">Opiniones y calificación</h3>
      <p class="review-average">${summary.count ? `★ ${summary.average.toFixed(1)} de 5 · ${summary.count} ${summary.count === 1 ? "opinión" : "opiniones"}` : "Sin opiniones todavía"}</p>
      ${reviewForm}
      <div class="product-review-list">${reviewsList}</div>
    </section>`;
}

function formatReviewDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
}

function openProductDetail(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) {
    showToast("Este antojito ya no está disponible.");
    return;
  }
  if (detailMap) {
    detailMap.remove();
    detailMap = null;
  }
  activeDetailProductId = product.id;
  elements.detailContent.innerHTML = buildDetailContent(product);
  openDialog(elements.detailDialog);
  if (["local", "both"].includes(product.delivery) && hasCoordinates(product)) {
    window.setTimeout(() => {
      if (!elements.detailDialog.open || !hasLeaflet()) return;
      detailMap = makeMap($("#detail-map", elements.detailContent), product, 15);
      if (detailMap) {
        window.L.marker([Number(product.latitude), Number(product.longitude)]).addTo(detailMap)
          .bindPopup(escapeHtml(product.name)).openPopup();
        window.setTimeout(() => detailMap && detailMap.invalidateSize(), 50);
      }
    }, 100);
  }
}

async function startOrder(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) {
    showToast("Este antojito ya no está disponible.");
    return;
  }
  if (!sellerIsAvailable(sellerFor(product))) {
    showToast("Este vendedor está cerrado por hoy.");
    return;
  }
  const selectedMethod = $('input[name="order-method"]:checked', elements.detailContent);
  if (!selectedMethod) {
    showToast("Selecciona cómo quieres recibir tu pedido.");
    return;
  }
  if (selectedMethod.value === "pickup") {
    closeDialog(elements.detailDialog);
    if (!currentUser) {
      pendingGuestPickupProductId = product.id;
      elements.guestEmailForm.reset();
      elements.guestEmailMessage.textContent = "";
      openDialog(elements.guestEmailDialog);
      return;
    }
    const order = await saveOrder(product, "Recoger en punto", "Pago al recoger");
    if (!order) return;
    openTicket(order);
    return;
  }
  const distance = productDistance(product);
  if (!productOffersDelivery(product) || distance === null || distance > deliveryRadius(product)) {
    showToast("Fuera del rango de entrega de este vendedor. Recoge en punto.");
    elements.detailContent.innerHTML = buildDetailContent(product);
    return;
  }
  currentCheckoutProductId = product.id;
  elements.checkoutSummary.textContent = `${product.name} · ${productPrice(product)}`;
  elements.checkoutMessage.textContent = "";
  elements.checkoutForm.reset();
  const buyerEmailInput = elements.checkoutForm.elements.buyerEmail;
  elements.checkoutBuyerEmailField.hidden = Boolean(currentUser);
  buyerEmailInput.required = !currentUser;
  buyerEmailInput.value = currentUser ? currentUser.email || currentUser.identity || "" : "";
  elements.speiReference.textContent = makeSpeiReference();
  updatePaymentFields();
  closeDialog(elements.detailDialog);
  openDialog(elements.checkoutDialog);
}

function makeSpeiReference() {
  const random = globalThis.crypto && typeof globalThis.crypto.getRandomValues === "function"
    ? globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
    : Math.floor(Math.random() * 1000000000);
  return `AL-${String(random).padStart(9, "0").slice(-9)}`;
}

function updatePaymentFields() {
  const method = new FormData(elements.checkoutForm).get("paymentMethod");
  const card = method === "card";
  const spei = method === "spei";
  elements.cardPaymentFields.hidden = !card;
  elements.speiPaymentFields.hidden = !spei;
  elements.walletPaymentFields.hidden = method !== "wallet";
  ["cardNumber", "cardExpiry", "cardCvv"].forEach(name => {
    elements.checkoutForm.elements[name].required = card;
  });
}

async function saveOrder(product, deliveryMethod, paymentMethod, cardLast4 = "", buyerEmailOverride = "", errorTarget = null) {
  const seller = sellerFor(product);
  const id = makeId("order");
  const order = {
    id,
    folio: `#AL-${id.slice(-8).toUpperCase()}`,
    buyerId: currentUser ? currentUser.id : null,
    buyerName: currentUser ? currentUser.name : "Invitado",
    buyerEmail: currentUser ? currentUser.email || currentUser.identity || "" : buyerEmailOverride.trim(),
    productId: product.id,
    productName: product.name,
    sellerId: product.sellerId,
    sellerName: seller ? seller.name : product.sellerName || "Vendedor local",
    amount: Number(product.price) || 0,
    deliveryMethod,
    paymentMethod,
    status: "pending",
    escrowStatus: "held",
    quantity: 1,
    createdAt: new Date().toISOString(),
    reference: paymentMethod === "Transferencia SPEI" ? elements.speiReference.textContent : ""
  };
  try {
    const { error } = await supabase.from("orders").insert(toOrderRow({ ...order, cardLast4 }));
    if (error) throw error;
  } catch (error) {
    reportSupabaseError(error, errorTarget, "No se pudo guardar el pedido en Supabase");
    return null;
  }
  if (order.reference) {
    const message = {
      id: crypto.randomUUID(),
      order_id: order.id,
      sender_id: currentUser ? currentUser.id : "",
      sender_name: "AntojoLocal",
      message: `Referencia SPEI: ${order.reference}`,
      created_at: order.createdAt
    };
    try {
      const { error: messageError } = await supabase.from("order_messages").insert(message);
      if (messageError) throw messageError;
    } catch (error) {
      reportSupabaseError(error, errorTarget, "El pedido se guardó, pero no se pudo guardar su referencia SPEI");
    }
  }
  orders = [order, ...orders];
  order.ticketSent = await sendPurchaseTicket(order);
  return order;
}

async function sendPurchaseTicket(order) {
  if (!emailJsReady || !globalThis.emailjs || typeof emailjs.send !== "function" || !order.buyerEmail) {
    return false;
  }
  const fecha = new Date(order.createdAt).toLocaleString("es-MX", {
    dateStyle: "medium",
    timeStyle: "short"
  });
  try {
    await emailjs.send("service_cc2uhka", "template_3bykq6r", {
      to_email: order.buyerEmail,
      to_name: order.buyerName,
      folio: order.folio,
      fecha,
      productos: `${order.quantity} × ${order.productName}`,
      modalidad: order.deliveryMethod,
      pago_metodo: order.paymentMethod,
      estado_pago: "Retenido en garantía hasta confirmar recepción",
      total: CURRENCY.format(Number(order.amount) || 0)
    });
    return true;
  } catch (error) {
    console.error("No se pudo enviar el ticket de compra por EmailJS.", error);
    return false;
  }
}

function openTicket(order) {
  elements.ticketContent.innerHTML = `
    <div class="order-summary-heading"><strong>${escapeHtml(order.folio)}</strong><span>${escapeHtml(CURRENCY.format(Number(order.amount) || 0))}</span></div>
    <p>${escapeHtml(order.quantity || 1)} × ${escapeHtml(order.productName)}</p>
    <small>Fecha: ${escapeHtml(new Date(order.createdAt).toLocaleString("es-MX"))}</small>
    <small>Modalidad: ${escapeHtml(order.deliveryMethod)}</small>
    <small>Pago: ${escapeHtml(order.paymentMethod)}</small>
    <small>Estado del pago: ${order.escrowStatus === "released" ? "Pago liberado" : "Pago retenido"}</small>
    <small>Comprador: ${escapeHtml(order.buyerName)} · ${escapeHtml(order.buyerEmail)}</small>`;
  elements.ticketEmailStatus.textContent = order.ticketSent === true
    ? `Ticket enviado a ${order.buyerEmail}.`
    : order.ticketSent === false
      ? `No se pudo enviar el ticket a ${order.buyerEmail}. Puedes volver a consultarlo aquí.`
      : `Ticket de compra para ${order.buyerEmail}.`;
  openDialog(elements.ticketDialog);
}

async function submitGuestPickupEmail(event) {
  event.preventDefault();
  const buyerEmail = String(new FormData(elements.guestEmailForm).get("buyerEmail") || "").trim();
  const product = products.find(item => item.id === pendingGuestPickupProductId);
  if (!product || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    elements.guestEmailMessage.textContent = "Escribe un correo válido y vuelve a intentarlo.";
    return;
  }
  const order = await saveOrder(
    product,
    "Recoger en punto",
    "Pago al recoger",
    "",
    buyerEmail,
    elements.guestEmailMessage
  );
  if (!order) return;
  pendingGuestPickupProductId = null;
  closeDialog(elements.guestEmailDialog);
  openTicket(order);
}

async function submitCheckout(event) {
  event.preventDefault();
  const product = products.find(item => item.id === currentCheckoutProductId);
  if (!product) {
    elements.checkoutMessage.textContent = "Este antojito ya no está disponible.";
    return;
  }
  const distance = productDistance(product);
  if (!productOffersDelivery(product) || distance === null || distance > deliveryRadius(product)) {
    elements.checkoutMessage.textContent = "Fuera del rango de entrega de este vendedor. Elige recoger en punto.";
    return;
  }
  const data = new FormData(elements.checkoutForm);
  const method = String(data.get("paymentMethod") || "");
  const methodNames = {
    card: "Tarjeta de crédito/débito",
    spei: "Transferencia SPEI",
    wallet: "Billetera digital"
  };
  if (method === "card") {
    const cardNumber = String(data.get("cardNumber") || "").replace(/\D/g, "");
    const expiry = /^(\d{2})\/(\d{2})$/.exec(String(data.get("cardExpiry") || "").trim());
    const cvv = String(data.get("cardCvv") || "").trim();
    if (cardNumber.length !== 16) {
      elements.checkoutMessage.textContent = "La tarjeta debe tener exactamente 16 dígitos.";
      return;
    }
    if (!expiry || Number(expiry[1]) < 1 || Number(expiry[1]) > 12) {
      elements.checkoutMessage.textContent = "Escribe un vencimiento válido en formato MM/AA.";
      return;
    }
    const expiryYear = 2000 + Number(expiry[2]);
    const now = new Date();
    if (expiryYear < now.getFullYear() ||
      expiryYear === now.getFullYear() && Number(expiry[1]) < now.getMonth() + 1) {
      elements.checkoutMessage.textContent = "La tarjeta está vencida.";
      return;
    }
    if (!/^\d{3,4}$/.test(cvv)) {
      elements.checkoutMessage.textContent = "El CVV debe tener 3 o 4 dígitos.";
      return;
    }
  } else if (!["spei", "wallet"].includes(method)) {
    elements.checkoutMessage.textContent = "Selecciona un método de pago válido.";
    return;
  }
  if (!sellerIsAvailable(sellerFor(product))) {
    elements.checkoutMessage.textContent = "Este vendedor está cerrado por hoy.";
    return;
  }
  const cardLast4 = method === "card"
    ? String(data.get("cardNumber") || "").replace(/\D/g, "").slice(-4)
    : "";
  const buyerEmail = currentUser
    ? currentUser.email || currentUser.identity || ""
    : String(data.get("buyerEmail") || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    elements.checkoutMessage.textContent = "Escribe un correo válido para recibir el ticket.";
    return;
  }
  const order = await saveOrder(product, "A domicilio", methodNames[method], cardLast4, buyerEmail, elements.checkoutMessage);
  if (!order) return;
  currentCheckoutProductId = null;
  closeDialog(elements.checkoutDialog);
  openTicket(order);
  showToast(`Pedido ${order.folio} confirmado.`);
}

async function openOrderChat(orderId) {
  const order = orders.concat(sellerOrders).find(item => item.id === orderId);
  if (!canOpenOrderChat(order)) {
    showToast("No tienes acceso a la conversación de este pedido.");
    return;
  }
  activeChatOrderId = order.id;
  chatRequestNumber += 1;
  const requestNumber = chatRequestNumber;
  elements.chatTitle.textContent = `Chat · ${order.folio}`;
  elements.chatOrderLabel.textContent = `${order.productName} · ${order.buyerId === currentUser.id ? `Vendedor: ${order.sellerName}` : `Comprador: ${order.buyerName}`}`;
  elements.chatMessage.textContent = "";
  elements.chatForm.reset();
  elements.chatMessages.innerHTML = "";
  openDialog(elements.chatDialog);
  await loadOrderChatMessages(order.id, requestNumber);
  if (activeChatOrderId === order.id && !chatRefreshInterval) {
    chatRefreshInterval = window.setInterval(() => loadOrderChatMessages(order.id, requestNumber), 3500);
  }
}

async function loadOrderChatMessages(orderId, requestNumber) {
  if (activeChatOrderId !== orderId || requestNumber !== chatRequestNumber || !currentUser) return;
  try {
    const { data, error } = await supabase.from("order_messages")
      .select("id,order_id,sender_id,sender_name,message,created_at")
      .eq("order_id", orderId)
      .order("created_at", { ascending: true });
    if (error) throw error;
    if (activeChatOrderId !== orderId || requestNumber !== chatRequestNumber) return;
    const shouldScroll = elements.chatMessages.scrollHeight - elements.chatMessages.scrollTop - elements.chatMessages.clientHeight < 60;
    const messages = (data || []).filter(message => message.sender_name !== "AntojoLocal");
    elements.chatMessages.innerHTML = messages.length ? messages.map(message => `
      <article class="chat-message ${message.sender_id === currentUser.id ? "is-own" : ""}">
        <div class="chat-message-heading"><strong>${escapeHtml(message.sender_name || "Usuario")}</strong><time datetime="${escapeHtml(message.created_at || "")}">${escapeHtml(formatReviewDate(message.created_at))}</time></div>
        <p>${escapeHtml(message.message || "")}</p>
      </article>`).join("") : '<p class="empty-reviews">Aún no hay mensajes. Inicia la conversación.</p>';
    if (shouldScroll) elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
    elements.chatMessage.textContent = "";
  } catch (error) {
    if (activeChatOrderId !== orderId || requestNumber !== chatRequestNumber) return;
    reportSupabaseError(error, elements.chatMessage, "No se pudieron cargar los mensajes");
    window.clearInterval(chatRefreshInterval);
    chatRefreshInterval = 0;
  }
}

async function submitOrderChatMessage(event) {
  event.preventDefault();
  const order = orders.concat(sellerOrders).find(item => item.id === activeChatOrderId);
  const message = elements.chatInput.value.trim();
  if (!canOpenOrderChat(order) || !message) return;
  const submitButton = $('button[type="submit"]', elements.chatForm);
  submitButton.disabled = true;
  elements.chatMessage.textContent = "";
  const row = {
    id: crypto.randomUUID(),
    order_id: order.id,
    sender_id: currentUser.id,
    sender_name: currentUser.name,
    message,
    created_at: new Date().toISOString()
  };
  try {
    const { error } = await supabase.from("order_messages").insert(row);
    if (error) throw error;
  } catch (error) {
    submitButton.disabled = false;
    reportSupabaseError(error, elements.chatMessage, "No se pudo enviar el mensaje");
    return;
  }
  submitButton.disabled = false;
  elements.chatInput.value = "";
  await loadOrderChatMessages(order.id, chatRequestNumber);
}

async function openOrders() {
  const ordersMessage = $("#orders-message");
  ordersMessage.textContent = "";
  try {
    let rows;
    if (currentUser) {
      const [buyerResult, sellerResult] = await Promise.all([
        supabase.from("orders").select("*").eq("buyer_id", currentUser.id),
        supabase.from("orders").select("*").eq("seller_id", currentUser.id)
      ]);
      if (buyerResult.error) throw buyerResult.error;
      if (sellerResult.error) throw sellerResult.error;
      rows = [...(buyerResult.data || []), ...(sellerResult.data || [])]
        .filter((row, index, all) => all.findIndex(item => item.id === row.id) === index);
    } else {
      const { data, error } = await supabase.from("orders").select("*").eq("buyer_id", "");
      if (error) throw error;
      rows = data || [];
    }
    orders = rows.map(fromOrderRow);
    const speiIds = rows.filter(row => row.payment_method === "Transferencia SPEI").map(row => row.id);
    if (speiIds.length) {
      const { data: messages, error } = await supabase.from("order_messages")
        .select("order_id,message").in("order_id", speiIds);
      if (error) throw error;
      (messages || []).forEach(message => {
        const order = orders.find(item => item.id === message.order_id);
        const match = /^Referencia SPEI:\s*(.+)$/.exec(message.message || "");
        if (order && match) order.reference = match[1];
      });
    }
  } catch (error) {
    reportSupabaseError(error, ordersMessage, "No se pudieron cargar los pedidos de Supabase");
    openDialog(elements.ordersDialog);
    return;
  }
  const visibleOrders = orders.filter(order =>
    currentUser ? order.buyerId === currentUser.id || order.sellerId === currentUser.id : !order.buyerId
  );
  elements.ordersList.innerHTML = visibleOrders.length ? visibleOrders.map(order => {
    const isBuyer = Boolean(currentUser && order.buyerId === currentUser.id);
    const canViewTicket = isBuyer || !currentUser && !order.buyerId;
    return `
    <article class="order-summary">
      <div class="order-summary-heading"><strong>${escapeHtml(order.folio)}</strong><span>${escapeHtml(escrowPaymentLabel(order))}</span></div>
      <p>${escapeHtml(order.quantity || 1)} × ${escapeHtml(order.productName)} · ${escapeHtml(CURRENCY.format(Number(order.amount) || 0))}</p>
      <small>${escapeHtml(order.deliveryMethod)} · ${escapeHtml(order.paymentMethod)}</small>
      <small>Vendedor: ${escapeHtml(order.sellerName)}</small>
      <small>Estado del pedido: ${escapeHtml(order.status)}</small>
      ${order.reference ? `<small>Referencia: ${escapeHtml(order.reference)}</small>` : ""}
      <div class="seller-item-actions">
        ${canViewTicket ? `<button type="button" data-ticket-order="${escapeHtml(order.id)}">Ver ticket de compra</button>` : ""}
          ${canOpenOrderChat(order) ? `<button type="button" data-order-chat="${escapeHtml(order.id)}">Abrir chat</button>` : ""}
        ${isBuyer && order.escrowStatus !== "released"
          ? `<button class="admin-approve" type="button" data-confirm-receipt="${escapeHtml(order.id)}">Confirmar recepción y calidad</button>`
          : ""}
      </div>
    </article>`; }).join("") : '<div class="empty-state"><span>🧾</span><h3>Aún no tienes pedidos</h3><p>Cuando confirmes uno, aparecerá aquí.</p></div>';
  openDialog(elements.ordersDialog);
}

async function confirmOrderReceipt(orderId) {
  const order = orders.find(item => item.id === orderId);
  if (!currentUser || !order || order.buyerId !== currentUser.id || order.escrowStatus === "released") return;
  let data;
  try {
    const result = await supabase.from("orders")
      .update({ escrow_status: "released", order_status: "completed" })
      .eq("id", orderId)
      .eq("buyer_id", currentUser.id)
      .in("escrow_status", ["held", "pending"])
      .select("id")
      .maybeSingle();
    if (result.error) throw result.error;
    data = result.data;
  } catch (error) {
    reportSupabaseError(error, $("#orders-message"), "No se pudo confirmar la recepción del pedido");
    return;
  }
  if (!data) {
    $("#orders-message").textContent = "No se actualizó el pedido. Puede que ya se haya confirmado o no esté disponible.";
    return;
  }
  await openOrders();
  showToast("Recepción confirmada. El pago quedó liberado.");
}

function loadProjectRepository() {
  elements.projectRepo.innerHTML = 'Información del proyecto y dependencias disponibles en <a href="https://github.com/leaflet/leaflet" target="_blank" rel="noopener noreferrer">GitHub →</a>';
}

function openSellerSignup() {
  if (currentUser && currentUser.role === "seller") {
    elements.dashboard.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  openAuth("register");
  elements.registerForm.elements.role.value = "seller";
  updateSellerEvidenceVisibility();
}

function attachEvents() {
  window.addEventListener("focus", () => {
    if (currentUser && currentUser.role === "seller") loadSellerOrders();
  });
  elements.accountButton.addEventListener("click", () => {
    if (currentUser) signOut();
    else openAuth("login");
  });
  elements.adminButton.addEventListener("click", showAdminDashboard);
  elements.ordersButton.addEventListener("click", openOrders);
  elements.currentZone.addEventListener("input", () => {
    updateZoneOptions();
    renderCatalog();
  });
  elements.currentZone.addEventListener("change", () => {
    const typedZone = currentZone();
    elements.currentZone.value = typedZone;
    renderCatalog();
    updateWeather();
    if (registrationMap) initializeRegistrationMap();
    if (activeView === "map" && catalogMap) refreshCatalogMap();
  });
  elements.search.addEventListener("input", renderCatalog);
  elements.category.addEventListener("change", renderCatalog);
  elements.delivery.addEventListener("change", renderCatalog);
  $("#clear-filters").addEventListener("click", () => {
    elements.search.value = "";
    elements.category.value = "";
    elements.delivery.value = "";
    renderCatalog();
  });
  elements.gridViewButton.addEventListener("click", () => setActiveView("grid"));
  elements.mapViewButton.addEventListener("click", () => setActiveView("map"));
  elements.grid.addEventListener("click", event => {
    const button = event.target.closest("[data-detail-id]");
    if (button) openProductDetail(button.dataset.detailId);
  });
  elements.detailContent.addEventListener("click", event => {
    const reportButton = event.target.closest("[data-report-product]");
    if (reportButton) openReportDialog(reportButton.dataset.reportProduct);
    const orderButton = event.target.closest("[data-start-order]");
    if (orderButton) startOrder(orderButton.dataset.startOrder);
  });
  elements.detailContent.addEventListener("submit", event => {
    if (event.target.matches("[data-review-product]")) submitProductReview(event);
  });
  elements.sellerCta.addEventListener("click", openSellerSignup);
  $("#new-product-button").addEventListener("click", openNewProduct);
  elements.sellerList.addEventListener("click", event => {
    const reviewsButton = event.target.closest("[data-seller-reviews]");
    const editButton = event.target.closest("[data-edit-product]");
    const deleteButton = event.target.closest("[data-delete-product]");
    if (reviewsButton) openProductDetail(reviewsButton.dataset.sellerReviews);
    if (editButton) openEditProduct(editButton.dataset.editProduct);
    if (deleteButton) deleteProduct(deleteButton.dataset.deleteProduct);
  });
  elements.sellerAvailability.addEventListener("change", event => updateSellerAvailability(event.target.checked));
  elements.adminSellersTab.addEventListener("click", () => setAdminTab("sellers"));
  elements.adminReportsTab.addEventListener("click", () => setAdminTab("reports"));
  elements.adminSellers.addEventListener("click", event => {
    const evidenceButton = event.target.closest("[data-seller-evidence]");
    const button = event.target.closest("[data-seller-verification]");
    if (evidenceButton) {
      openSellerEvidence(evidenceButton.dataset.sellerEvidence);
      return;
    }
    if (button) setSellerVerification(button.dataset.sellerId, button.dataset.sellerVerification === "true");
  });
  elements.adminReports.addEventListener("click", event => {
    const resolvedButton = event.target.closest("[data-resolve-review]");
    const removeButton = event.target.closest("[data-remove-reported-product]");
    if (resolvedButton) resolveProductReview(resolvedButton.dataset.resolveReview);
    if (removeButton) removeReportedProduct(removeButton.dataset.removeReportedProduct);
  });
  elements.ordersList.addEventListener("click", event => {
    const ticketButton = event.target.closest("[data-ticket-order]");
    const receiptButton = event.target.closest("[data-confirm-receipt]");
    const chatButton = event.target.closest("[data-order-chat]");
    if (ticketButton) {
      const order = orders.find(item => item.id === ticketButton.dataset.ticketOrder);
      if (order) openTicket(order);
    }
    if (receiptButton) confirmOrderReceipt(receiptButton.dataset.confirmReceipt);
    if (chatButton) openOrderChat(chatButton.dataset.orderChat);
  });
  elements.sellerOrders.addEventListener("click", event => {
    const chatButton = event.target.closest("[data-order-chat]");
    if (chatButton) openOrderChat(chatButton.dataset.orderChat);
  });
  elements.reportForm.addEventListener("submit", submitProductReport);
  elements.chatForm.addEventListener("submit", submitOrderChatMessage);
  elements.chatDialog.addEventListener("close", () => {
    window.clearInterval(chatRefreshInterval);
    chatRefreshInterval = 0;
    activeChatOrderId = null;
    chatRequestNumber += 1;
    elements.chatMessages.innerHTML = "";
  });
  elements.reportDialog.addEventListener("close", () => {
    activeReportProductId = null;
  });
  elements.loginTab.addEventListener("click", () => setAuthMode("login"));
  elements.registerTab.addEventListener("click", () => setAuthMode("register"));
  elements.registerForm.elements.role.addEventListener("change", updateSellerEvidenceVisibility);
  elements.sellerEvidenceFile.addEventListener("change", processSellerEvidenceFile);
  elements.loginForm.addEventListener("submit", submitLogin);
  elements.registerForm.addEventListener("submit", submitRegistration);
  elements.otpForm.addEventListener("submit", submitOtpVerification);
  elements.otpResendButton.addEventListener("click", sendRegistrationOtp);
  elements.otpBackButton.addEventListener("click", () => {
    pendingRegistration = null;
    setAuthMode("register");
    elements.registerMessage.textContent = "";
  });
  elements.authDialog.addEventListener("close", () => {
    if (pendingRegistration) {
      pendingRegistration = null;
      otpSendRequestId += 1;
      otpSendInProgress = false;
      resetOtpResendCooldown();
    }
  });
  elements.evidencePreviewDialog.addEventListener("close", () => {
    elements.evidencePreviewImage.removeAttribute("src");
  });
  elements.registerForm.elements.zone.addEventListener("input", () => {
    if (registrationMap) {
      const center = getCoordinates(elements.registerForm.elements.zone.value || currentZone());
      registrationMap.setView([center.latitude, center.longitude], 13);
    }
  });
  elements.registerForm.elements.zone.addEventListener("change", initializeRegistrationMap);
  $("#add-menu-item").addEventListener("click", () => addMenuItemRow());
  $$('input[name="delivery"]', elements.productForm).forEach(input =>
    input.addEventListener("change", setProductDeliveryFields)
  );
  elements.productForm.addEventListener("submit", submitProduct);
  elements.checkoutForm.addEventListener("change", updatePaymentFields);
  elements.checkoutForm.addEventListener("submit", submitCheckout);
  elements.guestEmailForm.addEventListener("submit", submitGuestPickupEmail);
  $("#project-info-button").addEventListener("click", () => {
    openDialog(elements.infoDialog);
    loadProjectRepository();
  });
  document.addEventListener("click", event => {
    if (event.target.closest("[data-close-dialog]")) {
      const dialog = event.target.closest("dialog");
      if (dialog) closeDialog(dialog);
    }
  });
  [
    elements.authDialog, elements.detailDialog, elements.checkoutDialog, elements.ordersDialog,
    elements.guestEmailDialog, elements.ticketDialog, elements.productDialog, elements.infoDialog,
    elements.evidencePreviewDialog, elements.reportDialog, elements.chatDialog
  ].forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });
  elements.detailDialog.addEventListener("close", () => {
    activeDetailProductId = null;
    if (detailMap) {
      detailMap.remove();
      detailMap = null;
    }
  });
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
      event.preventDefault();
      elements.search.focus();
    }
    if (event.key === "Escape") {
      [
        elements.authDialog, elements.detailDialog, elements.checkoutDialog, elements.ordersDialog,
        elements.guestEmailDialog, elements.ticketDialog, elements.productDialog, elements.infoDialog,
        elements.evidencePreviewDialog, elements.reportDialog, elements.chatDialog
      ]
        .forEach(dialog => closeDialog(dialog));
    }
  });
}

async function initialize() {
  $("#current-year").textContent = String(new Date().getFullYear());
  elements.currentZone.value = DEFAULT_ZONE;
  attachEvents();
  loadCallingCodes();
  const loadErrors = [];
  try {
    const userRows = await loadCollection("users", "id,name,email,role,verified,zone,created_at");
    users = userRows.map(decodeUser);
    currentUser = savedSession ? users.find(user => user.id === savedSession) || null : null;
    if (savedSession && !currentUser) {
      persistSession(null);
      savedSession = null;
    }
  } catch (error) {
    loadErrors.push(`No se pudieron cargar las cuentas de Supabase: ${error.message || error}`);
    console.error("No se pudieron cargar los perfiles de usuario.", error);
  }
  try {
    const productRows = await loadCollection("products");
    if (productRows.length === 0) {
      const { error } = await supabase.from("products").insert(seedProducts.map(encodeProduct));
      if (error) throw error;
      products = clone(seedProducts);
    } else {
      products = productRows.map(decodeProduct);
    }
  } catch (error) {
    loadErrors.push(`No se pudo cargar el catálogo de Supabase: ${error.message || error}`);
    console.error("No se pudieron cargar las publicaciones.", error);
  }
  try {
    await loadProductReviews();
  } catch (error) {
    loadErrors.push(`No se pudieron cargar las opiniones: ${error.message || error}`);
    console.error("No se pudieron cargar las reseñas públicas.", error);
  }
  if (currentUser && currentUser.zone) elements.currentZone.value = currentUser.zone;
  updateZoneOptions();
  updateAccountUI();
  renderCatalog();
  updateWeather();
  if (loadErrors.length) showToast(loadErrors.join(" "));
}

initialize();
