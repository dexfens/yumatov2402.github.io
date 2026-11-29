// ==========================================
// 1. ФУНКЦИИ МЕНЮ И МОДАЛОК
// ==========================================
function toggleMenu() {
    var menu = document.getElementById('sideMenu');
    if (menu) menu.classList.toggle('active');
}

function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.add('active');
}

function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

function openDownloadModal(platform, name) {
    var title = document.getElementById('downloadModalTitle');
    var text = document.getElementById('downloadModalText');
    if (title && text) {
        title.innerText = name + ' - В разработке';
        text.innerText = 'Ссылка появится после релиза.';
        openModal('downloadModal');
    }
}

function openDonatePage() { openModal('donatePage'); }

function scrollToServersAndRegister() {
    var servers = document.getElementById('servers');
    if (servers) servers.scrollIntoView({ behavior: 'smooth' });
    setTimeout(function() { openModal('registerModal'); }, 800);
}

// ==========================================
// 2. АВТОРИЗАЦИЯ (ВХОД И РЕГИСТРАЦИЯ)
// ==========================================
let isRegisterMode = true;

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    var title = document.getElementById('modalTitle');
    var nickGroup = document.getElementById('nickGroup');
    var submitBtn = document.getElementById('submitBtn');
    var switchLink = document.getElementById('switchModeLink');
    
    if (!title || !nickGroup || !submitBtn || !switchLink) return;

    if (isRegisterMode) {
        title.innerText = 'Регистрация';
        nickGroup.style.display = 'block';
        submitBtn.innerText = 'Зарегистрироваться';
        switchLink.innerText = 'У меня уже есть аккаунт';
    } else {
        title.innerText = 'Вход в аккаунт';
        nickGroup.style.display = 'none';
        submitBtn.innerText = 'Войти';
        switchLink.innerText = 'Создать новый аккаунт';
    }
}

async function handleAuth() {
    var email = document.getElementById('regEmail').value;
    var pass = document.getElementById('regPass').value;
    var nick = document.getElementById('regNick').value;
    
    if (!email || !pass) { alert('Заполни почту и пароль!'); return; }

    if (isRegisterMode) {
        if (!nick) { alert('Придумай никнейм!'); return; }
        const { error } = await supabaseClient.auth.signUp({ 
            email: email, password: pass, options: { data: { nickname: nick } } 
        });
        if (error) alert('Ошибка: ' + error.message);
        else { alert('Успех!'); window.location.href = 'profile.html'; }
    } else {
        const { error } = await supabaseClient.auth.signInWithPassword({ email: email, password: pass });
        if (error) alert('Ошибка входа: ' + error.message);
        else { alert('Успешный вход!'); window.location.href = 'profile.html'; }
    }
}

// ==========================================
// 3. УМНЫЙ ВЫХОД (Не дает застрять)
// ==========================================
async function logout() {
    try {
        await supabaseClient.auth.signOut();
    } catch (e) {
        console.log("Сессии уже нет, принудительная очистка");
    }
    // Жестко чистим память браузера от данных Supabase
    localStorage.clear(); 
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// ==========================================
// 4. УМНАЯ ПРОВЕРКА ПРИ ЗАГРУЗКЕ САЙТА
// ==========================================
async function checkAuthOnMain() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    const user = session ? session.user : null;
    
    const authBtn = document.getElementById('authBtn');
    const profileBtn = document.getElementById('profileBtn');
    const menuProfileLink = document.getElementById('menuProfileLink');
    const menuAuthLink = document.getElementById('menuAuthLink');

    if (user) {
        // Если пользователь есть
        if (authBtn) authBtn.style.display = 'none';
        if (profileBtn) {
            profileBtn.style.display = 'flex';
            const nick = user.user_metadata.nickname || 'Игрок';
            document.getElementById('headerNickname').innerText = nick;
            document.getElementById('headerAvatar').innerText = nick.charAt(0).toUpperCase();
        }
        if (menuProfileLink) menuProfileLink.style.display = 'block';
        if (menuAuthLink) menuAuthLink.style.display = 'none';
    } else {
        // Если пользователь ВЫШЕЛ или его УДАЛИЛИ
        if (authBtn) authBtn.style.display = 'block';
        if (profileBtn) profileBtn.style.display = 'none';
        if (menuProfileLink) menuProfileLink.style.display = 'none';
        if (menuAuthLink) menuAuthLink.style.display = 'block';
    }
}

// ==========================================
// 5. ЗАЩИТА ЛИЧНОГО КАБИНЕТА
// ==========================================
async function checkProfileAuth() {
    const { data: { session }, error } = await supabaseClient.auth.getSession();
    
    // Если ошибка или нет сессии — выкидываем на главную
    if (error || !session) {
        localStorage.clear(); 
        window.location.href = 'index.html';
    } else {
        // Если сессия есть, подставляем данные
        const nickname = session.user.user_metadata.nickname || 'Игрок';
        const userNameEl = document.getElementById('userName');
        const userNameCardEl = document.getElementById('userNameCard');
        
        if (userNameEl) userNameEl.innerText = nickname;
        if (userNameCardEl) userNameCardEl.innerText = nickname;
    }
}

// Запускаем проверки в зависимости от страницы
document.addEventListener('DOMContentLoaded', () => {
    // Если мы на главной
    if (document.getElementById('authBtn')) {
        setTimeout(checkAuthOnMain, 500);
    }
    // Если мы в кабинете
    if (document.getElementById('userNameCard')) {
        checkProfileAuth();
    }
});