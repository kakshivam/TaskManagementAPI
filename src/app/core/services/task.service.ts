import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { CreateTaskRequest, TaskResponse, UpdateTaskDto } from '../models/task.models';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  
  private apiurl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // GET/api/tasks - returns own tasks for User, all tasks for Manager/Admin
  getTasks(): Observable<TaskResponse[]>{
    return this.http.get<TaskResponse[]>(`${this.apiurl}/tasks`);
  }

  // GET/api/tasks/:id
  getTaskById(id: number): Observable<TaskResponse>{
    return this.http.get<TaskResponse>(`{this.apiurl}/tasks/${id}`);
  }

  // POST/api/tasks/:id
  createTask(data: CreateTaskRequest): Observable<TaskResponse>{
    return this.http.post<TaskResponse>(`${this.apiurl}/tasks`, data);
  }

  // PUT/api/tasks/id
  updateTask(id: number, data: UpdateTaskDto): Observable<TaskResponse>{
    return this.http.put<TaskResponse>(`${this.apiurl}/tasks/${id}`, data);
  }

  // PATCH /api/tasks/:id/toggle
  toggleTask(id: number): Observable<TaskResponse>{
    return this.http.patch<TaskResponse>(`${this.apiurl}/tasks/${id}/toggle`, {});
  }

  // DELETE /api/tasks/:id - Admin only
  deleteTask(id: number): Observable<void>{
    return this.http.delete<void>(`${this.apiurl}/tasks/${id}`);
  }

}
