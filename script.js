// Меню
function toggleMenu() { document.getElementById('sideMenu').classList.toggle('active'); }
function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }
function openDownloadModal(platform, name) { 
    document.getElementById('downloadModalTitle').innerText = name + ' - В разработке';
    document.getElementById('downloadModalText').innerText = 'Ссылка появится после релиза.';
    openModal('downloadModal');
}
function openDonatePage() { openModal('donatePage'); }
function scrollToServersAndRegister() {
    document.getElementById('servers').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => openModal('registerModal'), 800);
}

// Логика входа/регистрации
let isRegisterMode = true;

function toggleAuthMode() {
    isRegisterMode = !isRegisterMode;
    var title = document.getElementById('modalTitle');
    var nickGroup = document.getElementById('nickGroup');
    var submitBtn = document.getElementById('submitBtn');
    var switchLink = document.getElementById('switchModeLink');
    if (isRegisterMode) {
        title.innerText = 'Регистрация'; nickGroup.style.display = 'block';
        submitBtn.innerText = 'Зарегистрироваться'; switchLink.innerText = 'У меня уже есть аккаунт';
    } else {
        title.innerText = 'Вход в аккаунт'; nickGroup.style.display = 'none';
        submitBtn.innerText = 'Войти'; switchLink.innerText = 'Создать новый аккаунт';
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
            email, password: pass, options: { data: { nickname: nick } } 
        });
        if (error) alert('Ошибка: ' + error.message);
        else { alert('Успех!'); window.location.href = 'profile.html'; }
    } else {
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password: pass });
        if (error) alert('Ошибка входа: ' + error.message);
        else { alert('Успешный вход!'); window.location.href = 'profile.html'; }
    }
}

// Проверка авторизации на главной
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
        if (authBtn) authBtn.style.display = 'block'; // Показываем кнопку в шапке
        if (profileBtn) profileBtn.style.display = 'none';
        if (menuProfileLink) menuProfileLink.style.display = 'none';
        if (menuAuthLink) menuAuthLink.style.display = 'block';
    }
}

document.addEventListener('DOMContentLoaded', () => setTimeout(checkAuthOnMain, 500));