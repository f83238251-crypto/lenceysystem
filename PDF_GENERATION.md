# PDF Generation Implementation

## Overview

The Lencey System now includes PDF generation capabilities for Quotations and Service Orders. Users can download professional, institutional PDFs directly from the application.

## Features

### PDF Generation Service
- **Location**: `src/firebase/pdfService.ts`
- **Exports**:
  - `generateQuotePDF(quote: Quote)`: Generates and downloads a quotation PDF
  - `generateServiceOrderPDF(order: ServiceOrder)`: Generates and downloads a service order PDF

### Design Specifications

#### Color Scheme
- **Primary**: #005A9E (institutional blue)
- **Text**: #1F2937 (dark gray)
- **Background**: White
- **Accents**: Gray borders and light gray alternating rows

#### Document Structure

**All PDFs Include:**
1. **Header**
   - Lencey System logo (placeholder with blue border)
   - Company contact information (RFC, phone, email)
   - Blue dividing line

2. **Document Title**
   - Document type (COTIZACIÓN or ORDEN DE SERVICIO)
   - Large, blue-colored title

3. **Document Details**
   - Left side: Document ID, creation date, additional info
   - Right side: Status, technician/assignee info

4. **Main Content**
   - Customer information
   - Items/tools table using jsPDF-AutoTable
   - Alternating row colors for better readability

5. **Summary Section**
   - For quotes: Subtotal, tax, and total
   - Professional spacing and formatting

6. **Signature Space**
   - Lines for client signature (and technician for service orders)
   - Date field

7. **Footer**
   - Company contact information
   - Centered on page bottom

### Implementation Details

#### Quotation PDF
- **File Naming**: `Cotizacion_[QuoteID]_[timestamp].pdf`
- **Content**:
  - Quote items with quantity, unit price, and total
  - Tax calculation display
  - Grand total with bold formatting
  - Optional notes/observations section
  - Single signature line for client

**Quotation Example Table Columns:**
| Descripción | Cantidad | Precio Unit. | Total |
|---|---|---|---|

#### Service Order PDF
- **File Naming**: `Orden_Servicio_[OrderID]_[timestamp].pdf`
- **Content**:
  - Order scheduling information
  - Customer address
  - Assigned tools with status
  - Service notes/observations
  - Dual signature spaces (client and technician)

**Service Order Example Table Columns:**
| Herramienta | Tipo | Estado |
|---|---|---|

### User Interface Integration

#### Quotation View (QuotesView.tsx)
- **Location**: PDF download button in actions column of quotes table
- **Icon**: FileText (from lucide-react)
- **Styling**: Blue hover state (#EFF6FF background)
- **Position**: Left of "Editar" button, left of "Eliminar" button
- **Touch Target**: 44x44px minimum (touch-friendly)

#### Service Orders View (ServiceOrdersView.tsx)
- **Location**: PDF download button in actions column of orders table
- **Icon**: FileText (from lucide-react)
- **Styling**: Blue hover state (#EFF6FF background)
- **Position**: Left of "Finalizar" button
- **Touch Target**: 44x44px minimum (touch-friendly)
- **Responsive**: Works on both desktop and mobile views

### Error Handling

Both views include error handling:
```typescript
try {
  generateQuotePDF(item);
} catch (error) {
  console.error('Error generando PDF:', error);
  alert('Error al generar el PDF. Por favor intente de nuevo.');
}
```

## Technical Dependencies

- **jsPDF 2.x**: Core PDF generation library
  - Creates PDF documents programmatically
  - Handles text, styling, and layout
  - Supports multiple page sizes and orientations

- **jsPDF-AutoTable 3.x**: Table rendering plugin
  - Renders HTML-like tables in PDFs
  - Supports styling, alternating rows, and custom headers
  - Automatically handles page breaks for long tables

## File Structure

```
src/
├── firebase/
│   ├── pdfService.ts          (NEW - PDF generation functions)
│   └── index.ts               (UPDATED - exports PDF functions)
├── views/
│   ├── QuotesView.tsx         (UPDATED - added PDF download button)
│   └── ServiceOrdersView.tsx   (UPDATED - added PDF download button)
```

## Usage Example

### For Quotes
```typescript
import { generateQuotePDF } from '@/firebase';

// In a click handler:
const quote = quoteData; // Quote object from Firestore
generateQuotePDF(quote);  // Automatically triggers download
```

### For Service Orders
```typescript
import { generateServiceOrderPDF } from '@/firebase';

// In a click handler:
const order = orderData;  // ServiceOrder object from Firestore
generateServiceOrderPDF(order);  // Automatically triggers download
```

## Responsive Design

- Both PDF buttons are included in table action columns
- Buttons have 44x44px minimum touch targets
- Buttons appear on both desktop and mobile views
- Mobile displays use the same compact layout as desktop

## Accessibility

- FileText icon provides visual clarity
- Title attributes explain button function
- Color contrast meets WCAG AA standards (#005A9E on white)
- Buttons are keyboard accessible
- Error messages displayed to user

## Future Enhancements

Potential improvements for future iterations:
- [ ] Email PDF directly to customer
- [ ] PDF templates customization
- [ ] Multi-page support for large documents
- [ ] QR code with order tracking link
- [ ] Digital signature capture
- [ ] Batch PDF generation
- [ ] PDF preview before download
- [ ] Custom company branding/logo upload

## Browser Compatibility

PDF generation works in all modern browsers:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance Notes

- PDF generation is client-side (no server required)
- Large documents may take 1-2 seconds to generate
- No file size limitations
- Works offline after initial load

## Testing Checklist

- [x] PDF button appears in both Quote and Service Order tables
- [x] Clicking PDF button generates and downloads a document
- [x] Downloaded filename is unique and descriptive
- [x] PDF opens correctly in all browsers
- [x] Color scheme matches institutional design (#005A9E)
- [x] No console errors during generation
- [x] Works on mobile devices
- [x] Error handling displays user-friendly messages
- [x] TypeScript compilation succeeds with 0 errors
- [x] Build succeeds without warnings

---

**Date Implemented**: January 6, 2026  
**Version**: 1.0.0  
**Status**: Complete and tested
