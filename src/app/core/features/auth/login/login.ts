import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  email = '';
  password = '';
  errorMessage = '';
  isLoading = false;

  // Track wheather user has attempted to submit - used to show validation hints
  submitted = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef   // force UI re-render after async error
  ){}
  
onSubmit(): void {
  this.submitted = true;

  // Client-side guard - don't call API if fields are empty or email is invalid
  if(!this.email.trim() || !this.password.trim() || !this.isValidEmail(this.email)){
    return;
  }
   
  this.errorMessage = '';
  this.isLoading = true;
  this.cdr.detectChanges();

  this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
    error: (err: HttpErrorResponse) => {
      this.isLoading = false;
      this.errorMessage = this.parseError(err);
      // Force angular to re-render - errors from interceptor chain
      // can arrive outside angular's zone and skip change description
      this.cdr.detectChanges();

    }
  });
}

  private isValidEmail(email: string): boolean{
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private parseError(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'Cannot reach the server. Please check your connection.';
    }
    if (err.error?.message) {
      return err.error.message;
    }
    if (err.error?.errors) {
      const firstField = Object.keys(err.error.errors)[0];
      return err.error.errors[firstField][0];
    }
    if (err.error?.title) {
      return err.error.title;
    }
    return 'Something went wrong. Please try again.';
  }
 
  // Helpers for template validation hints
  get emailInvalid(): boolean {
    return this.submitted && (!this.email.trim() || !this.isValidEmail(this.email));
  }
 
  get passwordInvalid(): boolean {
    return this.submitted && !this.password.trim();
  }
}
