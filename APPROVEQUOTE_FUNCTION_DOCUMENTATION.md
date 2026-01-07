# ApproveQuote Function Implementation

## Overview

The `approveQuote` function is a critical business operation that handles the approval of a sales quotation (ENVIADA status). It performs three coordinated database operations within a Firestore transaction to maintain data consistency.

## Function Signature

```typescript
async approveQuote(quoteId: string): Promise<void>
```

## Parameters

- `quoteId` (string): The unique identifier of the quote to approve

## Functionality

### Operation 1: Inventory Stock Deduction

**Purpose:** Reduce product quantities in the inventory based on quote items

**Process:**
- Iterate through all items in the quote
- For each item, fetch the current product stock
- Validate stock availability (throw error if insufficient)
- Update product document with new stock quantity
- Log operation with before/after values

**Validation:**
- Product must exist in inventory
- Stock must be sufficient for requested quantity
- Transaction fails if any product has insufficient stock

**Example Log:**
```
[approveQuote] Stock actualizado - Producto: Vidrio Templado, Stock anterior: 50, Stock nuevo: 47
```

### Operation 2: Equipment Installation Registration

**Purpose:** Register installed equipment in customer's sub-collection with maintenance scheduling

**Process:**
- Create installation records for each quote item
- Calculate `nextMaintenanceDate` by adding 6 months to current date
- Store equipment records in `customers/{customerId}/installedEquipments/{productId}`
- Include installation date, product details, and maintenance schedule

**Data Structure:**
```typescript
{
  productId: string;           // Product identifier
  productName: string;         // Product name for reference
  installationDate: Date;      // Date equipment was installed
  nextMaintenanceDate: Date;   // Scheduled maintenance date (current + 6 months)
  quantity: number;            // Quantity of units installed
  createdAt: Date;             // Timestamp of registration
}
```

**Example Log:**
```
[approveQuote] Equipo instalado registrado - Producto: Cerradura Digital, Próximo mantenimiento: 06/06/2026
```

### Operation 3: Quote Status Update

**Purpose:** Mark quote as approved and record approval timestamp

**Process:**
- Update quote status from ENVIADA to APROBADA
- Set `approvedAt` timestamp to current date/time
- Update `updatedAt` timestamp
- Marks the end of quote processing workflow

**Status Progression:**
```
BORRADOR (Draft)
    ↓
ENVIADA (Sent to customer)
    ↓
APROBADA (Approved - final state) ← approveQuote operation
```

## Transaction Consistency

All three operations execute within a single Firestore transaction via `runTransaction()`. This ensures:

- **Atomicity:** All operations succeed or all fail together
- **Consistency:** No partial state updates
- **Isolation:** Concurrent operations on same data are serialized
- **Durability:** Completed transaction survives system failures

**If any operation fails:**
- Transaction rolls back automatically
- No partial updates remain
- Error is propagated to caller

## Error Handling

The function includes comprehensive error validation and reporting:

### Pre-Transaction Validation
```typescript
// Quote must exist
if (!quote) {
  throw new Error(`Cotización no encontrada: ${quoteId}`);
}

// Quote must be in ENVIADA status
if (quote.status !== 'ENVIADA') {
  throw new Error(
    `Solo se pueden aprobar cotizaciones en estado ENVIADA. Estado actual: ${quote.status}`
  );
}
```

### Transaction Validation
```typescript
// Product must exist in inventory
if (!productDoc.exists()) {
  throw new Error(`Producto no encontrado: ${item.productId}`);
}

// Stock must be sufficient
if (newStock < 0) {
  throw new Error(
    `Stock insuficiente para ${item.productName}. Disponible: ${currentStock}, Solicitado: ${item.quantity}`
  );
}

// Customer must exist
if (!customerDoc.exists()) {
  throw new Error(`Cliente no encontrado: ${quote.customerId}`);
}
```

## Logging Strategy

All operations include detailed logging for audit trail and debugging:

### Log Levels

1. **Operation Start:** Initial log with quote ID
2. **Processing Steps:** Log each sub-operation (stock updates, equipment registration)
3. **Data Changes:** Log specific values changed (stock before/after, maintenance dates)
4. **Transaction Complete:** Final log with completion status
5. **Error Handling:** Detailed error logs with context

### Sample Log Flow

```
[approveQuote] Iniciando aprobación de cotización: quote-123
[approveQuote] Cotización obtenida. Cliente: Acme Corp, Artículos: 2
[approveQuote] Procesando descuento de stock...
[approveQuote] Stock actualizado - Producto: Vidrio Templado, Stock anterior: 50, Stock nuevo: 47
[approveQuote] Stock actualizado - Producto: Cerradura Digital, Stock anterior: 20, Stock nuevo: 18
[approveQuote] Registrando equipos instalados en cliente...
[approveQuote] Equipo instalado registrado - Producto: Vidrio Templado, Próximo mantenimiento: 07/06/2026
[approveQuote] Equipo instalado registrado - Producto: Cerradura Digital, Próximo mantenimiento: 07/06/2026
[approveQuote] Actualizando estado de cotización a APROBADA...
[approveQuote] Cotización aprobada exitosamente: quote-123
[approveQuote] Transacción completada para cotización: quote-123
```

## Database State Changes

### Before approveQuote

```
products/product-1
{
  name: "Vidrio Templado",
  quantity: 50,  ← Will be reduced
  updatedAt: <timestamp>
}

customers/customer-1
{
  companyName: "Acme Corp",
  installedEquipments: []  ← Will be populated
}

quotes/quote-123
{
  status: "ENVIADA",  ← Will change to APROBADA
  approvedAt: null    ← Will be set
}
```

### After approveQuote

```
products/product-1
{
  name: "Vidrio Templado",
  quantity: 47,  ← Reduced by 3 units
  updatedAt: <new timestamp>
}

customers/customer-1/installedEquipments/product-1
{
  productId: "product-1",
  productName: "Vidrio Templado",
  installationDate: <current date>,
  nextMaintenanceDate: <current date + 6 months>,
  quantity: 3,
  createdAt: <timestamp>
}

quotes/quote-123
{
  status: "APROBADA",  ← Changed
  approvedAt: <timestamp>,  ← Set to current time
  updatedAt: <timestamp>    ← Updated
}
```

## Implementation Example

### Usage in QuotesView Component

```typescript
import { quoteService } from '@/firebase';

// In approveQuote button handler
const handleApproveQuote = async (quoteId: string) => {
  try {
    // Execute the three-part approval operation
    await quoteService.approveQuote(quoteId);
    
    // Show success message
    alert('Cotización aprobada exitosamente');
    
    // Reload quotes
    await loadQuotes();
  } catch (error) {
    // Show error with specific message
    console.error('Error approbving quote:', error);
    alert(`Error: ${error.message}`);
  }
};
```

### UI Integration Pattern

```typescript
<button
  onClick={() => handleApproveQuote(quote.id)}
  disabled={quote.status !== 'ENVIADA'}  // Only enable for ENVIADA quotes
  style={{
    backgroundColor: '#059669',  // Green for approval action
    color: '#FFFFFF'
  }}
>
  Aprobar Cotización
</button>
```

## Data Consistency Guarantees

### Stock Inventory
- Guaranteed accurate due to transaction atomicity
- No overselling possible
- Automatic rollback if any product insufficient

### Equipment Records
- All items from approved quote create installation records
- Consistent naming between quote and installation record
- Maintenance date calculation deterministic (current date + 6 months)

### Quote Status
- Transitions only occur with explicit approval
- Can never skip states (ENVIADA must precede APROBADA)
- Approval timestamp automatically recorded

## Performance Characteristics

### Firestore Operations
- Read: 2 operations (quote + customer)
- Write: N+2 operations (N products + 1 quote + 1 customer equipment)
- Transaction atomicity: all-or-nothing consistency

### Execution Time
- Typical: 300-500ms for small quotes (2-5 items)
- Scales linearly with number of quote items
- Network latency is primary factor

### Optimization Notes
- All reads occur within transaction (no additional lookups)
- Product lookups lazy-loaded as needed
- Equipment registration uses merge mode (creates if not exists)

## Related Types

### InstalledEquipmentRecord

```typescript
export interface InstalledEquipmentRecord {
  productId: string;
  productName: string;
  installationDate: Date;
  nextMaintenanceDate: Date;
}
```

Used for type-safe operations on equipment installation data.

### Quote Status Flow

```typescript
type QuoteStatus = 'BORRADOR' | 'ENVIADA' | 'APROBADA';
```

Only ENVIADA quotes can be approved.

## Testing Recommendations

### Success Path
- Create quote with items
- Change status to ENVIADA
- Call approveQuote()
- Verify stock decreased
- Verify equipment added to customer
- Verify quote status changed to APROBADA

### Error Cases
- Attempt to approve BORRADOR quote (should fail)
- Attempt to approve non-existent quote (should fail)
- Attempt to approve with insufficient stock (should fail)
- Verify transaction rollback on any error

### Data Verification
- Check console logs contain all expected entries
- Verify maintenance date = installation date + 6 months
- Verify all quote items create equipment records
- Verify updatedAt timestamps are current

## Maintenance Notes

The function depends on:
- Firestore `runTransaction()` API (stable)
- Product and customer collection structures
- Quote data integrity

If collection schemas change, update transaction logic accordingly.
