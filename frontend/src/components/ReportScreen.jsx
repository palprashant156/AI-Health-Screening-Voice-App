import React from 'react';
import { FileText, AlertTriangle, CheckCircle, Clock, Thermometer, UserPlus } from 'lucide-react';

export default function ReportScreen({ report, onStartNewCall }) {
    if (!report) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-sm border border-slate-100">
                <AlertTriangle size={48} className="text-amber-500 mb-4" />
                <h3 className="text-xl font-bold text-slate-800">Report Unavailable</h3>
                <p className="text-slate-500 mt-2">The call ended before enough information could be gathered.</p>
                <button 
                    onClick={onStartNewCall}
                    className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            
            {/* Header */}
            <div className="bg-blue-600 p-6 text-white flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <FileText size={28} />
                    <h2 className="text-2xl font-bold tracking-wide">Health Intake Report</h2>
                </div>
                <div className="text-blue-200 text-sm font-medium">AI Generated</div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-8">
                
                {/* Summary Section */}
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                    <p className="text-slate-800 font-medium text-lg leading-relaxed">
                        {report.summary}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Main Concern */}
                    <div>
                        <h3 className="flex items-center text-slate-500 font-semibold mb-2 uppercase text-sm tracking-wider">
                            <CheckCircle size={16} className="mr-2" /> Main Concern
                        </h3>
                        <p className="text-slate-900 font-medium text-lg bg-slate-50 p-3 rounded-lg border border-slate-100">
                            {report.mainConcern}
                        </p>
                    </div>

                    {/* Duration & Severity */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="flex items-center text-slate-500 font-semibold mb-2 uppercase text-sm tracking-wider">
                                <Clock size={16} className="mr-2" /> Duration
                            </h3>
                            <p className="text-slate-900 font-medium bg-slate-50 p-3 rounded-lg border border-slate-100">
                                {report.duration}
                            </p>
                        </div>
                        <div>
                            <h3 className="flex items-center text-slate-500 font-semibold mb-2 uppercase text-sm tracking-wider">
                                <Thermometer size={16} className="mr-2" /> Severity
                            </h3>
                            <p className="text-slate-900 font-medium bg-slate-50 p-3 rounded-lg border border-slate-100">
                                {report.severity}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Symptoms */}
                <div>
                    <h3 className="flex items-center text-slate-500 font-semibold mb-3 uppercase text-sm tracking-wider">
                        <Activity size={16} className="mr-2" /> Reported Symptoms
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {report.symptoms && report.symptoms.length > 0 && report.symptoms[0] !== 'Not provided' ? (
                            report.symptoms.map((symptom, idx) => (
                                <span key={idx} className="px-3 py-1 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-sm font-medium">
                                    {symptom}
                                </span>
                            ))
                        ) : (
                            <span className="text-slate-400 italic">No specific symptoms recorded</span>
                        )}
                    </div>
                </div>

                {/* Follow-up Flags */}
                {report.followUpFlags && report.followUpFlags.length > 0 && report.followUpFlags[0] !== 'None' && report.followUpFlags[0] !== 'Not provided' && (
                    <div className="bg-rose-50 rounded-xl p-5 border border-rose-100">
                        <h3 className="flex items-center text-rose-800 font-semibold mb-3 uppercase text-sm tracking-wider">
                            <AlertTriangle size={16} className="mr-2" /> Follow-Up Required
                        </h3>
                        <ul className="list-disc pl-5 space-y-1 text-rose-700">
                            {report.followUpFlags.map((flag, idx) => (
                                <li key={idx}>{flag}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-end">
                <button 
                    onClick={onStartNewCall}
                    className="flex items-center px-6 py-2 bg-white border border-slate-300 text-slate-700 rounded-full font-medium hover:bg-slate-50 shadow-sm transition-all"
                >
                    <UserPlus size={18} className="mr-2" />
                    New Patient Call
                </button>
            </div>
        </div>
    );
}
