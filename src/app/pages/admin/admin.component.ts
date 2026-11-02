import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';

import { FdButton } from '@/app/components';
import { RightsService, UserRights } from '@/app/services';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, FdButton],
  templateUrl: './admin.html',
})
export class AdminComponent implements OnInit {
  private readonly _router = inject(Router);
  private readonly _rightsService = inject(RightsService);

  protected readonly _rights = signal<UserRights | null>(null);
  protected readonly _loading = signal(true);
  protected readonly _submitting = signal(false);
  protected readonly _error = signal<string | null>(null);
  protected readonly _success = signal<string | null>(null);

  protected username = '';
  protected canPost = true;

  public ngOnInit(): void {
    this._rightsService
      .getMyRights()
      .pipe(
        catchError((err) => {
          if (err?.status === 401) {
            this._error.set('Необходима авторизация');
          } else {
            this._error.set(
              err?.error?.error || err?.message || 'Не удалось проверить права',
            );
          }
          this._loading.set(false);
          return of(null);
        }),
      )
      .subscribe((rights) => {
        if (!rights) return;
        this._rights.set(rights);
        this._loading.set(false);
        if (!rights.isAdmin) {
          this._error.set('У вас нет прав администратора');
        }
      });
  }

  protected onSubmit(): void {
    if (!this.username.trim()) {
      this._error.set('Введите имя пользователя');
      return;
    }

    this._submitting.set(true);
    this._error.set(null);
    this._success.set(null);

    this._rightsService
      .updateRights({
        username: this.username.trim(),
        canPost: this.canPost,
      })
      .subscribe({
        next: (user) => {
          this._success.set(
            `Пользователю ${user.name} (@${user.username}) ${
              this.canPost ? 'разрешена' : 'запрещена'
            } публикация постов`,
          );
          this.username = '';
          this._submitting.set(false);
        },
        error: (err) => {
          this._error.set(
            err?.error?.text ||
              err?.error?.error ||
              'Не удалось обновить права',
          );
          this._submitting.set(false);
        },
      });
  }

  protected goBack(): void {
    this._router.navigate(['/']);
  }
}
