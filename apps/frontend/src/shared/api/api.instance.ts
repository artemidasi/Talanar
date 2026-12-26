import { API_BASE_URL } from "./api.constants";
import { ApiService } from "./api.service";

/** Единый сервис API для всех запросов frontend. */
export const apiService = new ApiService({
  baseURL: API_BASE_URL,
  withCredentials: true,
});
