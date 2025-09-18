import * as ExcelJS from 'exceljs'
import { columnsInvite } from '@utils/helpers/excel/columns'

export type XlsxData = Record<string, any>

export const generateXlsxInviteUsers = async (data: XlsxData[], path: string): Promise<void> => {
  try {
    const workbook = new ExcelJS.Workbook()
    const worksheet = workbook.addWorksheet()

    worksheet.columns = columnsInvite

    data.forEach(item => {
      const rowData = columnsInvite.reduce((acc, column) => {
        acc[column.key] = item[column.key] || ''
        return acc
      }, {} as Record<string, any>)

      worksheet.addRow(rowData)
    })
    await workbook.csv.writeFile(path)
  } catch (error) {
    throw new Error(`Failed to generate XLSX file: ${error instanceof Error ? error.message : String(error)}`)
  }
}
