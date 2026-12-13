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
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E0F1F]">
            Customer records
          </p>
          <h1 id="customers-heading" className="mt-1 font-display text-3xl font-bold text-[#171412]">
            Customers
          </h1>
          <p className="mt-1 text-sm text-[#6B6157]">
            Customers are grouped by phone number and updated with each order.
          </p>
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#756A5F]" aria-hidden="true" />
          <span className="sr-only">Search customers</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, phone or client type"
            className="min-h-11 w-full rounded-md border border-[#D8CEBE] bg-white pl-9 pr-3 text-sm text-[#171412] outline-none focus:border-[#6E0F1F]"
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="overflow-hidden rounded-xl border border-[#E5DCCD] bg-white shadow-sm">
        {loading ? (
          <div className="p-10 text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#6E0F1F]" aria-hidden="true" />
            <p className="mt-3 text-sm text-[#6B6157]">Loading live customers...</p>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[#B8935A]" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-[#171412]">
              {customers.length === 0 ? 'No customers yet' : 'No matching customers'}
            </h2>
            <p className="mt-1 text-sm text-[#6B6157]">
              {customers.length === 0
                ? 'Customer records appear automatically after an order is placed.'
                : 'Try a different name, phone number or client type.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EFE8DC]">
            {filteredCustomers.map((customer) => (
              <li
                key={customer.phoneNormalized}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#171412]">{customer.customerName}</p>
                  <p className="mt-1 text-xs text-[#6B6157]">
                    {customer.clientType} · {customer.orderCount} {customer.orderCount === 1 ? 'order' : 'orders'}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <a
                      href={`tel:${customer.customerPhone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E0F1F] hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {customer.customerPhone}
                    </a>
                    <p className="mt-1 text-xs text-[#756A5F]">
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
