const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5001/api';

export interface ResumeUploadResponse {
  url: string;
  fileName: string;
  publicId: string;
  size: number;
}

export const uploadResume = async (file: File): Promise<ResumeUploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/scheduler/upload-resume`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${localStorage.getItem('authToken')}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload resume');
  }

  return response.json();
};

export const deleteResume = async (publicId: string): Promise<void> => {
  const response = await fetch(`${API_BASE}/scheduler/delete-resume`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('authToken')}`,
    },
    body: JSON.stringify({ publicId }),
  });

  if (!response.ok) {
    throw new Error('Failed to delete resume');
  }
};
