// Основные переменные состояния приложения
let currentUser = null;
let users = JSON.parse(localStorage.getItem('aquaUsers')) || {};
let messages = JSON.parse(localStorage.getItem('aquaMessages')) || {};
let currentChat = null;
let groups = JSON.parse(localStorage.getItem('aquaGroups')) || {};
let currentGroup = null;
let selectedUsers = new Set();

// Инициализация приложения
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Приложение инициализируется...');
    initializeApp();
    setupEventListeners();
    checkExistingSession();
});

function initializeApp() {
    console.log('📦 Инициализация приложения...');
    if (Object.keys(users).length === 0) {
        console.log('👥 Создание тестовых пользователей...');
        createTestUsers();
    }
}

function createTestUsers() {
    users = {
        'alice': { 
            username: 'alice', 
            password: '123', 
            email: 'alice@example.com',
            status: '🌊 В океане',
            bio: 'Люблю плавать с дельфинами!'
        },
        'bob': { 
            username: 'bob', 
            password: '123', 
            email: 'bob@example.com',
            status: '🐠 Ищет кораллы',
            bio: 'Исследую подводный мир'
        },
        'marine': { 
            username: 'marine', 
            password: '123', 
            email: 'marine@example.com',
            status: '🐬 Плавает с дельфинами',
            bio: 'Профессиональный дайвер'
        }
    };
    localStorage.setItem('aquaUsers', JSON.stringify(users));
    console.log('✅ Тестовые пользователи созданы:', Object.keys(users));
}

function setupEventListeners() {
    console.log('🔧 Настройка обработчиков событий...');
    
    // Аутентификация
    const loginButton = document.getElementById('loginButton');
    const registerButton = document.getElementById('registerButton');
    
    if (loginButton) {
        loginButton.addEventListener('click', handleLogin);
        console.log('✅ Обработчик входа установлен');
    }
    
    if (registerButton) {
        registerButton.addEventListener('click', handleRegister);
        console.log('✅ Обработчик регистрации установлен');
    }
    
    // Переключение вкладок
    const authTabs = document.querySelectorAll('.auth-tab');
    console.log('🔍 Найдено вкладок:', authTabs.length);
    
    authTabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            const tabName = this.getAttribute('data-tab');
            console.log('🔄 Переключение вкладки:', tabName);
            switchAuthTab(tabName);
        });
    });
    
    // Обработка Enter в формах
    const loginPassword = document.getElementById('loginPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    
    if (loginPassword) {
        loginPassword.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                console.log('↵ Enter в поле пароля входа');
                handleLogin();
            }
        });
    }
    
    if (confirmPassword) {
        confirmPassword.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                console.log('↵ Enter в поле подтверждения пароля');
                handleRegister();
            }
        });
    }
    
    // Чат
    const sendButton = document.getElementById('sendButton');
    const messageInput = document.getElementById('messageInput');
    const newChatBtn = document.getElementById('newChatBtn');
    const searchUsers = document.getElementById('searchUsers');
    
    if (sendButton) sendButton.addEventListener('click', sendMessage);
    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Авто-ресайз текстового поля
        messageInput.addEventListener('input', function() {
            autoResizeTextarea(this);
        });
    }
    if (newChatBtn) newChatBtn.addEventListener('click', openSearchModal);
    if (searchUsers) searchUsers.addEventListener('input', filterContacts);
    
    // Профиль и настройки
    const editProfileBtn = document.getElementById('editProfileBtn');
    const closeProfileModalBtn = document.getElementById('closeProfileModal');
    const uploadAvatarBtn = document.getElementById('uploadAvatarBtn');
    const avatarUpload = document.getElementById('avatarUpload');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const profileModal = document.getElementById('profileModal');
    
    if (editProfileBtn) editProfileBtn.addEventListener('click', openProfileModal);
    if (closeProfileModalBtn) closeProfileModalBtn.addEventListener('click', closeProfileModal);
    if (uploadAvatarBtn) uploadAvatarBtn.addEventListener('click', () => {
        console.log('📸 Нажата кнопка загрузки аватара');
        if (avatarUpload) avatarUpload.click();
    });
    if (avatarUpload) avatarUpload.addEventListener('change', handleAvatarUpload);
    if (saveProfileBtn) saveProfileBtn.addEventListener('click', saveProfile);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (profileModal) {
        profileModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeProfileModal();
            }
        });
    }
    
    // Групповые чаты
    const createGroupBtn = document.getElementById('createGroupBtn');
    const cancelCreateGroup = document.getElementById('cancelCreateGroup');
    const closeCreateGroupModalBtn = document.getElementById('closeCreateGroupModal');
    const groupUserSearch = document.getElementById('groupUserSearch');
    const closeGroupSettingsModalBtn = document.getElementById('closeGroupSettingsModal');
    const saveGroupSettingsBtn = document.getElementById('saveGroupSettingsBtn');
    const leaveGroupBtn = document.getElementById('leaveGroupBtn');
    const deleteGroupBtn = document.getElementById('deleteGroupBtn');
    const addUserSearch = document.getElementById('addUserSearch');
    
    if (createGroupBtn) createGroupBtn.addEventListener('click', createGroup);
    if (cancelCreateGroup) cancelCreateGroup.addEventListener('click', closeCreateGroupModal);
    if (closeCreateGroupModalBtn) closeCreateGroupModalBtn.addEventListener('click', closeCreateGroupModal);
    if (groupUserSearch) groupUserSearch.addEventListener('input', filterGroupUsers);
    if (closeGroupSettingsModalBtn) closeGroupSettingsModalBtn.addEventListener('click', closeGroupSettingsModal);
    if (saveGroupSettingsBtn) saveGroupSettingsBtn.addEventListener('click', saveGroupSettings);
    if (leaveGroupBtn) leaveGroupBtn.addEventListener('click', leaveGroup);
    if (deleteGroupBtn) deleteGroupBtn.addEventListener('click', deleteGroup);
    if (addUserSearch) addUserSearch.addEventListener('input', filterAddUsers);
    
    // Модальные окна
    const createGroupModal = document.getElementById('createGroupModal');
    const groupSettingsModal = document.getElementById('groupSettingsModal');
    
    if (createGroupModal) {
        createGroupModal.addEventListener('click', function(e) {
            if (e.target === this) closeCreateGroupModal();
        });
    }
    
    if (groupSettingsModal) {
        groupSettingsModal.addEventListener('click', function(e) {
            if (e.target === this) closeGroupSettingsModal();
        });
    }
    
    // Мобильные события
    setupMobileEvents();
    
    console.log('✅ Все обработчики настроены');
    
    // Вызов первоначальной настройки layout
    setTimeout(adjustLayout, 100);
}

function setupMobileEvents() {
    const mobileChatsBtn = document.getElementById('mobileChatsBtn');
    const mobileContactsBtn = document.getElementById('mobileContactsBtn');
    const mobileProfileBtn = document.getElementById('mobileProfileBtn');
    
    if (mobileChatsBtn) {
        mobileChatsBtn.addEventListener('click', toggleSidebar);
    }
    
    if (mobileContactsBtn) {
        mobileContactsBtn.addEventListener('click', function() {
            const searchInput = document.getElementById('searchUsers');
            if (searchInput) {
                searchInput.focus();
            }
            toggleSidebar();
        });
    }
    
    if (mobileProfileBtn) {
        mobileProfileBtn.addEventListener('click', function() {
            openProfileModal();
            toggleSidebar();
        });
    }
    
    // Закрытие сайдбара при клике на чат на мобильных устройствах
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 768) {
            const chatItem = e.target.closest('.chat-item');
            if (chatItem && !e.target.closest('.group-actions')) {
                setTimeout(toggleSidebar, 300);
            }
        }
    });
    
    // Обработка изменения ориентации
    window.addEventListener('orientationchange', function() {
        setTimeout(adjustLayout, 300);
    });
    
    // Обработка изменения размера окна
    window.addEventListener('resize', debounce(adjustLayout, 250));
}

function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
        sidebar.classList.toggle('active');
        
        // Добавляем/убираем оверлей
        if (sidebar.classList.contains('active')) {
            createOverlay();
        } else {
            removeOverlay();
        }
    }
}

function createOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.5);
        z-index: 999;
        backdrop-filter: blur(2px);
    `;
    overlay.addEventListener('click', toggleSidebar);
    document.body.appendChild(overlay);
}

function removeOverlay() {
    const overlay = document.querySelector('.sidebar-overlay');
    if (overlay) {
        overlay.remove();
    }
}

function adjustLayout() {
    const isMobile = window.innerWidth <= 768;
    const sidebar = document.querySelector('.sidebar');
    const mobileNav = document.querySelector('.mobile-nav');
    
    if (isMobile) {
        // Мобильный режим
        if (mobileNav) mobileNav.style.display = 'flex';
        sidebar.classList.remove('active');
        removeOverlay();
    } else {
        // Десктопный режим
        if (mobileNav) mobileNav.style.display = 'none';
        if (sidebar) sidebar.style.transform = 'none';
        removeOverlay();
    }
    
    // Пересчитываем высоту текстового поля
    autoResizeTextarea(document.getElementById('messageInput'));
}

function autoResizeTextarea(textarea) {
    if (!textarea) return;
    
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// Вспомогательная функция для debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function switchAuthTab(tab) {
    console.log('🔄 Переключение на вкладку:', tab);
    
    // Убираем активный класс со всех вкладок и форм
    document.querySelectorAll('.auth-tab').forEach(t => {
        t.classList.remove('active');
    });
    
    document.querySelectorAll('.auth-form').forEach(f => {
        f.classList.remove('active');
    });
    
    // Активируем выбранную вкладку и форму
    const activeTab = document.querySelector(`[data-tab="${tab}"]`);
    const activeForm = document.getElementById(`${tab}Form`);
    
    if (activeTab) {
        activeTab.classList.add('active');
        console.log('✅ Вкладка активирована:', tab);
    }
    
    if (activeForm) {
        activeForm.classList.add('active');
        console.log('✅ Форма активирована:', `${tab}Form`);
    }
}

function handleLogin() {
    console.log('🔐 КНОПКА ВХОДА НАЖАТА!');
    
    const usernameInput = document.getElementById('loginUsername');
    const passwordInput = document.getElementById('loginPassword');
    
    if (!usernameInput || !passwordInput) {
        console.log('❌ Не найдены поля ввода');
        return;
    }
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    const errorElement = document.getElementById('loginError');

    console.log('📊 Данные входа:', { username, passwordLength: password.length });

    // Простая валидация
    if (!username || !password) {
        showError(errorElement, 'Заполните все поля');
        return;
    }

    console.log('🔍 Поиск пользователя:', username);
    console.log('📋 Доступные пользователи:', Object.keys(users));

    if (users[username] && users[username].password === password) {
        console.log('✅ Успешный вход для пользователя:', username);
        currentUser = username;
        localStorage.setItem('currentUser', username);
        showApp();
        showSuccess(`Добро пожаловать, ${username}!`);
    } else {
        console.log('❌ Ошибка входа: неверные данные');
        showError(errorElement, 'Неверное имя пользователя или пароль');
    }
}

function handleRegister() {
    console.log('📝 КНОПКА РЕГИСТРАЦИИ НАЖАТА!');
    
    const usernameInput = document.getElementById('registerUsername');
    const emailInput = document.getElementById('registerEmail');
    const passwordInput = document.getElementById('registerPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    if (!usernameInput || !emailInput || !passwordInput || !confirmPasswordInput) {
        console.log('❌ Не найдены поля регистрации');
        return;
    }
    
    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const errorElement = document.getElementById('registerError');

    console.log('📊 Данные регистрации:', { 
        username, 
        email, 
        passwordLength: password.length, 
        confirmPasswordLength: confirmPassword.length 
    });

    // Валидация
    if (!username || !email || !password || !confirmPassword) {
        showError(errorElement, 'Заполните все поля');
        return;
    }

    if (password !== confirmPassword) {
        showError(errorElement, 'Пароли не совпадают');
        return;
    }

    if (users[username]) {
        showError(errorElement, 'Пользователь уже существует');
        return;
    }

    if (username.length < 3) {
        showError(errorElement, 'Имя пользователя должно быть не менее 3 символов');
        return;
    }

    if (password.length < 3) {
        showError(errorElement, 'Пароль должен быть не менее 3 символов');
        return;
    }

    // Создание нового пользователя
    console.log('👤 Создание нового пользователя:', username);
    users[username] = { 
        username, 
        password, 
        email,
        status: '🌊 Новый в океане',
        bio: ''
    };
    
    localStorage.setItem('aquaUsers', JSON.stringify(users));
    console.log('✅ Пользователь создан, обновленный список:', Object.keys(users));

    showSuccess('Регистрация успешна! Теперь вы можете войти.');
    
    // Переключаем на вкладку входа и очищаем форму
    switchAuthTab('login');
    clearRegisterForm();
}

function clearRegisterForm() {
    const registerUsername = document.getElementById('registerUsername');
    const registerEmail = document.getElementById('registerEmail');
    const registerPassword = document.getElementById('registerPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    
    if (registerUsername) registerUsername.value = '';
    if (registerEmail) registerEmail.value = '';
    if (registerPassword) registerPassword.value = '';
    if (confirmPassword) confirmPassword.value = '';
}

function showApp() {
    console.log('🖥️ Показ основного приложения...');
    const authScreen = document.getElementById('authScreen');
    const app = document.getElementById('app');
    
    if (authScreen) authScreen.style.display = 'none';
    if (app) app.style.display = 'flex';
    
    updateUserInfo();
    loadContacts();
    adjustLayout();
}

function updateUserInfo() {
    if (currentUser && users[currentUser]) {
        const user = users[currentUser];
        
        const sidebarUsername = document.getElementById('sidebarUsername');
        const sidebarStatus = document.getElementById('sidebarStatus');
        
        if (sidebarUsername) sidebarUsername.textContent = user.username;
        if (sidebarStatus) sidebarStatus.textContent = user.status || '🌊 Онлайн';
        
        // Обновляем аватар
        updateUserAvatar(user.avatar);
        
        console.log('👤 Информация пользователя обновлена:', currentUser);
    }
}

function updateUserAvatar(avatarUrl) {
    console.log('🖼️ Обновление аватара в интерфейсе');
    
    const sidebarAvatar = document.getElementById('sidebarAvatar');
    const sidebarPlaceholder = document.getElementById('sidebarAvatarPlaceholder');
    
    if (avatarUrl) {
        // Есть аватар - показываем изображение с правильными стилями
        if (sidebarAvatar) {
            sidebarAvatar.src = avatarUrl;
            sidebarAvatar.style.display = 'block';
            // Устанавливаем правильные стили
            sidebarAvatar.style.width = '50px';
            sidebarAvatar.style.height = '50px';
            sidebarAvatar.style.objectFit = 'cover';
            sidebarAvatar.style.borderRadius = '50%';
            sidebarAvatar.style.border = '2px solid #00b4d8';
            
            sidebarAvatar.onerror = function() {
                console.log('❌ Ошибка загрузки аватара, показываем плейсхолдер');
                sidebarAvatar.style.display = 'none';
                if (sidebarPlaceholder) {
                    sidebarPlaceholder.style.display = 'flex';
                    sidebarPlaceholder.textContent = currentUser ? currentUser.charAt(0).toUpperCase() : '👤';
                }
            };
        }
        if (sidebarPlaceholder) {
            sidebarPlaceholder.style.display = 'none';
        }
    } else {
        // Нет аватара - показываем плейсхолдер
        if (sidebarAvatar) {
            sidebarAvatar.style.display = 'none';
        }
        if (sidebarPlaceholder) {
            sidebarPlaceholder.style.display = 'flex';
            sidebarPlaceholder.textContent = currentUser ? currentUser.charAt(0).toUpperCase() : '👤';
        }
    }
    
    // Также обновляем аватар в превью профиля если модальное окно открыто
    const profileAvatarPreview = document.getElementById('profileAvatarPreview');
    const profileAvatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
    
    if (profileAvatarPreview && avatarUrl) {
        profileAvatarPreview.src = avatarUrl;
        profileAvatarPreview.style.display = 'block';
        profileAvatarPreview.style.width = '120px';
        profileAvatarPreview.style.height = '120px';
        profileAvatarPreview.style.objectFit = 'cover';
        profileAvatarPreview.style.borderRadius = '50%';
    }
    
    if (profileAvatarPlaceholder) {
        profileAvatarPlaceholder.style.display = avatarUrl ? 'none' : 'flex';
    }
}

function loadContacts() {
    const chatsList = document.getElementById('chatsList');
    if (!chatsList) return;
    
    chatsList.innerHTML = '';

    console.log('📞 Загрузка контактов и групп...');
    let contactCount = 0;
    let groupCount = 0;

    // Показываем группы, где пользователь является участником
    for (const groupId in groups) {
        const group = groups[groupId];
        if (group.members && group.members.includes(currentUser)) {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item group-chat';
            chatItem.innerHTML = `
                <div class="item-avatar">
                    <div class="avatar-placeholder group-avatar">👥</div>
                </div>
                <div class="item-info">
                    <div class="item-name">${group.name}</div>
                    <div class="item-preview">Группа · ${group.members.length} участников</div>
                </div>
                <div class="group-actions">
                    <button class="action-btn small" data-group-id="${groupId}" title="Настройки группы">
                        <i class="fas fa-cog"></i>
                    </button>
                </div>
            `;
            
            chatItem.addEventListener('click', (e) => {
                if (!e.target.closest('.group-actions')) {
                    startGroupChat(groupId);
                }
            });
            
            const settingsBtn = chatItem.querySelector('.action-btn');
            settingsBtn.addEventListener('click', function() {
                openGroupSettingsModal(groupId);
            });
            
            chatsList.appendChild(chatItem);
            groupCount++;
        }
    }

    // Показываем обычных пользователей
    for (const username in users) {
        if (username !== currentUser) {
            const chatItem = document.createElement('div');
            chatItem.className = 'chat-item';
            chatItem.innerHTML = `
                <div class="item-avatar">
                    <div class="avatar-placeholder">${username.charAt(0).toUpperCase()}</div>
                </div>
                <div class="item-info">
                    <div class="item-name">${username}</div>
                    <div class="item-preview">${users[username].status}</div>
                </div>
            `;
            chatItem.addEventListener('click', () => startChat(username));
            chatsList.appendChild(chatItem);
            contactCount++;
        }
    }
    
    console.log(`✅ Загружено: ${contactCount} контактов, ${groupCount} групп`);
}

function startChat(username) {
    console.log('💬 Начало чата с:', username);
    currentChat = username;
    currentGroup = null;
    
    const chatPartnerName = document.getElementById('chatPartnerName');
    const partnerStatus = document.getElementById('partnerStatus');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    if (chatPartnerName) chatPartnerName.textContent = username;
    if (partnerStatus) partnerStatus.textContent = users[username].status;
    
    if (messageInput) {
        messageInput.disabled = false;
        messageInput.placeholder = `Напишите сообщение для ${username}...`;
    }
    
    if (sendButton) sendButton.disabled = false;
    
    loadMessages(username);
}

function startGroupChat(groupId) {
    console.log('💬 Начало группового чата:', groupId);
    currentChat = null;
    currentGroup = groupId;
    
    const group = groups[groupId];
    const chatPartnerName = document.getElementById('chatPartnerName');
    const partnerStatus = document.getElementById('partnerStatus');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendButton');
    
    if (chatPartnerName) chatPartnerName.textContent = group.name + ' (Группа)';
    if (partnerStatus) partnerStatus.textContent = `${group.members.length} участников`;
    
    if (messageInput) {
        messageInput.disabled = false;
        messageInput.placeholder = `Напишите сообщение в ${group.name}...`;
    }
    
    if (sendButton) sendButton.disabled = false;
    
    loadGroupMessages(groupId);
}

function loadMessages(partner) {
    const chatId = [currentUser, partner].sort().join('_');
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    chatMessages.innerHTML = '';
    
    if (messages[chatId]) {
        console.log(`📨 Загрузка сообщений для чата ${chatId}:`, messages[chatId].length);
        messages[chatId].forEach(msg => {
            displayMessage(msg.text, msg.sender === currentUser, msg.timestamp);
        });
    } else {
        console.log(`💬 Новый чат с ${partner}, сообщений нет`);
        const welcomeMsg = document.createElement('div');
        welcomeMsg.className = 'welcome-message';
        welcomeMsg.innerHTML = `
            <div class="welcome-icon">🌊</div>
            <h3>Начало разговора с ${partner}</h3>
            <p>Это начало вашей беседы с ${partner}. Отправьте первое сообщение!</p>
        `;
        chatMessages.appendChild(welcomeMsg);
    }
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function loadGroupMessages(groupId) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    chatMessages.innerHTML = '';
    
    if (messages[groupId]) {
        console.log(`📨 Загрузка сообщений для группы ${groupId}:`, messages[groupId].length);
        messages[groupId].forEach(msg => {
            displayGroupMessage(msg.text, msg.sender, msg.timestamp, msg.sender === currentUser);
        });
    } else {
        console.log(`💬 Новый групповой чат, сообщений нет`);
        const welcomeMsg = document.createElement('div');
        welcomeMsg.className = 'welcome-message';
        welcomeMsg.innerHTML = `
            <div class="welcome-icon">👥</div>
            <h3>Начало группового чата</h3>
            <p>Это начало вашего группового чата. Отправьте первое сообщение!</p>
        `;
        chatMessages.appendChild(welcomeMsg);
    }
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendMessage() {
    let chatId;
    let isGroup = false;
    
    if (currentChat) {
        chatId = [currentUser, currentChat].sort().join('_');
    } else if (currentGroup) {
        chatId = currentGroup;
        isGroup = true;
    } else {
        console.log('❌ Не выбран чат для отправки сообщения');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    const text = messageInput ? messageInput.value.trim() : '';
    
    if (!text) {
        console.log('❌ Пустое сообщение');
        return;
    }
    
    const timestamp = new Date().toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    if (!messages[chatId]) {
        messages[chatId] = [];
    }
    
    const message = { 
        text, 
        sender: currentUser, 
        timestamp,
        isGroup: isGroup
    };
    
    messages[chatId].push(message);
    localStorage.setItem('aquaMessages', JSON.stringify(messages));
    
    console.log(`📤 Отправлено сообщение в чат ${chatId}:`, text);
    
    if (isGroup) {
        displayGroupMessage(text, currentUser, timestamp, true);
    } else {
        displayMessage(text, true, timestamp);
    }
    
    if (messageInput) {
        messageInput.value = '';
        autoResizeTextarea(messageInput);
    }
    
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    // На мобильных устройствах скрываем клавиатуру после отправки
    if (window.innerWidth <= 768) {
        if (messageInput) messageInput.blur();
    }
}

function displayMessage(text, isSent, timestamp) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isSent ? 'sent' : 'received'}`;
    
    messageDiv.innerHTML = `
        <div class="message-text">${text}</div>
        <div class="message-time">${timestamp}</div>
    `;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function displayGroupMessage(text, sender, timestamp, isSent) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;
    
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isSent ? 'sent' : 'received'}`;
    
    if (!isSent) {
        messageDiv.innerHTML = `
            <div class="message-sender">${sender}</div>
            <div class="message-text">${text}</div>
            <div class="message-time">${timestamp}</div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-text">${text}</div>
            <div class="message-time">${timestamp}</div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function filterContacts() {
    const searchInput = document.getElementById('searchUsers');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase();
    const chatItems = document.querySelectorAll('.chat-item');
    
    let visibleCount = 0;
    chatItems.forEach(item => {
        const contactName = item.querySelector('.item-name').textContent.toLowerCase();
        const isVisible = contactName.includes(searchTerm);
        item.style.display = isVisible ? 'flex' : 'none';
        if (isVisible) visibleCount++;
    });
    
    console.log(`🔍 Поиск: "${searchTerm}", найдено: ${visibleCount}`);
}

function openSearchModal() {
    console.log('🔍 Открытие поиска...');
    const action = prompt('Выберите действие:\n1 - Найти пользователя\n2 - Создать группу');
    
    if (action === '1') {
        const searchTerm = prompt('Введите имя пользователя для поиска:');
        if (searchTerm) {
            let foundUser = null;
            for (const username in users) {
                if (username.toLowerCase().includes(searchTerm.toLowerCase()) && username !== currentUser) {
                    foundUser = username;
                    break;
                }
            }
            
            if (foundUser) {
                console.log('✅ Найден пользователь:', foundUser);
                startChat(foundUser);
            } else {
                console.log('❌ Пользователь не найден');
                alert('Пользователь не найден');
            }
        }
    } else if (action === '2') {
        openCreateGroupModal();
    }
}

// Функции для групповых чатов
function openCreateGroupModal() {
    console.log('👥 Открытие создания группы...');
    const modal = document.getElementById('createGroupModal');
    if (modal) {
        modal.style.display = 'block';
    }
    
    const groupName = document.getElementById('groupName');
    if (groupName) {
        groupName.value = '';
    }
    
    selectedUsers.clear();
    
    const selectedUsersList = document.getElementById('selectedUsersList');
    if (selectedUsersList) {
        selectedUsersList.innerHTML = '';
    }
    
    const selectedUsersContainer = document.getElementById('selectedUsers');
    if (selectedUsersContainer) {
        selectedUsersContainer.style.display = 'none';
    }
    
    loadAvailableUsers();
}

function closeCreateGroupModal() {
    const modal = document.getElementById('createGroupModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function loadAvailableUsers() {
    const usersList = document.getElementById('groupUsersList');
    if (!usersList) return;
    
    usersList.innerHTML = '';
    let userCount = 0;
    
    for (const username in users) {
        if (username !== currentUser) {
            const userItem = document.createElement('div');
            userItem.className = 'user-select-item';
            userItem.innerHTML = `
                <div class="user-select-info">
                    <div class="user-select-avatar">
                        <div class="avatar-placeholder small">${username.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="user-select-details">
                        <div class="user-select-name">${username}</div>
                        <div class="user-select-status">${users[username].status}</div>
                    </div>
                </div>
                <button class="select-user-btn" data-username="${username}">
                    <i class="fas fa-plus"></i>
                </button>
            `;
            
            const selectBtn = userItem.querySelector('.select-user-btn');
            selectBtn.addEventListener('click', function() {
                addUserToGroup(username);
            });
            
            usersList.appendChild(userItem);
            userCount++;
        }
    }
    
    console.log(`✅ Загружено пользователей для группы: ${userCount}`);
}

function filterGroupUsers() {
    const searchInput = document.getElementById('groupUserSearch');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase();
    const userItems = document.querySelectorAll('#groupUsersList .user-select-item');
    
    userItems.forEach(item => {
        const userName = item.querySelector('.user-select-name').textContent.toLowerCase();
        const isVisible = userName.includes(searchTerm);
        item.style.display = isVisible ? 'flex' : 'none';
    });
}

function addUserToGroup(username) {
    if (selectedUsers.has(username)) {
        console.log('❌ Пользователь уже выбран:', username);
        return;
    }
    
    selectedUsers.add(username);
    updateSelectedUsersList();
    console.log('✅ Пользователь добавлен в группу:', username);
}

function removeUserFromGroup(username) {
    selectedUsers.delete(username);
    updateSelectedUsersList();
    console.log('✅ Пользователь удален из группы:', username);
}

function updateSelectedUsersList() {
    const selectedList = document.getElementById('selectedUsersList');
    if (!selectedList) return;
    
    selectedList.innerHTML = '';
    
    if (selectedUsers.size === 0) {
        const selectedUsersContainer = document.getElementById('selectedUsers');
        if (selectedUsersContainer) {
            selectedUsersContainer.style.display = 'none';
        }
        return;
    }
    
    const selectedUsersContainer = document.getElementById('selectedUsers');
    if (selectedUsersContainer) {
        selectedUsersContainer.style.display = 'block';
    }
    
    selectedUsers.forEach(username => {
        const userItem = document.createElement('div');
        userItem.className = 'selected-user-item';
        userItem.innerHTML = `
            <div class="selected-user-info">
                <div class="avatar-placeholder x-small">${username.charAt(0).toUpperCase()}</div>
                <span class="selected-user-name">${username}</span>
            </div>
            <button class="remove-user-btn" data-username="${username}">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        const removeBtn = userItem.querySelector('.remove-user-btn');
        removeBtn.addEventListener('click', function() {
            removeUserFromGroup(username);
        });
        
        selectedList.appendChild(userItem);
    });
}

function createGroup() {
    const groupNameInput = document.getElementById('groupName');
    if (!groupNameInput) return;
    
    const groupName = groupNameInput.value.trim();
    
    if (!groupName) {
        showError(null, 'Введите название группы');
        return;
    }
    
    if (selectedUsers.size === 0) {
        showError(null, 'Выберите хотя бы одного участника');
        return;
    }
    
    const groupId = 'group_' + Date.now();
    const members = Array.from(selectedUsers);
    members.push(currentUser); // Добавляем создателя
    
    groups[groupId] = {
        id: groupId,
        name: groupName,
        creator: currentUser,
        members: members,
        createdAt: new Date().toISOString()
    };
    
    localStorage.setItem('aquaGroups', JSON.stringify(groups));
    
    console.log('✅ Группа создана:', groupName, 'Участники:', members);
    
    closeCreateGroupModal();
    loadContacts();
    startGroupChat(groupId);
    
    showSuccess(`Группа "${groupName}" создана!`);
}

// Функции управления группой
function openGroupSettingsModal(groupId) {
    console.log('⚙️ Открытие настроек группы:', groupId);
    const group = groups[groupId];
    if (!group) return;
    
    const editGroupName = document.getElementById('editGroupName');
    if (editGroupName) {
        editGroupName.value = group.name;
    }
    
    const modal = document.getElementById('groupSettingsModal');
    if (modal) {
        modal.style.display = 'block';
        // Сохраняем ID текущей группы
        modal.dataset.groupId = groupId;
    }
    
    loadGroupMembers(groupId);
    loadAvailableUsersForAdding(groupId);
}

function closeGroupSettingsModal() {
    const modal = document.getElementById('groupSettingsModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function loadGroupMembers(groupId) {
    const group = groups[groupId];
    const membersList = document.getElementById('groupMembersList');
    if (!membersList) return;
    
    membersList.innerHTML = '';
    
    group.members.forEach(username => {
        const memberItem = document.createElement('div');
        memberItem.className = 'group-member-item';
        const isCreator = username === group.creator;
        
        memberItem.innerHTML = `
            <div class="member-info">
                <div class="avatar-placeholder x-small">${username.charAt(0).toUpperCase()}</div>
                <span class="member-name">${username} ${isCreator ? '(Создатель)' : ''}</span>
            </div>
            ${!isCreator && group.creator === currentUser ? 
                `<button class="remove-member-btn" data-username="${username}">
                    <i class="fas fa-times"></i>
                </button>` : ''
            }
        `;
        
        if (!isCreator && group.creator === currentUser) {
            const removeBtn = memberItem.querySelector('.remove-member-btn');
            removeBtn.addEventListener('click', function() {
                removeMemberFromGroup(groupId, username);
            });
        }
        
        membersList.appendChild(memberItem);
    });
}

function loadAvailableUsersForAdding(groupId) {
    const group = groups[groupId];
    const usersList = document.getElementById('addUsersList');
    if (!usersList) return;
    
    usersList.innerHTML = '';
    
    for (const username in users) {
        if (username !== currentUser && !group.members.includes(username)) {
            const userItem = document.createElement('div');
            userItem.className = 'user-select-item';
            userItem.innerHTML = `
                <div class="user-select-info">
                    <div class="user-select-avatar">
                        <div class="avatar-placeholder small">${username.charAt(0).toUpperCase()}</div>
                    </div>
                    <div class="user-select-details">
                        <div class="user-select-name">${username}</div>
                        <div class="user-select-status">${users[username].status}</div>
                    </div>
                </div>
                <button class="add-user-btn" data-username="${username}">
                    <i class="fas fa-plus"></i>
                </button>
            `;
            
            const addBtn = userItem.querySelector('.add-user-btn');
            addBtn.addEventListener('click', function() {
                addMemberToGroup(groupId, username);
            });
            
            usersList.appendChild(userItem);
        }
    }
}

function filterAddUsers() {
    const searchInput = document.getElementById('addUserSearch');
    if (!searchInput) return;
    
    const searchTerm = searchInput.value.toLowerCase();
    const userItems = document.querySelectorAll('#addUsersList .user-select-item');
    
    userItems.forEach(item => {
        const userName = item.querySelector('.user-select-name').textContent.toLowerCase();
        const isVisible = userName.includes(searchTerm);
        item.style.display = isVisible ? 'flex' : 'none';
    });
}

function addMemberToGroup(groupId, username) {
    const group = groups[groupId];
    if (!group || group.members.includes(username)) return;
    
    group.members.push(username);
    localStorage.setItem('aquaGroups', JSON.stringify(groups));
    
    loadGroupMembers(groupId);
    loadAvailableUsersForAdding(groupId);
    
    // Добавляем системное сообщение в чат
    const systemMessage = {
        text: `Пользователь ${username} добавлен в группу`,
        sender: 'system',
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        isGroup: true
    };
    
    if (!messages[groupId]) messages[groupId] = [];
    messages[groupId].push(systemMessage);
    localStorage.setItem('aquaMessages', JSON.stringify(messages));
    
    showSuccess(`Пользователь ${username} добавлен в группу`);
}

function removeMemberFromGroup(groupId, username) {
    const group = groups[groupId];
    if (!group) return;
    
    group.members = group.members.filter(member => member !== username);
    localStorage.setItem('aquaGroups', JSON.stringify(groups));
    
    loadGroupMembers(groupId);
    loadAvailableUsersForAdding(groupId);
    
    // Добавляем системное сообщение в чат
    const systemMessage = {
        text: `Пользователь ${username} удален из группы`,
        sender: 'system',
        timestamp: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        isGroup: true
    };
    
    if (!messages[groupId]) messages[groupId] = [];
    messages[groupId].push(systemMessage);
    localStorage.setItem('aquaMessages', JSON.stringify(messages));
    
    showSuccess(`Пользователь ${username} удален из группы`);
}

function saveGroupSettings() {
    const modal = document.getElementById('groupSettingsModal');
    if (!modal) return;
    
    const groupId = modal.dataset.groupId;
    const groupNameInput = document.getElementById('editGroupName');
    if (!groupNameInput) return;
    
    const groupName = groupNameInput.value.trim();
    
    if (!groupName) {
        showError(null, 'Введите название группы');
        return;
    }
    
    const group = groups[groupId];
    if (!group) return;
    
    group.name = groupName;
    localStorage.setItem('aquaGroups', JSON.stringify(groups));
    
    closeGroupSettingsModal();
    loadContacts();
    
    // Обновляем заголовок чата если эта группа активна
    if (currentGroup === groupId) {
        const chatPartnerName = document.getElementById('chatPartnerName');
        if (chatPartnerName) {
            chatPartnerName.textContent = groupName + ' (Группа)';
        }
    }
    
    showSuccess('Настройки группы сохранены!');
}

function leaveGroup() {
    const modal = document.getElementById('groupSettingsModal');
    if (!modal) return;
    
    const groupId = modal.dataset.groupId;
    const group = groups[groupId];
    
    if (!group) return;
    
    if (confirm(`Вы уверены, что хотите покинуть группу "${group.name}"?`)) {
        group.members = group.members.filter(member => member !== currentUser);
        
        // Если в группе не осталось участников, удаляем её
        if (group.members.length === 0) {
            delete groups[groupId];
            delete messages[groupId];
        }
        
        localStorage.setItem('aquaGroups', JSON.stringify(groups));
        localStorage.setItem('aquaMessages', JSON.stringify(messages));
        
        closeGroupSettingsModal();
        loadContacts();
        
        // Если мы были в этом чате, переключаем на welcome screen
        if (currentGroup === groupId) {
            currentGroup = null;
            const chatPartnerName = document.getElementById('chatPartnerName');
            const partnerStatus = document.getElementById('partnerStatus');
            const messageInput = document.getElementById('messageInput');
            const sendButton = document.getElementById('sendButton');
            const chatMessages = document.getElementById('chatMessages');
            
            if (chatPartnerName) chatPartnerName.textContent = 'Aqua Messenger Pro';
            if (partnerStatus) partnerStatus.textContent = 'Выберите чат для начала общения';
            if (messageInput) messageInput.disabled = true;
            if (sendButton) sendButton.disabled = true;
            if (chatMessages) {
                chatMessages.innerHTML = `
                    <div class="welcome-screen">
                        <div class="welcome-icon">🌊</div>
                        <h2>Добро пожаловать в Aqua Messenger Pro!</h2>
                        <p>Начните общение, выбрав чат из списка слева</p>
                    </div>
                `;
            }
        }
        
        showSuccess(`Вы покинули группу "${group.name}"`);
    }
}

function deleteGroup() {
    const modal = document.getElementById('groupSettingsModal');
    if (!modal) return;
    
    const groupId = modal.dataset.groupId;
    const group = groups[groupId];
    
    if (!group || group.creator !== currentUser) {
        showError(null, 'Только создатель группы может её удалить');
        return;
    }
    
    if (confirm(`Вы уверены, что хотите удалить группу "${group.name}"? Это действие нельзя отменить.`)) {
        delete groups[groupId];
        delete messages[groupId];
        
        localStorage.setItem('aquaGroups', JSON.stringify(groups));
        localStorage.setItem('aquaMessages', JSON.stringify(messages));
        
        closeGroupSettingsModal();
        loadContacts();
        
        // Если мы были в этом чате, переключаем на welcome screen
        if (currentGroup === groupId) {
            currentGroup = null;
            const chatPartnerName = document.getElementById('chatPartnerName');
            const partnerStatus = document.getElementById('partnerStatus');
            const messageInput = document.getElementById('messageInput');
            const sendButton = document.getElementById('sendButton');
            const chatMessages = document.getElementById('chatMessages');
            
            if (chatPartnerName) chatPartnerName.textContent = 'Aqua Messenger Pro';
            if (partnerStatus) partnerStatus.textContent = 'Выберите чат для начала общения';
            if (messageInput) messageInput.disabled = true;
            if (sendButton) sendButton.disabled = true;
            if (chatMessages) {
                chatMessages.innerHTML = `
                    <div class="welcome-screen">
                        <div class="welcome-icon">🌊</div>
                        <h2>Добро пожаловать в Aqua Messenger Pro!</h2>
                        <p>Начните общение, выбрав чат из списка слева</p>
                    </div>
                `;
            }
        }
        
        showSuccess(`Группа "${group.name}" удалена`);
    }
}

// Функции профиля
function openProfileModal() {
    console.log('👤 Открытие редактора профиля...');
    if (!currentUser) return;
    
    const user = users[currentUser];
    if (!user) return;
    
    // Заполняем форму данными пользователя
    const profileUsername = document.getElementById('profileUsername');
    const profileEmail = document.getElementById('profileEmail');
    const profileStatus = document.getElementById('profileStatus');
    const profileBio = document.getElementById('profileBio');
    
    if (profileUsername) profileUsername.value = user.username;
    if (profileEmail) profileEmail.value = user.email || '';
    if (profileStatus) profileStatus.value = user.status || '🌊 Онлайн';
    if (profileBio) profileBio.value = user.bio || '';
    
    // Устанавливаем аватар
    if (user.avatar) {
        const profileAvatarPreview = document.getElementById('profileAvatarPreview');
        const profileAvatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
        
        if (profileAvatarPreview) {
            profileAvatarPreview.src = user.avatar;
            profileAvatarPreview.style.display = 'block';
        }
        if (profileAvatarPlaceholder) {
            profileAvatarPlaceholder.style.display = 'none';
        }
    } else {
        const profileAvatarPreview = document.getElementById('profileAvatarPreview');
        const profileAvatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
        
        if (profileAvatarPreview) profileAvatarPreview.style.display = 'none';
        if (profileAvatarPlaceholder) {
            profileAvatarPlaceholder.style.display = 'flex';
            profileAvatarPlaceholder.textContent = user.username.charAt(0).toUpperCase();
        }
    }
    
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        showError(null, 'Пожалуйста, выберите изображение');
        return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
        showError(null, 'Размер файла не должен превышать 5MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const avatarUrl = e.target.result;
        
        console.log('🖼️ Загрузка аватара завершена, размер:', avatarUrl.length, 'bytes');
        
        // Создаем изображение для проверки и обрезки
        const img = new Image();
        img.onload = function() {
            console.log('📐 Размер оригинального изображения:', img.width, 'x', img.height);
            
            // Создаем canvas для обрезки и сжатия
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Устанавливаем максимальный размер (200x200 пикселей для аватара)
            const maxSize = 200;
            let width = img.width;
            let height = img.height;
            
            // Рассчитываем новые размеры с сохранением пропорций
            if (width > height) {
                if (width > maxSize) {
                    height = Math.round((height * maxSize) / width);
                    width = maxSize;
                }
            } else {
                if (height > maxSize) {
                    width = Math.round((width * maxSize) / height);
                    height = maxSize;
                }
            }
            
            canvas.width = width;
            canvas.height = height;
            
            // Рисуем изображение на canvas с новыми размерами
            ctx.drawImage(img, 0, 0, width, height);
            
            // Получаем данные в формате JPEG с качеством 80%
            const compressedAvatarUrl = canvas.toDataURL('image/jpeg', 0.8);
            
            console.log('📐 Сжатое изображение:', width, 'x', height);
            console.log('💾 Размер сжатого аватара:', compressedAvatarUrl.length, 'bytes');
            
            // Обновляем превью в модальном окне
            const profileAvatarPreview = document.getElementById('profileAvatarPreview');
            const profileAvatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
            
            if (profileAvatarPreview) {
                profileAvatarPreview.src = compressedAvatarUrl;
                profileAvatarPreview.style.display = 'block';
                // Устанавливаем правильные стили для превью
                profileAvatarPreview.style.width = '120px';
                profileAvatarPreview.style.height = '120px';
                profileAvatarPreview.style.objectFit = 'cover';
                profileAvatarPreview.style.borderRadius = '50%';
            }
            
            if (profileAvatarPlaceholder) {
                profileAvatarPlaceholder.style.display = 'none';
            }
            
            // Сохраняем сжатый аватар для текущего пользователя
            if (currentUser && users[currentUser]) {
                users[currentUser].avatar = compressedAvatarUrl;
                localStorage.setItem('aquaUsers', JSON.stringify(users));
                
                // Обновляем аватар в интерфейсе
                updateUserAvatar(compressedAvatarUrl);
            }
            
            showSuccess('Аватар успешно обновлен!');
            
            // Очищаем input файла для возможности повторной загрузки
            event.target.value = '';
        };
        
        img.onerror = function() {
            console.log('❌ Ошибка загрузки изображения');
            showError(null, 'Ошибка при загрузке изображения');
        };
        
        img.src = avatarUrl;
    };
    
    reader.onerror = function() {
        console.log('❌ Ошибка чтения файла');
        showError(null, 'Ошибка при чтении файла');
    };
    
    reader.readAsDataURL(file);
}

function saveProfile() {
    if (!currentUser) return;
    
    const profileEmail = document.getElementById('profileEmail');
    const profileStatus = document.getElementById('profileStatus');
    const profileBio = document.getElementById('profileBio');
    
    if (!profileEmail || !profileStatus || !profileBio) return;
    
    const email = profileEmail.value.trim();
    const status = profileStatus.value.trim();
    const bio = profileBio.value.trim();
    
    // Валидация
    if (!email) {
        showError(null, 'Email обязателен для заполнения');
        return;
    }
    
    if (!status) {
        showError(null, 'Статус обязателен для заполнения');
        return;
    }
    
    // Обновляем данные пользователя
    users[currentUser].email = email;
    users[currentUser].status = status;
    users[currentUser].bio = bio;
    
    localStorage.setItem('aquaUsers', JSON.stringify(users));
    
    // Обновляем интерфейс
    updateUserInfo();
    closeProfileModal();
    
    showSuccess('Профиль успешно обновлен!');
}

function handleLogout() {
    console.log('🚪 Выход из аккаунта...');
    
    if (confirm('Вы уверены, что хотите выйти?')) {
        currentUser = null;
        currentChat = null;
        currentGroup = null;
        localStorage.removeItem('currentUser');
        
        // Сбрасываем интерфейс
        const app = document.getElementById('app');
        const authScreen = document.getElementById('authScreen');
        
        if (app) app.style.display = 'none';
        if (authScreen) authScreen.style.display = 'flex';
        
        // Очищаем формы
        clearAuthForms();
        closeProfileModal();
        
        showSuccess('Вы успешно вышли из аккаунта');
    }
}

function clearAuthForms() {
    const loginUsername = document.getElementById('loginUsername');
    const loginPassword = document.getElementById('loginPassword');
    const registerUsername = document.getElementById('registerUsername');
    const registerEmail = document.getElementById('registerEmail');
    const registerPassword = document.getElementById('registerPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    
    if (loginUsername) loginUsername.value = '';
    if (loginPassword) loginPassword.value = '';
    if (registerUsername) registerUsername.value = '';
    if (registerEmail) registerEmail.value = '';
    if (registerPassword) registerPassword.value = '';
    if (confirmPassword) confirmPassword.value = '';
    
    // Сбрасываем ошибки
    const loginError = document.getElementById('loginError');
    const registerError = document.getElementById('registerError');
    if (loginError) loginError.style.display = 'none';
    if (registerError) registerError.style.display = 'none';
}

function checkExistingSession() {
    const savedUser = localStorage.getItem('currentUser');
    console.log('🔍 Проверка сохраненной сессии:', savedUser);
    
    if (savedUser && users[savedUser]) {
        currentUser = savedUser;
        console.log('✅ Восстановлена сессия для:', currentUser);
        showApp();
    } else {
        console.log('❌ Нет сохраненной сессии');
    }
}

function showError(element, message) {
    console.log('❌ Ошибка:', message);
    if (element) {
        element.textContent = message;
        element.style.display = 'block';
        
        setTimeout(() => {
            element.style.display = 'none';
        }, 5000);
    } else {
        // Если элемент не передан, показываем alert
        alert(message);
    }
}

function showSuccess(message) {
    console.log('✅ Успех:', message);
    
    const notification = document.createElement('div');
    notification.className = 'success-notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        z-index: 3000;
        animation: slideInRight 0.5s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-in forwards';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 500);
    }, 3000);
}

// Добавляем стили для анимаций
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .success-notification {
        font-weight: 500;
    }
    
    .auth-error {
        color: #ff4444;
        font-size: 14px;
        margin-top: 10px;
        display: none;
        padding: 10px;
        background: rgba(255, 68, 68, 0.1);
        border-radius: 8px;
        border-left: 3px solid #ff4444;
    }
    
    .welcome-message {
        text-align: center;
        padding: 40px 20px;
        color: #03045e;
        opacity: 0.7;
    }
    
    .welcome-message .welcome-icon {
        font-size: 3rem;
        margin-bottom: 15px;
    }
    
    .welcome-message h3 {
        margin-bottom: 10px;
        font-weight: 600;
    }
    
    .welcome-message p {
        font-size: 0.9rem;
    }
    
    /* Гарантия что кнопки работают */
    button {
        cursor: pointer !important;
    }
    
    .wave-btn {
        cursor: pointer !important;
    }
    
    /* Стили для модального окна */
    .modal-content.medium {
        width: 500px;
        max-width: 90vw;
    }
    
    .avatar-upload-section {
        text-align: center;
        margin-bottom: 25px;
        padding: 20px;
        background: rgba(0, 180, 216, 0.05);
        border-radius: 15px;
    }
    
    .avatar-preview-large {
        position: relative;
        display: inline-block;
        margin-bottom: 15px;
    }
    
    .avatar-preview-large img {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        object-fit: cover;
        border: 3px solid #00b4d8;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
    
    .avatar-preview-large .avatar-placeholder {
        width: 120px;
        height: 120px;
        border-radius: 50%;
        background: linear-gradient(135deg, #00b4d8, #0077b6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 3rem;
        color: white;
        border: 3px solid #00b4d8;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
    
    .upload-btn {
        background: rgba(0, 180, 216, 0.1);
        color: #00b4d8;
        border: 2px dashed #00b4d8;
        padding: 10px 20px;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.3s ease;
        display: inline-flex;
        align-items: center;
        gap: 8px;
    }
    
    .upload-btn:hover {
        background: rgba(0, 180, 216, 0.2);
        transform: translateY(-2px);
    }
    
    .profile-actions {
        display: flex;
        gap: 5px;
    }
    
    .action-btn {
        width: 35px;
        height: 35px;
        border-radius: 50%;
        border: none;
        background: transparent;
        color: #03045e;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .action-btn:hover {
        background: rgba(0, 180, 216, 0.1);
        color: #00b4d8;
    }
    
    .modal-actions {
        display: flex;
        gap: 15px;
        margin-top: 25px;
        padding-top: 20px;
        border-top: 1px solid rgba(0, 180, 216, 0.1);
    }
    
    .btn-primary {
        background: #00b4d8;
        color: white;
        border: none;
        padding: 12px 25px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
        flex: 1;
    }
    
    .btn-primary:hover {
        background: #0077b6;
        transform: translateY(-2px);
    }
    
    .btn-secondary {
        background: transparent;
        color: #03045e;
        border: 1px solid rgba(0, 180, 216, 0.3);
        padding: 12px 25px;
        border-radius: 10px;
        cursor: pointer;
        font-weight: 600;
        transition: all 0.3s ease;
        flex: 1;
    }
    
    .btn-secondary:hover {
        border-color: #00b4d8;
        color: #00b4d8;
    }
    
    @keyframes modalSlideIn {
        from {
            opacity: 0;
            transform: translate(-50%, -60%);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%);
        }
    }
    
    .modal-content {
        animation: modalSlideIn 0.3s ease;
    }
    
    /* Стили для групповых чатов */
    .group-chat {
        position: relative;
    }
    
    .group-avatar {
        background: linear-gradient(135deg, #ff6b6b, #ffa726) !important;
    }
    
    .group-actions {
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .chat-item:hover .group-actions {
        opacity: 1;
    }
    
    .action-btn.small {
        width: 30px;
        height: 30px;
        font-size: 0.8rem;
    }
    
    /* Стили для выбора пользователей */
    .user-select-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px;
        border-radius: 10px;
        margin-bottom: 5px;
        transition: all 0.3s ease;
    }
    
    .user-select-item:hover {
        background: rgba(0, 180, 216, 0.05);
    }
    
    .user-select-info {
        display: flex;
        align-items: center;
        gap: 10px;
        flex: 1;
    }
    
    .user-select-avatar .avatar-placeholder.small {
        width: 35px;
        height: 35px;
        font-size: 0.9rem;
    }
    
    .user-select-details {
        display: flex;
        flex-direction: column;
    }
    
    .user-select-name {
        font-weight: 500;
        color: #03045e;
    }
    
    .user-select-status {
        font-size: 0.8rem;
        color: #03045e;
        opacity: 0.7;
    }
    
    .select-user-btn, .add-user-btn {
        width: 30px;
        height: 30px;
        border-radius: 50%;
        border: none;
        background: linear-gradient(135deg, #00b4d8, #0077b6);
        color: white;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .select-user-btn:hover, .add-user-btn:hover {
        background: linear-gradient(135deg, #0099c8, #0067a6);
        transform: scale(1.1);
    }
    
    /* Стили для выбранных пользователей */
    .selected-users {
        margin: 15px 0;
        padding: 15px;
        background: rgba(0, 180, 216, 0.05);
        border-radius: 10px;
        display: none;
    }
    
    .selected-users h4 {
        margin-bottom: 10px;
        font-size: 0.9rem;
        color: #03045e;
        opacity: 0.8;
    }
    
    .selected-users-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
    
    .selected-user-item {
        display: flex;
        align-items: center;
        gap: 8px;
        background: white;
        padding: 8px 12px;
        border-radius: 20px;
        border: 1px solid rgba(0, 180, 216, 0.2);
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .selected-user-info {
        display: flex;
        align-items: center;
        gap: 6px;
    }
    
    .avatar-placeholder.x-small {
        width: 25px;
        height: 25px;
        font-size: 0.7rem;
    }
    
    .selected-user-name {
        font-size: 0.8rem;
        font-weight: 500;
        color: #03045e;
    }
    
    .remove-user-btn {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: none;
        background: #ff4444;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.7rem;
        transition: all 0.3s ease;
    }
    
    .remove-user-btn:hover {
        background: #cc0000;
        transform: scale(1.1);
    }
    
    /* Стили для участников группы */
    .group-member-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px;
        border-radius: 8px;
        margin-bottom: 5px;
        background: rgba(0, 180, 216, 0.05);
    }
    
    .member-info {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .member-name {
        font-weight: 500;
        color: #03045e;
    }
    
    .remove-member-btn {
        width: 25px;
        height: 25px;
        border-radius: 50%;
        border: none;
        background: #ff4444;
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.7rem;
        transition: all 0.3s ease;
    }
    
    .remove-member-btn:hover {
        background: #cc0000;
        transform: scale(1.1);
    }
    
    /* Стили для системных сообщений */
    .message.system {
        align-self: center;
        background: rgba(0, 180, 216, 0.1);
        color: #03045e;
        opacity: 0.7;
        font-style: italic;
        max-width: 50%;
        text-align: center;
    }
    
    .message-sender {
        font-size: 0.8rem;
        font-weight: 600;
        margin-bottom: 2px;
        opacity: 0.8;
    }
    
    /* Стили для кнопки удаления группы */
    .btn-danger {
        background: #ff4444 !important;
        color: white !important;
        border: none !important;
    }
    
    .btn-danger:hover {
        background: #cc0000 !important;
        transform: translateY(-2px);
    }
    
    /* Стили для мобильной навигации */
    .mobile-nav {
        display: none;
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        background: white;
        border-top: 1px solid rgba(0, 180, 216, 0.1);
        z-index: 2000;
        padding: 10px;
        justify-content: space-around;
        box-shadow: 0 -2px 10px rgba(0,0,0,0.1);
    }
    
    .mobile-nav-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        background: none;
        border: none;
        color: #03045e;
        opacity: 0.6;
        padding: 8px 12px;
        border-radius: 10px;
        transition: all 0.3s ease;
        font-size: 0.7rem;
        gap: 4px;
        cursor: pointer;
    }
    
    .mobile-nav-btn.active {
        opacity: 1;
        background: rgba(0, 180, 216, 0.1);
        color: #00b4d8;
    }
    
    .mobile-nav-btn i {
        font-size: 1.2rem;
    }
    
    /* Стили для сайдбара на мобильных */
    @media (max-width: 768px) {
        .sidebar {
            transform: translateX(-100%);
            transition: transform 0.3s ease;
        }
        
        .sidebar.active {
            transform: translateX(0);
        }
        
        .mobile-nav {
            display: flex;
        }
    }
    
    @media (max-width: 768px) {
        .modal-actions {
            flex-direction: column;
        }
        
        .avatar-preview-large img,
        .avatar-preview-large .avatar-placeholder {
            width: 100px;
            height: 100px;
            font-size: 2.5rem;
        }
        
        .selected-users-list {
            flex-direction: column;
        }
        
        .selected-user-item {
            width: 100%;
            justify-content: space-between;
        }
        
        .group-actions {
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Тестовая функция для проверки кнопок
function testButtons() {
    console.log('🧪 Тестирование кнопок...');
    
    const loginBtn = document.getElementById('loginButton');
    const registerBtn = document.getElementById('registerButton');
    
    console.log('🔍 Статус кнопок:', {
        loginButton: {
            exists: !!loginBtn,
            disabled: loginBtn?.disabled,
            onclick: !!loginBtn?.onclick
        },
        registerButton: {
            exists: !!registerBtn,
            disabled: registerBtn?.disabled,
            onclick: !!registerBtn?.onclick
        }
    });
}