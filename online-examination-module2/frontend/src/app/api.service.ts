import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  register(data: {name: string; email: string; password: string}) {
    return this.http.post<any>(`${this.base}/auth/register`, data);
  }
  login(data: {email: string; password: string}) {
    return this.http.post<any>(`${this.base}/auth/login`, data);
  }
  exams() { return this.http.get<any[]>(`${this.base}/exams`); }
  createExam(data: any) { return this.http.post<any>(`${this.base}/exams`, data); }
  updateExam(id: string, data: any) { return this.http.put<any>(`${this.base}/exams/${id}`, data); }
  deleteExam(id: string) { return this.http.delete<any>(`${this.base}/exams/${id}`); }
  submitResult(data: {examId: string; answers: number[]}) {
    return this.http.post<any>(`${this.base}/results/submit`, data);
  }
  myResults() { return this.http.get<any[]>(`${this.base}/results/mine`); }
  allResults() { return this.http.get<any[]>(`${this.base}/results`); }
  contact(data: any) { return this.http.post<any>(`${this.base}/contact`, data); }
  feedback(data: any) { return this.http.post<any>(`${this.base}/feedback`, data); }
  allFeedback() { return this.http.get<any[]>(`${this.base}/feedback`); }
  allContacts() { return this.http.get<any[]>(`${this.base}/contact`); }
}
