import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { ShoppingCart, Loader2 } from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const { data: products, isLoading } = trpc.products.list.useQuery();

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
          <h1 className="text-2xl font-bold text-foreground">Manus Store</h1>
          <div className="flex gap-4">
            <Link href="/cart">
              <Button variant="outline" size="sm">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Carrinho
              </Button>
            </Link>
            {user ? (
              <Link href="/account">
                <Button variant="outline" size="sm">
                  {user.name || "Minha Conta"}
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button size="sm">Entrar</Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-500 to-blue-600 text-white py-12">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Bem-vindo à Manus Store</h2>
          <p className="text-lg mb-8">Descubra os melhores produtos com preços incríveis</p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 text-foreground">Nossos Produtos</h2>
        
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : !products || products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">Nenhum produto disponível no momento</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="bg-gray-200 h-48 flex items-center justify-center">
                    <span className="text-gray-400">Sem imagem</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground line-clamp-2">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                      {product.description || "Sem descrição"}
                    </p>
                    <div className="mt-4 flex justify-between items-center">
                      <span className="text-xl font-bold text-primary">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {product.stock > 0 ? "Em estoque" : "Fora de estoque"}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border mt-12">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-bold text-foreground mb-4">Sobre Nós</h3>
              <p className="text-sm text-muted-foreground">
                Manus Store oferece os melhores produtos com qualidade garantida.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-4">Links Rápidos</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li><Link href="/">Home</Link></li>
                <li><Link href="/support">Suporte</Link></li>
                <li><Link href="/account">Minha Conta</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-foreground mb-4">Contato</h3>
              <p className="text-sm text-muted-foreground">
                WhatsApp: <a href="https://wa.me/5517991293260" className="text-primary hover:underline">+55 17 99129-3260</a>
              </p>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Manus Store. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
