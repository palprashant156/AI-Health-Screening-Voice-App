const { 
    createChatSession, 
    generateTextChatResponse, 
    generateReport 
} = require('./services/geminiService');

function setupSocketHandler(ws) {
    // Create a Gemini Chat Session and message log for this connection
    const chatSession = createChatSession();
    const messages = []; // Keep a plain log for the report

    ws.on('message', async (data, isBinary) => {
        try {
            if (!isBinary) {
                // Handle JSON text messages
                const message = JSON.parse(data.toString());
                
                if (message.type === 'START_CALL') {
                    // Trigger initial greeting
                    const aiReply = await generateTextChatResponse(
                        chatSession, 
                        'Please start the health screening. Greet the patient warmly.'
                    );
                    messages.push({ role: 'assistant', content: aiReply });
                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'ai_reply', text: aiReply }));
                    }

                } else if (message.type === 'USER_TEXT') {
                    // Receive transcribed text from browser Web Speech API
                    const userText = message.text;
                    console.log('User said (via browser STT):', userText);
                    messages.push({ role: 'user', content: userText });

                    const aiReply = await generateTextChatResponse(chatSession, userText);
                    console.log('AI replied:', aiReply);
                    messages.push({ role: 'assistant', content: aiReply });

                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'ai_reply', text: aiReply }));
                    }

                } else if (message.type === 'END_CALL') {
                    console.log('Call ended, generating report...');
                    const report = await generateReport(messages);
                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'REPORT', payload: report }));
                    }
                }
            }
        } catch (error) {
            console.error('Error handling message:', error);
            if (ws.readyState === ws.OPEN) {
                ws.send(JSON.stringify({ type: 'ERROR', message: 'An error occurred during processing.' }));
            }
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
    });
}

module.exports = setupSocketHandler;
