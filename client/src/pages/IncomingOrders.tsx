import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Package , Zap } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400",
  confirmed: "bg-blue-500/10 text-blue-400",
  shipped: "bg-purple-500/10 text-purple-400",
  delivered: "bg-green-500/10 text-green-400",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function IncomingOrders() {
  const utils = trpc.useUtils();
  const orders = trpc.orders.listAsSupplier.useQuery();
  const updateOrder = trpc.orders.update.useMutation({
    onSuccess: () => { utils.orders.listAsSupplier.invalidate(); toast.success("Order updated"); },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Incoming Orders</h1>
        <p className="text-muted-foreground mt-1">Manage orders from customers</p>
      </div>
      {orders.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !orders.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><Package className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No incoming orders</h3><p className="text-muted-foreground mt-1">Orders from customers will appear here.</p></div></div>
      ) : (
        <div className="space-y-3">
          {orders.data.map((order: any) => (
            <div key={order.id} className="tesla-glass rounded-xl tesla-card-hover">
              <div className="p-4 flex items-center justify-between">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">Order #{order.id}</h3>
                    <Badge variant="outline" className={statusColors[order.status] ?? ""}>{order.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{typeof order.items === "string" ? order.items : JSON.stringify(order.items)}</p>
                  <p className="text-sm font-medium text-primary">₹{Number(order.totalAmount).toLocaleString()}</p>
                  {order.deliveryAddress && <p className="text-xs text-muted-foreground">Deliver to: {order.deliveryAddress}</p>}
                </div>
                <Select value={order.status} onValueChange={(v) => updateOrder.mutate({ id: order.id, status: v as any })}>
                  <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
