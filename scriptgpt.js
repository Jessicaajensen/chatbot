// Get DOM elements
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const typingIndicator = document.getElementById('typingIndicator');

// Sample bot responses for demonstration
const botResponses = [
    "That's interesting! Tell me more about that.",
    "I understand. How can I help you with this?",
    "Thanks for sharing! What would you like to know?",
    "I'm here to assist you. What's your next question?",
    "That's a great point! Anything else on your mind?",
    "I see. Is there anything specific you'd like help with?",
    "Absolutely! What other questions do you have?",
    "I'm learning from our conversation. What else can I help you with?",
    "Could you elaborate on that?",
    "That makes sense. What would you like to explore next?",
    "I appreciate you sharing that with me.",
    "Let me help you with that. What specific aspect interests you most?"
];

// Function to add a message to the chat
function addMessage(content, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    messageDiv.textContent = content;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Function to scroll chat to bottom
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Function to show typing indicator
function showTypingIndicator() {
    typingIndicator.style.display = 'block';
    chatMessages.appendChild(typingIndicator);
    scrollToBottom();
}

// Function to hide typing indicator
function hideTypingIndicator() {
    typingIndicator.style.display = 'none';
}

// Function to get bot response (you can replace this with API calls)
function getBotResponse(userMessage) {
    // Simple keyword-based responses for demonstration
    const message = userMessage.toLowerCase();
    
    if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
        return "Hello! How can I assist you today?";
    } else if (message.includes('how are you')) {
        return "I'm doing great, thank you for asking! How are you?";
    } else if (message.includes('bye') || message.includes('goodbye')) {
        return "Goodbye! Have a wonderful day!";
    } else if (message.includes('help')) {
        return "I'm here to help! What do you need assistance with?";
    } else if (message.includes('thank')) {
        return "You're very welcome! Is there anything else I can help you with?";
    } else if (message.includes('weather')) {
        return "I don't have access to current weather data, but you can check your local weather service for accurate information.";
    } else if (message.includes('time')) {
        return `The current time is ${new Date().toLocaleTimeString()}.`;
    } else if (message.includes('date')) {
        return `Today's date is ${new Date().toLocaleDateString()}.`;
    } else {
        // Return random response for other messages
        return botResponses[Math.floor(Math.random() * botResponses.length)];
    }
}

// Function to handle sending messages
function sendMessage() {
    const message = messageInput.value.trim();
    
    // Don't send empty messages
    if (message === '') return;
    
    // Add user message to chat
    addMessage(message, true);
    
    // Clear input field
    messageInput.value = '';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Simulate bot "thinking" time (1-3 seconds)
    const thinkingTime = 1000 + Math.random() * 2000;
    
    setTimeout(() => {
        hideTypingIndicator();
        
        // Get bot response
        const botResponse = getBotResponse(message);
        
        // Add bot response to chat
        addMessage(botResponse, false);
    }, thinkingTime);
}

// Function to handle Enter key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// Function to disable/enable send button
function toggleSendButton() {
    const message = messageInput.value.trim();
    sendButton.disabled = message === '';
    sendButton.style.opacity = message === '' ? '0.5' : '1';
}

// Event listeners
sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', handleKeyPress);
messageInput.addEventListener('input', toggleSendButton);

// Focus on input field when page loads
window.addEventListener('load', () => {
    messageInput.focus();
    toggleSendButton(); // Set initial button state
});

// Optional: Handle form submission (if you wrap input in a form later)
function handleFormSubmit(event) {
    event.preventDefault();
    sendMessage();
}

// Additional utility functions

// Function to clear chat (you can call this if needed)
function clearChat() {
    const messages = chatMessages.querySelectorAll('.message');
    messages.forEach(message => message.remove());
    
    // Re-add welcome message
    const welcomeMessage = document.createElement('div');
    welcomeMessage.className = 'welcome-message';
    welcomeMessage.textContent = '👋 Hello! I\'m your AI assistant. How can I help you today?';
    chatMessages.appendChild(welcomeMessage);
}

// Function to simulate typing effect for bot responses (optional enhancement)
function typeMessage(message, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    chatMessages.appendChild(messageDiv);
    
    let index = 0;
    const typingSpeed = 50; // milliseconds per character
    
    const typeInterval = setInterval(() => {
        messageDiv.textContent = message.substring(0, index + 1);
        index++;
        
        if (index === message.length) {
            clearInterval(typeInterval);
        }
        
        scrollToBottom();
    }, typingSpeed);
}

// Function to handle connection status (for future API integration)
function updateConnectionStatus(isConnected) {
    const statusIndicator = document.querySelector('.status-indicator');
    
    if (isConnected) {
        statusIndicator.style.background = '#00ff88';
        statusIndicator.title = 'Connected';
    } else {
        statusIndicator.style.background = '#ff4444';
        statusIndicator.title = 'Disconnected';
    }
}

// Initialize connection status as connected
updateConnectionStatus(true);

// Export functions for potential external use (if using modules)
// export { addMessage, sendMessage, clearChat, getBotResponse };