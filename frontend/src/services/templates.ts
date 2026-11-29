/**
 * Templates Service
 * Manages notification template CRUD operations and rendering
 */

import { httpClient } from './http';
import { apiEndpoints } from '../config/api';

export type TemplateChannel = 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';

export interface NotificationTemplate {
  id: string;
  name: string;
  eventType: string;
  channel: TemplateChannel;
  subject?: string;
  body: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplateRequest {
  name: string;
  eventType: string;
  channel: TemplateChannel;
  subject?: string;
  body: string;
  enabled: boolean;
}

export interface UpdateTemplateRequest extends CreateTemplateRequest {}

export interface TemplateRenderRequest {
  templateId: string;
  payload: Record<string, unknown>;
}

export interface TemplateRenderResponse {
  subject?: string;
  body: string;
  channel: TemplateChannel;
}

export const AVAILABLE_CHANNELS: TemplateChannel[] = ['EMAIL', 'SMS', 'PUSH', 'IN_APP'];

// Channel info for UI guidance
export const CHANNEL_INFO: Record<TemplateChannel, { label: string; requiresSubject: boolean; maxBodyLength: number }> = {
  EMAIL: { label: 'Email', requiresSubject: true, maxBodyLength: 5000 },
  SMS: { label: 'SMS', requiresSubject: false, maxBodyLength: 160 },
  PUSH: { label: 'Push Notification', requiresSubject: false, maxBodyLength: 500 },
  IN_APP: { label: 'In-App', requiresSubject: false, maxBodyLength: 1000 }
};

export const templatesService = {
  /**
   * List all templates for the tenant
   */
  async listTemplates(): Promise<NotificationTemplate[]> {
    return httpClient.get<NotificationTemplate[]>(apiEndpoints.templates.list);
  },

  /**
   * Get a specific template
   */
  async getTemplate(templateId: string): Promise<NotificationTemplate> {
    return httpClient.get<NotificationTemplate>(apiEndpoints.templates.get(templateId));
  },

  /**
   * Create a new template
   */
  async createTemplate(request: CreateTemplateRequest): Promise<NotificationTemplate> {
    return httpClient.post<NotificationTemplate>(
      apiEndpoints.templates.create,
      request
    );
  },

  /**
   * Update an existing template
   */
  async updateTemplate(
    templateId: string,
    request: UpdateTemplateRequest
  ): Promise<NotificationTemplate> {
    return httpClient.put<NotificationTemplate>(
      apiEndpoints.templates.update(templateId),
      request
    );
  },

  /**
   * Enable a template
   */
  async enableTemplate(templateId: string): Promise<NotificationTemplate> {
    return httpClient.patch<NotificationTemplate>(
      apiEndpoints.templates.enable(templateId),
      {}
    );
  },

  /**
   * Disable a template
   */
  async disableTemplate(templateId: string): Promise<NotificationTemplate> {
    return httpClient.patch<NotificationTemplate>(
      apiEndpoints.templates.disable(templateId),
      {}
    );
  },

  /**
   * Delete a template
   */
  async deleteTemplate(templateId: string): Promise<void> {
    return httpClient.delete<void>(apiEndpoints.templates.delete(templateId));
  },

  /**
   * Render a template with provided variables for preview
   */
  async renderTemplate(request: TemplateRenderRequest): Promise<TemplateRenderResponse> {
    return httpClient.post<TemplateRenderResponse>(
      apiEndpoints.templates.render,
      request
    );
  }
};
