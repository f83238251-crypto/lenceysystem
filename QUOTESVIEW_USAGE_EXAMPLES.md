# QuotesView Usage Examples

## Complete Workflow Examples

### Example 1: Creating a Quote from Scratch

```typescript
import { QuotesView } from '@/views';

// User navigates to Cotizaciones via NavBar button
// QuotesView component displays

// In QuotesView:
const handleNewQuote = () => {
  // 1. Panel opens
  // 2. User sees empty form
  // 3. Clicks customer ComboBox
  
  const customerOptions = [
    { key: '1', text: 'Acme Corp - Mexico City', data: {...} },
    { key: '2', text: 'Tech Solutions - Guadalajara', data: {...} }
  ];
  
  // 4. User selects: "Acme Corp - Mexico City"
  setSelectedCustomer(selectedCustomerObject);
  
  // 5. User sees product ComboBox
  const productOptions = [
    { key: 'p1', text: 'Vidrio Templado (VIDRIO) - $150.00', data: {...} },
    { key: 'p2', text: 'Cerradura Digital (CERRADURA) - $500.00', data: {...} }
    // HERRAMIENTAS are excluded (not saleable)
  ];
  
  // 6. User selects: "Vidrio Templado"
  const newItem = quoteService.createQuoteItem(
    'p1',
    'Vidrio Templado',
    1,      // quantity
    150     // unitPrice
  );
  // Result: {productId: 'p1', productName: 'Vidrio Templado', quantity: 1, unitPrice: 150, total: 150}
  
  quoteItems = [newItem];
  
  // 7. User adds another product: "Cerradura Digital" (quantity: 2)
  quoteItems = [
    {productId: 'p1', productName: 'Vidrio Templado', quantity: 1, unitPrice: 150, total: 150},
    {productId: 'p2', productName: 'Cerradura Digital', quantity: 2, unitPrice: 500, total: 1000}
  ];
  
  // 8. System auto-calculates:
  const totals = quoteService.calculateTotals(quoteItems, 16);
  // Result:
  // {
  //   subtotal: 1150,           (150 + 1000)
  //   taxAmount: 184,           (1150 * 0.16)
  //   total: 1334               (1150 + 184)
  // }
  
  // 9. User adjusts tax rate to 20%
  setTaxRate(20);
  // Auto-recalculates:
  // taxAmount: 230    (1150 * 0.20)
  // total: 1380       (1150 + 230)
  
  // 10. User clicks "Crear y Enviar"
  await quoteService.createQuote({
    customerId: 'cust-acme',
    customerName: 'Acme Corp',
    customerEmail: 'contact@acme.com',
    items: quoteItems,
    subtotal: 1150,
    taxRate: 20,
    taxAmount: 230,
    total: 1380,
    status: 'ENVIADA',  // Sent immediately
    notes: 'Special pricing for bulk order'
  });
  
  // Firestore stores with auto timestamps:
  // {
  //   customerId: 'cust-acme',
  //   ...
  //   status: 'ENVIADA',
  //   createdAt: Timestamp (now),
  //   updatedAt: Timestamp (now),
  //   sentAt: Timestamp (now)    ← Auto-set when status changed to ENVIADA
  // }
};
```

### Example 2: Editing a Quote and Changing Status

```typescript
const handleEditQuote = (quote) => {
  // Quote data from Firestore:
  // {
  //   id: 'quote-123',
  //   customerId: 'cust-acme',
  //   customerName: 'Acme Corp',
  //   status: 'ENVIADA',
  //   items: [...]
  //   sentAt: 2024-01-15
  // }
  
  // 1. Panel opens with quote data
  setEditingQuote(quote);
  setSelectedCustomer(findCustomerById(quote.customerId));
  setQuoteItems(quote.items);
  setTaxRate(quote.taxRate);
  setNotes(quote.notes);
  setIsPanelOpen(true);
  
  // 2. User modifies item quantity
  handleUpdateQuantity('p1', 3);  // Change Vidrio Templado from 1 to 3
  
  // 3. Item total updates automatically
  // Before: {productId: 'p1', ..., quantity: 1, total: 150}
  // After:  {productId: 'p1', ..., quantity: 3, total: 450}
  
  // 4. Totals recalculate immediately (useMemo)
  // subtotal: 1300 (450 + 1000)
  // taxAmount: 260 (1300 * 0.20)
  // total: 1560
  
  // 5. User clicks "Actualizar y Enviar"
  await quoteService.updateQuote('quote-123', {
    items: updatedQuoteItems,
    taxRate: 20,
    status: 'ENVIADA'
  });
  
  // Firestore updates:
  // {
  //   ...updatedQuoteItems,
  //   updatedAt: Timestamp (now),  ← Auto-set
  //   sentAt: Timestamp (2024-01-15) ← Remains unchanged (already ENVIADA)
  // }
};
```

### Example 3: Tracking Quote Approval

```typescript
const workflowExample = async () => {
  // Day 1: Create quote as draft
  const quoteId = await quoteService.createQuote({
    status: 'BORRADOR',
    // ... other fields
  });
  
  // Firestore:
  // { ..., status: 'BORRADOR', createdAt: Jan 15 }
  
  // Day 2: Send to customer
  await quoteService.updateQuote(quoteId, {
    status: 'ENVIADA'
  });
  
  // Firestore:
  // { ..., status: 'ENVIADA', sentAt: Jan 16, updatedAt: Jan 16 }
  
  // Day 5: Customer approves
  await quoteService.updateQuote(quoteId, {
    status: 'APROBADA'
  });
  
  // Firestore:
  // { ..., status: 'APROBADA', approvedAt: Jan 20, updatedAt: Jan 20 }
  
  // In DetailsList, quote shows with green status badge
};
```

### Example 4: Filtering and Searching Quotes

```typescript
const advancedQueries = async () => {
  // Get all quotes for a specific customer
  const customerQuotes = await quoteService.getQuotesByCustomer('cust-acme');
  // Result: [quote1, quote2, quote3] for that customer
  
  // Get all pending quotes (not yet approved)
  const draftQuotes = await quoteService.getQuotesByStatus('BORRADOR');
  const sentQuotes = await quoteService.getQuotesByStatus('ENVIADA');
  
  // Combine to find "needs follow-up"
  const pendingQuotes = [...draftQuotes, ...sentQuotes];
  
  // Get a specific quote
  const quote = await quoteService.getQuoteById('quote-123');
  
  // Calculate stats
  const totalQuotesAmount = quotes.reduce((sum, q) => sum + q.total, 0);
  const approvedAmount = quotes
    .filter(q => q.status === 'APROBADA')
    .reduce((sum, q) => sum + q.total, 0);
  
  const approvalRate = (approvedAmount / totalQuotesAmount) * 100;
};
```

### Example 5: Using useQuotes Hook in Components

```typescript
import { useQuotes } from '@/hooks';

const DashboardComponent: React.FC = () => {
  const { 
    quotes,                // All quotes loaded from Firestore
    loading,               // Loading state
    error,                 // Error message if any
    getAllQuotes,          // Manual refresh
    getQuotesByStatus,     // Filter by status
    getQuotesByCustomer,   // Filter by customer
  } = useQuotes();
  
  // Auto-loads quotes on mount
  useEffect(() => {
    // quotes array is already populated
    // Re-query if needed:
    // const pendingQuotes = await getQuotesByStatus('ENVIADA');
  }, []);
  
  return (
    <div>
      {loading && <p>Loading quotes...</p>}
      {error && <p>Error: {error}</p>}
      
      {quotes && (
        <div>
          <h2>Total Quotes: {quotes.length}</h2>
          <p>Approved: ${quotes
            .filter(q => q.status === 'APROBADA')
            .reduce((sum, q) => sum + q.total, 0)
            .toFixed(2)}
          </p>
          
          <ul>
            {quotes.map(quote => (
              <li key={quote.id}>
                {quote.customerName}: ${quote.total.toFixed(2)} ({quote.status})
              </li>
            ))}
          </ul>
          
          <button onClick={() => getAllQuotes()}>
            Refresh
          </button>
        </div>
      )}
    </div>
  );
};
```

## API Reference Examples

### Creating Quote Items

```typescript
// Method 1: Using utility function
const item = quoteService.createQuoteItem(
  'prod-123',        // Product ID
  'Vidrio Templado', // Product Name
  5,                 // Quantity
  150.50             // Unit Price
);

// Result:
// {
//   productId: 'prod-123',
//   productName: 'Vidrio Templado',
//   quantity: 5,
//   unitPrice: 150.50,
//   total: 752.50
// }

// Method 2: Manual creation
const manualItem: QuoteItem = {
  productId: 'prod-123',
  productName: 'Vidrio Templado',
  quantity: 5,
  unitPrice: 150.50,
  total: 5 * 150.50
};
```

### Calculating Totals with Tax

```typescript
const items: QuoteItem[] = [
  {productId: 'p1', productName: 'Item 1', quantity: 2, unitPrice: 100, total: 200},
  {productId: 'p2', productName: 'Item 2', quantity: 1, unitPrice: 500, total: 500}
];

// 16% tax (default)
const result = quoteService.calculateTotals(items, 16);
// Result: {
//   subtotal: 700,        (200 + 500)
//   taxAmount: 112,       (700 * 0.16)
//   total: 812            (700 + 112)
// }

// Custom tax rate
const result20 = quoteService.calculateTotals(items, 20);
// Result: {
//   subtotal: 700,
//   taxAmount: 140,       (700 * 0.20)
//   total: 840
// }

// No tax
const resultNoTax = quoteService.calculateTotals(items, 0);
// Result: {
//   subtotal: 700,
//   taxAmount: 0,
//   total: 700
// }
```

### CRUD Operations

```typescript
// CREATE
const newQuoteId = await quoteService.createQuote({
  customerId: 'cust-1',
  customerName: 'Company Inc',
  customerEmail: 'contact@company.com',
  items: quoteItems,
  subtotal: 1000,
  taxRate: 16,
  taxAmount: 160,
  total: 1160,
  status: 'BORRADOR',
  notes: 'Optional notes about the quote'
});

// READ single
const quote = await quoteService.getQuoteById(newQuoteId);

// READ all
const allQuotes = await quoteService.getAllQuotes();

// READ filtered
const customerQuotes = await quoteService.getQuotesByCustomer('cust-1');
const draftQuotes = await quoteService.getQuotesByStatus('BORRADOR');

// UPDATE
await quoteService.updateQuote(newQuoteId, {
  status: 'ENVIADA',
  notes: 'Updated notes'
});

// DELETE single
await quoteService.deleteQuote(newQuoteId);

// DELETE all (be careful!)
await quoteService.deleteAllQuotes();
```

## Real-World Scenario

```typescript
/**
 * Scenario: Customer "Acme Corp" calls asking for a quote
 * for 3 glass windows and 1 digital lock installation
 */

const createQuoteForAcme = async () => {
  // 1. Find customer
  const acmeCustomer = customers.find(c => c.companyName === 'Acme Corp');
  
  // 2. Select products
  // - Vidrio Templado: 3 units @ $150 = $450
  // - Cerradura Digital: 1 unit @ $500 = $500
  
  const quoteItems = [
    quoteService.createQuoteItem('p-glass', 'Vidrio Templado', 3, 150),
    quoteService.createQuoteItem('p-lock', 'Cerradura Digital', 1, 500)
  ];
  
  // 3. Calculate with 16% IVA
  const totals = quoteService.calculateTotals(quoteItems, 16);
  // subtotal: $950, tax: $152, total: $1,102
  
  // 4. Create and save
  const quoteId = await quoteService.createQuote({
    customerId: acmeCustomer.id,
    customerName: acmeCustomer.companyName,
    customerEmail: acmeCustomer.primaryContacts[0].email,
    items: quoteItems,
    subtotal: totals.subtotal,
    taxRate: 16,
    taxAmount: totals.taxAmount,
    total: totals.total,
    status: 'ENVIADA',  // Send immediately
    notes: 'Installation scheduled for next week'
  });
  
  // 5. Quote appears in table with blue "ENVIADA" status
  // 6. Email could be sent to: contact@acme.com
  // 7. If approved, status can be changed to "APROBADA"
  // 8. Then invoice can be generated from approved quote
};
```

## Performance Tips

```typescript
// ✅ Good: Use useMemo for calculations
const totals = useMemo(
  () => quoteService.calculateTotals(quoteItems, taxRate),
  [quoteItems, taxRate]  // Only recalculate when these change
);

// ✅ Good: Filter data at load time
const sellableProducts = useMemo(
  () => products.filter(p => p.isSaleable),
  [products]
);

// ✅ Good: Use ComboBox with limited options
// (only 50-100 sellable products vs 1000+ total)

// ❌ Avoid: Recalculating on every render
const totals = quoteService.calculateTotals(quoteItems, taxRate);
// This runs on every render!

// ❌ Avoid: Filtering products in render
{productOptions.filter(...).map(...)}
// This creates new array on every render!
```

---

**Remember:**
- Quotes auto-calculate in real-time
- Tax rate is configurable
- Status changes auto-populate timestamps
- Only saleable products appear in selector
- All operations are async with error handling
