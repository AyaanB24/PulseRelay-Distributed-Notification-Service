/**
 * Templates Management Page
 * Manage notification templates with preview rendering
 */

import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, AlertCircle, Eye } from 'lucide-react';
import {
  templatesService,
  NotificationTemplate,
  CreateTemplateRequest,
  AVAILABLE_CHANNELS,
  CHANNEL_INFO,
  TemplateChannel,
  TemplateRenderResponse
} from '../services/templates';

type DialogMode = 'create' | 'edit' | null;

export const TemplatesPage = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<NotificationTemplate | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toggleConfirm, setToggleConfirm] = useState<{ id: string; newState: boolean } | null>(null);

  const loadTemplates = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await templatesService.listTemplates();
      setTemplates(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const handleCreateClick = () => {
    setSelectedTemplate(null);
    setDialogMode('create');
  };

  const handleEditClick = (template: NotificationTemplate) => {
    setSelectedTemplate(template);
    setDialogMode('edit');
  };

  const handleDeleteClick = (templateId: string) => {
    setDeleteConfirm(templateId);
  };

  const handleToggleClick = (template: NotificationTemplate) => {
    setToggleConfirm({ id: template.id, newState: !template.enabled });
  };

  const confirmDelete = async (templateId: string) => {
    try {
      await templatesService.deleteTemplate(templateId);
      setTemplates(templates.filter(t => t.id !== templateId));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete template');
    }
  };

  const confirmToggle = async (templateId: string, newState: boolean) => {
    try {
      const updated = newState
        ? await templatesService.enableTemplate(templateId)
        : await templatesService.disableTemplate(templateId);
      
      setTemplates(templates.map(t => t.id === templateId ? updated : t));
      setToggleConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update template');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notification Templates</h1>
          <p className="text-slate-600 mt-2">Manage reusable notification templates with dynamic variables</p>
        </div>
        <button
          onClick={handleCreateClick}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium transition-colors"
        >
          <Plus size={20} />
          Create Template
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
              onClick={loadTemplates}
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
            <p className="text-slate-600">Loading templates...</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && templates.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <div className="text-5xl mb-3">📋</div>
          <h3 className="font-medium text-slate-900 mb-1">No Templates</h3>
          <p className="text-slate-600 mb-4">Create your first notification template to get started</p>
          <button
            onClick={handleCreateClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium"
          >
            <Plus size={20} />
            Create Template
          </button>
        </div>
      )}

      {/* Templates Table */}
      {!loading && templates.length > 0 && (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Event Type
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Channel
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
                {templates.map((template) => (
                  <tr key={template.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      {template.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {template.eventType}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {CHANNEL_INFO[template.channel].label}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleClick(template)}
                        className={`inline-block px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          template.enabled
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                      >
                        {template.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(template.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditClick(template)}
                          className="p-1 rounded hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                          title="Edit template"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(template.id)}
                          className="p-1 rounded hover:bg-red-100 text-slate-600 hover:text-red-600 transition-colors"
                          title="Delete template"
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
        <TemplateDialog
          mode={dialogMode}
          template={selectedTemplate}
          onClose={() => setDialogMode(null)}
          onSuccess={(template) => {
            if (dialogMode === 'create') {
              setTemplates([...templates, template]);
            } else {
              setTemplates(templates.map(t => t.id === template.id ? template : t));
            }
            setDialogMode(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <ConfirmationDialog
          title="Delete Template"
          message="Are you sure you want to delete this template? This action cannot be undone."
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
          title={toggleConfirm.newState ? 'Enable Template' : 'Disable Template'}
          message={`Are you sure you want to ${toggleConfirm.newState ? 'enable' : 'disable'} this template?`}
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

interface TemplateDialogProps {
  mode: 'create' | 'edit';
  template: NotificationTemplate | null;
  onClose: () => void;
  onSuccess: (template: NotificationTemplate) => void;
}

const TemplateDialog = ({ mode, template, onClose, onSuccess }: TemplateDialogProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateTemplateRequest>({
    name: template?.name || '',
    eventType: template?.eventType || '',
    channel: template?.channel || 'EMAIL',
    subject: template?.subject || '',
    body: template?.body || '',
    enabled: template?.enabled ?? true
  });

  const [preview, setPreview] = useState<TemplateRenderResponse | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewPayload, setPreviewPayload] = useState<string>('{}');
  const [previewError, setPreviewError] = useState<string | null>(null);

  const channelInfo = CHANNEL_INFO[formData.channel];

  const handlePreviewRender = async () => {
    setPreviewError(null);
    setPreviewLoading(true);
    try {
      let payload: Record<string, unknown>;
      try {
        payload = JSON.parse(previewPayload);
      } catch {
        setPreviewError('Invalid JSON in preview payload');
        setPreviewLoading(false);
        return;
      }

      if (!template) {
        setPreviewError('Template must be saved before preview');
        setPreviewLoading(false);
        return;
      }

      const response = await templatesService.renderTemplate({
        templateId: template.id,
        payload
      });
      setPreview(response);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Failed to render template');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate required fields
    if (!formData.name || !formData.name.trim()) {
      setError('Template name is required');
      return;
    }

    if (!formData.eventType || !formData.eventType.trim()) {
      setError('Event type is required');
      return;
    }

    if (!formData.body || !formData.body.trim()) {
      setError('Template body is required');
      return;
    }

    // Validate channel-specific requirements
    if (channelInfo.requiresSubject && (!formData.subject || !formData.subject.trim())) {
      setError(`Subject is required for ${channelInfo.label} templates`);
      return;
    }

    setLoading(true);
    try {
      const result = mode === 'create'
        ? await templatesService.createTemplate(formData)
        : await templatesService.updateTemplate(template!.id, formData);
      onSuccess(result);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to save template';
      if (errorMsg.includes('duplicate')) {
        setError('A template for this event type and channel already exists');
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="border-b border-slate-200 p-4 sticky top-0 bg-white flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'create' ? 'Create Template' : 'Edit Template'}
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
        <div className="flex-1 overflow-y-auto p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Template Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Order Confirmation Email"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                required
              />
            </div>

            {/* Event Type */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Event Type *
              </label>
              <input
                type="text"
                value={formData.eventType}
                onChange={(e) => setFormData({ ...formData, eventType: e.target.value })}
                placeholder="e.g., ORDER_CONFIRMED"
                disabled={mode === 'edit'}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:bg-slate-50"
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                {mode === 'edit' && 'Event type cannot be changed'}
              </p>
            </div>

            {/* Channel */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Channel *
              </label>
              <select
                value={formData.channel}
                onChange={(e) => setFormData({ ...formData, channel: e.target.value as TemplateChannel })}
                disabled={mode === 'edit'}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:bg-slate-50"
                required
              >
                {AVAILABLE_CHANNELS.map(ch => (
                  <option key={ch} value={ch}>
                    {CHANNEL_INFO[ch].label}
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-500 mt-1">
                Max body length: {channelInfo.maxBodyLength} characters
                {channelInfo.requiresSubject && ' • Subject required'}
              </p>
            </div>

            {/* Subject */}
            {channelInfo.requiresSubject && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Subject *
                </label>
                <input
                  type="text"
                  value={formData.subject || ''}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  placeholder="e.g., Your order {{orderId}} has been confirmed"
                  maxLength={500}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500"
                  required
                />
                <p className="text-xs text-slate-500 mt-1">
                  Supports placeholders like {`{{variableName}}`}
                </p>
              </div>
            )}

            {/* Body */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Body *
              </label>
              <textarea
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                placeholder="e.g., Dear {{customerName}}, your order {{orderId}} has been confirmed..."
                maxLength={channelInfo.maxBodyLength}
                rows={8}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 font-mono text-sm"
                required
              />
              <div className="flex justify-between mt-1">
                <p className="text-xs text-slate-500">
                  Supports placeholders like {`{{variableName}}`}
                </p>
                <p className="text-xs text-slate-500">
                  {formData.body.length}/{channelInfo.maxBodyLength}
                </p>
              </div>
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
                <span className="text-sm font-medium text-slate-700">Enable this template</span>
              </label>
            </div>
          </form>

          {/* Preview Section - Only in Edit Mode and When Template Saved */}
          {mode === 'edit' && template && (
            <div className="mt-8 pt-6 border-t border-slate-200">
              <div className="flex items-center gap-2 mb-4">
                <Eye size={20} className="text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-900">Preview</h3>
              </div>

              {/* Preview Payload Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Test Variables (JSON)
                </label>
                <textarea
                  value={previewPayload}
                  onChange={(e) => setPreviewPayload(e.target.value)}
                  placeholder={'{"customerName": "John", "orderId": "12345"}'}
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 font-mono text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Provide variables for testing template rendering
                </p>
              </div>

              {previewError && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                  <p className="text-sm text-yellow-700">{previewError}</p>
                </div>
              )}

              <button
                onClick={handlePreviewRender}
                disabled={previewLoading}
                className="px-4 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium disabled:opacity-50 transition-colors mb-4"
              >
                {previewLoading ? 'Rendering...' : 'Render Preview'}
              </button>

              {preview && (
                <div className="space-y-4 bg-slate-50 rounded-lg p-4 border border-slate-200">
                  <p className="text-xs font-medium text-slate-600 mb-3">
                    ⚠️ This is a preview only. Actual delivery depends on routing policies and provider availability.
                  </p>

                  {preview.subject && (
                    <div>
                      <p className="text-xs font-medium text-slate-700 mb-1">Subject:</p>
                      <div className="bg-white rounded p-3 border border-slate-300">
                        <p className="text-sm text-slate-900 break-words">{preview.subject}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-medium text-slate-700 mb-1">Body:</p>
                    <div className="bg-white rounded p-3 border border-slate-300">
                      <p className="text-sm text-slate-900 whitespace-pre-wrap break-words">{preview.body}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'create' && (
            <div className="mt-8 pt-6 border-t border-slate-200 bg-slate-50 rounded-lg p-4">
              <p className="text-sm text-slate-600">
                💡 Save the template first to test preview and rendering
              </p>
            </div>
          )}
        </div>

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
