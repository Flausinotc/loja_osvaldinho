import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useParams, Link } from "wouter";
import { Loader2, ArrowLeft, Package, Truck, CheckCircle } from "lucide-react";

export default function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: tracking, isLoading } = trpc.tracking.getOrderTracking.useQuery({
    orderId: parseInt(id || "0"),
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Package className="w-6 h-6 text-yellow-500" />;
      case "processing":
        return <Package className="w-6 h-6 text-blue-500" />;
      case "shipped":
        return <Truck className="w-6 h-6 text-blue-500" />;
      case "delivered":
        return <CheckCircle className="w-6 h-6 text-green-500" />;
      default:
        return <Package className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Pendente";
      case "processing":
        return "Processando";
      case "shipped":
        return "Enviado";
      case "delivered":
        return "Entregue";
      case "cancelled":
        return "Cancelado";
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!tracking || !user) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <p className="text-lg text-muted-foreground mb-4">Rastreamento não encontrado</p>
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
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Rastreamento de Pedido</h1>
          <div className="w-24"></div>
        </div>
      </header>

      {/* Tracking Content */}
      <section className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Current Status */}
          <Card className="p-8 mb-8 text-center">
            <div className="flex justify-center mb-4">
              {getStatusIcon(tracking.currentStatus)}
            </div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              {getStatusLabel(tracking.currentStatus)}
            </h2>
            {tracking.trackingNumber && (
              <p className="text-lg text-muted-foreground">
                Código de rastreamento: <span className="font-bold text-primary">{tracking.trackingNumber}</span>
              </p>
            )}
          </Card>

          {/* Timeline */}
          <Card className="p-8">
            <h3 className="text-xl font-bold text-foreground mb-8">Histórico do Pedido</h3>
            
            <div className="space-y-8">
              {/* Pending */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ["pending", "processing", "shipped", "delivered"].includes(tracking.currentStatus)
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}>
                    <Package className="w-4 h-4" />
                  </div>
                  <div className={`w-1 h-12 ${
                    ["processing", "shipped", "delivered"].includes(tracking.currentStatus)
                      ? "bg-blue-500"
                      : "bg-gray-200"
                  }`}></div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Pedido Recebido</h4>
                  <p className="text-sm text-muted-foreground">Seu pedido foi recebido e confirmado</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(tracking.updatedAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </div>

              {/* Processing */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ["processing", "shipped", "delivered"].includes(tracking.currentStatus)
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}>
                    <Package className="w-4 h-4" />
                  </div>
                  <div className={`w-1 h-12 ${
                    ["shipped", "delivered"].includes(tracking.currentStatus)
                      ? "bg-blue-500"
                      : "bg-gray-200"
                  }`}></div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Processando</h4>
                  <p className="text-sm text-muted-foreground">Seu pedido está sendo preparado para envio</p>
                  {["processing", "shipped", "delivered"].includes(tracking.currentStatus) && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(tracking.updatedAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>
              </div>

              {/* Shipped */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    ["shipped", "delivered"].includes(tracking.currentStatus)
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}>
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className={`w-1 h-12 ${
                    tracking.currentStatus === "delivered"
                      ? "bg-blue-500"
                      : "bg-gray-200"
                  }`}></div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Enviado</h4>
                  <p className="text-sm text-muted-foreground">Seu pedido está a caminho</p>
                  {["shipped", "delivered"].includes(tracking.currentStatus) && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(tracking.updatedAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>
              </div>

              {/* Delivered */}
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    tracking.currentStatus === "delivered"
                      ? "bg-green-500 text-white"
                      : "bg-gray-200 text-gray-400"
                  }`}>
                    <CheckCircle className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">Entregue</h4>
                  <p className="text-sm text-muted-foreground">Seu pedido foi entregue com sucesso</p>
                  {tracking.currentStatus === "delivered" && (
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(tracking.updatedAt).toLocaleDateString("pt-BR")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Contact Support */}
          <Card className="p-6 mt-8 bg-blue-50 border-blue-200">
            <h3 className="font-semibold text-foreground mb-2">Precisa de ajuda?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Se tiver dúvidas sobre seu pedido, entre em contato conosco pelo WhatsApp
            </p>
            <a href="https://wa.me/5517991293260" target="_blank" rel="noopener noreferrer">
              <Button className="w-full">Contatar Suporte</Button>
            </a>
          </Card>
        </div>
      </section>
    </div>
  );
}
