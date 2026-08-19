import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, PhoneOff, Activity, Volume2 } from 'lucide-react';

const SOCKET_URL = 'ws://localhost:3001';

export default function CallScreen({ onEndCall, onCancel }) {
    const [ws, setWs] = useState(null);
    const [status, setStatus] = useState('CONNECTING');
    const [transcript, setTranscript] = useState([]);
    const recognitionRef = useRef(null);
    const isRecordingRef = useRef(false);

    useEffect(() => {
        const socket = new WebSocket(SOCKET_URL);
        
        socket.onopen = () => {
            console.log('Connected to server');
            setStatus('CONNECTED');
            setWs(socket);
            socket.send(JSON.stringify({ type: 'START_CALL' }));
        };

        socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'ai_reply') {
                setTranscript(prev => [...prev, { role: 'ai', text: data.text }]);
                setStatus('SPEAKING');
                window.speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(data.text);
                const voices = window.speechSynthesis.getVoices();
                const preferred = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en')) || voices[0];
                if (preferred) utterance.voice = preferred;
                utterance.rate = 1.0;
                utterance.onend = () => setStatus('CONNECTED');
                window.speechSynthesis.speak(utterance);
            } else if (data.type === 'REPORT') {
                onEndCall(data.payload);
            } else if (data.type === 'ERROR') {
                setStatus('ERROR');
            }
        };

        socket.onclose = () => setStatus('ERROR');
        window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();

        return () => {
            socket.close();
            window.speechSynthesis.cancel();
            if (recognitionRef.current) recognitionRef.current.stop();
        };
    }, []);

    const startRecording = () => {
        if (!ws || ws.readyState !== WebSocket.OPEN || isRecordingRef.current) return;
        window.speechSynthesis.cancel(); // Stop AI if speaking

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert('Your browser does not support Speech Recognition. Please use Chrome.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-IN'; // Supports both English and Hindi
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        recognitionRef.current = recognition;

        recognition.onresult = (event) => {
            const spokenText = event.results[0][0].transcript;
            console.log('Heard:', spokenText);
            setTranscript(prev => [...prev, { role: 'user', text: spokenText }]);
            setStatus('PROCESSING');
            ws.send(JSON.stringify({ type: 'USER_TEXT', text: spokenText }));
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setStatus('CONNECTED');
        };

        recognition.onend = () => {
            isRecordingRef.current = false;
            if (status === 'RECORDING') setStatus('CONNECTED');
        };

        recognition.start();
        isRecordingRef.current = true;
        setStatus('RECORDING');
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            isRecordingRef.current = false;
        }
    };

    const handleEndCall = () => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            setStatus('PROCESSING');
            ws.send(JSON.stringify({ type: 'END_CALL' }));
        } else {
            onCancel();
        }
    };

    return (
        <div className="flex flex-col items-center bg-white rounded-2xl shadow-sm border border-slate-100 p-8 max-w-2xl mx-auto h-[600px]">
            
            {/* Status Header */}
            <div className="w-full flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${status === 'ERROR' ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
                    <span className="font-semibold text-slate-600">
                        {status === 'CONNECTING' && 'Connecting...'}
                        {status === 'CONNECTED' && 'Call in progress'}
                        {status === 'RECORDING' && 'Listening...'}
                        {status === 'PROCESSING' && 'AI is thinking...'}
                        {status === 'SPEAKING' && 'AI is speaking...'}
                        {status === 'ERROR' && 'Connection Error'}
                    </span>
                </div>
                <div className="text-sm text-slate-400">Push to Talk Mode</div>
            </div>

            {/* Avatar */}
            <div className="flex-1 flex items-center justify-center w-full">
                <div className={`relative flex items-center justify-center w-40 h-40 rounded-full ${status === 'SPEAKING' ? 'bg-blue-100' : 'bg-slate-50'}`}>
                    {status === 'RECORDING' ? (
                        <Activity size={64} className="text-rose-500 animate-pulse" />
                    ) : status === 'SPEAKING' ? (
                        <Volume2 size={64} className="text-blue-500" />
                    ) : (
                        <StethoscopeIcon size={64} className="text-slate-400" />
                    )}
                </div>
            </div>

            {/* Transcript */}
            <div className="w-full h-32 overflow-y-auto bg-slate-50 rounded-lg p-4 mb-8 text-sm text-slate-600 flex flex-col space-y-2">
                {transcript.length === 0 ? (
                    <div className="text-center text-slate-400 m-auto">Conversation history will appear here...</div>
                ) : (
                    transcript.slice(-4).map((msg, i) => (
                        <div key={i} className={`max-w-[80%] p-2 rounded-lg text-xs ${msg.role === 'ai' ? 'bg-blue-100 self-start text-blue-900' : 'bg-slate-200 self-end text-slate-800'}`}>
                            {msg.text}
                        </div>
                    ))
                )}
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-6">
                <button 
                    onMouseDown={startRecording}
                    onMouseUp={stopRecording}
                    onMouseLeave={stopRecording}
                    onTouchStart={startRecording}
                    onTouchEnd={stopRecording}
                    disabled={status === 'CONNECTING' || status === 'ERROR' || status === 'PROCESSING'}
                    className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${
                        status === 'RECORDING' 
                        ? 'bg-rose-500 scale-110 shadow-rose-200' 
                        : 'bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 disabled:cursor-not-allowed'
                    }`}
                >
                    {status === 'RECORDING' ? <Square size={32} /> : <Mic size={32} />}
                </button>

                <button 
                    onClick={handleEndCall}
                    disabled={status === 'PROCESSING'}
                    className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-400 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                    <PhoneOff size={28} />
                </button>
            </div>
            
            <p className="mt-6 text-sm font-medium text-slate-500">
                {status === 'RECORDING' ? 'Release to send' : 'Hold button to speak'}
            </p>
        </div>
    );
}

function StethoscopeIcon({ size = 24, className = '' }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/>
            <circle cx="20" cy="10" r="2"/>
        </svg>
    );
}
