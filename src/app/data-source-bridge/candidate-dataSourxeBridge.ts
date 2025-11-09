import { DataSource } from '@angular/cdk/collections';
import { Observable } from 'rxjs';

import { inject } from '@angular/core';
import { Candidate } from '../interfaces/candidate.interface';
import { IndexedDBService } from '../services/indexed-db.service';
import { toObservable } from '@angular/core/rxjs-interop';

export class CandidateDataSource extends DataSource<Candidate> {

  private readonly db = inject(IndexedDBService);

  connect(): Observable<Candidate[]> {
    return toObservable(this.db.candidates);
  }

  disconnect(): void {
    // No cleanup needed
  }

  // Optional: expose reload
  async reload(): Promise<void> {
    // await this.db.refresh();
  }
}