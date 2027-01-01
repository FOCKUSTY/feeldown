import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription, forkJoin, of, switchMap, catchError } from 'rxjs';

import { BaseUserComponent } from '@/app/components';
import { UserService } from '@/app/services';
import type { User, Post } from '@/server/types';

@Component({
  selector: 'app-user-user',
  standalone: true,
  imports: [BaseUserComponent],
  templateUrl: './user.html',
})
export class Home implements OnInit, OnDestroy {
  private readonly _route = inject(ActivatedRoute);
  private readonly _router = inject(Router);
  private readonly _user_service = inject(UserService);

  protected _user = signal<User | null>(null);
  protected _posts = signal<Post[]>([]);
  protected _is_me = signal(false);
  protected _loading = signal(true);
  protected _error = signal<string | null>(null);
  protected _current_user_id = signal<string | null>(null);

  private _subscription = new Subscription();

  public ngOnInit(): void {
    this._subscription.add(
      this._route.params
        .pipe(
          switchMap((params) => {
            const slug = params['slug'];
            if (!slug) {
              this._router.navigate(['/']);
              return of(null);
            }
            this._error.set(null);
            this._loading.set(true);

            return forkJoin({
              user: this._user_service
                .getUser(slug)
                .pipe(catchError(() => of(null))),
              posts: this._user_service
                .getUserPosts(slug)
                .pipe(catchError(() => of([]))),
              me: this._user_service.getMe().pipe(catchError(() => of(null))),
            });
          }),
        )
        .subscribe({
          next: (value) => {
            if (!value) {
              this._error.set('Пользователь не найден');
              this._loading.set(false);
              return;
            }

            this._user.set(value.user);
            this._posts.set(value.posts);
            this._current_user_id.set(value.me?.id ?? null);

            if (value.me && value.user) {
              this._is_me.set(value.user.id === value.me.id);
            }

            this._loading.set(false);
          },
          error: (err) => {
            this._error.set(err.message || 'Ошибка загрузки данных');
            this._loading.set(false);
          },
        }),
    );
  }

  public ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  protected goBack(): void {
    this._router.navigate(['/']);
  }

  protected navigateToEdit(): void {
    this._router.navigate(['/profile/edit']);
  }
}
