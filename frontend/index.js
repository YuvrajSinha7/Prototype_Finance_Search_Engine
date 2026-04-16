document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const sidebar = document.getElementById('sidebar');
    const rightSidebar = document.getElementById('right-sidebar');
    const menuBtn = document.getElementById('menu-btn');
    const orgTitleBtn = document.getElementById('org-title');
    const newChatBtn = document.getElementById('new-chat-btn');
    const chatInput = document.getElementById('chat-input');
    const submitBtn = document.getElementById('submit-btn');
    const greetingContainer = document.getElementById('greeting-container');
    const messagesContainer = document.getElementById('messages-container');
    const recentList = document.getElementById('recent-list');
    const chatContainer = document.querySelector('.chat-container');

    // State
    let isFirstMessage = true;
    let chatHistory = [];

    // --- UI Interactions ---

    // Toggle Left Sidebar
    menuBtn.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            sidebar.classList.toggle('mobile-open');
        } else {
            sidebar.classList.toggle('collapsed');
        }
    });

    // Toggle Right Sidebar
    if (orgTitleBtn) {
        orgTitleBtn.addEventListener('click', () => {
            rightSidebar.classList.toggle('collapsed');
        });
    }

    // Handle Input change (enable/disable submit button)
    chatInput.addEventListener('input', (e) => {
        if (e.target.value.trim().length > 0) {
            submitBtn.removeAttribute('disabled');
        } else {
            submitBtn.setAttribute('disabled', 'true');
        }
    });

    // Handle 'Enter' key press
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatInput.value.trim().length > 0) {
            handleSendMessage();
        }
    });

    // Handle Submit Button click
    submitBtn.addEventListener('click', () => {
        if (chatInput.value.trim().length > 0) {
            handleSendMessage();
        }
    });

    // New Chat Button
    newChatBtn.addEventListener('click', startNewChat);

    // Make suggestion cards callable from global scope (used in inline onclick)
    window.sendSuggestion = function (text) {
        chatInput.value = text;
        submitBtn.removeAttribute('disabled');
        handleSendMessage();
    };

    // --- Chat Logic ---

    function startNewChat() {
        isFirstMessage = true;
        messagesContainer.innerHTML = '';
        greetingContainer.style.display = 'block';
        chatInput.value = '';
        submitBtn.setAttribute('disabled', 'true');
        // If on mobile, close sidebar
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('mobile-open');
        }
    }

    async function handleSendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Hide greeting on first message
        if (isFirstMessage) {
            greetingContainer.style.display = 'none';
            isFirstMessage = false;
            addToSidebarRecent(text);
        }

        // Add User Message to UI
        addMessageToUI(text, 'user');

        // Clear input
        chatInput.value = '';
        submitBtn.setAttribute('disabled', 'true');

        // Add Shimmer (loading) to UI
        const shimmerId = addShimmerToUI();

        // Backend API Fetch
        let responseText = "Sorry, I couldn't connect to the backend server.";
        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text, history: chatHistory })
            });

            if (res.ok) {
                const data = await res.json();
                responseText = data.response;
                chatHistory.push({"role": "user", "content": text});
                chatHistory.push({"role": "assistant", "content": responseText});
            } else {
                responseText = `Server Error: ${res.statusText}`;
            }
        } catch (error) {
            console.error("Fetch error:", error);
            responseText = "Network error. Make sure your Python backend is running!";
        }

        // Remove Shimmer
        removeMessageFromUI(shimmerId);

        // Add Bot Message to UI
        addMessageToUI(responseText, 'bot');
    }

    function addMessageToUI(text, sender) {
        const messageWrapper = document.createElement('div');
        messageWrapper.classList.add('message-wrapper', `${sender}-message-wrapper`);

        if (sender === 'user') {
            const userImageHtml = `
                <div class="user-avatar avatar-icon">
                    <img src="https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff" alt="User">
                </div>
            `;
            messageWrapper.innerHTML = `
                <div class="message-content user-message">
                    ${text}
                </div>
                ${userImageHtml} <!-- Avatar on the right for user -->
            `;
        } else {
            // Note: marked library is included in index.html to parse Markdown
            const parsedText = typeof marked !== 'undefined' ? marked.parse(text) : text;
            const botAvatarHtml = `
                <div class="avatar-icon bot-avatar">
                    <span class="material-symbols-outlined">temp_preferences_custom</span>
                </div>
            `;
            messageWrapper.innerHTML = `
                ${botAvatarHtml}
                <div class="message-content bot-message">
                    ${parsedText}
                </div>
            `;
        }

        messagesContainer.appendChild(messageWrapper);
        scrollToBottom();
    }

    function addShimmerToUI() {
        const shimmerId = 'shimmer-' + Date.now();
        const messageWrapper = document.createElement('div');
        messageWrapper.classList.add('message-wrapper', 'bot-message-wrapper');
        messageWrapper.id = shimmerId;

        const botAvatarHtml = `
            <div class="avatar-icon bot-avatar">
                <span class="material-symbols-outlined">temp_preferences_custom</span>
            </div>
        `;

        messageWrapper.innerHTML = `
            ${botAvatarHtml}
            <div class="message-content bot-message" style="width: 100%; max-width: 600px;">
                <div class="shimmer"></div>
                <div class="shimmer" style="width: 80%"></div>
                <div class="shimmer" style="width: 60%"></div>
            </div>
        `;

        messagesContainer.appendChild(messageWrapper);
        scrollToBottom();
        return shimmerId;
    }

    function removeMessageFromUI(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    function scrollToBottom() {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    function addToSidebarRecent(text) {
        const truncatedText = text.length > 25 ? text.substring(0, 25) + '...' : text;
        const li = document.createElement('li');
        li.classList.add('recent-item');
        li.innerHTML = `
            <span class="material-symbols-outlined">chat_bubble</span>
            <span>${truncatedText}</span>
        `;

        if (recentList.children.length === 0) {
            recentList.appendChild(li);
        } else {
            recentList.insertBefore(li, recentList.firstChild);
        }
    }


});
