import { env } from '../config/env.js';

export async function analyzeReportWithAIService(fileBuffer, filename, mimeType) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.aiServiceTimeoutMs);

  try {
    const formData = new FormData();
    const blob = new Blob([fileBuffer], { type: mimeType });
    formData.append('file', blob, filename);

    const response = await fetch(`${env.aiServiceUrl}/api/v1/analyze`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const err = new Error(errBody.detail || `AI service responded with ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('AI service request timed out.');
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    if (!err.status) {
      err.status = 503;
      err.message = 'AI service is currently unavailable.';
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}

export async function chatWithAIService(message, context = {}, language = 'English') {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.aiServiceTimeoutMs);

  try {
    const response = await fetch(`${env.aiServiceUrl}/api/v1/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context, language }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const err = new Error(errBody.detail || `AI service responded with ${response.status}`);
      err.status = response.status;
      throw err;
    }

    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('AI service request timed out.');
      timeoutErr.status = 504;
      throw timeoutErr;
    }
    if (!err.status) {
      err.status = 503;
      err.message = 'AI service is currently unavailable.';
    }
    throw err;
  } finally {
    clearTimeout(timeout);
  }
}
