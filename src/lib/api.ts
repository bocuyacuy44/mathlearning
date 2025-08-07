const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001";

interface ApiResponse<T> {
  data?: T;
  error?: string;
}

class ApiClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
    // Get token from localStorage
    this.token = localStorage.getItem("auth_token");
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem("auth_token", token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem("auth_token");
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    // Retry logic for connection issues
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(url, {
          ...options,
          headers,
        });

        const data = await response.json();

        if (!response.ok) {
          return { error: data.detail || "An error occurred" };
        }

        return { data };
      } catch (error) {
        if (attempt === 3) {
          return {
            error:
              "Server tidak tersedia. Pastikan backend berjalan di port 8001.",
          };
        }

        // Wait before retry (exponential backoff)
        await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
      }
    }

    return { error: "Network error or server unavailable" };
  }

  // Auth methods
  async register(email: string, password: string, fullName: string) {
    return this.request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
        full_name: fullName,
      }),
    });
  }

  async login(email: string, password: string) {
    const response = await this.request<{
      access_token: string;
      token_type: string;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (response.data?.access_token) {
      this.setToken(response.data.access_token);
    }

    return response;
  }

  async getProfile() {
    return this.request("/api/auth/me");
  }

  async logout() {
    this.clearToken();
    return { data: true };
  }

  // Stats methods
  async getStats() {
    return this.request("/api/stats");
  }

  async updateStats(stats: any) {
    return this.request("/api/stats", {
      method: "PUT",
      body: JSON.stringify(stats),
    });
  }

  async submitGameResult(gameResult: {
    problems_solved: number;
    correct_answers: number;
    time_spent: number;
  }) {
    return this.request("/api/stats/game-result", {
      method: "POST",
      body: JSON.stringify(gameResult),
    });
  }

  // Progress methods
  async getDailyProgress() {
    return this.request("/api/progress");
  }

  // Admin methods
  async getAllUsers(skip = 0, limit = 100) {
    return this.request(`/api/admin/users?skip=${skip}&limit=${limit}`);
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;
