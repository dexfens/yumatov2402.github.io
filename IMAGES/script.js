// Открытие/закрытие бокового меню
function toggleMenu() {
    var menu = document.getElementById('sideMenu');
    if (menu) {
        menu.classList.toggle('active');
    }
}

// Открытие модальных окон (регистрация, донат, скачивание)
function openModal(id) {
    var modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
    }
}

// Закрытие модальных окон
function closeModal(id) {
    var modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Модалка для скачивания (подставляет текст)
function openDownloadModal(platform, name) {
    var title = document.getElementById('downloadModalTitle');
    var text = document.getElementById('downloadModalText');
    if (title && text) {
        title.innerText = name + ' - В разработке';
        text.innerText = 'Ссылка на скачивание для ' + name + ' появится после релиза игры. Следите за новостями!';
        openModal('downloadModal');
    }
}

// Открытие страницы доната (у нас это модалка)
function openDonatePage() {
    openModal('donatePage');
}

// Прокрутка к серверам и открытие регистрации
function scrollToServersAndRegister() {
    var servers = document.getElementById('servers');
    if (servers) {
        servers.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(function() {
        openModal('registerModal');
    }, 800); // Небольшая задержка, чтобы прокрутка успела завершиться
}

// Закрытие модалок при клике на темный фон
window.onclick = function(event) {
    if (event.target.classList.contains('modal-overlay')) {
        event.target.classList.remove('active');
    }
}