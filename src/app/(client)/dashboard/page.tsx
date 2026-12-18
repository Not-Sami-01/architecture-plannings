import Link from "next/link";

import { CTA, ROUTES } from "@/config/constants";
import { Button } from "@/components/ui/button";
import { OrderList } from "@/components/orders/order-list";

/** Client home: the signed-in user's orders (fetch lives in OrderList). */
export default async function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-medium text-3xl tracking-tight md:text-4xl">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your orders and their current status.
          </p>
        </div>
        <Button render={<Link href={ROUTES.newOrder} />}>{CTA.primary}</Button>
      </div>
      <OrderList />
    </div>
  );
}
