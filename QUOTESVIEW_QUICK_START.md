# QuotesView Quick Start Guide

## What is Included

✅ **QuotesView Component** - Complete quote management interface
✅ **quoteService** - Backend service with CRUD operations
✅ **useQuotes Hook** - React hook for quote state management
✅ **Navigation Integration** - "Cotizaciones" button in NavBar
✅ **Full Type Support** - TypeScript interfaces for all data structures

## File Structure
```
src/
  ├── views/
  │   ├── QuotesView.tsx          (480+ lines)
  │   └── index.ts                (updated)
  ├── firebase/
  │   ├── quoteService.ts         (145+ lines) 
  │   └── index.ts                (updated)
  ├── hooks/
  │   ├── useQuotes.ts            (80+ lines)
  │   └── index.ts                (updated)
  ├── components/
  │   ├── NavBar.tsx              (updated)
  │   └── ...
  └── App.tsx                     (updated)
```

## How to Use

### In Components

```typescript
import { useQuotes } from '@/hooks';

const MyComponent = () => {
  const { quotes, loading, addQuote, updateQuote, deleteQuote } = useQuotes();
  
  // Load quotes automatically on mount
  // Access quotes array, loading state, and methods
};
```

### Direct Service Usage

```typescript
import { quoteService } from '@/firebase';

// Create
await quoteService.createQuote({
  customerId: 'cust-001',
  customerName: 'Acme Corp',
  customerEmail: 'contact@acme.com',
  items: [{productId: 'prod-1', productName: 'Producto X', quantity: 2, unitPrice: 100}],
  subtotal: 200,
  taxRate: 16,
  taxAmount: 32,
  total: 232,
  status: 'BORRADOR'
});

// Read
const quote = await quoteService.getQuoteById('quote-id');

// Update
await quoteService.updateQuote('quote-id', { status: 'ENVIADA' });

// Delete
await quoteService.deleteQuote('quote-id');
```

## Key Features

### 1. Customer Selection
- ComboBox with search functionality
- Auto-populated from customers collection
- Shows company name and city for identification

### 2. Product Selection
- Auto-filtered to only saleable items
- Shows product type and price
- Can add multiple units of same product
- Increments quantity if adding duplicate

### 3. Auto-Calculations
```
Subtotal = Sum of (Item Quantity × Unit Price) for each item
Tax Amount = Subtotal × (Tax Rate / 100)
Total = Subtotal + Tax Amount
```
- All calculations update in real-time
- Precision: 2 decimal places
- Tax rate configurable (default 16%)

### 4. Quote Statuses
| Status | Meaning | Timestamp | Color |
|--------|---------|-----------|-------|
| BORRADOR | Draft, not sent | - | Gray |
| ENVIADA | Sent to customer | sentAt | Blue |
| APROBADA | Approved by customer | approvedAt | Green |

### 5. Quote Management
- **Create:** Click "Nueva Cotización" button
- **Edit:** Click "Editar" button on any quote
- **Delete:** Click trash icon with confirmation
- **View:** DetailsList shows all quote summaries

## Navigation

After integration, users can access QuotesView via:
```
NavBar: [Inventario] [Clientes] [Cotizaciones] ← Click here
```

## Type Definitions

```typescript
// Main quote type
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

// Quote item
interface QuoteItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  total: number
}

// Status type
type QuoteStatus = 'BORRADOR' | 'ENVIADA' | 'APROBADA'
```

## Firestore Integration

**Collection Name:** `quotes`

**Operations:**
- Reads: filtered by customerId, status
- Writes: automatic timestamps (createdAt, updatedAt)
- Status updates: automatic sentAt (ENVIADA), approvedAt (APROBADA)
- Deletes: hard delete from collection

## Styling

All components use consistent theme:
- White background (#FFFFFF)
- Blue primary actions (#005A9E)
- Gray text (#1F2937 dark, #6B7280 light)
- Gray borders (#E5E7EB)
- Fluent UI components throughout

## Common Workflows

### Workflow 1: Create and Send Quote
```
1. Click "Nueva Cotización"
2. Select customer from ComboBox
3. Add products, adjust quantities
4. Adjust tax rate if needed
5. Click "Crear y Enviar" (status: ENVIADA)
6. Quote appears in table with blue status
```

### Workflow 2: Draft and Review
```
1. Click "Nueva Cotización"
2. Fill in quote details
3. Click "Guardar como Borrador" (status: BORRADOR)
4. Later: Click "Editar"
5. Review/modify
6. Click "Actualizar y Enviar" to change to ENVIADA
```

### Workflow 3: Track Approval
```
1. Create quote (BORRADOR)
2. Edit → "Crear y Enviar" (ENVIADA, sentAt recorded)
3. When customer approves, manually update to APROBADA
   - This records approvedAt timestamp
   - Quote shows with green status
```

## Building & Deployment

```bash
# Build TypeScript
npm run build

# Expected output
# ✓ 2791 modules transformed
# ✓ built in ~6s

# No TypeScript errors should appear
# All type definitions are properly exported
```

## Troubleshooting

**Q: Products not showing in ComboBox?**
A: Ensure products have `isSaleable: true` field. Check inventoryService.getAllProducts().

**Q: ComboBox showing all products?**
A: QuotesView filters: `.filter(p => p.isSaleable)` in loadProducts()

**Q: Calculations not updating?**
A: Component uses useMemo - auto-recalculates when items or taxRate change.

**Q: Quote not saving?**
A: Check browser console for error messages. Ensure customer is selected and items exist.

**Q: Timestamps showing undefined?**
A: Firestore Timestamps auto-convert to Date via .toDate() in all service methods.

## Next Steps

1. ✅ Component created and integrated
2. ✅ All type definitions in place
3. ✅ Firestore queries ready
4. (Optional) Add seed data for testing
5. (Optional) Add quote printing/PDF export
6. (Optional) Add email notifications on status change
7. (Optional) Add quote templates for common products

## Related Components

- **InventoryView:** Source of products (filtered by isSaleable)
- **ClientsView:** Source of customers
- **NavBar:** Navigation to QuotesView
- **useCustomers:** Hook for fetching customers
- **useInventory:** Hook for fetching products

## Support

For issues or questions:
1. Check console for error messages
2. Verify Firestore collection 'quotes' exists
3. Ensure customers and products are properly loaded
4. Check TypeScript compilation: `npm run build`
