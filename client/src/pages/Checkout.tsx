import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const createOrderMutation = trpc.orders.create.useMutation();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const handleCheckout = async () => {
    if (!user) {
      toast.error("Você precisa estar logado para finalizar a compra");
      return;
    }

    if (items.length === 0) {
      toast.error("Seu carrinho está vazio");
      return;
    }

    setIsProcessing(true);
    try {
      const result = await createOrderMutation.mutateAsync({
        items: items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
        total,
      });

      clearCart();
      toast.success("Pedido realizado com sucesso!");
      setLocation(`/order/${result.orderId}`);
    } catch (error) {
      toast.error("Erro ao processar pedido");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="container mx-auto px-4 py-4 flex justify-between items-center">
            <Link href="/cart">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Checkout</h1>
            <div className="w-24"></div>
          </div>
        </header>

        <section className="container mx-auto px-4 py-12">
          <div className="text-center">
            <p className="text-lg text-muted-foreground mb-4">
              Você precisa estar logado para finalizar a compra
            </p>
            <Link href="/">
              <Button>Voltar para Home</Button>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/cart">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Checkout</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* Checkout Content */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Summary */}
          <div className="lg:col-span-2">
            <Card className="p-6 mb-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Dados de Entrega</h2>
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-foreground mb-2">Nome</label>
                  <input
                    type="text"
                    defaultValue={user.name || ""}
                    disabled
                    className="w-full px-4 py-2 border border-border rounded bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-2">Email</label>
                  <input
                    type="email"
                    defaultValue={user.email || ""}
                    disabled
                    className="w-full px-4 py-2 border border-border rounded bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-2">CEP</label>
                  <input
                    type="text"
                    placeholder="00000-000"
                    className="w-full px-4 py-2 border border-border rounded"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-2">Endereço</label>
                  <input
                    type="text"
                    placeholder="Rua, número"
                    className="w-full px-4 py-2 border border-border rounded"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-foreground mb-2">Cidade</label>
                    <input
                      type="text"
                      placeholder="Cidade"
                      className="w-full px-4 py-2 border border-border rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-foreground mb-2">Estado</label>
                    <input
                      type="text"
                      placeholder="SP"
                      className="w-full px-4 py-2 border border-border rounded"
                    />
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Método de Pagamento</h2>
              <div className="space-y-4">
                <label className="flex items-center gap-3 p-4 border border-border rounded cursor-pointer hover:bg-gray-50">
                  <input type="radio" name="payment" defaultChecked />
                  <span className="font-semibold text-foreground">Cartão de Crédito</span>
                </label>
                <label className="flex items-center gap-3 p-4 border border-border rounded cursor-pointer hover:bg-gray-50">
                  <input type="radio" name="payment" />
                  <span className="font-semibold text-foreground">PIX</span>
                </label>
                <label className="flex items-center gap-3 p-4 border border-border rounded cursor-pointer hover:bg-gray-50">
                  <input type="radio" name="payment" />
                  <span className="font-semibold text-foreground">Boleto</span>
                </label>
              </div>
            </Card>
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <Card className="p-6 sticky top-4">
              <h2 className="text-xl font-bold text-foreground mb-6">Resumo do Pedido</h2>
              <div className="space-y-4 mb-6 max-h-64 overflow-y-auto">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.name} x {item.quantity}
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal:</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Frete:</span>
                  <span>Grátis</span>
                </div>
                <div className="border-t border-border pt-4 flex justify-between font-bold text-foreground text-lg">
                  <span>Total:</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>

              <Button
                onClick={handleCheckout}
                disabled={isProcessing || items.length === 0}
                className="w-full mt-6"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Finalizar Compra"
                )}
              </Button>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
