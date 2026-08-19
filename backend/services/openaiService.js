const fs = require('fs');
const { OpenAI } = require('openai');

// Groq provides an OpenAI-compatible API, so we can use the same SDK!
const groq = new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
});

async function transcribeAudio(filePath) {
    try {
        const response = await groq.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: 'whisper-large-v3', // Groq's whisper model
        });
        return response.text;
    } catch (error) {
        console.error('Error in transcribeAudio:', error);
        throw error;
    }
}

async function generateChatResponse(messages) {
    try {
        const response = await groq.chat.completions.create({
            model: 'llama3-8b-8192', // Stable Llama 3 model
            messages: messages,
            temperature: 0.7,
            max_tokens: 150,
        });
        return response.choices[0].message.content;
    } catch (error) {
        console.error('Error in generateChatResponse:', error);
        throw error;
    }
}

async function generateReport(messages) {
    try {
        const reportPrompt = `
You are a medical assistant tasked with summarizing a health screening call. 
Based on the conversation transcript below, generate a structured JSON report.
Even if the conversation was very short or incomplete, do your best to summarize what was gathered.

Respond ONLY with valid JSON matching the exact structure below, no markdown formatting or extra text:
{
    "mainConcern": "Brief description of the primary symptom or reason for call, or 'Not provided'",
    "symptoms": ["List of any symptoms mentioned"],
    "duration": "How long the symptoms have been present, or 'Not provided'",
    "severity": "Severity level if mentioned, or 'Not provided'",
    "followUpFlags": ["Any concerning details that warrant doctor follow-up, or 'None'"],
    "summary": "A 1-2 sentence summary of the patient's state"
}

Transcript:
${messages.filter(m => m.role !== 'system').map(m => `${m.role}: ${m.content}`).join('\n')}
`;
        
        const response = await groq.chat.completions.create({
            model: 'llama3-8b-8192',
            messages: [
                { role: 'system', content: 'You are a helpful assistant that generates JSON reports. Always output strict JSON.' },
                { role: 'user', content: reportPrompt }
            ],
            response_format: { type: "json_object" },
            temperature: 0,
        });

        return JSON.parse(response.choices[0].message.content);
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
    transcribeAudio,
    generateChatResponse,
    generateReport
};
