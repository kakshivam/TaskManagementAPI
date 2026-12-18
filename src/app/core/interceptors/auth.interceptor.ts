import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError} from 'rxjs';
import { AuthService } from '../services/auth.service';

// Auth endpoints should never be trigger the auto-logout redirect.
// A 401 on /auth/login simply means wrong credentials - not an expired session.
const AUTH_ENDPOINTS = ['/auth/login','/auth/register','/auth/refresh-token']; 

const isAuthEndPoint = (url: string): boolean=>
  AUTH_ENDPOINTS.some(endpoint => url.includes(endpoint));

export const authInterceptor: HttpInterceptorFn = (req, next) => {
 const authService = inject(AuthService);
 const router = inject(Router);

 const token = authService.getToken();

 // clone the request and attach Authorization header if token exists.
 // HttpRequest objects are immutable so we must clone before modifying.
 const authReq = token
  ? req.clone({ setHeaders: { Authorization: `Bearer ${token}`}})
  : req;
  
  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      // Only auto-logout on 401 for protected endpoints.
      // Auth endpoints (login/register) handle there own error in the component.
      if(err.status === 401 && !isAuthEndPoint(req.url)){
        authService.logout();
        router.navigate(['/login']);
      }

      // Always re-throw so the component's error handler recevies the error
      return throwError(() => err);
    })
  );
};
