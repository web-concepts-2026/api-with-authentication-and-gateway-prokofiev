const API_URL = '/api/products';
const productsE1 = document.getElementById('products');
const statusE1 = document.getElementById('status');
const paginationButtons = document.querySelectorAll('#pagination button');
const prevBtn = paginationButtons[0];
const nextBtn = paginationButtons[1];
const pageInfo = document.querySelector('#pagination .page-info');
let currentPage = 1;
const TOKEN_KEY = 'token';
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const shopEl = document.getElementById('shop');
const userBar = document.getElementById('user-bar');
const userName = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');



function showError(message) { 
  productsE1.textContent= '';
  const error = document.createElement('p');
  error.className = 'status';
  error.textContent = message;
  productsE1.append(error)
}

async function loadProducts(page){
  statusE1.textContent = 'Loading...';

  try{
    const url = API_URL + '?page=' + page + '&limit=10';
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + localStorage.getItem(TOKEN_KEY) },
    });
    if (response.status === 401) {
      logout();
      loginError.textContent = 'Session expired, please log in again';
      return;
    }
    if (!response.ok){
      throw new Error('HTTP error:' + response.status);
    }
    const json = await response.json();
    
    productsE1.textContent = '';
    json.data.forEach((product) => {
      productsE1.append(createProduct(product))
    });

    const pagination = json.pagination;
    currentPage = pagination.page;
    pageInfo.textContent = 'Page ' + pagination.page + ' of ' + pagination.totalPages;
    prevBtn.disabled = !pagination.hasPrev;
    nextBtn.disabled = !pagination.hasNext;

    statusE1.textContent= '';
  }
  catch (error){
    statusE1.textContent = '';
    showError('Could not load product: ' + error.message);
  }
}
function formatPrice(value) {
  return '$' + value.toFixed(2);
}
function createProduct(product) {

  const inStock = product.stock_quantity > 0;
  const hasSale = product.sale_price !== null; 

  const article = document.createElement('article');
  article.className = 'product';
  if (product.is_featured){
    article.classList.add('featured');
  
  }
  if (!inStock){
    article.classList.add('out-of-stock');
  }

  const image = document.createElement('div');
  image.className = 'product-image';
  if (product.is_featured){
    const featuredTag = document.createElement('span');
    featuredTag.className = 'tag';
    featuredTag.textContent = 'Featured';
    image.append(featuredTag);
  }
  if (hasSale){
    const discount = Math.round((1 - product.sale_price / product.price) * 100);
    const saleTag = document.createElement('span');
    saleTag.className = 'tag tag-sale';
    saleTag.textContent = '-' + discount + '%';
    image.append(saleTag);
  }
  if (!inStock){
    const soldOutTag = document.createElement('span');
    soldOutTag.className = 'tag tag-muted';
    soldOutTag.textContent = 'Sold out';
    image.append(soldOutTag)
  }

  const body = document.createElement('div');
  body.className = 'product-body';

  const title = document.createElement('h2');
  title.className = 'product-title';
  title.textContent = product.name;

  const desc = document.createElement('p');
  desc.className = 'product-desc';
  desc.textContent = product.description;

  const meta = document.createElement('p');
  meta.className = 'product-meta';
  let stockText = 'Out of Stock';
  if (inStock){
    stockText = 'In stock: ' + product.stock_quantity;

  }
    meta.textContent = '★ ' +product.rating_average + ' (' + product.rating_count + ') · ' + stockText;


  const price = document.createElement('p');
  price.className = 'price';
  if (hasSale){
    const oldPrice = document.createElement('span');
    oldPrice.className = 'old-price';
    oldPrice.textContent = formatPrice(product.price);
    const salePrice = document.createElement('span');
    salePrice.className = 'sale';
    salePrice.textContent = formatPrice(product.sale_price);
    price.append(oldPrice, ' ', salePrice)  
  }
  else{
    price.textContent = formatPrice(product.price);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-sm';
  button.textContent = 'Add to cart';
  button.disabled = !inStock;

  const footer = document.createElement('div');
  footer.className = 'product-footer';
  footer.append(price, button);

  body.append(title, desc, meta, footer)

  article.append(image, body);
  return article;
}

prevBtn.addEventListener('click', () => {
  loadProducts(currentPage-1);
});
nextBtn.addEventListener('click', () => {
  loadProducts(currentPage + 1);
})

function getLoginFromToken(token) {
  try {
    const body = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(body)).login;
  } catch {
    return null;
  }
}

function showLogin() {
  shopEl.hidden = true;
  userBar.hidden = true;
  loginForm.hidden = false;
}

function showShop(token) {
  const login = getLoginFromToken(token);
  if (!login) {
    logout();
    return;
  }
  userName.textContent = login;
  loginForm.hidden = true;
  userBar.hidden = false;
  shopEl.hidden = false;
  loadProducts(1);
}

function logout() {
  localStorage.removeItem(TOKEN_KEY);
  showLogin();
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';

  try {
    const response = await fetch('/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(loginForm))),
    });
    if (!response.ok) {
      loginError.textContent = 'Wrong login or password';
      return;
    }
    const { token } = await response.json();
    localStorage.setItem(TOKEN_KEY, token);
    loginForm.reset();
    showShop(token);
  }
  catch {
    loginError.textContent = 'Server is unavailable';
  }
});

logoutBtn.addEventListener('click', logout);

const savedToken = localStorage.getItem(TOKEN_KEY);
if (savedToken) {
  showShop(savedToken);
} else {
  showLogin();
}










