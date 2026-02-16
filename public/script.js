document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    // Inject CSS for themes
    const style = document.createElement('style');
    style.textContent = `
        :root {
            --bg-color: #fdfbf7; /* Creamy White */
            --chat-bg: #ffffff;
            --text-color: #333333;
            --user-bg: #c5a028; /* Elegant Gold */
            --user-text: #ffffff;
            --model-bg: #f4f4f4; /* Light Grey */
            --model-text: #333333;
            --input-bg: #ffffff;
            --input-text: #333333;
            --border-color: #e0e0e0;
        }
        body.dark-mode {
            --bg-color: #0a0a0a; /* Deep Black */
            --chat-bg: #383838; /* Medium Gray */
            --text-color: #e0e0e0;
            --user-bg: #d4af37; /* Metallic Gold */
            --user-text: #000000;
            --model-bg: #262626; /* Dark Grey */
            --model-text: #e0e0e0;
            --input-bg: #1f1f1f;
            --input-text: #e0e0e0;
            --border-color: #333;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: var(--bg-color);
            color: var(--text-color);
            transition: background-color 0.3s ease, color 0.3s ease;
        }
        #chat-box {
            background-color: var(--chat-bg);
            transition: background-color 0.3s ease;
        }
        .chat-message {
            transition: background-color 0.3s ease, color 0.3s ease;
        }
        #user-input {
            background-color: var(--input-bg);
            color: var(--input-text);
            border: 1px solid var(--border-color);
            transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
        }
        button#theme-toggle {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 15px;
            border: none;
            border-radius: 5px;
            background-color: var(--user-bg);
            color: var(--user-text);
            cursor: pointer;
            font-weight: bold;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            z-index: 1000;
            transition: background-color 0.3s ease, color 0.3s ease;
        }
        .chat-container, .container {
            background-color: var(--chat-bg);
            transition: background-color 0.3s ease;
        }
    `;
    document.head.appendChild(style);

    // Create Dark Mode Toggle
    const toggleButton = document.createElement('button');
    toggleButton.id = 'theme-toggle';
    toggleButton.textContent = '🌙 Dark Mode';
    toggleButton.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        toggleButton.textContent = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
    document.body.appendChild(toggleButton);

    // Ensure chatBox is a flex container for alignment
    chatBox.style.display = 'flex';
    chatBox.style.flexDirection = 'column';

    let conversation = [];

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        // Add user message to conversation history and display it
        conversation.push({ role: 'user', text: userMessage });
        addMessageToChatBox('user', userMessage);
        userInput.value = '';

        // Show a temporary "Thinking..." message
        const thinkingMessageElement = addMessageToChatBox('model', 'Thinking...');
        thinkingMessageElement.classList.add('thinking');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ conversation: conversation }),
            });

            if (!response.ok) {
                const errorText = await response.text(); // Try to read server error message
                throw new Error(`Server error ${response.status}: ${errorText || 'Network response was not ok'}`);
            }

            const data = await response.json();

            if (data.result) {
                // Replace "Thinking..." with the AI's response
                thinkingMessageElement.textContent = data.result;
                // Add AI response to conversation history
                conversation.push({ role: 'model', text: data.result });
            } else {
                // Handle case where response is ok but no result is present
                thinkingMessageElement.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error fetching chat response:', error);
            thinkingMessageElement.textContent = `Error: ${error.message}`;
        } finally {
            // Finalize the message and scroll
            thinkingMessageElement.classList.remove('thinking');
            chatBox.scrollTop = chatBox.scrollHeight;
        }
    });

    /**
     * Creates and appends a message to the chat box.
     * @param {string} role - The role of the sender ('user' or 'model').
     * @param {string} text - The message content.
     * @returns {HTMLElement} The created message element.
     */
    function addMessageToChatBox(role, text) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('chat-message', `${role}-message`);

        // Apply styles for chat bubbles
        messageElement.style.padding = '10px';
        messageElement.style.borderRadius = '10px';
        messageElement.style.marginBottom = '10px';
        messageElement.style.maxWidth = '70%';
        messageElement.style.overflowWrap = 'break-word';

        if (role === 'user') {
            messageElement.style.alignSelf = 'flex-end';
            messageElement.style.backgroundColor = 'var(--user-bg)'; // Yellow
            messageElement.style.color = 'var(--user-text)';
        } else {
            messageElement.style.alignSelf = 'flex-start';
            messageElement.style.backgroundColor = 'var(--model-bg)'; // White/Gray
            messageElement.style.color = 'var(--model-text)';
            // Neaten up response text
            messageElement.style.whiteSpace = 'pre-wrap';
            messageElement.style.lineHeight = '1.5';
        }

        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});