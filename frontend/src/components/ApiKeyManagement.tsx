/**
 * API Key Management Component
 * Allows users to generate, rotate, and revoke API keys
 */

import { useState, useEffect } from 'react';
import { Copy, Check, AlertCircle, RotateCw, Trash2 } from 'lucide-react';
import { apiKeysService, type ApiKey } from '../services/apiKeys';

export const ApiKeyManagement = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNewKey, setShowNewKey] = useState(false);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [keyName, setKeyName] = useState('');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [rotatingId, setRotatingId] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  useEffect(() => {
    loadApiKeys();
  }, []);

  const loadApiKeys = async () => {
    setLoading(true);
    setError(null);
    try {
      const keys = await apiKeysService.listApiKeys();
      setApiKeys(keys);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load API keys';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateKey = async () => {
    if (!keyName.trim()) {
      setError('Please enter a name for the API key');
      return;
    }

    setCreating(true);
    setError(null);
    try {
      const newKey = await apiKeysService.generateApiKey(keyName);
      setNewKeyValue(newKey.keyValue || '');
      setShowNewKey(true);
      setKeyName('');
      await loadApiKeys();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate API key';
      setError(message);
    } finally {
      setCreating(false);
    }
  };

  const handleRotateKey = async (keyId: string) => {
    setRotatingId(keyId);
    setError(null);
    try {
      const rotatedKey = await apiKeysService.rotateApiKey(keyId);
      setNewKeyValue(rotatedKey.keyValue || '');
      setShowNewKey(true);
      await loadApiKeys();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to rotate API key';
      setError(message);
    } finally {
      setRotatingId(null);
    }
  };

  const handleRevokeKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? Applications using it will stop working.')) {
      return;
    }

    setRevokingId(keyId);
    setError(null);
    try {
      await apiKeysService.revokeApiKey(keyId);
      await loadApiKeys();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to revoke API key';
      setError(message);
    } finally {
      setRevokingId(null);
    }
  };

  const copyToClipboard = (text: string, keyId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(keyId);
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-6">API Key Management</h2>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* New Key Display */}
      {showNewKey && newKeyValue && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="font-bold text-green-900">New API Key Created</h3>
              <p className="text-sm text-green-800 mt-1">
                ⚠️ Save this key securely. You won't be able to see it again.
              </p>
            </div>
            <button
              onClick={() => setShowNewKey(false)}
              className="text-green-600 hover:text-green-700"
            >
              ✕
            </button>
          </div>

          <div className="flex gap-2 items-center">
            <div className="flex-1 flex items-center gap-2 bg-green-900 rounded px-3 py-2 font-mono text-sm text-green-200 break-all">
              <code>{newKeyValue}</code>
            </div>
            <button
              onClick={() => copyToClipboard(newKeyValue, 'newKey')}
              className="flex items-center gap-2 px-3 py-2 rounded bg-green-700 text-white hover:bg-green-600 text-sm transition-colors"
            >
              {copiedKeyId === 'newKey' ? (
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
      )}

      {/* Generate New Key Form */}
      <div className="mb-6 p-4 rounded-lg bg-slate-50 border border-slate-200">
        <h3 className="font-semibold text-slate-900 mb-3">Generate New API Key</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Key name (e.g., 'Production', 'Testing')"
            value={keyName}
            onChange={(e) => setKeyName(e.target.value)}
            className="flex-1 px-3 py-2 rounded border border-slate-300 text-sm"
            disabled={creating}
          />
          <button
            onClick={handleGenerateKey}
            disabled={creating || !keyName.trim()}
            className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:bg-slate-400 text-sm font-medium transition-colors"
          >
            {creating ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-slate-900 mx-auto mb-2" />
          <p className="text-sm text-slate-600">Loading API keys...</p>
        </div>
      )}

      {/* API Keys List */}
      {!loading && apiKeys.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-600">No API keys yet. Generate one above to get started.</p>
        </div>
      )}

      {!loading && apiKeys.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 mb-3">Your API Keys</h3>
          {apiKeys.map((key) => (
            <div key={key.id} className="flex items-center justify-between p-3 rounded border border-slate-200 hover:bg-slate-50 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-slate-900">{key.name}</p>
                  <code className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded font-mono">
                    {key.keyPrefix}
                  </code>
                </div>
                <div className="text-xs text-slate-500">
                  Created: {new Date(key.createdAt).toLocaleDateString()}
                  {key.lastUsedAt && (
                    <>
                      {' • '}Last used: {new Date(key.lastUsedAt).toLocaleDateString()}
                    </>
                  )}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleRotateKey(key.id)}
                  disabled={rotatingId === key.id}
                  className="p-2 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                  title="Rotate API key"
                >
                  <RotateCw size={16} className={rotatingId === key.id ? 'animate-spin' : ''} />
                </button>
                <button
                  onClick={() => handleRevokeKey(key.id)}
                  disabled={revokingId === key.id}
                  className="p-2 rounded hover:bg-red-100 text-slate-600 hover:text-red-600 transition-colors"
                  title="Revoke API key"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Security Notice */}
      <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded">
        <p className="text-xs text-amber-800">
          🔒 <strong>Security Tip:</strong> Store API keys in environment variables. Never commit them to version control.
        </p>
      </div>
    </div>
  );
};
