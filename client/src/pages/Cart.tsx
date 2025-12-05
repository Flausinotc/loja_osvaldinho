import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { Link } from "wouter";
import { ArrowLeft, Trash2 } from "lucide-react";

export default function Cart() {
  const { items, removeFromCart, updateQuantity, clearCart, total } = useCart();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Carrinho de Compras</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* Cart Content */}
      <section className="container mx-auto px-4 py-12">
        {items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">Seu carrinho está vazio</p>
            <Link href="/">
              <Button>Continuar Comprando</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items List */}
            <div className="lg:col-span-2">
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{item.name}</h3>
                        <p className="text-primary font-bold mt-2">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="px-3 py-1 border border-border rounded hover:bg-gray-100"
                          >
                            -
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(item.id, Math.max(1, parseInt(e.target.value) || 1))
                            }
                            className="w-12 px-2 py-1 border border-border rounded text-center"
                            min="1"
                          />
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="px-3 py-1 border border-border rounded hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-4 text-right">
                      <p className="text-sm text-muted-foreground">
                        Subtotal: {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Summary */}
            <div>
              <Card className="p-6 sticky top-4">
                <h2 className="text-xl font-bold text-foreground mb-6">Resumo do Pedido</h2>
                <div className="space-y-4 mb-6">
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
                <Link href="/checkout">
                  <Button className="w-full" size="lg">
                    Ir para Checkout
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="w-full mt-2"
                  onClick={clearCart}
                >
                  Limpar Carrinho
                </Button>
              </Card>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
