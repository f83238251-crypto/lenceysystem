# ApproveQuote Technical Examples

## Basic Usage

### Example 1: Simple Approval

```typescript
import { quoteService } from '@/firebase';

const approveQuote = async (quoteId: string) => {
  try {
    await quoteService.approveQuote(quoteId);
    console.log('Quote approved successfully');
  } catch (error) {
    console.error('Approval failed:', error);
  }
};

// Usage
approveQuote('quote-abc123');
```

---

## React Component Integration

### Example 2: QuotesView Integration

```typescript
import React from 'react';
import { quoteService, type Quote } from '@/firebase';

const QuoteApprovalButton: React.FC<{ quote: Quote; onApprovalComplete: () => void }> = ({
  quote,
  onApprovalComplete,
}) => {
  const [isApproving, setIsApproving] = React.useState(false);
  const [approvalError, setApprovalError] = React.useState<string | null>(null);

  const handleApprove = async () => {
    // Validate quote status
    if (quote.status !== 'ENVIADA') {
      setApprovalError(`Cannot approve quote with status: ${quote.status}`);
      return;
    }

    // Confirm with user
    if (!window.confirm('Confirm approval of this quote?')) {
      return;
    }

    try {
      setIsApproving(true);
      setApprovalError(null);

      // Execute approval with all three operations
      await quoteService.approveQuote(quote.id!);

      // Call parent callback
      onApprovalComplete();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error occurred';
      setApprovalError(message);
    } finally {
      setIsApproving(false);
    }
  };

  const isDisabled = quote.status !== 'ENVIADA' || isApproving;

  return (
    <div>
      <button
        onClick={handleApprove}
        disabled={isDisabled}
        style={{
          backgroundColor: isDisabled ? '#D1D5DB' : '#059669',
          color: '#FFFFFF',
          padding: '8px 16px',
          borderRadius: '6px',
          border: 'none',
          cursor: isDisabled ? 'not-allowed' : 'pointer',
          fontWeight: '600',
          opacity: isDisabled ? 0.5 : 1,
        }}
      >
        {isApproving ? 'Approving...' : 'Approve Quote'}
      </button>

      {approvalError && (
        <div style={{ color: '#DC2626', marginTop: '8px', fontSize: '14px' }}>
          {approvalError}
        </div>
      )}
    </div>
  );
};

export default QuoteApprovalButton;
```

---

## Advanced Patterns

### Example 3: Batch Approval with Status Monitoring

```typescript
import { quoteService, type Quote } from '@/firebase';

interface ApprovalResult {
  quoteId: string;
  success: boolean;
  error?: string;
  details: {
    itemsProcessed: number;
    stockDeducted: Record<string, number>;
    equipmentRegistered: string[];
    timestamp: Date;
  };
}

async function approveMultipleQuotes(quoteIds: string[]): Promise<ApprovalResult[]> {
  const results: ApprovalResult[] = [];

  console.log(`[batch] Starting approval of ${quoteIds.length} quotes`);

  for (const quoteId of quoteIds) {
    try {
      const quote = await quoteService.getQuoteById(quoteId);

      if (!quote) {
        results.push({
          quoteId,
          success: false,
          error: 'Quote not found',
          details: {
            itemsProcessed: 0,
            stockDeducted: {},
            equipmentRegistered: [],
            timestamp: new Date(),
          },
        });
        continue;
      }

      console.log(`[batch] Approving quote ${quoteId} - Customer: ${quote.customerName}`);

      // Execute approval
      await quoteService.approveQuote(quoteId);

      // Record success with details
      const stockChanges: Record<string, number> = {};
      const equipment: string[] = [];

      for (const item of quote.items) {
        stockChanges[item.productName] = item.quantity;
        equipment.push(`${item.productName} (qty: ${item.quantity})`);
      }

      results.push({
        quoteId,
        success: true,
        details: {
          itemsProcessed: quote.items.length,
          stockDeducted: stockChanges,
          equipmentRegistered: equipment,
          timestamp: new Date(),
        },
      });

      console.log(`[batch] Successfully approved quote ${quoteId}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[batch] Failed to approve quote ${quoteId}: ${errorMessage}`);

      results.push({
        quoteId,
        success: false,
        error: errorMessage,
        details: {
          itemsProcessed: 0,
          stockDeducted: {},
          equipmentRegistered: [],
          timestamp: new Date(),
        },
      });
    }
  }

  // Generate summary
  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.filter((r) => !r.success).length;

  console.log(`[batch] Approval complete - Success: ${successCount}, Failure: ${failureCount}`);

  return results;
}

// Usage
const approvalResults = await approveMultipleQuotes([
  'quote-123',
  'quote-456',
  'quote-789',
]);

approvalResults.forEach((result) => {
  if (result.success) {
    console.log(`✓ ${result.quoteId}: Approved with ${result.details.itemsProcessed} items`);
  } else {
    console.log(`✗ ${result.quoteId}: ${result.error}`);
  }
});
```

---

### Example 4: Error Recovery with Retry Logic

```typescript
import { quoteService } from '@/firebase';

interface RetryConfig {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier: number;
}

async function approveQuoteWithRetry(
  quoteId: string,
  config: RetryConfig = {
    maxAttempts: 3,
    delayMs: 1000,
    backoffMultiplier: 2,
  }
): Promise<void> {
  let attempt = 0;
  let lastError: Error | null = null;

  while (attempt < config.maxAttempts) {
    try {
      attempt++;
      console.log(`[retry] Attempt ${attempt}/${config.maxAttempts} for quote ${quoteId}`);

      await quoteService.approveQuote(quoteId);

      console.log(`[retry] Approval succeeded on attempt ${attempt}`);
      return;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');

      const isRetryable =
        lastError.message.includes('Stock insuficiente') ||
        lastError.message.includes('Transacción') ||
        lastError.message.includes('timeout');

      if (!isRetryable) {
        console.error(`[retry] Non-retryable error: ${lastError.message}`);
        throw error;
      }

      if (attempt < config.maxAttempts) {
        const delay = config.delayMs * Math.pow(config.backoffMultiplier, attempt - 1);
        console.log(`[retry] Retrying in ${delay}ms (Attempt ${attempt + 1}/${config.maxAttempts})`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  console.error(`[retry] Failed after ${config.maxAttempts} attempts`);
  throw new Error(`Approval failed after ${config.maxAttempts} attempts: ${lastError?.message}`);
}

// Usage
try {
  await approveQuoteWithRetry('quote-123', {
    maxAttempts: 3,
    delayMs: 500,
    backoffMultiplier: 2,
  });
} catch (error) {
  console.error('Final approval failure:', error);
}
```

---

### Example 5: Post-Approval Operations

```typescript
import {
  quoteService,
  customersService,
  inventoryService,
  type Quote,
  type InstalledEquipmentRecord,
} from '@/firebase';

async function approveAndNotify(quoteId: string) {
  try {
    // Step 1: Execute approval (stock deduction, equipment registration, status update)
    console.log(`[approval] Starting approval process for ${quoteId}`);
    await quoteService.approveQuote(quoteId);
    console.log(`[approval] Approval completed`);

    // Step 2: Get updated quote data
    const quote = await quoteService.getQuoteById(quoteId);
    if (!quote) throw new Error('Quote not found after approval');

    // Step 3: Get customer details
    const customer = await customersService.getCustomerById(quote.customerId);
    if (!customer) throw new Error('Customer not found');

    // Step 4: Get installed equipment details
    const equipmentRecords: InstalledEquipmentRecord[] = [];
    for (const item of quote.items) {
      equipmentRecords.push({
        productId: item.productId,
        productName: item.productName,
        installationDate: new Date(),
        nextMaintenanceDate: new Date(new Date().getTime() + 6 * 30 * 24 * 60 * 60 * 1000),
      });
    }

    // Step 5: Build notification data
    const notificationData = {
      quoteId,
      customerName: customer.companyName,
      customerEmail: customer.primaryContacts[0]?.email,
      approvalDate: new Date(),
      totalAmount: quote.total,
      itemsApproved: quote.items.length,
      equipmentInstalled: equipmentRecords,
      maintenanceSchedules: equipmentRecords.map((eq) => ({
        product: eq.productName,
        maintenanceDate: eq.nextMaintenanceDate,
      })),
    };

    // Step 6: Send notifications (integrate with your notification service)
    console.log('[notification] Sending confirmation email...');
    // await sendEmail(notificationData);

    console.log('[notification] Logging approval event...');
    // await logApprovalEvent(notificationData);

    console.log('[notification] Creating maintenance tasks...');
    // await createMaintenanceTasks(notificationData);

    console.log(`[approval] Approval workflow completed successfully`);

    return {
      success: true,
      quote,
      customer,
      equipmentInstalled: equipmentRecords,
      notification: notificationData,
    };
  } catch (error) {
    console.error('[approval] Workflow failed:', error);
    throw error;
  }
}

// Usage
const result = await approveAndNotify('quote-123');
if (result.success) {
  console.log(`Approved quote for ${result.customer.companyName}`);
  console.log(`Total: $${result.quote.total}`);
  console.log(`Equipment installed: ${result.equipmentInstalled.length} items`);
  console.log(`Next maintenance dates scheduled`);
}
```

---

## Validation Examples

### Example 6: Pre-Approval Validation

```typescript
import { quoteService, inventoryService, customersService } from '@/firebase';

interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  details: {
    stockAvailable: boolean;
    customerExists: boolean;
    quoteStatus: string;
  };
}

async function validateBeforeApproval(quoteId: string): Promise<ValidationResult> {
  const errors: string[] = [];
  const warnings: string[] = [];

  try {
    // Get quote
    const quote = await quoteService.getQuoteById(quoteId);
    if (!quote) {
      errors.push(`Quote not found: ${quoteId}`);
      return {
        isValid: false,
        errors,
        warnings,
        details: {
          stockAvailable: false,
          customerExists: false,
          quoteStatus: 'UNKNOWN',
        },
      };
    }

    // Validate quote status
    if (quote.status !== 'ENVIADA') {
      errors.push(`Quote status is ${quote.status}, must be ENVIADA`);
    }

    // Validate customer exists
    const customer = await customersService.getCustomerById(quote.customerId);
    const customerExists = !!customer;
    if (!customerExists) {
      errors.push(`Customer not found: ${quote.customerId}`);
    }

    // Validate stock availability
    const allProducts = await inventoryService.getAllProducts();
    let stockAvailable = true;

    for (const item of quote.items) {
      const product = allProducts.find((p) => p.id === item.productId);

      if (!product) {
        errors.push(`Product not found: ${item.productId}`);
        stockAvailable = false;
        continue;
      }

      if (product.quantity < item.quantity) {
        errors.push(
          `Insufficient stock for ${product.name}. Available: ${product.quantity}, Required: ${item.quantity}`
        );
        stockAvailable = false;
      }

      if (product.quantity < item.quantity * 1.5) {
        warnings.push(`Low stock warning for ${product.name} after approval`);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      details: {
        stockAvailable,
        customerExists,
        quoteStatus: quote.status,
      },
    };
  } catch (error) {
    errors.push(`Validation error: ${error instanceof Error ? error.message : 'Unknown'}`);
    return {
      isValid: false,
      errors,
      warnings,
      details: {
        stockAvailable: false,
        customerExists: false,
        quoteStatus: 'ERROR',
      },
    };
  }
}

// Usage
const validation = await validateBeforeApproval('quote-123');

if (validation.isValid) {
  console.log('Validation passed. Ready to approve.');
  await quoteService.approveQuote('quote-123');
} else {
  console.log('Validation failed:');
  validation.errors.forEach((err) => console.error(`- ${err}`));
  validation.warnings.forEach((warn) => console.warn(`- ${warn}`));
}
```

---

### Example 7: Monitoring and Logging

```typescript
import { quoteService } from '@/firebase';

interface ApprovalMetrics {
  quoteId: string;
  startTime: Date;
  endTime: Date;
  duration: number;
  success: boolean;
  itemsProcessed: number;
  stockChanges: Array<{ product: string; from: number; to: number }>;
  equipmentRegistered: number;
  timestamp: string;
}

async function approveWithMonitoring(quoteId: string): Promise<ApprovalMetrics> {
  const startTime = new Date();
  const metrics: ApprovalMetrics = {
    quoteId,
    startTime,
    endTime: startTime,
    duration: 0,
    success: false,
    itemsProcessed: 0,
    stockChanges: [],
    equipmentRegistered: 0,
    timestamp: startTime.toISOString(),
  };

  try {
    console.log(`[metrics] Starting approval at ${metrics.timestamp}`);

    // Get quote before approval
    const quoteBefore = await quoteService.getQuoteById(quoteId);
    if (!quoteBefore) throw new Error('Quote not found');

    metrics.itemsProcessed = quoteBefore.items.length;

    // Execute approval
    await quoteService.approveQuote(quoteId);

    // Get quote after approval
    const quoteAfter = await quoteService.getQuoteById(quoteId);
    if (!quoteAfter) throw new Error('Quote not found after approval');

    // Mark success
    metrics.success = true;
    metrics.equipmentRegistered = quoteAfter.items.length;

    // Calculate metrics
    metrics.endTime = new Date();
    metrics.duration = metrics.endTime.getTime() - metrics.startTime.getTime();

    console.log(`[metrics] Approval completed in ${metrics.duration}ms`);
    console.log(`[metrics] Processed ${metrics.itemsProcessed} items`);
    console.log(`[metrics] Registered ${metrics.equipmentRegistered} equipment`);

    return metrics;
  } catch (error) {
    metrics.endTime = new Date();
    metrics.duration = metrics.endTime.getTime() - metrics.startTime.getTime();

    console.error(`[metrics] Approval failed after ${metrics.duration}ms`);
    console.error(`[metrics] Error: ${error instanceof Error ? error.message : 'Unknown'}`);

    throw error;
  }
}

// Usage with monitoring
const metrics = await approveWithMonitoring('quote-123');
console.table(metrics);
```

---

## Data Verification Examples

### Example 8: Verify Approval Results

```typescript
import { quoteService, customersService, inventoryService } from '@/firebase';

async function verifyApprovalResults(quoteId: string) {
  console.log(`[verify] Verifying approval results for ${quoteId}`);

  // Get approved quote
  const quote = await quoteService.getQuoteById(quoteId);
  if (!quote) throw new Error('Quote not found');

  console.log(`[verify] Quote status: ${quote.status}`);
  console.log(`[verify] Approved at: ${quote.approvedAt?.toLocaleString()}`);

  // Verify stock was deducted
  console.log(`[verify] Verifying stock deductions...`);
  for (const item of quote.items) {
    const product = await inventoryService.getProductById(item.productId);
    if (product) {
      console.log(`[verify] ${product.name}: Stock = ${product.quantity}`);
    }
  }

  // Verify equipment was registered
  console.log(`[verify] Verifying equipment registration...`);
  const customer = await customersService.getCustomerById(quote.customerId);
  if (customer && customer.installedEquipments) {
    console.log(`[verify] Customer has ${customer.installedEquipments.length} installed equipment`);

    for (const equipment of customer.installedEquipments) {
      console.log(`[verify] - ${equipment.productName}`);
      console.log(`[verify]   Installed: ${equipment.installationDate?.toLocaleDateString()}`);
      console.log(`[verify]   Next maintenance: ${equipment.nextMaintenanceDate?.toLocaleDateString()}`);
    }
  }

  console.log(`[verify] Verification complete`);
}

// Usage
await verifyApprovalResults('quote-123');
```

---

These examples cover common patterns for integrating and using the `approveQuote` function in production applications.
