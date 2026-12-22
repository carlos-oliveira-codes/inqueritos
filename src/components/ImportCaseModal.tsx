import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileJson,
  Upload,
  X,
  AlertTriangle,
} from 'lucide-react';
import type { CasePackage } from '../types/case';
import { parseAndValidateCaseJson } from '../services/caseValidator';

interface ImportCaseModalProps {
  open: boolean;
  onClose: () => void;
  onImportSuccess: (caseData: CasePackage, warnings: string[]) => void;
}

export const ImportCaseModal: React.FC<ImportCaseModalProps> = ({
  open,
  onClose,
  onImportSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [validatedCase, setValidatedCase] = useState<CasePackage | null>(null);

  if (!open) return null;

  const resetState = () => {
    setFileName(null);
    setErrors([]);
    setWarnings([]);
    setValidatedCase(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const processFile = async (file: File) => {
    setFileName(file.name);
    setErrors([]);
    setWarnings([]);
    setValidatedCase(null);

    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setErrors(['Selecione um arquivo com extensão .json válido.']);
      return;
    }

    try {
      const text = await file.text();
      const result = parseAndValidateCaseJson(text);
      if (!result.valid || !result.caseData) {
        setErrors(result.errors);
        setWarnings(result.warnings);
      } else {
        setValidatedCase(result.caseData);
        setWarnings(result.warnings);
      }
    } catch {
      setErrors(['Não foi possível ler o arquivo selecionado.']);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processFile(file);
    }
  };

  const handleConfirmImport = () => {
    if (!validatedCase) return;
    const loaded = validatedCase;
    const loadedWarnings = warnings;
    resetState();
    onImportSuccess(loaded, loadedWarnings);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-modal-title"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-xl flex-col rounded-xl border border-parchment-200/15 bg-noir-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-parchment-200/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-5 w-5 text-brass-400" />
            <div>
              <h3 id="import-modal-title" className="text-base font-semibold text-parchment-50">
                Importar Pacote de Caso (.json)
              </h3>
              <p className="text-xs text-parchment-400">
                Validação local conforme Schema v1.0 — nenhum arquivo sai do seu dispositivo
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-parchment-400 transition hover:bg-noir-800 hover:text-parchment-100"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-7 text-center transition ${
              isDragging
                ? 'border-brass-400 bg-brass-500/10'
                : 'border-parchment-200/15 bg-noir-950/60 hover:border-brass-500/50 hover:bg-noir-850/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Upload className="mx-auto h-8 w-8 text-brass-400" />
            <p className="mt-3 text-sm font-medium text-parchment-100">
              Clique para selecionar ou arraste um arquivo <code className="font-mono text-brass-300">.json</code>
            </p>
            <p className="mt-1 text-xs text-parchment-400">
              {fileName ? `Arquivo analisado: ${fileName}` : 'Compatível com schemaVersion "1.0"'}
            </p>
          </div>

          {errors.length > 0 && (
            <div className="rounded-lg border border-crimson-500/40 bg-crimson-500/10 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-crimson-400">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>
                  Falha na validação ({errors.length}{' '}
                  {errors.length === 1 ? 'erro encontrado' : 'erros encontrados'})
                </span>
              </div>
              <ul className="mt-2.5 max-h-52 list-disc space-y-1.5 overflow-y-auto pl-5 text-xs leading-relaxed text-parchment-100">
                {errors.map((err, i) => (
                  <li key={i} className="font-mono break-words">
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {validatedCase && (
            <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-sm font-semibold text-emerald-300">
                    Pacote de caso validado com sucesso!
                  </p>
                  <p className="font-editorial text-base font-semibold text-parchment-50">
                    {validatedCase.meta.title}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px] text-parchment-300">
                    <span>{validatedCase.meta.caseNumber}</span>
                    <span>•</span>
                    <span>{Object.keys(validatedCase.locations).length} locais</span>
                    <span>•</span>
                    <span>{validatedCase.directory.length} entradas no diretório</span>
                    <span>•</span>
                    <span>{validatedCase.newspaper.articles.length} artigos</span>
                    <span>•</span>
                    <span>{validatedCase.solution.questions.length} perguntas</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="rounded-lg border border-brass-500/35 bg-brass-500/10 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-brass-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Avisos de integridade (não bloqueantes)</span>
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-parchment-200">
                {warnings.map((warn, i) => (
                  <li key={i}>{warn}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-parchment-200/10 px-5 py-3.5">
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-parchment-200/15 bg-noir-850 px-4 py-2 text-sm font-medium text-parchment-200 transition hover:bg-noir-800"
          >
            Fechar
          </button>
          <button
            type="button"
            disabled={!validatedCase}
            onClick={handleConfirmImport}
            className="rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-noir-950 transition hover:bg-brass-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Carregar Caso
          </button>
        </div>
      </div>
    </div>
  );
};
