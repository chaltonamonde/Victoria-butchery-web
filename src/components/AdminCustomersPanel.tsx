import { useMemo, useState } from 'react';
import { Loader2, Phone, Search, Users } from 'lucide-react';
import type { CustomerRecord } from '../types';

interface AdminCustomersPanelProps {
  customers: CustomerRecord[];
  loading: boolean;
  error: string | null;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-KE', { dateStyle: 'medium' });
}

export function AdminCustomersPanel({
  customers,
  loading,
  error,
}: AdminCustomersPanelProps) {
  const [search, setSearch] = useState('');
  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter((customer) =>
      [
        customer.customerName,
        customer.customerPhone,
        customer.phoneNormalized,
        customer.clientType,
      ].some((value) => value.toLowerCase().includes(query))
    );
  }, [customers, search]);

  return (
    <section
      className="space-y-5"
      data-testid="admin-customers-panel"
      aria-labelledby="customers-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="vb-eyebrow">
            Customer records
          </p>
          <h1 id="customers-heading" className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
            Customers
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Customers are grouped by phone number and updated with each order.
          </p>
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="sr-only">Search customers</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, phone or client type"
            className="vb-input min-h-11 w-full rounded-xl pl-9 pr-3 text-sm"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          {error}
        </p>
      )}

      <div className="vb-card overflow-hidden rounded-2xl">
        {loading ? (
          <div className="p-10 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--brand-accent-ink)]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[var(--text-secondary)]">Loading live customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[var(--brand-gold)]" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-[var(--text-primary)]">
              {customers.length === 0 ? 'No customers yet' : 'No matching customers'}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {customers.length === 0
                ? 'Customer records appear automatically after an order is placed.'
                : 'Try a different name, phone number or client type.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {filteredCustomers.map((customer) => (
              <li
                key={customer.phoneNormalized}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 hover:bg-[var(--bg-surface-muted)] transition-colors"
              >
                <div className="min-w-0">
                  <p className="truncate text-base sm:text-sm font-semibold text-[var(--text-primary)]">{customer.customerName}</p>
                  <p className="mt-1 text-sm sm:text-xs text-[var(--text-secondary)]">
                    {customer.clientType} · {customer.orderCount} {customer.orderCount === 1 ? 'order' : 'orders'}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="sm:text-right">
                    <a
                      href={`tel:${customer.customerPhone.replace(/\s+/g, '')}`}
                      className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--brand-accent-ink)] hover:underline"
                    >
                      <Phone className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                      {customer.customerPhone}
                    </a>
                    <p className="mt-0.5 text-sm sm:text-xs text-[var(--text-muted)]">
                      Last order {formatDate(customer.lastOrderAt)}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
