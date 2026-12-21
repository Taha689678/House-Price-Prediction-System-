import type { ReactNode } from 'react'

interface DataTableProps {
  caption: string
  columns: string[]
  rows: ReactNode[][]
}

/** A table whose first column names the row. Scrolls sideways on small screens. */
export function DataTable({ caption, columns, rows }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table aria-label={caption} className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            {columns.map((column, index) => (
              <th key={column} scope="col" className={index ? 'py-2 pl-4 text-right font-medium' : 'py-2 font-medium'}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((cells, row) => (
            <tr key={row}>
              {cells.map((cell, index) =>
                index ? (
                  <td key={index} className="py-2 pl-4 text-right tabular-nums">
                    {cell}
                  </td>
                ) : (
                  <th key={index} scope="row" className="py-2 text-left font-medium">
                    {cell}
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
