document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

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
                throw new Error('Network response was not ok');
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
            thinkingMessageElement.textContent = 'Failed to get response from server.';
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
        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});