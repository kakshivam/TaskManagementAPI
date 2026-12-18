import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environments';
import { LoginRequest, LoginResponse, RegisterRequest, UserResponse } from '../models/auth.models';

@Injectable({
  providedIn: 'root',
}) 
export class AuthService {
  
  private apiUrl = environment.apiUrl;

  // Keys used to store data in local storage
  private readonly TOKEN_KEY = 'access_token';
  private readonly USER_KEY = 'current_user';

  constructor(private http: HttpClient) {}
 
  // call POST /api/auth/register
  register(data: RegisterRequest): Observable<UserResponse>{
    return this.http.post<UserResponse>(`${this.apiUrl}/auth/register`,data);
  }

  // call POST /api/auth/login and store token + user on success
  login(data: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`,data).pipe(
      tap(response => {
        // Store token and user info for use across the app
        localStorage.setItem(this.TOKEN_KEY, response.accessToken);
        localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
      })
    );
  }

  // clear the store data on logout
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  // Return the stored JWT access token
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // Return the stored user object
  getUser(): UserResponse | null {
    const user = localStorage.getItem(this.TOKEN_KEY);
    return user ? JSON.parse(user) : null;
  }

  // Check if the user logged in
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Return the role of current user (Admin, Manager, User)
  getRole(): string | null {
  return this.getUser()?.role ?? null;
 }
}
