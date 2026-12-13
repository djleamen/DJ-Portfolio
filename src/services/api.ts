/**
 * API Service for fetching portfolio data from Azure Functions + MongoDB
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

interface FetchOptions {
  cache?: RequestCache;
}

async function fetchAPI<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
      },
      cache: options.cache || 'default',
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`Failed to fetch ${endpoint}:`, error);
    throw error;
  }
}

// Each collection is fetched at most once per page load: Home, Projects,
// About and every project page all load /projects, so moving between pages
// would otherwise refetch it (an Azure Function call and a MongoDB query) each
// time. A failed request is dropped so the next caller retries.
const responses = new Map<string, Promise<unknown>>();

function fetchOnce<T>(endpoint: string): Promise<T> {
  let response = responses.get(endpoint) as Promise<T> | undefined;
  if (!response) {
    response = fetchAPI<T>(endpoint).catch((error) => {
      responses.delete(endpoint);
      throw error;
    });
    responses.set(endpoint, response);
  }
  // Views sort and edit what they get, so each caller receives its own copy
  return response.then((data) => structuredClone(data));
}

export const api = {
  // Certifications
  getCerts: () => fetchOnce<any[]>('/certs'),

  // Courses (consolidated with education details)
  getCourses: () => fetchOnce<any[]>('/courses'),

  // Projects
  getProjects: () => fetchOnce<any[]>('/projects'),

  // Skills
  getSkills: () => fetchOnce<{
    skills: string[];
    languages: string[];
    frameworks: string[];
    ml_ai: string[];
    cloud: string[];
    databases: string[];
    ides: string[];
    platformstools: string[];
    devTools: string[];
    methodologies: string[];
    coreConcepts: string[];
    soft: string[];
  }>('/skills'),

  // Work Experience
  getWork: () => fetchOnce<any[]>('/work'),
};

// Export as both 'api' and 'apiService' for compatibility
export const apiService = api;
export default api;
