import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';

type Question = { _id?: string; text: string; options: string[]; correctAnswer?: number };
type Exam = { _id: string; title: string; description: string; durationMinutes: number; questions: Question[] };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private api = inject(ApiService);
  view = 'home';
  user: any = this.readUser();
  message = '';
  error = '';
  loading = false;
  exams: Exam[] = [];
  results: any[] = [];
  feedbackItems: any[] = [];
  contactItems: any[] = [];
  activeExam: Exam | null = null;
  answers: number[] = [];
  editingExamId = '';
  authForm = { name: '', email: '', password: '' };
  examForm = { title: '', description: '', durationMinutes: 30, questionsText: 'Which technology structures a web page? | HTML | CSS | SQL | Python | 0' };
  contactForm = { name: '', email: '', subject: '', message: '' };
  feedbackForm = { rating: 5, comments: '' };

  get isAdmin() { return this.user?.role === 'admin'; }
  get isLoggedIn() { return !!this.user; }

  private readUser() {
    try { return JSON.parse(localStorage.getItem('exam_user') || 'null'); }
    catch { return null; }
  }

  setView(view: string) {
    this.view = view;
    this.message = '';
    this.error = '';
    if (view === 'exams' || view === 'admin') this.loadExams();
    if (view === 'results') this.loadResults();
    if (view === 'admin' && this.isAdmin) this.loadAdminData();
  }

  register() {
    this.clearNotice();
    if (this.authForm.password.length < 8) { this.error = 'Password must be at least 8 characters.'; return; }
    this.loading = true;
    this.api.register(this.authForm).subscribe({
      next: res => { this.message = res.message + ' You can now log in.'; this.view = 'login'; this.loading = false; },
      error: err => this.fail(err)
    });
  }

  login() {
    this.clearNotice();
    this.loading = true;
    this.api.login({ email: this.authForm.email, password: this.authForm.password }).subscribe({
      next: res => {
        localStorage.setItem('exam_token', res.token);
        localStorage.setItem('exam_user', JSON.stringify(res.user));
        this.user = res.user;
        this.message = `Welcome, ${this.user.name}.`;
        this.view = 'home';
        this.loading = false;
      },
      error: err => this.fail(err)
    });
  }

  logout() {
    localStorage.removeItem('exam_token');
    localStorage.removeItem('exam_user');
    this.user = null;
    this.activeExam = null;
    this.setView('home');
    this.message = 'You have logged out.';
  }

  loadExams() {
    if (!this.isLoggedIn) return;
    this.api.exams().subscribe({ next: data => this.exams = data, error: err => this.fail(err) });
  }

  startExam(exam: Exam) {
    this.activeExam = exam;
    this.answers = exam.questions.map(() => -1);
    this.view = 'take-exam';
  }

  submitExam() {
    if (!this.activeExam) return;
    if (this.answers.some(a => a < 0)) { this.error = 'Please answer every question before submitting.'; return; }
    this.api.submitResult({ examId: this.activeExam._id, answers: this.answers }).subscribe({
      next: res => {
        this.message = `Exam submitted. Your score is ${res.result.score}/${res.result.totalMarks}.`;
        this.activeExam = null;
        this.view = 'results';
        this.loadResults();
      },
      error: err => this.fail(err)
    });
  }

  loadResults() {
    if (!this.isLoggedIn) return;
    const request = this.isAdmin ? this.api.allResults() : this.api.myResults();
    request.subscribe({ next: data => this.results = data, error: err => this.fail(err) });
  }

  private parseQuestions(): Question[] | null {
    const lines = this.examForm.questionsText.split('\n').map(x => x.trim()).filter(Boolean);
    const questions: Question[] = [];
    for (const line of lines) {
      const parts = line.split('|').map(x => x.trim());
      if (parts.length < 5) return null;
      const correct = Number(parts[parts.length - 1]);
      const options = parts.slice(1, -1);
      if (!Number.isInteger(correct) || correct < 0 || correct >= options.length) return null;
      questions.push({ text: parts[0], options, correctAnswer: correct });
    }
    return questions.length ? questions : null;
  }

  saveExam() {
    this.clearNotice();
    const questions = this.parseQuestions();
    if (!questions) { this.error = 'Enter each question on a new line: Question | Option 1 | Option 2 | correct option index (starting at 0).'; return; }
    const payload = { ...this.examForm, questions };
    const request = this.editingExamId ? this.api.updateExam(this.editingExamId, payload) : this.api.createExam(payload);
    request.subscribe({
      next: () => {
        this.message = this.editingExamId ? 'Exam updated.' : 'Exam created.';
        this.editingExamId = '';
        this.examForm = { title: '', description: '', durationMinutes: 30, questionsText: '' };
        this.loadExams();
      },
      error: err => this.fail(err)
    });
  }

  editExam(exam: Exam) {
    this.editingExamId = exam._id;
    this.examForm = {
      title: exam.title, description: exam.description, durationMinutes: exam.durationMinutes,
      questionsText: exam.questions.map(q => `${q.text} | ${q.options.join(' | ')} | ${q.correctAnswer ?? 0}`).join('\n')
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteExam(id: string) {
    if (!confirm('Delete this exam?')) return;
    this.api.deleteExam(id).subscribe({
      next: () => { this.message = 'Exam deleted.'; this.loadExams(); },
      error: err => this.fail(err)
    });
  }

  loadAdminData() {
    this.api.allFeedback().subscribe({ next: data => this.feedbackItems = data, error: err => this.fail(err) });
    this.api.allContacts().subscribe({ next: data => this.contactItems = data, error: err => this.fail(err) });
  }

  sendContact() {
    this.clearNotice();
    this.api.contact(this.contactForm).subscribe({
      next: res => { this.message = res.message; this.contactForm = { name: '', email: '', subject: '', message: '' }; },
      error: err => this.fail(err)
    });
  }

  sendFeedback() {
    this.clearNotice();
    this.api.feedback(this.feedbackForm).subscribe({
      next: res => { this.message = res.message; this.feedbackForm = { rating: 5, comments: '' }; },
      error: err => this.fail(err)
    });
  }

  private clearNotice() { this.message = ''; this.error = ''; }
  private fail(err: any) {
    this.loading = false;
    this.error = err?.error?.message || 'Something went wrong. Check that the backend and MongoDB are running.';
  }
}
