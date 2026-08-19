import React, { useState } from 'react';
import CallScreen from './components/CallScreen';
import ReportScreen from './components/ReportScreen';
import { Stethoscope } from 'lucide-react';

function App() {
  const [appState, setAppState] = useState('IDLE'); // IDLE, IN_CALL, REPORT
  const [reportData, setReportData] = useState(null);

  const startCall = () => {
    setAppState('IN_CALL');
    setReportData(null);
  };

  const endCallWithReport = (report) => {
    setReportData(report);
    setAppState('REPORT');
  };

  const cancelCall = () => {
    setAppState('IDLE');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-blue-600">
            <Stethoscope size={28} />
            <h1 className="text-xl font-bold tracking-tight">AI Health Screen</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-4 py-8">
        {appState === 'IDLE' && (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
            <div className="bg-blue-50 text-blue-600 p-6 rounded-full mb-4">
              <Stethoscope size={64} />
            </div>
            <h2 className="text-3xl font-extrabold text-slate-800">
              Welcome to your preliminary health screening
            </h2>
            <p className="text-lg text-slate-600 max-w-lg">
              Have a live conversation with our AI medical assistant to discuss your symptoms and get a structured intake report before seeing a doctor.
            </p>
            <button
              onClick={startCall}
              className="mt-8 px-8 py-4 bg-blue-600 text-white font-bold rounded-full text-lg shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all transform hover:-translate-y-1 active:translate-y-0"
            >
              Start Call Now
            </button>
          </div>
        )}

        {appState === 'IN_CALL' && (
          <CallScreen onEndCall={endCallWithReport} onCancel={cancelCall} />
        )}

        {appState === 'REPORT' && (
          <ReportScreen report={reportData} onStartNewCall={startCall} />
        )}
      </main>
    </div>
  );
}

export default App;
