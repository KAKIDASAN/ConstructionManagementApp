import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ShoppingCart, Trash2 , Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-400",
  confirmed: "bg-blue-500/10 text-blue-400",
  shipped: "bg-purple-500/10 text-purple-400",
  delivered: "bg-green-500/10 text-green-400",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function Orders() {
  const utils = trpc.useUtils();
  const orders = trpc.orders.listMine.useQuery();
  const suppliers = trpc.suppliers.listAll.useQuery();
  const projects = trpc.projects.list.useQuery();
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: () => { utils.orders.listMine.invalidate(); toast.success("Order placed!"); setOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteOrder = trpc.orders.delete.useMutation({
    onSuccess: () => { utils.orders.listMine.invalidate(); toast.success("Order deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ supplierId: "", projectId: "", items: "", totalAmount: "", notes: "", deliveryAddress: "" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">My Orders</h1>
          <p className="text-muted-foreground mt-1">Track your material orders</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />New Order</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Place New Order</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                <SelectTrigger><SelectValue placeholder="Select supplier *" /></SelectTrigger>
                <SelectContent>
                  {suppliers.data?.map((s: any) => <SelectItem key={s.id} value={String(s.id)}>{s.shopName}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={form.projectId} onValueChange={(v) => setForm({ ...form, projectId: v })}>
                <SelectTrigger><SelectValue placeholder="Select project (optional)" /></SelectTrigger>
                <SelectContent>
                  {projects.data?.map((p: any) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Textarea placeholder="Items (e.g. 100 bags cement, 50 rods steel)" value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} />
              <Input placeholder="Total amount (INR) *" type="number" value={form.totalAmount} onChange={(e) => setForm({ ...form, totalAmount: e.target.value })} />
              <Input placeholder="Delivery address" value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} />
              <Textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} />
              <Button className="w-full" disabled={createOrder.isPending} onClick={() => {
                if (!form.supplierId || !form.totalAmount) return toast.error("Supplier and amount are required");
                createOrder.mutate({
                  supplierId: Number(form.supplierId),
                  projectId: form.projectId ? Number(form.projectId) : undefined,
                  items: form.items,
                  totalAmount: form.totalAmount,
                  notes: form.notes,
                  deliveryAddress: form.deliveryAddress,
                });
              }}>
                {createOrder.isPending ? "Placing..." : "Place Order"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {orders.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !orders.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><ShoppingCart className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No orders yet</h3><p className="text-muted-foreground mt-1">Place your first material order.</p></div></div>
      ) : (
        <div className="space-y-3">
          {orders.data.map((order: any) => (
            <div key={order.id} className="tesla-glass rounded-xl tesla-card-hover">
              <div className="p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">Order #{order.id}</h3>
                    <Badge variant="outline" className={statusColors[order.status] ?? ""}>{order.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{typeof order.items === "string" ? order.items : JSON.stringify(order.items)}</p>
                  <p className="text-sm font-medium text-primary">₹{Number(order.totalAmount).toLocaleString()}</p>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteOrder.mutate({ id: order.id })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
