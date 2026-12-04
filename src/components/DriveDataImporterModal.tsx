import React, { useState } from 'react';
import {
  X,
  Upload,
  Link,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  FileSpreadsheet,
  RefreshCw,
} from 'lucide-react';
import { DriveSourceInfo, SurveillanceRecord } from '../types';
import {
  DEFAULT_DRIVE_FOLDER_URL,
  extractDriveFolderId,
  parseCSVData,
} from '../services/dataEngine';

interface DriveDataImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  driveInfo: DriveSourceInfo;
  setDriveInfo: React.Dispatch<React.SetStateAction<DriveSourceInfo>>;
  onCustomDataLoaded: (records: SurveillanceRecord[]) => void;
  onResetToDefaultData: () => void;
}

export const DriveDataImporterModal: React.FC<DriveDataImporterModalProps> = ({
  isOpen,
  onClose,
  driveInfo,
  setDriveInfo,
  onCustomDataLoaded,
  onResetToDefaultData,
}) => {
  const [driveUrlInput, setDriveUrlInput] = useState(driveInfo.url || DEFAULT_DRIVE_FOLDER_URL);
  const [csvTextInput, setCsvTextInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleUpdateDriveLink = () => {
    const folderId = extractDriveFolderId(driveUrlInput);
    setDriveInfo({
      ...driveInfo,
      url: driveUrlInput,
      folderId,
      loadedAt: new Date().toLocaleTimeString(),
      status: 'drive_connected',
    });
    setStatusMessage({
      type: 'success',
      text: `Connected to Google Drive Folder ID: ${folderId}. You can also upload exported CSV files directly below.`,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      setIsLoading(false);
      const text = event.target?.result as string;
      const parsedRecords = parseCSVData(text || '');
      if (parsedRecords.length > 0) {
        onCustomDataLoaded(parsedRecords);
        setDriveInfo({
          ...driveInfo,
          loadedAt: new Date().toLocaleTimeString(),
          recordCount: parsedRecords.length,
          status: 'custom_csv',
          fileName: file.name,
        });
        setStatusMessage({
          type: 'success',
          text: `Successfully ingested ${parsedRecords.length.toLocaleString()} surveillance records from "${file.name}". Jenks hotspot breaks, multi-factor risk scores, and hybrid forecasts have been recalculated.`,
        });
      } else {
        setStatusMessage({
          type: 'error',
          text: 'Could not find valid case records in the CSV. Expected columns like: date (or year/month), municipality, gender, ageGroup, transmissionMode, cases.',
        });
      }
    };
    reader.onerror = () => {
      setIsLoading(false);
      setStatusMessage({
        type: 'error',
        text: 'Failed to read CSV file.',
      });
    };
    reader.readAsText(file);
  };

  const handlePasteCsvParse = () => {
    if (!csvTextInput.trim()) return;
    setIsLoading(true);
    const parsedRecords = parseCSVData(csvTextInput.trim());
    setIsLoading(false);
    if (parsedRecords.length > 0) {
      onCustomDataLoaded(parsedRecords);
      setDriveInfo({
        ...driveInfo,
        loadedAt: new Date().toLocaleTimeString(),
        recordCount: parsedRecords.length,
        status: 'custom_csv',
        fileName: 'Pasted Google Sheet CSV',
      });
      setStatusMessage({
        type: 'success',
        text: `Successfully ingested ${parsedRecords.length.toLocaleString()} records from pasted data.`,
      });
    } else {
      setStatusMessage({
        type: 'error',
        text: 'No valid records parsed. Make sure the first line contains headers: date,municipality,gender,ageGroup,transmissionMode,cases',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden my-8 animate-modal-in">
        {/* Header */}
        <div className="bg-[#FAF9F5] dark:bg-[#0D1320] border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-teal-50 dark:bg-teal-950/50 rounded-xl border border-teal-200 dark:border-teal-800/70">
              <FileSpreadsheet className="w-5 h-5 text-teal-700 dark:text-teal-400" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Surveillance Data Ingestion &amp; Google Drive Sync
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Connect your Google Drive surveillance folder or upload CSV datasets
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 text-xs">
          {/* Status Alert */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl flex items-start space-x-2.5 border ${
                statusMessage.type === 'success'
                  ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 border-teal-200 dark:border-teal-800/70'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800/70'
                  : 'bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 border-blue-200 dark:border-blue-800/70'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed font-medium">{statusMessage.text}</span>
            </div>
          )}

          {/* Section 1: Google Drive Folder Link */}
          <div className="studio-panel p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Link className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>1. Linked Google Drive Surveillance Folder</span>
              </span>
              <a
                href={driveUrlInput}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 flex items-center gap-1"
              >
                <span>Open Folder</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex space-x-2">
              <input
                type="text"
                value={driveUrlInput}
                onChange={(e) => setDriveUrlInput(e.target.value)}
                placeholder="Paste Google Drive Folder or Sheet URL..."
                className="flex-1 text-xs bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 font-mono"
              />
              <button
                type="button"
                onClick={handleUpdateDriveLink}
                className="px-4 py-2 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 text-xs font-bold rounded-xl transition shrink-0"
              >
                Sync Folder
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Folder ID:{' '}
              <strong className="text-slate-800 dark:text-slate-200">{driveInfo.folderId}</strong> ·
              Active Records:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {driveInfo.recordCount.toLocaleString()}
              </strong>
            </p>
          </div>

          {/* Section 2: Direct CSV File Upload */}
          <div className="studio-panel p-4 space-y-3">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>2. Upload Exported CSV from Drive Folder</span>
            </span>
            <p className="text-slate-600 dark:text-slate-400">
              Upload any CSV exported from the linked Drive folder to recalculate Jenks Natural
              Breaks hotspots, multi-factor risk scores, and hybrid forecasts.
            </p>

            <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-5 cursor-pointer hover:border-slate-400 dark:hover:border-slate-500 hover:bg-white dark:hover:bg-slate-900 transition">
              <Upload className="w-6 h-6 text-slate-400 mb-1.5" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isLoading
                  ? 'Parsing CSV dataset...'
                  : 'Click to select a .CSV file from your computer'}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                Columns: date, municipality, gender, ageGroup, transmissionMode, cases
              </span>
              <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {/* Section 3: Paste Raw CSV */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-900 dark:text-white">
              3. Or Paste CSV Rows Directly from Google Sheets
            </label>
            <textarea
              rows={3}
              value={csvTextInput}
              onChange={(e) => setCsvTextInput(e.target.value)}
              placeholder={`date,municipality,gender,ageGroup,transmissionMode,cases\n2025-01,Koronadal,Male,25-34,Male to Male (MSM),14`}
              className="w-full text-xs font-mono bg-[#F8FAFC] dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 rounded-xl p-3 focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 placeholder-slate-400 dark:placeholder-slate-500"
            />
            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                onClick={() => {
                  onResetToDefaultData();
                  setStatusMessage({
                    type: 'info',
                    text: 'Restored default Region XII epidemiological cohort dataset.',
                  });
                }}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-bold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Restore Default Surveillance Cohort</span>
              </button>

              <button
                type="button"
                onClick={handlePasteCsvParse}
                disabled={!csvTextInput.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-500 text-white text-xs font-bold rounded-xl transition"
              >
                Ingest Pasted CSV
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF9F5] dark:bg-[#0D1320] border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
