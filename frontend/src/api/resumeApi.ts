import apiClient from './client';
import {
  BuildResumeResponse,
  MakePrimaryResumeResponse,
  ResumeListResponse,
  ResumeResponse,
  RewriteResumeResponse,
} from '../types/resume';

export const resumeApi = {
  buildResume: async (file: File, title: string): Promise<BuildResumeResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<BuildResumeResponse>(
      '/resume/build',
      formData,
      {
        params: { title },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  rewriteResume: async (title: string, jobDescription: string): Promise<RewriteResumeResponse> => {
    const response = await apiClient.post<RewriteResumeResponse>(
      '/resume/rewrite',
      null, // No body required by query param contract
      {
        params: {
          title,
          job_description: jobDescription,
        },
      }
    );
    return response.data;
  },

  getResumes: async (): Promise<ResumeListResponse> => {
    const response = await apiClient.get<ResumeListResponse>('/resume/');
    return response.data;
  },

  getResumeById: async (resumeId: number): Promise<ResumeResponse> => {
    const response = await apiClient.get<ResumeResponse>(`/resume/${resumeId}`);
    return response.data;
  },

  makePrimary: async (resumeId: number): Promise<MakePrimaryResumeResponse> => {
    const response = await apiClient.patch<MakePrimaryResumeResponse>(
      `/resume/${resumeId}/primary`
    );
    return response.data;
  },
};

export default resumeApi;
