const { 
    createChatSession, 
    generateTextChatResponse, 
    generateReport 
} = require('./services/geminiService');

function setupSocketHandler(ws) {
    const chatSession = createChatSession();
    const messages = [];

    ws.on('message', async (data, isBinary) => {
        try {
            if (!isBinary) {
                const message = JSON.parse(data.toString());
                
                if (message.type === 'START_CALL') {
                    const aiReply = await generateTextChatResponse(
                        chatSession, 
                        'Please start the health screening. Greet the patient warmly.'
                    );
                    messages.push({ role: 'assistant', content: aiReply });
                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'ai_reply', text: aiReply }));
                    }

                } else if (message.type === 'USER_TEXT') {
                    const userText = message.text;
                    console.log('User said:', userText);
                    messages.push({ role: 'user', content: userText });

                    const aiReply = await generateTextChatResponse(chatSession, userText);
                    console.log('AI replied:', aiReply);
                    messages.push({ role: 'assistant', content: aiReply });

                    if (ws.readyState === ws.OPEN) {
                        ws.send(JSON.stringify({ type: 'ai_reply', text: aiReply }));
                    }

                } else if (message.type === 'END_CALL') {
                    console.log('Generating report...');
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
