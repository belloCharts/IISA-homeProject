import { Injectable, signal, computed, } from '@angular/core';
import { Candidate, } from '../interfaces/candidate.interface';

export interface Todo {
  id?: number;
  [key: string]: any; // Allow any other properties
}

@Injectable({
  providedIn: 'root'
})
export class IndexedDBService {
  private dbName = 'CandiadatesDB';
  private storeName = 'candidates';
  private db!: IDBDatabase;
  private readonly DB_VERSION = 2;
  private dbReady: Promise<IDBDatabase>;

  // Signals for reactive state
  private _candidates = signal<Candidate[]>([]);
  candidates = this._candidates.asReadonly(); // Public readonly signal
  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);
  dbInitialized = signal<boolean>(false);

  // Computed signals
  candidatesCount = computed(() => this.candidates().length);
  // hasTodos = computed(() => this.todos().length > 0);
  hasError = computed(() => this.error() !== null);

  constructor() {
    this.dbReady = this.initDB();
  }

  initDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, 2);

      request.onupgradeneeded = (event: any) => {
        this.db = event.target.result;
        const oldVersion = event.oldVersion;
        const newVersion = event.newVersion;

        console.log(`Upgrading DB from version ${oldVersion} to ${newVersion}`);

        if (!this.db.objectStoreNames.contains(this.storeName)) {
          const candidateStore = this.db.createObjectStore(this.storeName, {
            keyPath: 'id',
            autoIncrement: true
          });

          candidateStore.createIndex('email', 'email', { unique: true });
          candidateStore.createIndex('id', 'id', { unique: true });
        }
      };

      request.onsuccess = (event: any) => {
        this.db = event.target.result;
        this.dbInitialized.set(true);
        this.error.set(null);
        console.log('Database initialized successfully');

        // Auto-load all data after initialization
        this.refreshCandidates();
        resolve(this.db);
      };

      request.onerror = (event: any) => {
        const errorMsg = 'Error initializing database: ' + event.target.error;
        this.error.set(errorMsg);
        this.dbInitialized.set(false);
        console.error(errorMsg);
        reject(errorMsg);
      };
    });
  }

  async addData(data: any): Promise<number> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const id = await new Promise<number>((resolve, reject) => {
        const transaction = this.db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.add(data);

        request.onsuccess = () => {this.refreshCandidates(); resolve(request.result as number)};
        request.onerror = () => reject(request.error);
      });

      // Update signal with new data
      await this.refreshCandidates();

      return id;
    } catch (error: any) {
      this.error.set('Error adding data: ' + error.message);
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  async getCandidateByEmail(email: string): Promise<Candidate | null> {
    await this.dbReady;
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('email');
      const request = index.get(email);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async getAllData(): Promise<Candidate[]> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await new Promise<Candidate[]>((resolve, reject) => {
        const transaction = this.db.transaction(this.storeName, 'readonly');
        const store = transaction.objectStore(this.storeName);
        const request = store.getAll();

        request.onsuccess = () => { resolve(request.result) };
        request.onerror = () => reject(request.error);
      });

      // Update signal
      // this._candidates().set(data);
      return data;
    } catch (error: any) {
      this.error.set('Error getting data: ' + error.message);
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }
  

  async updateCandidateByEmail(email: string, updatedData: Partial<Candidate>): Promise<void> {
    await this.dbReady;
    // WORKS !
    // First, get the existing candidate
    const existing = await this.getCandidateByEmail(email);
    
    if (!existing) {
      throw new Error('Candidate not found');
    }
    
    // Merge the updates with existing data, keeping the same ID
    const updated = {
      ...existing,
      ...updatedData,
      id: existing.id, // Keep the original ID
      email: existing.email // Keep the original email
    };
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);
      const request = store.put(updated);
      
      request.onsuccess = () => { this.refreshCandidates(); resolve() };
      request.onerror = () => reject(request.error);
    });
  }

  async updateData(data: any): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.put(data); 

        request.onsuccess = () => {this.refreshCandidates();  resolve() };
        request.onerror = () => { reject(request.error) };
      });

      // Update signal - optimistic update
      // debugger
      // this.candidates.update(currentTodos =>
      //   currentTodos.map(candidate =>
      //     candidate.id === data.id ? data : candidate
      //   )
      // );
    } catch (error: any) {
      this.error.set('Error updating data: ' + error.message);
      // Refresh on error to get correct state
      await this.refreshCandidates();
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteData(id: number): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.delete(id);

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });

      // Update signal - remove deleted item
      this._candidates.update(currentTodos =>
        currentTodos.filter(candidate => candidate.id !== id)
      );
    } catch (error: any) {
      this.error.set('Error deleting data: ' + error.message);
      // Refresh on error to get correct state
      await this.refreshCandidates();
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteExpiredCandidates(): Promise<number> {
    const now = new Date();
    const candidates = await this.getAllData();
    const expired = candidates.filter(c => c.expiresAt < now.getMilliseconds());
    
    for (const candidate of expired) {
      if (candidate.id) {
        await this.deleteCandidate(candidate.id);
      }      
    }
    
    return expired.length;
  }

  private async deleteCandidate(id: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['candidates'], 'readwrite');
      const store = transaction.objectStore('candidates');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Helper method to refresh todos signal
  async refreshCandidates(): Promise<void> {
    try {
      const data = await this.getAllData();
      // this._candidates.set(data);
      this._candidates.set(structuredClone(data));
        
      
    } catch (error) {
      console.error('Error refreshing todos:', error);
    }
  }

  // Clear error manually
  clearError(): void {
    this.error.set(null);
  }

  // Clear all data
  async clearAll(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await new Promise<void>((resolve, reject) => {
        const transaction = this.db.transaction(this.storeName, 'readwrite');
        const store = transaction.objectStore(this.storeName);
        const request = store.clear();

        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error);
      });

      this._candidates.set([]);
    } catch (error: any) {
      this.error.set('Error clearing data: ' + error.message);
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }
}