import React, { useState } from 'react';
import { AppSettings, AIProvider } from '../types';
import { 
  Key, 
  ExternalLink, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  Cpu, 
  HelpCircle, 
  X,
  Server,
  Zap,
  ShieldCheck,
  Eye
} from 'lucide-react';

interface FreeKeyTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (newSettings: AppSettings) => void;
  hasServerKey: boolean;
}

export const FreeKeyTutorialModal: React.FC<FreeKeyTutorialModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  hasServerKey
}) => {
  const [activeTab, setActiveTab] = useState<AIProvider>('gemini');
  const [geminiKeyInput, setGeminiKeyInput] = useState(settings.customGeminiKey || '');
  const [groqKeyInput, setGroqKeyInput] = useState(settings.groqKey || '');
  const [openRouterKeyInput, setOpenRouterKeyInput] = useState(settings.openRouterKey || '');
  const [selectedProvider, setSelectedProvider] = useState<AIProvider>(settings.provider);
  const [selectedModel, setSelectedModel] = useState<string>(settings.model);
  const [testStatus, setTestStatus] = useState<{ loading: boolean; success?: boolean; message?: string } | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSettings({
      ...settings,
      provider: selectedProvider,
      model: selectedModel,
      customGeminiKey: geminiKeyInput.trim(),
      groqKey: groqKeyInput.trim(),
      openRouterKey: openRouterKeyInput.trim()
    });
    onClose();
  };

  const handleTestKey = async () => {
    setTestStatus({ loading: true });
    try {
      const activeKey = selectedProvider === 'gemini' 
        ? geminiKeyInput.trim() 
        : selectedProvider === 'groq' 
          ? groqKeyInput.trim() 
          : openRouterKeyInput.trim();

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: 'Responda apenas "OK - Conexão Gratuita Estabelecida com Sucesso!" para teste de ping do Copiloto de TI.',
          provider: selectedProvider,
          model: selectedModel,
          customApiKey: activeKey
        })
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        setTestStatus({
          loading: false,
          success: true,
          message: 'Conexão confirmada com sucesso! Resposta da IA: ' + data.reply.substring(0, 70)
        });
      } else {
        setTestStatus({
          loading: false,
          success: false,
          message: data.error || data.message || 'Falha ao validar a chave. Verifique se copiou corretamente.'
        });
      }
    } catch (err: any) {
      setTestStatus({
        loading: false,
        success: false,
        message: 'Erro de rede ao testar chave: ' + (err.message || 'Desconhecido')
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/30">
              <Key className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Central de IA & Planos 100% Gratuitos
                <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                  Sem Cartão de Crédito
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Configure ou alterne provedores gratuitos. Tudo é salvo no seu navegador (localStorage).
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Server Key Banner */}
        {hasServerKey && (
          <div className="mx-6 mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-sky-950/30 border border-emerald-500/30 p-3.5">
            <div className="flex items-center gap-3">
              <Server className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-emerald-300">
                  Chave Nativa do Servidor Já Detectada!
                </p>
                <p className="text-[11px] text-slate-300">
                  Você já pode usar o Copiloto imediatamente sem precisar colar nenhuma chave de API.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-md bg-emerald-500/20 px-2 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/40">
              Pronto para Uso
            </span>
          </div>
        )}

        {/* Provider Tabs */}
        <div className="flex border-b border-slate-800 px-6 pt-3 gap-2 bg-slate-950/40">
          <button
            onClick={() => { setActiveTab('gemini'); setSelectedProvider('gemini'); setSelectedModel('gemini-3.8-flash'); }}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              activeTab === 'gemini'
                ? 'border-sky-500 text-sky-400 bg-sky-500/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Google Gemini (Recomendado)
          </button>
          <button
            onClick={() => { setActiveTab('groq'); setSelectedProvider('groq'); setSelectedModel('llama-3.2-11b-vision-preview'); }}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              activeTab === 'groq'
                ? 'border-amber-500 text-amber-400 bg-amber-500/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="h-4 w-4" />
            Groq Cloud (Llama Vision)
          </button>
          <button
            onClick={() => { setActiveTab('openrouter'); setSelectedProvider('openrouter'); setSelectedModel('meta-llama/llama-3.2-3b-instruct:free'); }}
            className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              activeTab === 'openrouter'
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-4 w-4" />
            OpenRouter Free
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
          {activeTab === 'gemini' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-900/60 bg-sky-950/20 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-sky-300 flex items-center justify-between">
                  <span>Passo a Passo: Como Obter Chave Gratuita do Gemini</span>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 underline font-medium"
                  >
                    Abrir Google AI Studio <ExternalLink className="h-3 w-3" />
                  </a>
                </h4>
                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                  <li>Clique no link acima para abrir o <strong>Google AI Studio (aistudio.google.com/apikey)</strong>.</li>
                  <li>Faça login com qualquer conta Google comum (Gmail).</li>
                  <li>Clique no botão azul <strong>"Create API Key"</strong> (Criar Chave de API).</li>
                  <li>Copie a chave gerada (começa com <code className="text-sky-300 bg-slate-900 px-1 py-0.5 rounded">AIzaSy...</code>) e cole no campo abaixo.</li>
                </ol>
                <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1 border-t border-sky-900/40">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Plano 100% Gratuito: 15 requisições por minuto e até 1.500 por dia com visão de tela.</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Sua Chave de API Gemini (Opcional se o servidor já tiver chave ativa):
                </label>
                <input
                  type="password"
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder={hasServerKey ? "Usando chave padrão do servidor (ou cole a sua aqui)..." : "AIzaSy..."}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Modelo Gratuito Selecionado:
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
                >
                  <option value="gemini-3.8-flash">Gemini 3.8 Flash (Recomendado - Multimodal com Visão de Tela)</option>
                  <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Ultrarrápido para Comandos)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'groq' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-900/60 bg-amber-950/20 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-amber-300 flex items-center justify-between">
                  <span>Como Obter Chave Gratuita da Groq</span>
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 underline font-medium"
                  >
                    Abrir Groq Console <ExternalLink className="h-3 w-3" />
                  </a>
                </h4>
                <ol className="text-xs text-slate-300 space-y-2 list-decimal list-inside">
                  <li>Acesse <strong>console.groq.com/keys</strong> e crie uma conta gratuita com GitHub ou Google.</li>
                  <li>Clique em <strong>"Create API Key"</strong>.</li>
                  <li>Cole sua chave (começa com <code className="text-amber-300 bg-slate-900 px-1 py-0.5 rounded">gsk_...</code>) no campo abaixo.</li>
                </ol>
                <div className="flex items-center gap-2 text-[11px] text-amber-300/80 pt-1 border-t border-amber-900/40">
                  <Eye className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>Para visão de tela na Groq, use o modelo <strong>Llama 3.2 11B Vision</strong>.</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Chave de API da Groq:
                </label>
                <input
                  type="password"
                  value={groqKeyInput}
                  onChange={(e) => setGroqKeyInput(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Modelo Groq:
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="llama-3.2-11b-vision-preview">Llama 3.2 11B Vision (Suporta Imagem e Tela)</option>
                  <option value="llama-3.3-70b-versatile">Llama 3.3 70B Versatile (Apenas Texto e Scripts)</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'openrouter' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-indigo-900/60 bg-indigo-950/20 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-indigo-300 flex items-center justify-between">
                  <span>Como Obter Chave do OpenRouter (Free Tier)</span>
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 underline font-medium"
                  >
                    Abrir OpenRouter <ExternalLink className="h-3 w-3" />
                  </a>
                </h4>
                <p className="text-xs text-slate-300">
                  O OpenRouter agrega dezenas de modelos com tag <code className="text-indigo-300">:free</code> como Mistral, Llama 3.2, e Qwen que não consomem créditos.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Chave de API OpenRouter:
                </label>
                <input
                  type="password"
                  value={openRouterKeyInput}
                  onChange={(e) => setOpenRouterKeyInput(e.target.value)}
                  placeholder="sk-or-v1-..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Modelo OpenRouter:
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                >
                  <option value="meta-llama/llama-3.2-3b-instruct:free">Llama 3.2 3B Instruct (Free)</option>
                  <option value="mistralai/mistral-7b-instruct:free">Mistral 7B Instruct (Free)</option>
                </select>
              </div>
            </div>
          )}

          {/* Test Status feedback */}
          {testStatus && (
            <div className={`rounded-xl p-3 text-xs flex items-start gap-2.5 border ${
              testStatus.success 
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/40 border-red-500/40 text-red-300'
            }`}>
              {testStatus.success ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="font-semibold">{testStatus.success ? 'Conexão Aprovada' : 'Falha no Teste'}</p>
                <p className="mt-0.5 opacity-90">{testStatus.message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950 px-6 py-4">
          <button
            type="button"
            onClick={handleTestKey}
            disabled={testStatus?.loading}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition disabled:opacity-50"
          >
            {testStatus?.loading ? (
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                Testando...
              </span>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                Testar Conexão Agora
              </>
            )}
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-sky-500/20 hover:from-sky-400 hover:to-blue-500 transition"
            >
              <CheckCircle2 className="h-4 w-4" />
              Salvar Configurações
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
