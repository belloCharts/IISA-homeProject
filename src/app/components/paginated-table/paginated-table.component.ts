import { Component, Input, signal, effect } from '@angular/core';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-paginated-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule],
  templateUrl: './paginated-table.component.html',
  styleUrls: ['./paginated-table.component.scss']
})
export class PaginatedTableComponent<T> {
  // Input: data array (signal or plain array)
  @Input() set data(value: T[] | (() => T[])) {
    this._data = typeof value === 'function' ? value : () => value;
    this.updateDataSource();
  }

  // Input: columns to display
  @Input() displayedColumns: string[] = [];

  // Input: page size options
  @Input() pageSizeOptions = [5, 10, 25, 100];

  // Internal
  private _data = () => [] as T[];
  dataSource = new MatTableDataSource<T>([]);
  pageSize = signal(10);
  pageIndex = signal(0);

  constructor() {
    // React to page changes
    effect(() => {
      this.updateDataSource();
    });
  }

  private updateDataSource() {
    const data = this._data();
    this.dataSource.data = data;
    this.dataSource.paginator = null; // reset
    setTimeout(() => {
      // Re-attach paginator after data update
      this.dataSource.paginator = {
        pageSize: this.pageSize(),
        pageIndex: this.pageIndex(),
        length: data.length,
        pageSizeOptions: this.pageSizeOptions,
        // Mock methods
        hasNextPage: () => this.pageIndex() < Math.ceil(data.length / this.pageSize()) - 1,
        hasPreviousPage: () => this.pageIndex() > 0,
        nextPage: () => this.handlePage({ pageIndex: this.pageIndex() + 1, pageSize: this.pageSize(), length: data.length } as PageEvent),
        previousPage: () => this.handlePage({ pageIndex: this.pageIndex() - 1, pageSize: this.pageSize(), length: data.length } as PageEvent),
        firstPage: () => this.handlePage({ pageIndex: 0, pageSize: this.pageSize(), length: data.length } as PageEvent),
        lastPage: () => this.handlePage({ pageIndex: Math.ceil(data.length / this.pageSize()) - 1, pageSize: this.pageSize(), length: data.length } as PageEvent),
      } as any;
    });
  }

  handlePage(event: PageEvent) {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }
}