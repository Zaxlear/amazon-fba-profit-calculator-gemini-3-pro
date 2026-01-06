import axios from 'axios';
import type { FBACalculatorInput } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

export interface ProjectData extends FBACalculatorInput { }

export interface ProjectResponse {
    id: number;
    name: string;
    description?: string;
    branch_path: string;
    parent_id?: number;
    created_at: string;
    updated_at: string;
    data: ProjectData;
}

export interface ProjectCreate {
    name: string;
    description?: string;
    data: ProjectData;
    parent_id?: number | null;
}

export const projectApi = {
    getAll: async () => {
        const response = await axios.get<ProjectResponse[]>(`${API_BASE_URL}/projects`);
        return response.data;
    },

    getById: async (id: number) => {
        const response = await axios.get<ProjectResponse>(`${API_BASE_URL}/projects/${id}`);
        return response.data;
    },

    create: async (payload: ProjectCreate) => {
        const response = await axios.post<ProjectResponse>(`${API_BASE_URL}/projects`, payload);
        return response.data;
    },

    update: async (id: number, payload: Partial<ProjectCreate>) => {
        const response = await axios.put<ProjectResponse>(`${API_BASE_URL}/projects/${id}`, payload);
        return response.data;
    },

    delete: async (id: number) => {
        const response = await axios.delete(`${API_BASE_URL}/projects/${id}`);
        return response.data;
    }
};
