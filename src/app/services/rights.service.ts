import type { Data, User } from '@/server/types';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpBaseService } from './http-base.service';

export interface UserRights {
  isAdmin: boolean;
  canPost: boolean;
}

export interface UpdateRightsPayload {
  username: string;
  canPost: boolean;
}

@Injectable({ providedIn: 'root' })
export class RightsService extends HttpBaseService {
  public constructor(private readonly http: HttpClient) {
    super();
  }

  public getMyRights(): Observable<UserRights> {
    const data = this.http.get<Data<UserRights>>('/api/rights', {
      headers: this.getHeaders(),
    });
    return this.from(data);
  }

  public updateRights(payload: UpdateRightsPayload): Observable<User> {
    const data = this.http.post<Data<User>>('/api/rights', payload, {
      headers: this.getHeaders(),
    });
    return this.from(data);
  }
}
