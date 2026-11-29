/**
 * Routing Policies Management Page
 * Manage routing policies for notification event types
 */

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';
import {
  routingPoliciesService,
  RoutingPolicy,
  CreateRoutingPolicyRequest,
  AVAILABLE_CHANNELS,
  RoutingPolicyPriority,
  ChannelType
} from '../services/routingPolicies';

const PRIORITY_COLORS: Record<RoutingPolicyPriority, string> = {
  CRITICAL: 'text-red-600 font-bold',
  HIGH: 'text-orange-600 font-semibold',
  NORMAL: 'text-blue-600',
  LOW: 'text-gray-600'
};

type DialogMode = 'create' | 'edit' | null;

export const PoliciesPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [policies, setPolicies] = useState<RoutingPolicy[]>([]);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedPolicy, setSelectedPolicy] = useState<RoutingPolicy | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toggleConfirm, setToggleConfirm] = useState<{ id: string; newState: boolean } | null>(null);

  const loadPolicies = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await routingPoliciesService.listPolicies();
      setPolicies(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load routing policies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicies();
  }, []);

  const handleCreateClick = () => {
    setSelectedPolicy(null);
    setDialogMode('create');
  };

  const handleEditClick = (policy: RoutingPolicy) => {
    setSelectedPolicy(policy);
    setDialogMode('edit');
  };

  const handleDeleteClick = (policyId: string) => {
    setDeleteConfirm(policyId);
  };

  const handleToggleClick = (policy: RoutingPolicy) => {
    setToggleConfirm({ id: policy.id, newState: !policy.enabled });
  };

  const confirmDelete = async (policyId: string) => {
    try {
      await routingPoliciesService.deletePolicy(policyId);
      setPolicies(policies.filter(p => p.id !== policyId));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete policy');
    }
  };

  const confirmToggle = async (policyId: string, newState: boolean) => {
    try {
      const updated = newState
        ? await routingPoliciesService.enablePolicy(policyId)
        : await routingPoliciesService.disablePolicy(policyId);
      
      setPolicies(policies.map(p => p.id === policyId ? updated : p));
      setToggleConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update policy');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Routing Policies</h1>
          <p className="text-slate-600 mt-2">Manage notification routing policies by event type</p>
        </div>
        <button
          onClick={handleCreateClick}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium transition-colors"
        >
          <Plus size={20} />
          Create Policy
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
          <div>
            <h3 className="font-medium text-red-900">Error</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
            <button
              onClick={loadPolicies}
              className="mt-2 text-sm font-medium text-red-700 hover:text-red-900"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-slate-900 mx-auto mb-4" />
            <p className="text-slate-600">Loading routing policies...</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && policies.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <div className="text-5xl mb-3">🛣️</div>
          <h3 className="font-medium text-slate-900 mb-1">No Routing Policies</h3>
          <p className="text-slate-600 mb-4">Create your first routing policy to get started</p>
          <button
            onClick={handleCreateClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium"
          >
            <Plus size={20} />
            Create Policy
          </button>
        </div>
      )}

      {/* Policies Table */}
      {!loading && policies.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Event Type
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Primary Channels
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Fallback Channels
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Updated
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {policies.map((policy) => (
                  <tr key={policy.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      {policy.eventType}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {policy.primaryChannels}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {policy.fallbackChannels || '—'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={PRIORITY_COLORS[policy.priority as RoutingPolicyPriority]}>
                        {policy.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleClick(policy)}
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          policy.enabled
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                      >
                        {policy.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(policy.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditClick(policy)}
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                          title="Edit policy"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(policy.id)}
                          className="p-1 rounded hover:bg-red-100 text-slate-600 hover:text-red-600 transition-colors"
                          title="Delete policy"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create/Edit Dialog */}
      {dialogMode && (
        <PolicyDialog
          mode={dialogMode}
          policy={selectedPolicy}
          onClose={() => setDialogMode(null)}
          onSuccess={(policy) => {
            if (dialogMode === 'create') {
              setPolicies([...policies, policy]);
            } else {
              setPolicies(policies.map(p => p.id === policy.id ? policy : p));
            }
            setDialogMode(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <ConfirmationDialog
          title="Delete Policy"
          message="Are you sure you want to delete this routing policy? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          isDangerous={true}
          onConfirm={() => confirmDelete(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      {/* Toggle Confirmation */}
      {toggleConfirm && (
        <ConfirmationDialog
          title={toggleConfirm.newState ? 'Enable Policy' : 'Disable Policy'}
          message={`Are you sure you want to ${toggleConfirm.newState ? 'enable' : 'disable'} this routing policy?`}
          confirmText={toggleConfirm.newState ? 'Enable' : 'Disable'}
          cancelText="Cancel"
          isDangerous={false}
          onConfirm={() => confirmToggle(toggleConfirm.id, toggleConfirm.newState)}
          onCancel={() => setToggleConfirm(null)}
        />
      )}
    </div>
  );
};

interface PolicyDialogProps {
  mode: 'create' | 'edit';
  policy: RoutingPolicy | null;
  onClose: () => void;
  onSuccess: (policy: RoutingPolicy) => void;
}

const PolicyDialog = ({ mode, policy, onClose, onSuccess }: PolicyDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateRoutingPolicyRequest>({
    eventType: policy?.eventType || '',
    primaryChannels: policy?.primaryChannels || '',
    fallbackChannels: policy?.fallbackChannels || '',
    priority: policy?.priority || 'NORMAL',
    enabled: policy?.enabled ?? true
  });

  const [primaryChannelError, setPrimaryChannelError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrimaryChannelError(null);
    setError(null);

    // Validate primary channels
    if (!formData.primaryChannels || formData.primaryChannels.trim() === '') {
      setPrimaryChannelError('Primary channels are required');
      return;
    }

    const channels = formData.primaryChannels.split(',').map(c => c.trim() as ChannelType);
    const invalidChannels = channels.filter(c => !AVAILABLE_CHANNELS.includes(c));
    if (invalidChannels.length > 0) {
      setPrimaryChannelError(`Invalid channels: ${invalidChannels.join(', ')}. Valid: ${AVAILABLE_CHANNELS.join(', ')}`);
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'create'
        ? await routingPoliciesService.createPolicy(formData)
        : await routingPoliciesService.updatePolicy(policy!.id, formData);
      onSuccess(result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save policy';
      // Extract validation error from response if available
      if (errorMsg.includes('duplicate')) {
        setError('A policy for this event type already exists');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePrimaryChannelsChange = (value: string) => {
    setFormData({ ...formData, primaryChannels: value });
    setPrimaryChannelError(null);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-96 overflow-y-auto">
        {/* Header */}
        <div className="border-b border-slate-200 p-4 sticky top-0 bg-white flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'create' ? 'Create Routing Policy' : 'Edit Routing Policy'}
          </h2>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-slate-500 hover:text-slate-700 text-2xl leading-none disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Event Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Event Type *
            </label>
            <input
              type="text"
              value={formData.eventType}
              onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
              placeholder="e.g., ORDER_CONFIRMED, PAYMENT_FAILED"
              disabled={mode === 'edit'}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:bg-slate-50"
              required
            />
            <p className="text-xs text-slate-500 mt-1">
              {mode === 'edit' && 'Event type cannot be changed'}
            </p>
          </div>

          {/* Primary Channels */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Primary Channels *
            </label>
            <input
              type="text"
              value={formData.primaryChannels}
              onChange={(e) => handlePrimaryChannelsChange(e.target.value)}
              placeholder="e.g., EMAIL,SMS,PUSH"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                primaryChannelError
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-slate-300 focus:ring-slate-500'
              }`}
              required
            />
            {primaryChannelError && (
              <p className="text-xs text-red-600 mt-1">{primaryChannelError}</p>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Valid channels: {AVAILABLE_CHANNELS.join(', ')}
            </p>
          </div>

          {/* Fallback Channels */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Fallback Channels (Optional)
            </label>
            <input
              type="text"
              value={formData.fallbackChannels || ''}
              onChange={(e) => setFormData({ ...formData, fallbackChannels: e.target.value || undefined })}
              placeholder="e.g., EMAIL,PUSH"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
            />
            <p className="text-xs text-slate-500 mt-1">
              Channels to use if primary channels fail
            </p>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Priority *
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value as RoutingPolicyPriority })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
              required
            >
              <option value="CRITICAL">Critical - Immediate delivery required</option>
              <option value="HIGH">High - Deliver within minutes</option>
              <option value="NORMAL">Normal - Standard delivery</option>
              <option value="LOW">Low - Best-effort delivery</option>
            </select>
          </div>

          {/* Enabled */}
          <div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.enabled}
                onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                className="w-4 h-4 rounded border-slate-300"
              />
              <span className="text-sm font-medium text-slate-700">Enable this policy</span>
            </label>
          </div>
        </form>

        {/* Footer */}
        <div className="border-t border-slate-200 p-4 bg-slate-50 flex gap-2 justify-end">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium disabled:opacity-50 transition-colors"
          >
            {loading ? 'Saving...' : mode === 'create' ? 'Create' : 'Update'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ConfirmationDialogProps {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  isDangerous: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmationDialog = ({
  title,
  message,
  confirmText,
  cancelText,
  isDangerous,
  onConfirm,
  onCancel
}: ConfirmationDialogProps) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
          <p className="text-slate-600 mb-6">{message}</p>
          <div className="flex gap-3 justify-end">
            <button
              onClick={onCancel}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 rounded-lg text-white font-medium transition-colors ${
                isDangerous
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
