/**
 * EcoTrueque - Lógica Principal
 * 
 * Este script maneja:
 * 1. Persistencia de datos en LocalStorage.
 * 2. Interacción con el DOM (Agregar productos/deseos).
 * 3. Algoritmo de Match entre usuarios.
 */

// ==========================================
// 1. CONFIGURACIÓN Y ESTADO GLOBAL
// ==========================================

// Claves para LocalStorage
const STORAGE_KEYS = {
    USERS: 'eco_users',
    PRODUCTS: 'eco_products',
    WISHES: 'eco_wishes',
    CURRENT_USER: 'eco_current_user_id'
};

// Estado se manejará leyendo/escribiendo directamente a LS para mantener stateless la RAM
let currentUser = null;

// ==========================================
// 2. UTILIDADES DE LOCALSTORAGE
// ==========================================

// Función auxiliar para leer de LS
function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

// Función auxiliar para guardar en LS
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Generador de ID simple
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// ==========================================
// 3. GESTIÓN DE USUARIOS (SIMULADA)
// ==========================================

function initUsers() {
    // Si no hay usuarios, creamos algunos por defecto para probar
    const users = getData(STORAGE_KEYS.USERS);
    if (users.length === 0) {
        const defaultUsers = [
            { id: 'user1', name: 'Usuario A (Alex)' },
            { id: 'user2', name: 'Usuario B (Beatriz)' }
        ];
        saveData(STORAGE_KEYS.USERS, defaultUsers);
        console.log('Usuarios iniciales creados.');
    }
}

function login() {
    const selector = document.getElementById('userSelector');
    const selectedUserId = selector.value;

    if (!selectedUserId) {
        alert('Por favor selecciona un usuario para simular el ingreso.');
        return;
    }

    const users = getData(STORAGE_KEYS.USERS);
    currentUser = users.find(u => u.id === selectedUserId);
    
    // Guardamos sesión (persistencia simple)
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, currentUser.id);

    renderDashboard();
    checkMatches(); // Verificar matches al entrar
}

// ==========================================
// 4. LÓGICA DE NEGOCIO (PRODUCTOS Y DESEOS)
// ==========================================

// Agregar Producto (Oferta)
document.getElementById('offerForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const name = document.getElementById('prodName').value;
    const category = document.getElementById('prodCategory').value;
    const condition = document.getElementById('prodCondition').value;

    const newProduct = {
        id: generateId(),
        userId: currentUser.id,
        name: name,
        category: category,
        condition: condition,
        createdAt: Date.now()
    };

    const products = getData(STORAGE_KEYS.PRODUCTS);
    products.push(newProduct);
    saveData(STORAGE_KEYS.PRODUCTS, products);

    alert('¡Producto publicado exitosamente!');
    e.target.reset();
    renderDashboard();
    checkMatches(); // Revisar si esto genera un match
});

// Agregar Deseo (Demanda)
document.getElementById('wishForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) return;

    const name = document.getElementById('wishName').value;
    const category = document.getElementById('wishCategory').value;

    const newWish = {
        id: generateId(),
        userId: currentUser.id,
        name: name,
        category: category,
        createdAt: Date.now()
    };

    const wishes = getData(STORAGE_KEYS.WISHES);
    wishes.push(newWish);
    saveData(STORAGE_KEYS.WISHES, wishes);

    alert('¡Guardado en tu lista de deseos!');
    e.target.reset();
    renderDashboard();
    checkMatches(); // Revisar si esto genera un match
});

// ==========================================
// 5. RENDERIZADO DE UNTERFAZ
// ==========================================

function renderDashboard() {
    // Mostrar dashboard y ocultar login si hay usuario
    document.getElementById('dashboard').classList.remove('hidden');
    document.querySelector('.user-controls').innerHTML = `<span>Hola, <b>${currentUser.name}</b></span> <button onclick="logout()" class="btn-primary" style="padding:0.4rem; font-size:0.8rem">Salir</button>`;
    document.getElementById('welcomeMsg').textContent = `Panel de Control de ${currentUser.name}`;

    // Renderizar Listas
    renderMyOffers();
    renderMyWishes();
}

function renderMyOffers() {
    const products = getData(STORAGE_KEYS.PRODUCTS);
    const myProducts = products.filter(p => p.userId === currentUser.id);
    const container = document.getElementById('myOffersList');
    
    container.innerHTML = myProducts.length ? '' : '<p class="empty-state">No has publicado nada aún.</p>';

    myProducts.forEach(prod => {
        const item = document.createElement('div');
        item.className = 'item-card';
        item.innerHTML = `
            <h4>${prod.name}</h4>
            <span class="item-tag">${prod.category}</span>
            <small>${prod.condition}</small>
            <br>
            <button onclick="deleteProduct('${prod.id}')" style="margin-top:0.5rem; background:#ffcdd2; color:#c62828; padding:0.3rem 0.6rem; font-size:0.8rem;">Eliminar</button>
        `;
        container.appendChild(item);
    });
}

function renderMyWishes() {
    const wishes = getData(STORAGE_KEYS.WISHES);
    const myWishes = wishes.filter(w => w.userId === currentUser.id);
    const container = document.getElementById('myWishesList');
    
    container.innerHTML = myWishes.length ? '' : '<p class="empty-state">Tu lista de deseos está vacía.</p>';

    myWishes.forEach(wish => {
        const item = document.createElement('div');
        item.className = 'item-card';
        item.innerHTML = `
            <h4>Busco: ${wish.name}</h4>
            <span class="item-tag">${wish.category}</span>
            <br>
            <button onclick="deleteWish('${wish.id}')" style="margin-top:0.5rem; background:#ffcdd2; color:#c62828; padding:0.3rem 0.6rem; font-size:0.8rem;">Borrar</button>
        `;
        container.appendChild(item);
    });
}

// Funciones globales para exponer al HTML
window.deleteProduct = (id) => {
    if(!confirm('¿Borrar este producto?')) return;
    let products = getData(STORAGE_KEYS.PRODUCTS);
    products = products.filter(p => p.id !== id);
    saveData(STORAGE_KEYS.PRODUCTS, products);
    renderMyOffers();
};

window.deleteWish = (id) => {
    if(!confirm('¿Borrar este deseo?')) return;
    let wishes = getData(STORAGE_KEYS.WISHES);
    wishes = wishes.filter(w => w.id !== id);
    saveData(STORAGE_KEYS.WISHES, wishes);
    renderMyWishes();
};

window.logout = () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    location.reload();
}

// ==========================================
// 6. ALGORITMO DE MATCH
// ==========================================

function checkMatches() {
    const notificationsArea = document.getElementById('notifications');
    notificationsArea.innerHTML = ''; // Limpiar anteriores
    notificationsArea.classList.add('hidden');

    if (!currentUser) return;

    // Obtener todos los datos
    const allProducts = getData(STORAGE_KEYS.PRODUCTS);
    const allWishes = getData(STORAGE_KEYS.WISHES);

    // 1. ¿Alguien tiene lo que yo busco?
    // Mis deseos vs Productos de otros
    const myWishes = allWishes.filter(w => w.userId === currentUser.id);
    const otherProducts = allProducts.filter(p => p.userId !== currentUser.id);

    // 2. ¿Yo tengo lo que alguien busca?
    // Mis productos vs Deseos de otros
    const myProducts = allProducts.filter(p => p.userId === currentUser.id);
    const otherWishes = allWishes.filter(w => w.userId !== currentUser.id);

    let matchesFound = false;

    // MATCH DIRECTO (Trueque perfecto): 
    // "Yo quiero X y tú lo tienes" Y "Tú quieres Y y yo lo tengo"
    // Para simplificar el MVP, notificaremos coincidencias individuales por ahora.

    myWishes.forEach(wish => {
        // Buscamos productos que coincidan en categoría y contengan el nombre (búsqueda simple)
        const matches = otherProducts.filter(prod => {
            return prod.category === wish.category && 
                   prod.name.toLowerCase().includes(wish.name.toLowerCase());
        });

        matches.forEach(matchProd => {
            matchesFound = true;
            createNotification(`¡Oportunidad! Un usuario ofrece el <b>${matchProd.name}</b> que buscas.`);
        });
    });

    // MATCH INVERSO (Alguien quiere lo mío)
    myProducts.forEach(prod => {
        const interest = otherWishes.filter(wish => {
            return wish.category === prod.category && 
                   prod.name.toLowerCase().includes(wish.name.toLowerCase());
        });

        interest.forEach(wish => {
            matchesFound = true;
            createNotification(`¡Interesante! Alguien está buscando tu <b>${prod.name}</b>.`);
        });
    });

    if (matchesFound) {
        notificationsArea.classList.remove('hidden');
    }
}

function createNotification(htmlMessage) {
    const notificationsArea = document.getElementById('notifications');
    const note = document.createElement('div');
    note.className = 'match-alert';
    note.innerHTML = `
        <div class="match-title"><span class="material-icons">volunteer_activism</span> ¡MATCH!</div>
        <p>${htmlMessage}</p>
    `;
    notificationsArea.appendChild(note);
}

// ==========================================
// 7. INICIALIZACIÓN
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    initUsers();

    // Evento Login
    document.getElementById('loginBtn').addEventListener('click', login);

    // Auto-login si ya había sesión (útil al recargar)
    const savedUserId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUserId) {
        const selector = document.getElementById('userSelector');
        selector.value = savedUserId;
        login();
    }
});
