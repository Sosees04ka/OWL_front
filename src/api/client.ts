import axios from 'axios';
import type {
  ClassItem,
  EntityItem,
  HealthResponse,
  PropertyItem,
  SearchPathResponse,
  SearchResponse,
} from '../types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

export const http = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

export const api = {
  health: async () => (await http.get<HealthResponse>('/health')).data,

  listClasses: async () => (await http.get<ClassItem[]>('/ontology/classes')).data,
  getClass: async (id: string) => (await http.get<ClassItem>(`/ontology/classes/${id}`)).data,
  createClass: async (payload: Record<string, unknown>) => (await http.post<ClassItem>('/ontology/classes', payload)).data,
  updateClass: async (id: string, payload: Record<string, unknown>) => (await http.put<ClassItem>(`/ontology/classes/${id}`, payload)).data,
  deleteClass: async (id: string) => (await http.delete<{ message: string }>(`/ontology/classes/${id}`)).data,

  listProperties: async () => (await http.get<PropertyItem[]>('/ontology/properties')).data,
  getProperty: async (id: string) => (await http.get<PropertyItem>(`/ontology/properties/${id}`)).data,
  createProperty: async (payload: Record<string, unknown>) => (await http.post<PropertyItem>('/ontology/properties', payload)).data,
  updateProperty: async (id: string, payload: Record<string, unknown>) => (await http.put<PropertyItem>(`/ontology/properties/${id}`, payload)).data,
  deleteProperty: async (id: string) => (await http.delete<{ message: string }>(`/ontology/properties/${id}`)).data,

  listEntities: async (params?: Record<string, unknown>) => (await http.get<EntityItem[]>('/ontology/entities', { params })).data,
  getEntity: async (id: string) => (await http.get<EntityItem>(`/ontology/entities/${id}`)).data,
  createEntity: async (payload: Record<string, unknown>) => (await http.post<EntityItem>('/ontology/entities', payload)).data,
  updateEntity: async (id: string, payload: Record<string, unknown>) => (await http.put<EntityItem>(`/ontology/entities/${id}`, payload)).data,
  deleteEntity: async (id: string) => (await http.delete<{ message: string }>(`/ontology/entities/${id}`)).data,
  addRelation: async (id: string, payload: Record<string, unknown>) => (await http.post<EntityItem>(`/ontology/entities/${id}/relations`, payload)).data,
  deleteRelation: async (id: string, property_id: string, target_id: string) => (await http.delete<EntityItem>(`/ontology/entities/${id}/relations`, { params: { property_id, target_id } })).data,
  addLiteral: async (id: string, payload: Record<string, unknown>) => (await http.post<EntityItem>(`/ontology/entities/${id}/literals`, payload)).data,
  deleteLiteral: async (id: string, property_id: string, value: string) => (await http.delete<EntityItem>(`/ontology/entities/${id}/literals`, { params: { property_id, value } })).data,

  searchExact: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/exact', { params })).data,
  searchText: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/text', { params })).data,
  searchStructured: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/structured', { params })).data,
  searchSemanticLite: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/semantic-lite', { params })).data,
  searchGraph: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/graph', { params })).data,
  searchHybrid: async (params: Record<string, unknown>) => (await http.get<SearchResponse>('/search/hybrid', { params })).data,
  searchPath: async (params: Record<string, unknown>) => (await http.get<SearchPathResponse>('/search/path', { params })).data,
};

export { BASE_URL };
