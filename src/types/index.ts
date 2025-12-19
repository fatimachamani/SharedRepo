// Interfaces correspondant à vos modèles Spring Boot
export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  roles: Role[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: number;
  name: ERole;
  description?: string;
}

export enum ERole {
  ROLE_ADMIN = "ROLE_ADMIN",
  ROLE_VENDEUR = "ROLE_VENDEUR",
  ROLE_ACHETEUR = "ROLE_ACHETEUR",
  ROLE_ANALYSTE = "ROLE_ANALYSTE"
}

// DTOs pour les requêtes
export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  roles: string[];
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export interface ApiError {
  message: string;
  status: number;
  timestamp?: string;
}