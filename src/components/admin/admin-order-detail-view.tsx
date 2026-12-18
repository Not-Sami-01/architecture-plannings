"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRightIcon } from "lucide-react";

import { ORDER_STATUSES, ROUTES } from "@/config/constants";
import { formatMoney } from "@/lib/format";
import { useAdminOrderDetail } from "@/hooks/orders/use-admin-order-detail";
import { useSession } from "@/hooks/auth/use-session";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderDetailPlot } from "@/components/admin/order-detail-plot";
import { OrderDetailTimeline } from "@/components/admin/order-detail-timeline";
import { OrderDetailUploads } from "@/components/admin/order-detail-uploads";
import { QuoteForm } from "@/components/admin/quote-form";
import { StatusControls } from "@/components/admin/status-controls";
import { OrderTakeControls } from "@/components/admin/order-take-controls";
import { OrderEditDialog } from "@/components/admin/order-edit-dialog";
import { OrderDeleteControls } from "@/components/admin/order-delete-controls";
import { MessageThread } from "@/components/messages/message-thread";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

type AdminOrderDetailViewProps = {
  orderId: string;
};

export function AdminOrderDetailView({ orderId }: AdminOrderDetailViewProps) {
  const { data: order, loadings, query } = useAdminOrderDetail(orderId);
  const session = useSession();
  const sessionAdminId = session.data?.id ?? "";

  if (loadings.loading) {
    return (
      <div className="flex flex-col gap-4" aria-busy>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!order) {
    const status = (query.error as { status?: number } | null)?.status;
    const notFound = query.isError && status === 404;
    return (
      <div className="flex flex-col items-start gap-4">
        <Alert variant="destructive">
          <AlertTriangle />
          <AlertTitle>{notFound ? "Order not found" : "Couldn't load this order"}</AlertTitle>
          <AlertDescription>
            {notFound
              ? "It may have been removed, or the link is wrong."
              : "Something went wrong on our side. Please try again."}
          </AlertDescription>
        </Alert>
        {!notFound ? (
          <Button onClick={() => query.refetch()}>Try again</Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={ROUTES.admin.orders}
        className="w-fit text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to orders
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display font-medium text-3xl tracking-tight">{order.number}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.user.name ?? "No name"} · {order.user.email} · submitted{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <Button render={<Link href={ROUTES.admin.orderProceed(order.id)} />}>
            Proceed
            <ArrowRightIcon className="size-4" aria-hidden />
          </Button>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="flex flex-col gap-4 text-sm md:col-span-1">
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">Assignment</p>
            <div className="mt-2">
              <OrderTakeControls
                orderId={order.id}
                assignedTo={order.assignedTo}
                currentAdminId={sessionAdminId}
              />
            </div>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">Package</p>
            <p className="font-medium">{order.package.name}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              List price {formatMoney(order.package.price, order.currency)} ·{" "}
              {order.package.revisionLimit} free revisions
            </p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">Quote</p>
            {order.status === ORDER_STATUSES.SUBMITTED ? (
              <div className="mt-2">
                <QuoteForm orderId={order.id} currency={order.currency} />
              </div>
            ) : (
              <>
                <p className="font-medium">
                  {order.totalPrice != null
                    ? `${formatMoney(order.totalPrice, order.currency)} · ${order.advancePercent}% advance`
                    : "No quote sent"}
                </p>
                {order.quoteMessage ? (
                  <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">
                    {order.quoteMessage}
                  </p>
                ) : null}
              </>
            )}
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">Revisions</p>
            <p className="font-medium">
              {order.revisionCount} used of {order.package.revisionLimit} free
            </p>
          </div>
          <div className="rounded-xl border p-4">
            <p className="text-xs text-muted-foreground">Change status</p>
            <div className="mt-2">
              <StatusControls orderId={order.id} status={order.status} />
            </div>
          </div>
          <div className="flex gap-2">
            <OrderEditDialog order={order} />
          </div>
          <div className="rounded-xl border border-destructive/30 p-4">
            <p className="text-xs text-destructive">Danger zone</p>
            <div className="mt-2">
              <OrderDeleteControls order={order} />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 md:col-span-2">
          <OrderDetailPlot order={order} />
          <OrderDetailUploads files={order.files} orderId={order.id} />
          <OrderDetailTimeline events={order.events} />
          <MessageThread orderId={order.id} allowInternal />
        </div>
      </div>
    </div>
  );
}
