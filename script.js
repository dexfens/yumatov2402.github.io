// ==========================================
// 1. УПРАВЛЕНИЕ МЕНЮ И МОДАЛКАМИ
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
        text.innerText = 'Ссылка на скачивание для ' + name + ' появится после релиза игры.';
        openModal('downloadModal');
    }
}

function openDonatePage() {
    var donatePage = document.getElementById('donatePage');
    if (donatePage) donatePage.style.display = 'block';
}

function closeDonatePage() {
    var donatePage = document.getElementById('donatePage');
    if (donatePage) donatePage.style.display = 'none';
}

function scrollToServersAndRegister() {
    var servers = document.getElementById('servers');
    if (servers) {
        servers.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(function() {
        openModal('registerModal');
    }, 800);
}

// Закрытие модалок при клике на темный фон
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.classList.remove('active');
    }
}

// ==========================================
// 2. ЛОГИКА ВХОДА И РЕГИСТРАЦИИ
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
            email: email, 
            password: pass, 
            options: { data: { nickname: nick } } 
        });
        if (error) {
            alert('Ошибка: ' + error.message);
        } else {
            alert('Регистрация успешна!');
            window.location.href = 'profile.html';
        }
    } else {
        const { error } = await supabaseClient.auth.signInWithPassword({ email: email, password: pass });
        if (error) {
            alert('Ошибка входа: ' + error.message);
        } else {
            alert('Успешный вход!');
            window.location.href = 'profile.html';
        }
    }
}

// ==========================================
// 3. УМНЫЙ ВЫХОД
// ==========================================

async function logout() {
    try {
        await supabaseClient.auth.signOut();
    } catch (e) {
        console.log("Сессии уже нет, принудительная очистка");
    }
    localStorage.clear(); 
    sessionStorage.clear();
    window.location.href = 'index.html';
}

// ==========================================
// 4. ПРОВЕРКА АВТОРИЗАЦИИ НА ГЛАВНОЙ
// ==========================================

async function checkAuthOnMain() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    const user = session ? session.user : null;
    
    const authBtn = document.getElementById('authBtn');
    const profileBtn = document.getElementById('profileBtn');
    const menuProfileLink = document.getElementById('menuProfileLink');
    const menuAuthLink = document.getElementById('menuAuthLink');

    if (user) {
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
    
    if (error || !session) {
        localStorage.clear(); 
        window.location.href = 'index.html';
    } else {
        const nickname = session.user.user_metadata.nickname || 'Игрок';
        const userNameEl = document.getElementById('userName');
        const userNameCardEl = document.getElementById('userNameCard');
        
        if (userNameEl) userNameEl.innerText = nickname;
        if (userNameCardEl) userNameCardEl.innerText = nickname;
    }
}

// ==========================================
// 6. ЗАПУСК ПРИ ЗАГРУЗКЕ
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('authBtn')) {
        setTimeout(checkAuthOnMain, 500);
    }
    if (document.getElementById('userNameCard')) {
        checkProfileAuth();
    }
});

// ==========================================
// 7. ЛОГИКА ДЛЯ СТРАНИЦЫ "МИР ИГРЫ" (about.html)
// ==========================================

function openWorldTab(tabId, btnElement) {
    // 1. Скрываем все вкладки
    var contents = document.querySelectorAll('.world-content');
    contents.forEach(function(content) {
        content.classList.remove('active');
    });

    // 2. Убираем класс active у всех кнопок
    var tabs = document.querySelectorAll('.world-tab');
    tabs.forEach(function(tab) {
        tab.classList.remove('active');
    });

    // 3. Показываем нужную вкладку
    var activeContent = document.getElementById(tabId);
    if (activeContent) {
        activeContent.classList.add('active');
    }

    // 4. Делаем нажатую кнопку активной
    if (btnElement) {
        btnElement.classList.add('active');
    }
}

// ==========================================
// ЛОГИКА ДЛЯ СТРАНИЦЫ "МИР ИГРЫ" (about.html)
// ==========================================

function openWorldTab(tabId, btnElement) {
    // 1. Скрываем все вкладки
    var contents = document.querySelectorAll('.world-content');
    contents.forEach(function(content) {
        content.classList.remove('active');
    });

    // 2. Убираем класс active у всех кнопок
    var tabs = document.querySelectorAll('.world-tab');
    tabs.forEach(function(tab) {
        tab.classList.remove('active');
    });

    // 3. Показываем нужную вкладку
    var activeContent = document.getElementById(tabId);
    if (activeContent) {
        activeContent.classList.add('active');
    }

    // 4. Делаем нажатую кнопку активной (чтобы она подсветилась желтым)
    if (btnElement) {
        btnElement.classList.add('active');
    }
}

function openWorldTab(tabId, btnElement) {
    // 1. Скрываем все вкладки
    var contents = document.querySelectorAll('.world-content');
    contents.forEach(function(content) {
        content.classList.remove('active');
    });

    // 2. Убираем класс active у всех кнопок
    var tabs = document.querySelectorAll('.world-tab');
    tabs.forEach(function(tab) {
        tab.classList.remove('active');
    });

    // 3. Показываем нужную вкладку
    var activeContent = document.getElementById(tabId);
    if (activeContent) {
        activeContent.classList.add('active');
    }

    // 4. Делаем нажатую кнопку активной
    if (btnElement) {
        btnElement.classList.add('active');
    }
}