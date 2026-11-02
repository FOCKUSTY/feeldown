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
  private readonly _userService = inject(UserService);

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
              user: this._userService
                .getUser(slug)
                .pipe(catchError(() => of(null))),
              posts: this._userService
                .getUserPosts(slug)
                .pipe(catchError(() => of([]))),
              me: this._userService.getMe().pipe(catchError(() => of(null))),
            });
          }),
        )
        .subscribe({
          next: () => {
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
