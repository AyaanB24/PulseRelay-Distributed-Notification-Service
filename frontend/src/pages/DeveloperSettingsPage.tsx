/**
 * Developer Settings and API Integration Page
 * Provides API documentation, tenant settings, and integration guidance
 */

import { useState, useEffect } from 'react';
import { Copy, Check, AlertCircle } from 'lucide-react';
import { ApiKeyManagement } from '../components/ApiKeyManagement';
import {
  developerSettingsService,
  TenantInfo,
  API_INTEGRATION,
  SUPPORTED_CHANNELS,
  PROVIDER_INFO
} from '../services/developerSettings';

type CodeLanguage = 'javascript' | 'python' | 'curl';

export const DeveloperSettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tenantInfo, setTenantInfo] = useState<TenantInfo | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage>('javascript');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  useEffect(() => {
    loadTenantInfo();
  }, []);

  const loadTenantInfo = async () => {
    setLoading(true);
    setError(null);
    try {
      const info = await developerSettingsService.getTenantInfo();
      setTenantInfo(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tenant information');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const getCodeExample = (): string => {
    return API_INTEGRATION.codeExamples[selectedLanguage];
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Developer Settings</h1>
        <p className="text-slate-600 mt-2">API documentation, integration guides, and tenant configuration</p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
            <p className="text-slate-600">Loading developer settings...</p>
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900">Error</h3>
              <p className="text-sm text-red-800 mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Tenant Information Card */}
          {tenantInfo && (
            <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Tenant Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Organization</p>
                  <p className="text-slate-900 font-medium">{tenantInfo.organizationName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Contact Email</p>
                  <p className="text-slate-900 font-medium">{tenantInfo.contactEmail}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Tenant ID</p>
                  <p className="text-slate-900 font-mono text-sm">{tenantInfo.tenantId}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-medium mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                    tenantInfo.status === 'ACTIVE'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {tenantInfo.status}
                  </span>
                </div>
              </div>

              {/* API Base URL with Copy */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-500 uppercase font-medium mb-2">API Base URL</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-slate-100 text-slate-900 px-3 py-2 rounded font-mono text-sm">
                    {API_INTEGRATION.baseUrl}
                  </code>
                  <button
                    onClick={() => copyToClipboard(API_INTEGRATION.baseUrl, 'apiUrl')}
                    className="flex items-center gap-1 px-3 py-2 rounded bg-slate-700 text-white hover:bg-slate-600 text-xs transition-colors"
                  >
                    {copiedText === 'apiUrl' ? (
                      <>
                        <Check size={14} />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* API Key Management Component */}
          <div className="mb-6">
            <ApiKeyManagement />
          </div>

          {/* API Integration Guide */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
            <h2 className="text-lg font-bold text-slate-900 mb-6">API Integration</h2>

            {/* Notification Submission Endpoint */}
            <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded mb-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-slate-900">Submit Notification</h3>
                  <p className="text-sm text-slate-600 mt-1">{API_INTEGRATION.endpoints.submitNotification.description}</p>
                </div>
              </div>

              {/* Endpoint Details */}
              <div className="bg-white rounded p-3 mb-4 font-mono text-sm border border-slate-200">
                <div className="mb-2">
                  <span className="bg-blue-200 text-blue-900 px-2 py-1 rounded font-bold">POST</span>
                  <span className="ml-2">{API_INTEGRATION.endpoints.submitNotification.fullPath}</span>
                </div>
              </div>

              {/* Headers */}
              <div className="mb-4">
                <p className="font-semibold text-slate-700 mb-2">Required Headers</p>
                <div className="bg-slate-50 rounded p-3 font-mono text-xs space-y-1">
                  {Object.entries(API_INTEGRATION.endpoints.submitNotification.headers).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-start">
                      <span className="text-slate-600">{key}:</span>
                      <span className="text-slate-900 font-semibold">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Request Body */}
              <div className="mb-4">
                <p className="font-semibold text-slate-700 mb-2">Request Body</p>
                <div className="bg-slate-900 rounded p-4 overflow-x-auto">
                  <pre className="text-xs text-slate-200">
                    {JSON.stringify(API_INTEGRATION.endpoints.submitNotification.requestBody.example, null, 2)}
                  </pre>
                </div>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  {API_INTEGRATION.endpoints.submitNotification.requestBody.notes.map((note, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="text-blue-600 mt-0.5">•</span>
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Response */}
              <div className="mb-4">
                <p className="font-semibold text-slate-700 mb-2">Response (HTTP 202 Accepted)</p>
                <div className="bg-slate-900 rounded p-4 overflow-x-auto">
                  <pre className="text-xs text-slate-200">
                    {JSON.stringify(API_INTEGRATION.endpoints.submitNotification.response.body.example, null, 2)}
                  </pre>
                </div>
                <div className="mt-2 space-y-1 text-xs text-slate-600">
                  {API_INTEGRATION.endpoints.submitNotification.response.notes.map((note, i) => (
                    <div key={i} className="flex gap-2">
                      <span className="text-green-600 mt-0.5">•</span>
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Error Responses */}
              <div>
                <p className="font-semibold text-slate-700 mb-2">Error Responses</p>
                <div className="space-y-3">
                  {Object.entries(API_INTEGRATION.endpoints.submitNotification.errorResponses).map(([code, details]) => (
                    <div key={code} className="border border-slate-300 rounded p-3">
                      <p className="font-mono font-semibold text-slate-900">{code} {details.description}</p>
                      <ul className="mt-1 space-y-1 text-xs text-slate-600 ml-4">
                        {details.examples.map((example, i) => (
                          <li key={i}>• {example}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Get Tenant Info Endpoint */}
            <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded mb-6">
              <h3 className="font-bold text-slate-900 mb-3">{API_INTEGRATION.endpoints.getTenantInfo.description}</h3>
              <div className="bg-white rounded p-3 mb-4 font-mono text-sm border border-slate-200">
                <span className="bg-purple-200 text-purple-900 px-2 py-1 rounded font-bold">GET</span>
                <span className="ml-2">{API_INTEGRATION.endpoints.getTenantInfo.fullPath}</span>
              </div>
              <p className="text-xs text-slate-600 mb-2">Returns your authenticated tenant information</p>
            </div>

            {/* Idempotency */}
            <div className="bg-amber-50 border border-amber-200 rounded p-4 mb-6">
              <h3 className="font-bold text-slate-900 mb-2">🔑 Idempotency</h3>
              <p className="text-sm text-slate-700 mb-3">{API_INTEGRATION.idempotency.explanation}</p>
              <div className="text-xs text-slate-600 space-y-1">
                {API_INTEGRATION.idempotency.recommendations.map((rec, i) => (
                  <div key={i} className="flex gap-2">
                    <span className="text-amber-600 mt-0.5">→</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Code Examples */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Integration Examples</h2>

            {/* Language Selector */}
            <div className="flex gap-2 mb-4">
              {(['javascript', 'python', 'curl'] as CodeLanguage[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLanguage(lang)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedLanguage === lang
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </button>
              ))}
            </div>

            {/* Code Block */}
            <div className="relative">
              <div className="bg-slate-900 rounded p-4 overflow-x-auto">
                <pre className="text-xs text-slate-200 font-mono whitespace-pre-wrap break-words">
                  {getCodeExample()}
                </pre>
              </div>
              <button
                onClick={() => copyToClipboard(getCodeExample(), 'code')}
                className="absolute top-3 right-3 flex items-center gap-2 px-3 py-1 rounded bg-slate-700 text-white hover:bg-slate-600 text-xs transition-colors"
              >
                {copiedText === 'code' ? (
                  <>
                    <Check size={14} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    Copy
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              💡 Tip: Store your API key in an environment variable (PULSERELAY_API_KEY). Never hardcode keys in your code.
            </p>
          </div>

          {/* Supported Channels */}
          <div className="bg-white rounded-lg border border-slate-200 p-6 mb-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Supported Channels</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SUPPORTED_CHANNELS.map((channel) => (
                <div key={channel.channel} className="border border-slate-200 rounded p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <span className="text-2xl">{channel.icon}</span>
                    <div>
                      <p className="font-bold text-slate-900">{channel.channel}</p>
                      <p className="text-sm text-slate-600">{channel.description}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 mt-3 space-y-1">
                    <p className="flex items-center gap-2">
                      <span className={`inline-block px-2 py-1 rounded font-semibold ${
                        channel.status === 'implemented'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {channel.status === 'implemented' ? '✓ Implemented' : '⏳ Planned'}
                      </span>
                    </p>
                    {channel.note && (
                      <p className="text-slate-500 italic">{channel.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security Guidelines */}
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-red-900 mb-4">🔒 Security Guidelines</h2>
            <ul className="space-y-2">
              {PROVIDER_INFO.security.guidelines.map((guideline, i) => (
                <li key={i} className="flex gap-3 text-sm text-red-800">
                  <span className="text-red-600 mt-0.5">•</span>
                  <span>{guideline}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 p-3 bg-red-100 rounded border border-red-300">
              <p className="text-xs font-mono text-red-900">
                ⚠️ <strong>Never commit API keys to version control.</strong> Use environment variables instead.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
