# QuotesView Implementation Guide

## Overview
The QuotesView module provides a complete quotation/bidding system for Lencey System, enabling users to create, manage, and track sales quotations with automatic calculations and status tracking.

## Components

### 1. QuotesView.tsx
**Location:** `src/views/QuotesView.tsx` (480+ lines)

**Features:**
- **Quote Management Table:** DetailsList display showing all quotes with columns:
  - ID (truncated for display)
  - Customer Name
  - Number of Items
  - Total Amount
  - Status (BORRADOR/ENVIADA/APROBADA)
  - Creation Date
  - Actions (Edit/Delete buttons)

- **Quote Creation/Editing Panel:**
  - Customer ComboBox with search functionality
  - Product ComboBox filtered to saleable items only
  - Dynamic items table with quantity editing
  - Auto-calculating subtotal, tax, and total
  - Configurable tax rate (default 16%)
  - Notes field for additional comments

- **Quote Items Table:**
  - Product Name
  - Unit Price
  - Quantity (editable input)
  - Subtotal
  - Delete button per item

- **Calculation Section:**
  - Real-time calculation of: Subtotal → Tax Amount → Total
  - Formula: Tax Amount = Subtotal × (Tax Rate / 100)
  - Formula: Total = Subtotal + Tax Amount

**Key Methods:**
```typescript
loadProducts()          // Fetch and filter saleable products
loadQuotes()           // Fetch all quotes from Firestore
handleSelectCustomer() // Set selected customer
handleAddItem()        // Add product to quote items
handleRemoveItem()     // Remove item from quote
handleUpdateQuantity() // Update item quantity with auto-calculation
handleSaveQuote()      // Save as BORRADOR or ENVIADA status
handleEditQuote()      // Load quote for editing
handleDeleteQuote()    // Delete quote with confirmation
resetForm()            // Clear all form fields
```

**UI/UX Elements:**
- Fluent UI components (ComboBox, DetailsList, Panel, CommandBar)
- Consistent color scheme: blue (#005A9E) for actions, gray (#6B7280) for text
- Responsive grid layout with proper spacing
- Status color coding: Gray (BORRADOR), Blue (ENVIADA), Green (APROBADA)
- Add button in CommandBar for creating new quotes
- Inline edit/delete actions for each quote

### 2. quoteService.ts
**Location:** `src/firebase/quoteService.ts` (145+ lines)

**Type Definitions:**

```typescript
type QuoteStatus = 'BORRADOR' | 'ENVIADA' | 'APROBADA'

interface QuoteItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

interface Quote {
  id?: string
  customerId: string
  customerName: string
  customerEmail: string
  items: QuoteItem[]
  subtotal: number
  taxRate: number
  taxAmount: number
  total: number
  status: QuoteStatus
  notes?: string
  createdAt?: Date
  updatedAt?: Date
  sentAt?: Date
  approvedAt?: Date
}
```

**CRUD Methods:**

```typescript
// Create
quoteService.createQuote(quote)
  // Returns: quote ID
  // Stores quote with timestamps and auto-increments IDs

// Read
quoteService.getAllQuotes()
quoteService.getQuoteById(id)
quoteService.getQuotesByCustomer(customerId)
quoteService.getQuotesByStatus(status)

// Update
quoteService.updateQuote(id, updates)
  // Updates specific fields
  // Sets updatedAt timestamp
  // Sets sentAt when status → ENVIADA
  // Sets approvedAt when status → APROBADA

// Delete
quoteService.deleteQuote(id)
quoteService.deleteAllQuotes()
```

**Utility Methods:**

```typescript
quoteService.calculateTotals(items, taxRate)
  // Returns: { subtotal, taxAmount, total }
  // Calculates with 2-decimal precision

quoteService.createQuoteItem(productId, productName, quantity, unitPrice)
  // Returns: properly formatted QuoteItem
  // Auto-calculates item total
```

**Firestore Integration:**
- Collection: `quotes`
- Indexes: CustomerId + Status for filtering
- Timestamp handling: automatic Firestore Timestamp → JavaScript Date conversion

### 3. useQuotes.ts
**Location:** `src/hooks/useQuotes.ts` (80+ lines)

**React Hook for Quote Management**

**State Management:**
```typescript
const {
  quotes: Quote[],              // All loaded quotes
  loading: boolean,             // Fetch loading state
  error: string | null,         // Error messages
  
  // Methods
  getAllQuotes(),               // Reload all quotes
  getQuoteById(id),
  getQuotesByCustomer(customerId),
  getQuotesByStatus(status),
  addQuote(quote),              // Create new quote
  updateQuote(id, updates),     // Update existing quote
  deleteQuote(id),              // Delete quote
} = useQuotes();
```

**Features:**
- Automatic data loading on component mount
- Error handling with console logging
- Loading states for UI feedback
- All methods trigger automatic refresh via `getAllQuotes()`

## Integration

### App.tsx Changes
```typescript
// Added QuotesView to imports
import { QuotesView } from '@/views'

// Extended view type
type CurrentView = 'inventory' | 'clients' | 'quotes'

// Added conditional rendering
{currentView === 'quotes' && <QuotesView />}
```

### NavBar Updates
- Added "Cotizaciones" button
- Maintains active state indicator
- Consistent styling with existing navigation

### Export Updates
- `src/firebase/index.ts`: Exports quoteService, Quote, QuoteItem, QuoteStatus types
- `src/hooks/index.ts`: Exports useQuotes hook
- `src/views/index.ts`: Exports QuotesView component

## Workflow Examples

### Creating a Quote
1. User clicks "Nueva Cotización" button
2. Panel opens with empty form
3. User selects customer from ComboBox
4. User adds products by selecting from product ComboBox
5. System shows items table with quantities
6. User can adjust quantities (auto-recalculates totals)
7. User sets tax rate (default 16%)
8. User clicks "Crear y Enviar" to save as ENVIADA
   - Or "Guardar como Borrador" to save as BORRADOR
9. Quote is saved to Firestore with timestamps
10. View reloads showing new quote in table

### Editing an Existing Quote
1. User clicks "Editar" on a quote row
2. Panel opens with quote data loaded
3. User can modify customer, items, tax rate, notes
4. User clicks "Actualizar y Enviar" or "Guardar Borrador"
5. Quote is updated in Firestore with new updatedAt timestamp

### Status Workflow
- **BORRADOR:** Draft state, not yet sent to customer
- **ENVIADA:** Quote sent to customer, timestamp recorded as sentAt
- **APROBADA:** Quote approved by customer, timestamp recorded as approvedAt

## Data Structure

### Firestore Collection: quotes
```
quotes/
  ├── [quoteId]/
  │   ├── customerId: string
  │   ├── customerName: string
  │   ├── customerEmail: string
  │   ├── items: [
  │   │   {productId, productName, quantity, unitPrice, total}
  │   │ ]
  │   ├── subtotal: number
  │   ├── taxRate: number
  │   ├── taxAmount: number
  │   ├── total: number
  │   ├── status: string (BORRADOR|ENVIADA|APROBADA)
  │   ├── notes: string (optional)
  │   ├── createdAt: Timestamp
  │   ├── updatedAt: Timestamp
  │   ├── sentAt: Timestamp (optional)
  │   └── approvedAt: Timestamp (optional)
```

## Styling & Theme

**Color Palette:**
- Primary Blue: `#005A9E` (actions, approved)
- Gray Text: `#1F2937` (primary content)
- Light Gray: `#6B7280` (secondary text)
- Border Gray: `#E5E7EB` (dividers)
- Background: `#FFFFFF` (white)
- Status Green: `#059669` (approved quotes)
- Delete Red: `#DC2626` (delete actions)

**Component Sizes:**
- Panel width: Large (Fluent UI PanelType.large)
- Table row height: 36px standard
- Input fields: 36px height
- Font sizes: 14px body, 18px headers, 12px details

## Performance Considerations

1. **Product Filtering:** Filters to `isSaleable=true` once on component mount
2. **ComboBox Rendering:** 1000+ products filtered to ~50-100 saleable items
3. **Auto-calculations:** Real-time calculation using useMemo for totals
4. **Firestore Queries:** Uses where() clauses for customer/status filtering
5. **Timestamp Conversion:** Automatic .toDate() on all Firestore Timestamp objects

## Error Handling

- Try-catch blocks on all Firestore operations
- Console logging for debugging
- User alerts for validation errors
- Confirmation dialogs before delete operations
- Loading states during async operations

## Testing Checklist

- [ ] Create quote with single item
- [ ] Create quote with multiple items
- [ ] Verify tax calculation accuracy
- [ ] Edit quote and modify items
- [ ] Change status from BORRADOR to ENVIADA
- [ ] Delete quote with confirmation
- [ ] Search/filter customers in ComboBox
- [ ] Product selector shows only saleable items
- [ ] Quantity updates trigger total recalculation
- [ ] Timestamps auto-populate (createdAt, sentAt, approvedAt)
- [ ] Load existing quotes from Firestore
- [ ] Verify no TypeScript errors on build

## Dependencies

- React 18+ (hooks, useState, useMemo, useEffect)
- @fluentui/react (UI components)
- lucide-react (icons: Trash2)
- Firebase Firestore (backend)
- TypeScript (type safety)
