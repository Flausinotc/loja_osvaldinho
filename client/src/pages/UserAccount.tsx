import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Loader2, ArrowLeft, LogOut, Eye } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function UserAccount() {
  const { user, logout } = useAuth();
  const { data: orders, isLoading } = trpc.orders.getUserOrders.useQuery();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const logoutMutation = trpc.auth.logout.useMutation();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; color: string }> = {
      pending: { label: "Pendente", color: "bg-yellow-100 text-yellow-800" },
      processing: { label: "Processando", color: "bg-blue-100 text-blue-800" },
      shipped: { label: "Enviado", color: "bg-blue-100 text-blue-800" },
      delivered: { label: "Entregue", color: "bg-green-100 text-green-800" },
      cancelled: { label: "Cancelado", color: "bg-red-100 text-red-800" },
    };
    const s = statusMap[status] || { label: status, color: "bg-gray-100 text-gray-800" };
    return <span className={`px-3 py-1 rounded-full text-sm font-semibold ${s.color}`}>{s.label}</span>;
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutMutation.mutateAsync();
      logout();
      toast.success("Desconectado com sucesso!");
    } catch (error) {
      toast.error("Erro ao desconectar");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <p className="text-lg text-muted-foreground mb-4">Você precisa estar logado</p>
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
          <h1 className="text-2xl font-bold text-foreground">Minha Conta</h1>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            <LogOut className="w-4 h-4 mr-2" />
            {isLoggingOut ? "Saindo..." : "Sair"}
          </Button>
        </div>
      </header>

      {/* Account Content */}
      <section className="container mx-auto px-4 py-12">
        {/* User Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <Card className="p-6 lg:col-span-1">
            <h2 className="text-xl font-bold text-foreground mb-4">Informações Pessoais</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">Nome</label>
                <p className="font-semibold text-foreground">{user.name || "Não informado"}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Email</label>
                <p className="font-semibold text-foreground">{user.email || "Não informado"}</p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Membro desde</label>
                <p className="font-semibold text-foreground">
                  {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                </p>
              </div>
            </div>
          </Card>

          {/* Quick Stats */}
          <div className="lg:col-span-2 grid grid-cols-2 gap-4">
            <Card className="p-6">
              <p className="text-sm text-muted-foreground mb-2">Total de Pedidos</p>
              <p className="text-4xl font-bold text-primary">
                {orders?.length || 0}
              </p>
            </Card>
            <Card className="p-6">
              <p className="text-sm text-muted-foreground mb-2">Gasto Total</p>
              <p className="text-4xl font-bold text-primary">
                {orders ? formatPrice(orders.reduce((sum, order) => sum + order.total, 0)) : "R$ 0,00"}
              </p>
            </Card>
          </div>
        </div>

        {/* Orders History */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-6">Histórico de Pedidos</h2>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !orders || orders.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-lg text-muted-foreground mb-4">Você ainda não realizou nenhum pedido</p>
              <Link href="/">
                <Button>Começar a Comprar</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <Card key={order.id} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-foreground">Pedido #{order.id}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 pb-4 border-b border-border">
                    <div>
                      <p className="text-sm text-muted-foreground">Produtos</p>
                      <p className="font-semibold text-foreground">
                        1 ou mais itens
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total</p>
                      <p className="font-semibold text-foreground text-lg">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Atualizado em</p>
                      <p className="font-semibold text-foreground">
                        {new Date(order.updatedAt).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/tracking/${order.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        Rastrear
                      </Button>
                    </Link>
                    <Link href={`/order/${order.id}`}>
                      <Button variant="outline" size="sm">
                        Ver Detalhes
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
