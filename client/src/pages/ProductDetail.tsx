import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useParams, Link } from "wouter";
import { Loader2, Star, ArrowLeft, ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [isAddingReview, setIsAddingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const { data: product, isLoading } = trpc.products.getById.useQuery({
    id: parseInt(id || "0"),
  });

  const createReviewMutation = trpc.reviews.create.useMutation();

  const formatPrice = (cents: number) => {
    return (cents / 100).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
    toast.success("Produto adicionado ao carrinho!");
  };

  const handleSubmitReview = async () => {
    if (!user) {
      toast.error("Você precisa estar logado para avaliar");
      return;
    }

    try {
      await createReviewMutation.mutateAsync({
        productId: parseInt(id || "0"),
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Avaliação enviada! Aguardando aprovação do admin.");
      setReviewComment("");
      setReviewRating(5);
    } catch (error) {
      toast.error("Erro ao enviar avaliação");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <p className="text-lg text-muted-foreground mb-4">Produto não encontrado</p>
        <Link href="/">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Home
          </Button>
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
          <h1 className="text-2xl font-bold text-foreground">Manus Store</h1>
          <Link href="/cart">
            <Button variant="outline" size="sm">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Carrinho
            </Button>
          </Link>
        </div>
      </header>

      {/* Product Details */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Images */}
          <div className="flex flex-col gap-4">
            <div className="bg-gray-200 h-96 rounded-lg flex items-center justify-center">
              <span className="text-gray-400">Sem imagem</span>
            </div>
            {product.photos && product.photos.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {product.photos.map((photo) => (
                  <div key={photo.id} className="bg-gray-200 h-20 rounded flex items-center justify-center">
                    <span className="text-xs text-gray-400">Foto</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-4">{product.name}</h1>
            
            <div className="mb-6">
              <span className="text-4xl font-bold text-primary">
                {formatPrice(product.price)}
              </span>
            </div>

            <div className="space-y-4 mb-8 p-4 bg-card border border-border rounded-lg">
              <div>
                <span className="font-semibold text-foreground">Prazo de Entrega:</span>
                <p className="text-muted-foreground">
                  {product.deliveryDays ? `${product.deliveryDays} dias úteis` : "A definir"}
                </p>
              </div>
              <div>
                <span className="font-semibold text-foreground">Frete:</span>
                <p className="text-muted-foreground">
                  {product.shippingCost ? formatPrice(product.shippingCost) : "Grátis"}
                </p>
              </div>
              <div>
                <span className="font-semibold text-foreground">Garantia:</span>
                <p className="text-muted-foreground">{product.warranty || "Sem garantia"}</p>
              </div>
              <div>
                <span className="font-semibold text-foreground">Estoque:</span>
                <p className="text-muted-foreground">
                  {product.stock > 0 ? `${product.stock} unidades` : "Fora de estoque"}
                </p>
              </div>
            </div>

            <div className="mb-8">
              <label className="block font-semibold text-foreground mb-2">Quantidade:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 border border-border rounded hover:bg-gray-100"
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-16 px-4 py-2 border border-border rounded text-center"
                  min="1"
                  max={product.stock}
                />
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="px-4 py-2 border border-border rounded hover:bg-gray-100"
                >
                  +
                </button>
              </div>
            </div>

            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full mb-4"
              size="lg"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Adicionar ao Carrinho
            </Button>

            <div className="mt-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">Descrição</h2>
              <p className="text-muted-foreground">{product.description || "Sem descrição"}</p>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-12 border-t border-border pt-12">
          <h2 className="text-2xl font-bold text-foreground mb-8">Avaliações</h2>

          {/* Review Form */}
          {user && (
            <Card className="p-6 mb-8">
              <h3 className="text-lg font-semibold text-foreground mb-4">Deixe sua avaliação</h3>
              <div className="space-y-4">
                <div>
                  <label className="block font-semibold text-foreground mb-2">Nota (1-5):</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className={`text-2xl ${
                          star <= reviewRating ? "text-yellow-400" : "text-gray-300"
                        }`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-foreground mb-2">Comentário:</label>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full p-3 border border-border rounded-lg"
                    rows={4}
                    placeholder="Compartilhe sua experiência com este produto..."
                  />
                </div>
                <Button
                  onClick={handleSubmitReview}
                  disabled={createReviewMutation.isPending}
                >
                  {createReviewMutation.isPending ? "Enviando..." : "Enviar Avaliação"}
                </Button>
              </div>
            </Card>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((review) => (
                <Card key={review.id} className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-semibold text-foreground">Avaliação do cliente</p>
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{review.comment}</p>
                </Card>
              ))
            ) : (
              <p className="text-muted-foreground">Nenhuma avaliação ainda</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
