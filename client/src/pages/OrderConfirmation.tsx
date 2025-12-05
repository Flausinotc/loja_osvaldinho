import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useParams, Link } from "wouter";
import { Loader2, CheckCircle, Package } from "lucide-react";

export default function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: order, isLoading } = trpc.orders.getById.useQuery({
    id: parseInt(id || "0"),
  });

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order || !user || order.userId !== user.id) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <p className="text-lg text-muted-foreground mb-4">Pedido não encontrado</p>
        <Link href="/">
          <Button>Voltar para Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-foreground">Confirmação do Pedido</h1>
        </div>
      </header>

      {/* Success Message */}
      <section className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-foreground mb-2">Pedido Realizado com Sucesso!</h2>
          <p className="text-lg text-muted-foreground">
            Número do pedido: <span className="font-bold text-primary">#{order.id}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2">
            <Card className="p-6 mb-6">
              <h3 className="text-xl font-bold text-foreground mb-4">Detalhes do Pedido</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Data do Pedido:</span>
                  <span className="font-semibold text-foreground">
                    {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="font-semibold text-yellow-600 bg-yellow-50 px-3 py-1 rounded">
                    {order.status === "pending" && "Pendente"}
                    {order.status === "processing" && "Processando"}
                    {order.status === "shipped" && "Enviado"}
                    {order.status === "delivered" && "Entregue"}
                    {order.status === "cancelled" && "Cancelado"}
                  </span>
                </div>
              </div>
            </Card>

            <Card className="p-6 mb-6">
              <h3 className="text-xl font-bold text-foreground mb-4">Produtos</h3>
              <div className="space-y-4">
                {order.items && order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center pb-4 border-b border-border last:border-b-0">
                    <div>
                      <p className="font-semibold text-foreground">Produto #{item.productId}</p>
                      <p className="text-sm text-muted-foreground">Quantidade: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-foreground">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold text-foreground mb-4">Próximos Passos</h3>
              <div className="space-y-3">
                <div className="flex gap-3">
                  <Package className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-foreground">Preparação</p>
                    <p className="text-sm text-muted-foreground">Seu pedido está sendo preparado</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Package className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-foreground">Envio</p>
                    <p className="text-sm text-muted-foreground">Você receberá um código de rastreamento</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Package className="w-5 h-5 text-gray-300 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-foreground">Entrega</p>
                    <p className="text-sm text-muted-foreground">Seu pedido será entregue no endereço informado</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Summary */}
          <div>
            <Card className="p-6 sticky top-4">
              <h3 className="text-xl font-bold text-foreground mb-6">Resumo</h3>
              <div className="space-y-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal:</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Frete:</span>
                  <span>Grátis</span>
                </div>
                <div className="border-t border-border pt-4 flex justify-between font-bold text-foreground text-lg">
                  <span>Total:</span>
                  <span className="text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Link href={`/tracking/${order.id}`}>
                  <Button className="w-full" variant="outline">
                    Rastrear Pedido
                  </Button>
                </Link>
                <Link href="/">
                  <Button className="w-full">Continuar Comprando</Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
