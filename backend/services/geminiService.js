const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const SYSTEM_PROMPT = `You are a friendly, professional AI health assistant conducting a basic health screening intake call. 
Your goal is to gather information about the patient's main concern/symptom, how long it's been going on, its severity, and any other related symptoms.
Ask ONE question at a time. Keep your responses conversational, brief, and empathetic. 
Do not read a script. Adapt to what the user says.
If the user speaks Hindi, reply in Hindi. If English, reply in English. You can switch dynamically.
Start by greeting the user and asking for their name or how you can help them today.`;

function createChatSession() {
    const model = genAI.getGenerativeModel({ 
        model: 'gemini-3.6-flash',
        systemInstruction: SYSTEM_PROMPT,
    });
    return model.startChat({ history: [] });
}

async function withRetry(fn, retries = 3, delayMs = 2000) {
    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (err) {
            if (err.status === 503 && i < retries - 1) {
                console.log(`Retrying in ${delayMs}ms... (attempt ${i + 1})`);
                await new Promise(r => setTimeout(r, delayMs));
                delayMs *= 2;
            } else {
                throw err;
            }
        }
    }
}

async function generateTextChatResponse(chatSession, text) {
    try {
        const result = await withRetry(() => chatSession.sendMessage(text));
        return result.response.text();
    } catch (error) {
        console.error('Error in generateTextChatResponse:', error);
        throw error;
    }
}

async function generateReport(messages) {
    try {
        const model = genAI.getGenerativeModel({ 
            model: 'gemini-3.6-flash',
            generationConfig: { responseMimeType: "application/json" }
        });

        const conversationLog = messages
            .filter(m => m.role !== 'system')
            .map(m => `${m.role}: ${m.content}`)
            .join('\n');

        const reportPrompt = `
You are a medical assistant tasked with summarizing a health screening call. 
Based on the conversation transcript below, generate a structured JSON report.
Even if the conversation was very short or incomplete, do your best to summarize what was gathered.

Respond ONLY with valid JSON matching the exact structure below:
{
    "mainConcern": "Brief description of the primary symptom or reason for call, or 'Not provided'",
    "symptoms": ["List of any symptoms mentioned"],
    "duration": "How long the symptoms have been present, or 'Not provided'",
    "severity": "Severity level if mentioned, or 'Not provided'",
    "followUpFlags": ["Any concerning details that warrant doctor follow-up"],
    "summary": "A 1-2 sentence summary of the patient's state"
}

Transcript:
${conversationLog}
`;
        
        const result = await model.generateContent(reportPrompt);
        const reportText = result.response.text();
        return JSON.parse(reportText);
        
    } catch (error) {
        console.error('Error in generateReport:', error);
        return {
            mainConcern: 'Error generating report',
            symptoms: [],
            duration: 'Unknown',
            severity: 'Unknown',
            followUpFlags: [],
            summary: 'The call ended, but the report could not be generated due to an error.'
        };
    }
}

module.exports = {
    createChatSession,
    generateTextChatResponse,
    generateReport
};
