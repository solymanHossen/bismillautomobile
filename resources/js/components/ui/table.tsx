import { cn } from '@/lib/utils';
import * as React from 'react';

const Table = React.forwardRef<HTMLTableElement, React.ComponentProps<'table'>>(({ className, ...props }, ref) => (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
        <table ref={ref} data-slot="table" className={cn('w-full caption-bottom border-collapse text-sm leading-relaxed', className)} {...props} />
    </div>
));
Table.displayName = 'Table';
const TableHeader = React.forwardRef<HTMLTableSectionElement, React.ComponentProps<'thead'>>(({ className, ...props }, ref) => (
    <thead ref={ref} data-slot="table-header" className={cn('bg-muted/50', className)} {...props} />
));
TableHeader.displayName = 'TableHeader';
const TableBody = React.forwardRef<HTMLTableSectionElement, React.ComponentProps<'tbody'>>(({ className, ...props }, ref) => (
    <tbody ref={ref} data-slot="table-body" className={cn('[&_tr:last-child]:border-0', className)} {...props} />
));
TableBody.displayName = 'TableBody';
const TableRow = React.forwardRef<HTMLTableRowElement, React.ComponentProps<'tr'>>(({ className, ...props }, ref) => (
    <tr
        ref={ref}
        data-slot="table-row"
        className={cn('border-border hover:bg-muted/40 data-[state=selected]:bg-muted border-b transition-colors', className)}
        {...props}
    />
));
TableRow.displayName = 'TableRow';
const TableHead = React.forwardRef<HTMLTableCellElement, React.ComponentProps<'th'>>(({ className, ...props }, ref) => (
    <th
        ref={ref}
        data-slot="table-head"
        className={cn('text-muted-foreground h-12 px-4 text-left align-middle font-semibold whitespace-nowrap', className)}
        {...props}
    />
));
TableHead.displayName = 'TableHead';
const TableCell = React.forwardRef<HTMLTableCellElement, React.ComponentProps<'td'>>(({ className, ...props }, ref) => (
    <td ref={ref} data-slot="table-cell" className={cn('p-4 align-middle', className)} {...props} />
));
TableCell.displayName = 'TableCell';
export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
