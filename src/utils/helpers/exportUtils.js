 
import { formatDate } from './dateFormatter'

/**
 * Export data to CSV
 */
export const exportToCSV = (data, filename, headers = null) => {
  if (!data || data.length === 0) {
    console.warn('No data to export')
    return
  }

  const csvHeaders = headers || Object.keys(data[0])
  const headerRow = csvHeaders.join(',')
  
  const csvRows = data.map(row => {
    return csvHeaders.map(header => {
      let value = row[header]
      
      // Handle dates
      if (value instanceof Date) {
        value = formatDate(value, 'yyyy-MM-dd')
      }
      
      // Handle null/undefined
      if (value == null) {
        value = ''
      }
      
      // Escape quotes and wrap in quotes if contains comma
      const stringValue = String(value).replace(/"/g, '""')
      return stringValue.includes(',') ? `"${stringValue}"` : stringValue
    }).join(',')
  })

  const csvContent = [headerRow, ...csvRows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  downloadBlob(blob, `${filename}_${formatDate(new Date(), 'yyyy-MM-dd')}.csv`)
}

/**
 * Export data to JSON
 */
export const exportToJSON = (data, filename) => {
  if (!data) {
    console.warn('No data to export')
    return
  }

  const jsonContent = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json' })
  downloadBlob(blob, `${filename}_${formatDate(new Date(), 'yyyy-MM-dd')}.json`)
}

/**
 * Generate PDF from HTML content
 */
export const exportToPDF = async (htmlContent, filename, options = {}) => {
  // This would typically use a library like jsPDF or html2pdf.js
  // For now, we'll create a simple implementation that opens print dialog
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${filename}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          @media print { body { margin: 0; } }
          ${options.styles || ''}
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
    </html>
  `)
  printWindow.document.close()
  
  printWindow.focus()
  printWindow.print()
  // printWindow.close() // Uncomment to auto-close after print
}

/**
 * Download blob helper
 */
const downloadBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}

/**
 * Prepare data for export with formatting
 */
export const prepareExportData = (data, config = {}) => {
  return data.map(item => {
    const formattedItem = {}
    
    Object.keys(item).forEach(key => {
      let value = item[key]
      
      // Apply formatters based on config
      if (config.formatters && config.formatters[key]) {
        value = config.formatters[key](value)
      }
      
      // Default formatting for common types
      if (value instanceof Date) {
        value = formatDate(value)
      } else if (typeof value === 'boolean') {
        value = value ? 'Yes' : 'No'
      } else if (value == null) {
        value = ''
      }
      
      formattedItem[key] = value
    })
    
    return formattedItem
  })
}